"""Offline regressions for session accounting, missing scores and portable reports.

Run: python -m unittest discover -s tests -v
"""
import json
import posixpath
import re
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
for folder in ('tools/evidence', 'tools/metrics', 'tools/report'):
    sys.path.insert(0, str(ROOT / folder))
import codex_sessions
import calculate
import build


def instant(seconds):
    return f'2026-01-01T00:00:{seconds:02d}Z'


class SessionTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)

    def rollout(self, file, session, observations):
        path = self.root / file
        path.parent.mkdir(parents=True, exist_ok=True)
        events = [{'type': 'session_meta', 'payload': {
            'id': session, 'cwd': '/attempt/app', 'timestamp': instant(0)}}]
        for seconds, amount in observations:
            events.append({'type': 'event_msg', 'timestamp': instant(seconds), 'payload': {
                'type': 'token_count', 'info': {'total_token_usage': {
                    'input_tokens': amount, 'cached_input_tokens': amount // 2,
                    'output_tokens': 10, 'reasoning_output_tokens': 5, 'total_tokens': amount + 10}}}})
        path.write_text('\n'.join(json.dumps(e) for e in events))

    def collect(self):
        return codex_sessions.collect(self.root, ['/attempt'], instant(0), instant(30))

    def test_continuations_count_native_session_once_by_observation_time(self):
        self.rollout('z/early.jsonl', 'one', [(10, 100)])
        self.rollout('a/later.jsonl', 'one', [(20, 180)])
        result = self.collect()
        self.assertEqual(result['totals']['input'], 180)
        self.assertEqual(result['totals']['sessions'], 1)
        self.assertEqual(result['sessions'][0]['files'], ['a/later.jsonl', 'z/early.jsonl'])

    def test_later_correction_can_reduce_cumulative_counter(self):
        self.rollout('a.jsonl', 'one', [(10, 100)])
        self.rollout('b.jsonl', 'one', [(20, 90)])
        self.assertEqual(self.collect()['totals']['input'], 90)

    def test_end_boundary_excludes_later_usage(self):
        self.rollout('a.jsonl', 'one', [(10, 100), (30, 150), (31, 200)])
        result = self.collect()
        self.assertEqual(result['totals']['input'], 150)
        self.assertEqual(result['sessions'][0]['end'], instant(30))

    def test_missing_continuation_does_not_erase_usage(self):
        self.rollout('a.jsonl', 'one', [(10, 100)])
        self.rollout('b.jsonl', 'one', [])
        self.rollout('c.jsonl', 'two', [])
        result = self.collect()
        self.assertEqual(result['totals']['input'], 100)
        self.assertEqual(result['totals']['sessions'], 2)
        self.assertEqual(result['totals']['sessionsWithoutUsage'], 1)

    def test_fractional_end_is_not_truncated(self):
        self.assertLess(codex_sessions._instant('2026-01-01T00:00:30.1Z'),
                        codex_sessions._instant('2026-01-01T00:00:30.9Z'))


class ApprovalTests(unittest.TestCase):
    def test_unobserved_acceptance_stays_unknown(self):
        for kind in ('unavailable', 'not-measured', 'not-applicable'):
            for claim in (True, False):
                with self.subTest(kind=kind, claim=claim):
                    value = calculate.missing(kind, 'No score.')
                    self.assertEqual(calculate.approval_accuracy({'claimsComplete': claim}, value), value)

    def test_known_absent_candidate_and_observed_scores(self):
        absent = calculate.missing('no-candidate', 'Nothing integrated.')
        self.assertEqual(calculate.approval_accuracy({'claimsComplete': True}, absent), 'over-claimed')
        self.assertEqual(calculate.approval_accuracy({'claimsComplete': False}, absent), 'accurate')
        for claim, score, expected in [(True, 68, 'accurate'), (False, 68, 'under-claimed'),
                                       (True, 67, 'over-claimed'), (False, 67, 'accurate')]:
            self.assertEqual(calculate.approval_accuracy({'claimsComplete': claim},
                                                       {'passed': score, 'total': 68}), expected)


class ReportTests(unittest.TestCase):
    def test_links_and_current_outputs_survive_external_output_and_extraction(self):
        with tempfile.TemporaryDirectory() as temp:
            base = Path(temp)
            root = base / 'experiment'
            (root / 'report' / 'dist').mkdir(parents=True)
            (root / 'evidence').mkdir()
            (root / 'evidence' / 'source file.md').write_text('Current evidence\n')
            (root / 'report' / 'dist' / 'stale.pdf').write_bytes(b'STALE')
            content = {'title': 'Trial'}
            sources = {'s': {'path': 'evidence/source file.md', 'title': 'Source',
                             'type': 'record', 'supports': 'Observation'}}
            result = {'attempts': []}
            for out in (root / 'report' / 'dist', base / 'external output', root, base):
                with self.subTest(out=out.name):
                    out.mkdir(parents=True, exist_ok=True)
                    (out / 'trial.pdf').write_bytes(b'CURRENT PDF')
                    (out / 'data').mkdir(exist_ok=True)
                    (out / 'data' / 'metrics.json').write_text('{"current": true}')
                    text, _ = build.companion(root, content, sources, ['s'], result, out)
                    (out / 'evidence-companion.md').write_text(text)
                    href = re.search(r'- File: .*?\]\((.*?)\)', text).group(1)
                    self.assertEqual((out / unquote(href)).resolve(),
                                     (root / 'evidence' / 'source file.md').resolve())
                    archived, _ = build.companion(root, content, sources, ['s'], result, root / 'report' / 'dist')
                    bundle = build.package(root, out, 'trial', archived)
                    with zipfile.ZipFile(bundle) as archive:
                        names = archive.namelist()
                        dist = 'trial/experiment/report/dist/'
                        self.assertEqual(archive.read(dist + 'trial.pdf'), b'CURRENT PDF')
                        self.assertEqual(archive.read(dist + 'data/metrics.json'), b'{"current": true}')
                        self.assertFalse(any(name.endswith('stale.pdf') for name in names))
                        self.assertEqual(len(names), len(set(names)))
                        companion = archive.read(dist + 'evidence-companion.md').decode()
                        href = re.search(r'- File: .*?\]\((.*?)\)', companion).group(1)
                        target = posixpath.normpath(dist + unquote(href))
                        self.assertEqual(archive.read(target), b'Current evidence\n')


if __name__ == '__main__':
    unittest.main()
