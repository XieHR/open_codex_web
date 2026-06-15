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

The `runtime` config block captures the intended provider and basic resource limits for these categories. Expensive services can be external fixed pools instead of local processes; for example, COMSOL `mphserver` endpoints can be listed under `runtime.comsol.fixedPool.endpoints`.

## First Implementation Scope

The first implementation documents this model and creates compose/runtime skeletons. The second pass adds normalized runtime config metadata. It does not implement a broker, session manager, or scheduler adapter.
