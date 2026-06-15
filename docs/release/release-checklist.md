# Release Checklist

Use this checklist before publishing a branch, image, or deployment bundle.

## Source Tree

- `git status --short` is clean.
- `.superpowers/`, local configs, logs, build outputs, and node_modules are ignored.
- No real API keys, private IPs, private hostnames, personal paths, or model paths are committed.

## App Build

- Backend dependencies install from `backend/package-lock.json`.
- Frontend dependencies install from `frontend/package-lock.json`.
- Backend build passes.
- Frontend build passes when frontend changes are included.

## Configuration

- `config.example.json` uses safe placeholders.
- Required ports are explicit.
- Workspace paths are documented as mounted volumes or deployment-specific absolute paths.
- Speech, CAD, COMSOL, and 42 runtimes are documented as optional providers.

## Runtime Profiles

- Default compose starts only app services.
- Runtime compose profiles are opt-in.
- COMSOL HPC deployment is documented as provider-backed, not compose-backed.
- Expensive runtimes have concurrency, ownership, and cleanup notes.

## Data And Artifacts

- Sample data is separated from per-user workspace data.
- User workspaces are mounted as volumes or external storage.
- Generated logs, audio, CAD exports, simulation outputs, and reports are excluded from source commits unless intentionally added as fixtures.
