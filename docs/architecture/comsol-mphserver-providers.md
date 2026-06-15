# COMSOL mphserver Providers

COMSOL should be accessed through a provider contract. The application should not assume that `mphserver` is always a local process or a compose service.

## Provider Types

| Provider | Use Case | Notes |
| --- | --- | --- |
| `local-process` | Development workstation | Matches current private local `mphserver` behavior |
| `container` | Single-host deployment | Useful when COMSOL licensing and image distribution allow it |
| `fixed-pool` | Admin-managed servers | Backend leases one endpoint from a configured pool |
| `hpc-scheduler` | HPC deployment | Broker submits scheduler job and connects to allocated `mphserver` |

Use `fixed-pool` when COMSOL `mphserver` already runs on other hosts. Those addresses can be represented in `runtime.comsol.fixedPool.endpoints`, such as `comsol-a.example.internal:2036`.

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

`config.runtime.comsol` is currently provider metadata. It is not a broker implementation yet, and existing compatibility routes continue using `tools.comsol` until the broker/provider adapter is added.
