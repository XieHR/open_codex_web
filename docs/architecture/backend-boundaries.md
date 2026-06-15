# Backend Boundaries

`backend/src` owns product API behavior. It should not permanently own heavy native runtimes, model trees, GUI desktops, or scheduler-specific process management.

## Keep In Backend

- API route modules and request validation
- Codex run orchestration
- Workspace, manifest, session, artifact, and health APIs
- Thin adapters for speech, remote tools, and simulation status

## Keep Outside Backend App Code

- Whisper binaries, model files, ffmpeg builds, and CUDA device assignment
- CosyVoice server, model files, prompt wav assets, and generated audio storage
- FreeCAD, ParaView, noVNC, Xvfb, and GUI sessions
- COMSOL `mphserver` processes and scheduler jobs
- 42 build/run processes when they need pooled compute resources

## Speech APIs

`backend/src/whisper` and `backend/src/cosyvoice` remain backend adapters. The heavy runtime behind them can be local, containerized, or remote. The frontend should continue using backend APIs rather than calling runtime providers directly.

## Remote Tool APIs

`backend/src/system/remoteTools.routes.ts` is the current compatibility layer for host launchers. Future work should route expensive runtimes through a resource broker while keeping API semantics stable.

## Runtime Config Boundary

`config.runtime` now records provider metadata for speech workers, CAD sessions, COMSOL, and 42-style simulation jobs. It is a compatibility boundary for future broker work; current routes still use the existing `whisper`, `cosyvoice`, and `tools` settings for behavior.
