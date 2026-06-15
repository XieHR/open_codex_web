# Project Structure and Runtime Boundary Design

## Purpose

Open Codex Web needs a clearer release architecture before large-scale code moves or runtime containerization. The current repository is functional, but several runtime concerns are mixed into application directories:

- `backend/src` contains the Fastify application and product API modules.
- `backend/workflow_agents` contains domain skills, Python CLI tools, prompts, and knowledge bases.
- `backend/cosyvoice3` and `backend/whisper_cpp` are vendored or native runtime dependencies, not core backend application code.
- `data/input_data` contains example/template workspaces that are used at runtime but are not app source.
- CAD, ParaView, COMSOL, and 42 are started through host-specific launchers and local ports.

This design defines the target boundaries and the first low-risk development step. It does not require moving large existing directories in the first implementation pass.

## Goals

- Make the top-level repository structure understandable for new contributors.
- Separate application code, domain workflow assets, sample workspaces, third-party/vendor runtime code, and deployable runtime services.
- Prepare for release with containerized app services and explicit runtime profiles.
- Model multi-user resource pressure before implementing container orchestration.
- Support future COMSOL `mphserver` deployment on local hosts, containers, fixed pools, or HPC schedulers without changing the product API.

## Non-Goals For The First Implementation

- Do not move `backend/workflow_agents`, `backend/cosyvoice3`, `backend/whisper_cpp`, or `data/input_data` yet.
- Do not replace the current host launchers immediately.
- Do not implement a full session manager, resource broker, Slurm/PBS adapter, or COMSOL license-aware scheduler yet.
- Do not change the frontend to call Whisper, CosyVoice, CAD, or COMSOL runtimes directly.
- Do not make COMSOL-on-HPC appear runnable through `docker compose`; it is a provider contract, not a compose-only deployment.

## Top-Level Boundaries

The target repository organization should distinguish five concerns:

```text
apps or existing app roots
  frontend/                 React/Vite UI application
  backend/                  Fastify API application

domain packages
  backend/workflow_agents/  legacy location for skills, domain CLI tools, prompts, knowledge
  future: domain/ or packages/agents/

sample and template data
  data/input_data/          legacy sample workspace templates
  future: examples/input_data/ or templates/

vendor and runtime source
  backend/cosyvoice3/       legacy vendored CosyVoice source/runtime
  backend/whisper_cpp/      legacy whisper.cpp source/build location
  future: vendor/ or external images

deployment and release assets
  docs/architecture/
  docs/release/
  docker/app/
  docker/runtime/
  compose.yaml
  compose.runtime.yaml
```

The first implementation should add the new documentation and deployment skeletons while preserving legacy paths.

## Backend Boundary

The backend application should keep product-facing API adapters:

- `backend/src/whisper` remains the speech-to-text API adapter.
- `backend/src/cosyvoice` remains the text-to-speech API adapter and cache layer.
- `backend/src/system/remoteTools.routes.ts` remains the current external tool status/launcher API.
- `backend/src/workspaces`, `backend/src/manifests`, `backend/src/codex-run`, and other existing modules remain application code.

The backend should not permanently own heavy runtime implementation details:

- Whisper binary, model files, ffmpeg, CUDA device selection, and model volumes are runtime dependencies.
- CosyVoice server, model files, prompt wavs, and generated audio storage are runtime dependencies.
- FreeCAD, ParaView, COMSOL, noVNC, Xvfb, and 42 runtime processes are runtime dependencies.

The product API remains stable while runtime providers can change behind configuration.

## Runtime Resource Model

Runtime services should be described by resource model, not by tool name alone.

### Shared Services

Shared services can run as a small number of long-lived replicas or workers:

- backend
- frontend
- CosyVoice runtime service
- Whisper service mode

Design constraints:

- Support explicit worker count or replica count.
- Support model and cache volumes.
- Support GPU/CPU affinity where relevant.
- Support max concurrency and request queueing before scaling is attempted.

### Session Instances

Session instances are stateful GUI/RPC runtimes tied to a user or workspace:

- FreeCAD RPC/noVNC
- ParaView noVNC

Design constraints:

- Do not assume one globally shared GUI session is safe for multiple users.
- Track ownership by user/workspace/session.
- Define max sessions per user and a global session cap.
- Define idle TTL and cleanup behavior.

### Job Resource Pools

Job resource pools are expensive runtimes that must be leased or queued:

- COMSOL `mphserver`
- 42 build/run jobs
- Heavy simulation workflows

Design constraints:

- Use queueing and resource leases, not page-load-driven process startup.
- Track job id, owner, workspace, provider, status, and lease heartbeat.
- Support global max concurrency.
- Support failure cleanup and result/log collection.
- For COMSOL, account for license tokens, ports, memory, CPU, and network reachability.

## Speech Runtime Decision

Whisper and CosyVoice should not be treated exactly like CAD/COMSOL GUI tools, but their heavy runtimes should not remain part of the backend application boundary.

Recommended model:

- Backend keeps `/api/whisper/*` and `/api/cosyvoice/*`.
- The backend modules are adapters, validation, cache, and product API surfaces.
- Whisper native binaries, models, ffmpeg, CUDA, and service-mode workers are runtime providers.
- CosyVoice server, models, prompt wavs, and generated audio storage are runtime providers.

First implementation behavior:

- Document `speech` runtime profile.
- Keep current legacy paths working.
- Avoid presenting `backend/cosyvoice3` and `backend/whisper_cpp` as app source.
- Prefer explicit config/env/volume contracts over hidden backend-relative defaults in release docs.

Future behavior:

- Add `whisper.mode = local | service`.
- Support a Whisper HTTP/gRPC provider when needed.
- Move vendored CosyVoice and whisper.cpp source to `vendor/` or replace with external images.

## COMSOL `mphserver` Provider Architecture

COMSOL should be modeled as a runtime provider behind a broker contract. The system must not assume COMSOL is always a local container.

Provider types:

- `local-process`: current-style local private `mphserver`, useful for development.
- `container`: a single-host containerized `mphserver`, useful for small deployments.
- `fixed-pool`: administrator-maintained `mphserver` endpoints leased by Open Codex Web.
- `hpc-scheduler`: Slurm/PBS/SSH-backed jobs that start `mphserver` on compute nodes.

The future runtime broker should own:

- queueing
- user/workspace quotas
- provider selection
- COMSOL license-token awareness
- lease acquisition and release
- heartbeat and timeout cleanup
- job registry and status polling

### HPC Deployment Shape

For an HPC deployment, the control plane should remain separate from compute execution:

```text
Open Codex Web backend
  -> Runtime Broker
  -> HPC Provider Adapter
  -> Scheduler job starts mphserver on compute node
  -> Broker returns endpoint/tunnel/job metadata
  -> Simulation runtime connects to mphserver
```

HPC provider responsibilities:

- Submit scheduler jobs with CPU, memory, walltime, and license requirements.
- Start `mphserver` on an allocated node.
- Return `jobId`, host, port, and access method.
- Support direct routed ports, SSH tunnels, or reverse tunnels.
- Sync or mount workspace data through a shared filesystem first; use staging/rsync only when shared storage is unavailable.
- Clean up scheduler jobs and temporary data on completion or timeout.

First implementation should only document this contract and provide config skeletons. It should not implement a scheduler adapter.

## Compose And Runtime Profiles

The first implementation should add skeleton deployment files:

- `compose.yaml`: default app services only.
- `compose.runtime.yaml`: optional runtime profiles and provider placeholders.
- `docker/app/`: backend and frontend Dockerfile skeletons.
- `docker/runtime/`: per-runtime README files for contract and future image build context.

Suggested profile names:

- `speech`: Whisper/CosyVoice shared runtime workers.
- `cad-session`: FreeCAD and ParaView session runtimes.
- `simulation-pool`: 42 and local/container COMSOL provider skeletons.

HPC COMSOL should be documented under release notes and provider contracts rather than represented as a runnable compose service.

## Configuration Direction

`config.example.json` should remain safe to commit and release-friendly:

- Remove or replace private IPs, private model names, and absolute personal paths.
- Keep required shape visible.
- Use placeholders that indicate whether a value is local, container, fixed pool, or HPC provider-specific.
- Keep current config compatibility when possible.

Future config can introduce explicit provider blocks:

```json
{
  "runtime": {
    "speech": {
      "whisper": { "mode": "local" },
      "cosyvoice": { "mode": "service" }
    },
    "comsol": {
      "provider": "local-process",
      "localProcess": {},
      "container": {},
      "fixedPool": {},
      "hpcScheduler": {}
    }
  }
}
```

The first implementation does not need to make this schema executable; it should document the intended direction.

## Documentation To Add

- `docs/architecture/project-structure.md`
- `docs/architecture/backend-boundaries.md`
- `docs/architecture/runtime-resource-model.md`
- `docs/architecture/comsol-mphserver-providers.md`
- `docs/release/release-checklist.md`
- `docs/release/hpc-deployment-notes.md`
- `docker/runtime/*/README.md`

## Testing And Verification

Because the first implementation is mostly documentation and deployment skeletons:

- Run backend build to ensure `.gitignore` and docs changes did not affect compilation.
- Run frontend build if app compose or README references frontend build behavior.
- Validate compose syntax if compose files are added.
- Confirm `git status` excludes `.superpowers/`.
- Confirm no private paths or credentials are introduced in new docs or config examples.

## Open Risks

- Existing backend code has backend-relative defaults for CosyVoice and Whisper. Documentation can clarify this, but later migration needs compatibility shims.
- Existing scripts and skills may reference current `backend/workflow_agents` paths. Moving them should be a separate PR.
- COMSOL license and HPC scheduler constraints vary by deployment. The first design must avoid hardcoding Slurm-only or single-network assumptions.
- noVNC GUI sessions require stricter ownership and cleanup before multi-user production use.
