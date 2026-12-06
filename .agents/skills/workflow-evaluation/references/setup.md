# Setup and operation

Each experiment owns its setup page; for Room Booking it is [experiments/room-booking/setup/README.md](../../../../experiments/room-booking/setup/README.md). Each workflow's maintained owner documents installation and native commands; the setup page names the pins and settings and links to those owners.

## Principles

- **Install from the maintained owner at the candidate pin**, from a clean clone. A local development checkout may hold uncommitted changes.
- **Isolate per attempt:** repository, worktrees, workflow home (for Gas City, a separate `GC_HOME` and supervisor port), application ports, Compose project and database names, artifact and evidence directories.
- **Resolve provider prompts before dispatch** identically across comparable candidates. Anything answered later is an intervention to record.
- **Launch once.** After an uncertain launch, find the execution through its native records (Goal Loop `recover`, Gas City root lookup by `artifact_root`) before any second launch.
- **Inspect without control.** Retained records after the end; live read-only queries only while the system runs and the attempt owns it.
- **Cancel natively:** Goal Loop `cancel`; Gas City `gc convoy delete <root> --force` then `gc stop`.
- **Clean up only owned resources:** stop workers, Cities, supervisors, watchers, Compose projects and scoring jobs the trial started; remove only configuration entries the trial added; keep evidence until records are written.

## Coordination

A coordinating agent may run the trial. For public Goal Loop, start from [experiments/room-booking/coordinator/](../../../../experiments/room-booking/coordinator/README.md). The coordinator is not a contestant and must not edit contestant work.
