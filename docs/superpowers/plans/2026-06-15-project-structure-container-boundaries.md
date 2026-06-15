# Project Structure Container Boundaries Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a low-risk architecture and deployment skeleton that clarifies app, domain, runtime, vendor, sample-data, and release boundaries without moving legacy runtime directories yet.

**Architecture:** Keep the existing `frontend/` and `backend/` application roots in place. Add architecture and release documentation, Docker/Compose skeletons, and runtime provider contracts for speech, CAD sessions, simulation pools, and COMSOL `mphserver` providers, including future HPC deployment. Sanitize release-facing examples while preserving current runtime compatibility.

**Tech Stack:** React/Vite frontend, Fastify/TypeScript backend, Docker Compose, shell scripts, JSON configuration, Markdown documentation.

---

## File Structure

- Create `docs/architecture/project-structure.md`: top-level repository responsibilities and future migration sequence.
- Create `docs/architecture/backend-boundaries.md`: what belongs in `backend/src` and what should remain external runtime/vendor.
- Create `docs/architecture/runtime-resource-model.md`: shared services, session instances, and job resource pools for multi-user operation.
- Create `docs/architecture/comsol-mphserver-providers.md`: local/container/fixed-pool/HPC provider contract for COMSOL `mphserver`.
- Create `docs/release/release-checklist.md`: release validation checklist for app, config, runtime profiles, and private data.
- Create `docs/release/hpc-deployment-notes.md`: control/data/compute/access plane notes for future HPC deployments.
- Create `docker/app/backend.Dockerfile`: build skeleton for the Fastify backend image.
- Create `docker/app/frontend.Dockerfile`: build skeleton for the Vite frontend static image.
- Create `docker/runtime/*/README.md`: runtime contracts for `speech`, `cad-session`, `simulation-pool`, `comsol-mphserver`, `gnc42`, `whisper`, and `cosyvoice`.
- Create `compose.yaml`: app-only compose skeleton.
- Create `compose.runtime.yaml`: optional runtime profile skeleton.
- Modify `config.example.json`: remove private IPs, private model names, private hosts, and ambiguous placeholder strings.
- Modify `README.md` and `README.en.md`: add architecture/release pointer and explain legacy launcher compatibility.

## Task 1: Architecture Docs

**Files:**
- Create: `docs/architecture/project-structure.md`
- Create: `docs/architecture/backend-boundaries.md`
- Create: `docs/architecture/runtime-resource-model.md`
- Create: `docs/architecture/comsol-mphserver-providers.md`

- [ ] **Step 1: Create project structure doc**

Write `docs/architecture/project-structure.md` with these sections and content:

```markdown
# Project Structure

Open Codex Web is organized around five responsibilities:

- App code: `frontend/` and `backend/src/`
- Domain workflow assets: currently `backend/workflow_agents/`
- Sample workspace templates: currently `data/input_data/`
- Vendored or native runtime source: currently `backend/cosyvoice3/` and `backend/whisper_cpp/`
- Deployment and release assets: `docs/`, `docker/`, and compose files

The first architecture pass keeps existing app paths stable. Large moves such as `backend/workflow_agents` to `domain/`, `data/input_data` to `examples/input_data`, or `backend/cosyvoice3` to `vendor/` should happen in later compatibility-focused branches.

## Current Roots

| Path | Responsibility | Status |
| --- | --- | --- |
| `frontend/` | React/Vite UI | App code |
| `backend/src/` | Fastify API | App code |
| `backend/workflow_agents/` | Skills, prompts, Python CLI tools, knowledge | Legacy domain location |
| `data/input_data/` | Workspace templates and examples | Legacy sample-data location |
| `backend/cosyvoice3/` | CosyVoice runtime/vendor source | Legacy runtime/vendor location |
| `backend/whisper_cpp/` | whisper.cpp runtime/build location | Legacy runtime/vendor location |
| `scripts/` | Development and diagnostics scripts | Support tooling |

## Target Direction

Future structure can move toward:

```text
frontend/
backend/
domain/ or packages/agents/
examples/input_data/ or templates/
vendor/
docs/
docker/
compose.yaml
compose.runtime.yaml
```

Do not move legacy runtime or domain directories until path compatibility is tested for Agent skills, scripts, and runtime config.
```

- [ ] **Step 2: Create backend boundary doc**

Write `docs/architecture/backend-boundaries.md`:

```markdown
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
```

- [ ] **Step 3: Create runtime resource model doc**

Write `docs/architecture/runtime-resource-model.md`:

```markdown
# Runtime Resource Model

Runtime services are grouped by resource behavior, not only by tool name.

## Shared Services

Shared services can be long-lived and scaled by worker or replica count:

- backend
- frontend
- CosyVoice runtime service
- Whisper service mode

They need health checks, model/cache volumes, CPU/GPU affinity, and max concurrency controls.

## Session Instances

Session instances are stateful and tied to a user or workspace:

- FreeCAD RPC/noVNC
- ParaView noVNC

They need ownership metadata, per-user limits, global caps, idle TTL, and cleanup.

## Job Resource Pools

Job resource pools are expensive and must be queued or leased:

- COMSOL `mphserver`
- 42 build/run jobs
- heavy simulation workflows

They need a job registry, resource leases, heartbeat, timeout cleanup, global concurrency limits, and result/log collection.

## First Implementation Scope

The first implementation documents this model and creates compose/runtime skeletons. It does not implement a broker, session manager, or scheduler adapter.
```

- [ ] **Step 4: Create COMSOL provider doc**

Write `docs/architecture/comsol-mphserver-providers.md`:

```markdown
# COMSOL mphserver Providers

COMSOL should be accessed through a provider contract. The application should not assume that `mphserver` is always a local process or a compose service.

## Provider Types

| Provider | Use Case | Notes |
| --- | --- | --- |
| `local-process` | Development workstation | Matches current private local `mphserver` behavior |
| `container` | Single-host deployment | Useful when COMSOL licensing and image distribution allow it |
| `fixed-pool` | Admin-managed servers | Backend leases one endpoint from a configured pool |
| `hpc-scheduler` | HPC deployment | Broker submits scheduler job and connects to allocated `mphserver` |

## Broker Contract

A future runtime broker should track:

- provider
- owner user id
- workspace id/path
- job id
- endpoint host/port or tunnel metadata
- lease expiration
- heartbeat timestamp
- status
- cleanup command or scheduler job id

## HPC Shape

```text
Open Codex Web backend
  -> runtime broker
  -> HPC provider adapter
  -> scheduler job starts mphserver on compute node
  -> provider returns job id, endpoint, and access method
  -> simulation runtime connects to mphserver
```

Prefer shared filesystem workspace access. If shared storage is unavailable, use explicit staging and result sync.

Do not model HPC COMSOL as a runnable compose service. Compose can document local/container providers only.
```

- [ ] **Step 5: Commit architecture docs**

Run:

```bash
git add docs/architecture
git commit -m "docs: add architecture boundary guides"
```

Expected: commit succeeds with only `docs/architecture/*` files.

## Task 2: Release Docs

**Files:**
- Create: `docs/release/release-checklist.md`
- Create: `docs/release/hpc-deployment-notes.md`

- [ ] **Step 1: Create release checklist**

Write `docs/release/release-checklist.md`:

```markdown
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
```

- [ ] **Step 2: Create HPC deployment notes**

Write `docs/release/hpc-deployment-notes.md`:

```markdown
# HPC Deployment Notes

This repository does not currently implement an HPC scheduler adapter. These notes define the deployment shape expected by future COMSOL `mphserver` provider work.

## Planes

- Control plane: Open Codex Web backend, runtime broker, job registry.
- Data plane: workspaces, simulation cases, logs, progress files, result artifacts.
- Compute plane: HPC scheduler, compute nodes, COMSOL `mphserver`, license tokens.
- Access plane: routed ports, SSH tunnels, reverse tunnels, service accounts, firewall rules.

## COMSOL mphserver Flow

1. Backend creates a simulation job request with owner, workspace, resource requirements, and provider.
2. Runtime broker validates quotas and queue limits.
3. HPC provider adapter submits a scheduler job.
4. Scheduler allocates a node and starts `mphserver`.
5. Provider returns job id, endpoint, and access method.
6. Simulation runtime connects to `mphserver`.
7. Broker monitors heartbeat, timeout, and cleanup.
8. Results and logs are collected into the workspace.

## Storage

Prefer a shared filesystem visible to both Open Codex Web and compute nodes. If that is not available, use explicit staging:

- upload input workspace to scratch
- run COMSOL from scratch
- copy outputs, logs, and progress back
- clean scratch on completion or timeout

## Networking

Do not assume compute-node ports are reachable from the web backend. Supported access patterns should include:

- direct routed internal network
- SSH tunnel from broker to compute node
- reverse tunnel from compute node to broker

## Scheduler Adapter Requirements

A future adapter should expose submit, status, cancel, endpoint discovery, and cleanup operations. Slurm and PBS implementations can share the same broker contract.
```

- [ ] **Step 3: Commit release docs**

Run:

```bash
git add docs/release
git commit -m "docs: add release and hpc deployment notes"
```

Expected: commit succeeds with only `docs/release/*` files.

## Task 3: Docker And Compose Skeletons

**Files:**
- Create: `docker/app/backend.Dockerfile`
- Create: `docker/app/frontend.Dockerfile`
- Create: `docker/runtime/speech/README.md`
- Create: `docker/runtime/cad-session/README.md`
- Create: `docker/runtime/simulation-pool/README.md`
- Create: `docker/runtime/comsol-mphserver/README.md`
- Create: `docker/runtime/gnc42/README.md`
- Create: `docker/runtime/whisper/README.md`
- Create: `docker/runtime/cosyvoice/README.md`
- Create: `compose.yaml`
- Create: `compose.runtime.yaml`

- [ ] **Step 1: Add backend Dockerfile skeleton**

Create `docker/app/backend.Dockerfile`:

```dockerfile
FROM node:20-bookworm-slim AS deps
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci

FROM node:20-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/backend/node_modules ./backend/node_modules
COPY backend ./backend
WORKDIR /app/backend
RUN npm run build

FROM node:20-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY backend/package*.json ./backend/
COPY --from=deps /app/backend/node_modules ./backend/node_modules
COPY --from=build /app/backend/dist ./backend/dist
COPY backend/workflow_agents ./backend/workflow_agents
COPY data ./data
WORKDIR /app/backend
CMD ["npm", "run", "start"]
```

- [ ] **Step 2: Add frontend Dockerfile skeleton**

Create `docker/app/frontend.Dockerfile`:

```dockerfile
FROM node:20-bookworm-slim AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend ./
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY --from=build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
```

- [ ] **Step 3: Add runtime README files**

Create these files with the exact content below.

`docker/runtime/speech/README.md`:

```markdown
# Speech Runtime Profile

The `speech` profile groups optional shared workers for STT and TTS.

- Whisper: binary/model/runtime provider for `/api/whisper/*`
- CosyVoice: service/model/runtime provider for `/api/cosyvoice/*`

The backend remains the product API owner. Workers should expose health checks, model/cache volumes, GPU/CPU affinity, and max concurrency limits.
```

`docker/runtime/cad-session/README.md`:

```markdown
# CAD Session Runtime Profile

The `cad-session` profile describes stateful GUI/RPC sessions.

- FreeCAD RPC/noVNC should be owned by one user/workspace session.
- ParaView noVNC should be owned by one user/workspace session.
- Production deployments need session ownership, per-user caps, global caps, idle TTL, and cleanup.
```

`docker/runtime/simulation-pool/README.md`:

```markdown
# Simulation Pool Runtime Profile

The `simulation-pool` profile describes queued or leased simulation resources.

- COMSOL should be accessed through a provider contract.
- 42 build/run can be local for development and pooled for shared deployments.
- Heavy jobs need queue limits, lease heartbeat, failure cleanup, and result collection.
```

`docker/runtime/comsol-mphserver/README.md`:

```markdown
# COMSOL mphserver Runtime

COMSOL `mphserver` is a provider-backed runtime, not a normal app dependency.

Supported provider directions:

- `local-process`
- `container`
- `fixed-pool`
- `hpc-scheduler`

HPC deployment should be implemented through a runtime broker and scheduler adapter. Do not assume compute node ports are directly reachable.
```

`docker/runtime/gnc42/README.md`:

```markdown
# GNC 42 Runtime

42 build/run jobs can start as local tools and later move into a job resource pool.

The runtime contract should include workspace volume paths, build output paths, logs, telemetry outputs, and max concurrent runs.
```

`docker/runtime/whisper/README.md`:

```markdown
# Whisper Runtime

The backend owns `/api/whisper/*`. This runtime owns whisper.cpp binaries, model files, ffmpeg availability, and CPU/GPU execution settings.

Future deployments may support `local` and `service` modes.
```

`docker/runtime/cosyvoice/README.md`:

```markdown
# CosyVoice Runtime

The backend owns `/api/cosyvoice/*`. This runtime owns the CosyVoice server process, model files, prompt wav assets, generated audio storage, and worker concurrency.
```

- [ ] **Step 4: Add app compose skeleton**

Create `compose.yaml`:

```yaml
services:
  backend:
    build:
      context: .
      dockerfile: docker/app/backend.Dockerfile
    environment:
      BACKEND_PORT: ${BACKEND_PORT:-3102}
      OPENAI_API_KEY: ${OPENAI_API_KEY:-}
      OPENAI_BASE_URL: ${OPENAI_BASE_URL:-}
    volumes:
      - ./config.json:/app/config.json:ro
      - ocw-workspaces:/data/open-codex-web/workspaces
      - ocw-logs:/app/backend/logs
    ports:
      - "${BACKEND_PORT:-3102}:${BACKEND_PORT:-3102}"

  frontend:
    build:
      context: .
      dockerfile: docker/app/frontend.Dockerfile
    depends_on:
      - backend
    ports:
      - "${FRONTEND_PORT:-8080}:80"

volumes:
  ocw-workspaces:
  ocw-logs:
```

- [ ] **Step 5: Add runtime compose skeleton**

Create `compose.runtime.yaml`:

```yaml
services:
  whisper-runtime:
    image: open-codex-web/whisper-runtime:placeholder
    profiles: ["speech"]
    volumes:
      - whisper-models:/models
    deploy:
      resources:
        reservations:
          devices: []

  cosyvoice-runtime:
    image: open-codex-web/cosyvoice-runtime:placeholder
    profiles: ["speech"]
    volumes:
      - cosyvoice-models:/models
      - cosyvoice-audio:/audio

  freecad-session:
    image: open-codex-web/freecad-session:placeholder
    profiles: ["cad-session"]
    volumes:
      - ocw-workspaces:/workspaces
    ports:
      - "${FREECAD_NOVNC_PORT:-6080}:6080"
      - "${FREECAD_RPC_PORT:-9877}:9877"

  paraview-session:
    image: open-codex-web/paraview-session:placeholder
    profiles: ["cad-session"]
    volumes:
      - ocw-workspaces:/workspaces
    ports:
      - "${PARAVIEW_NOVNC_PORT:-6081}:6081"

  gnc42-runner:
    image: open-codex-web/gnc42-runner:placeholder
    profiles: ["simulation-pool"]
    volumes:
      - ocw-workspaces:/workspaces

volumes:
  whisper-models:
  cosyvoice-models:
  cosyvoice-audio:
  ocw-workspaces:
    external: true
```

- [ ] **Step 6: Validate compose syntax**

Run:

```bash
docker compose -f compose.yaml config >/tmp/ocw-compose-app.yaml
docker compose -f compose.yaml -f compose.runtime.yaml --profile speech --profile cad-session --profile simulation-pool config >/tmp/ocw-compose-runtime.yaml
```

Expected: both commands exit 0. If Docker Compose is unavailable, record that verification was not run.

- [ ] **Step 7: Commit Docker and compose skeletons**

Run:

```bash
git add docker compose.yaml compose.runtime.yaml
git commit -m "build: add compose runtime skeletons"
```

Expected: commit succeeds with Docker/Compose skeleton files only.

## Task 4: Release-Safe Configuration And README Updates

**Files:**
- Modify: `config.example.json`
- Modify: `README.md`
- Modify: `README.en.md`

- [ ] **Step 1: Sanitize config example**

Replace private or ambiguous values in `config.example.json`:

```json
{
  "openai": {
    "apiKey": "sk-your-api-key",
    "baseUrl": "https://api.openai.com/v1",
    "model": "gpt-5.1",
    "modelProvider": "openai",
    "modelProviderName": "OpenAI",
    "wireApi": "responses",
    "supportsWebsockets": false
  },
  "chatModel": {
    "apiKey": "sk-your-api-key",
    "baseUrl": "https://api.openai.com/v1",
    "model": "gpt-5.1-mini",
    "modelReasoningEffort": "low",
    "approvalPolicy": "never",
    "sandboxMode": "read-only",
    "skipGitRepoCheck": true
  },
  "frontend": {
    "host": "0.0.0.0",
    "publicHost": "localhost",
    "port": 5274,
    "httpsPort": 5275,
    "strictPort": true
  },
  "workflowAgents": {
    "contractDir": "./data/contracts",
    "plannerMode": "codex",
    "plannerModel": "gpt-5.1",
    "plannerReasoningEffort": "high",
    "plannerWorkingDirectory": ".",
    "plannerTimeoutMs": 120000,
    "plannerSandboxMode": "read-only",
    "plannerSkipGitRepoCheck": true
  },
  "compliance": {
    "database": {
      "catalog": {
        "db": "components_db",
        "user": "postgres",
        "password": "replace-me",
        "host": "catalog-db.example.internal",
        "port": "5432",
        "recallLimitPerComponent": 80
      },
      "reliability": {
        "db": "satllm_db",
        "user": "postgres",
        "password": "replace-me",
        "host": "reliability-db.example.internal",
        "port": "5432",
        "schema": "staging",
        "limitPerComponent": 5
      }
    }
  },
  "workspace": {
    "templateDir": "./data/input_data",
    "usersRoot": "./data/users",
    "filesystemGroup": "users",
    "rpcHost": "localhost",
    "rpcPort": 9877,
    "componentInfoMaxStepSizeMb": 5,
    "filePreviewMaxBytes": 5242880,
    "textFileMaxBytes": 67108864,
    "textChunkBytes": 1048576,
    "textChunkMaxBytes": 2097152
  }
}
```

Keep unrelated keys from the existing file. Do not remove required `tools`, `gnc`, `whisper`, `cosyvoice`, `logging`, `server`, `tmux`, `auth`, or `codex` sections.

- [ ] **Step 2: Add Chinese README architecture pointer**

Append this section to `README.md` after the configuration table:

```markdown
## 架构与发布边界

当前仓库保留既有 `frontend/` 和 `backend/` 应用入口。外部运行时按资源模型逐步隔离：

- shared services：Whisper/CosyVoice 等语音运行时 worker。
- session instances：FreeCAD、ParaView 这类带 GUI/noVNC 状态的会话。
- job resource pools：COMSOL `mphserver`、42 build/run 和重仿真任务。

详细设计见：

- `docs/architecture/project-structure.md`
- `docs/architecture/runtime-resource-model.md`
- `docs/architecture/comsol-mphserver-providers.md`
- `docs/release/release-checklist.md`
- `docs/release/hpc-deployment-notes.md`

当前 `start_remote_gui_tools.sh` 和本机 launcher 仍作为 legacy 兼容路径保留。后续部署可以通过 `compose.yaml` 启动主应用，通过 `compose.runtime.yaml` 查看可选 runtime profile 的资源契约。
```

- [ ] **Step 3: Add English README architecture pointer**

Append this section to `README.en.md` after the configuration table:

```markdown
## Architecture And Release Boundaries

The repository keeps the existing `frontend/` and `backend/` app entry points. External runtimes are separated by resource model:

- shared services: speech workers such as Whisper and CosyVoice.
- session instances: GUI/noVNC stateful tools such as FreeCAD and ParaView.
- job resource pools: COMSOL `mphserver`, 42 build/run, and heavy simulation jobs.

See:

- `docs/architecture/project-structure.md`
- `docs/architecture/runtime-resource-model.md`
- `docs/architecture/comsol-mphserver-providers.md`
- `docs/release/release-checklist.md`
- `docs/release/hpc-deployment-notes.md`

The current `start_remote_gui_tools.sh` and host launchers remain as the legacy compatibility path. Future deployments can start the app with `compose.yaml` and inspect optional runtime profile contracts in `compose.runtime.yaml`.
```

- [ ] **Step 4: Search for private placeholders**

Run:

```bash
rg -n "10\\.110|/data/lbk|gpt-5\\.5|Qwen|token\\.satlab|satlab|password\": \"x{3}\"" config.example.json README.md README.en.md docs/architecture docs/release docker compose.yaml compose.runtime.yaml
```

Expected: no matches. If matches remain in legacy explanatory examples, replace them with safe placeholders.

- [ ] **Step 5: Commit config and README updates**

Run:

```bash
git add config.example.json README.md README.en.md
git commit -m "docs: document release runtime boundaries"
```

Expected: commit succeeds with config and README changes only.

## Task 5: Verification

**Files:**
- No new files expected.

- [ ] **Step 1: Verify backend build**

Run:

```bash
cd backend && npm run build
```

Expected: TypeScript build exits 0.

- [ ] **Step 2: Verify frontend build**

Run:

```bash
cd frontend && npm run build
```

Expected: TypeScript and Vite build exits 0.

- [ ] **Step 3: Verify compose syntax**

Run:

```bash
docker compose -f compose.yaml config >/tmp/ocw-compose-app.yaml
docker compose -f compose.yaml -f compose.runtime.yaml --profile speech --profile cad-session --profile simulation-pool config >/tmp/ocw-compose-runtime.yaml
```

Expected: both commands exit 0. If Docker Compose is unavailable in the environment, record this in the final result.

- [ ] **Step 4: Verify worktree cleanliness**

Run:

```bash
git status --short --branch
```

Expected: current branch is `feature/project-structure-container-boundaries` and there are no uncommitted changes except intentionally untracked local files ignored by `.gitignore`.

- [ ] **Step 5: Final summary**

Summarize:

- commits made
- files added
- files modified
- verification commands and results
- deferred work for future branches
