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
