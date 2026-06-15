# Runtime Provider Config Boundaries Design

## Purpose

The first architecture pass documented runtime boundaries for Whisper, CosyVoice, CAD sessions, COMSOL `mphserver`, and 42-style simulation work. The next low-risk step is to make those boundaries visible in backend configuration without changing runtime behavior.

This design adds normalized runtime provider metadata to `AppConfig`. The metadata lets the project describe local, container, fixed-pool, and future HPC-backed providers while the existing backend routes continue using current `whisper`, `cosyvoice`, and `tools` settings.

## Goals

- Add an optional `runtime` config block with normalized defaults.
- Preserve all existing config keys and runtime behavior.
- Make speech, session, COMSOL, and 42 resource pressure explicit through provider type, concurrency limits, and lease/session TTLs.
- Validate invalid provider names, modes, and resource numbers at config load time.
- Keep COMSOL HPC as a provider configuration boundary, not a compose service.

## Non-Goals

- Do not implement a runtime broker, scheduler adapter, lease registry, or session manager.
- Do not move `backend/cosyvoice3`, `backend/whisper_cpp`, or `backend/workflow_agents`.
- Do not change frontend API calls.
- Do not make Whisper or CosyVoice remote-service execution active yet.
- Do not remove current host launcher compatibility for FreeCAD, ParaView, or COMSOL.

## Config Shape

The backend should accept an optional block:

```json
{
  "runtime": {
    "speech": {
      "whisper": {
        "mode": "local",
        "serviceUrl": null,
        "maxConcurrency": 1
      },
      "cosyvoice": {
        "mode": "service",
        "serviceUrl": null,
        "maxConcurrency": 1
      }
    },
    "sessions": {
      "freecad": {
        "provider": "local-process",
        "maxPerUser": 1,
        "globalMax": 4,
        "idleTtlMs": 1800000
      },
      "paraview": {
        "provider": "local-process",
        "maxPerUser": 1,
        "globalMax": 4,
        "idleTtlMs": 1800000
      }
    },
    "comsol": {
      "provider": "local-process",
      "maxConcurrency": 1,
      "leaseTtlMs": 3600000,
      "fixedPool": {
        "endpoints": []
      },
      "hpcScheduler": {
        "scheduler": null,
        "submitCommand": null,
        "statusCommand": null,
        "cancelCommand": null,
        "endpointAccess": null
      }
    },
    "simulation": {
      "gnc42": {
        "provider": "local-process",
        "maxConcurrency": 1,
        "leaseTtlMs": 3600000
      }
    }
  }
}
```

## Defaults

- `runtime.speech.whisper.mode`: `local`, matching current whisper.cpp execution.
- `runtime.speech.cosyvoice.mode`: `service`, matching the current CosyVoice HTTP upstream pattern.
- Session providers default to `local-process`.
- COMSOL defaults to `local-process` with one lease.
- 42 simulation defaults to `local-process` with one lease.
- Concurrency, per-user limits, global limits, and TTLs must be positive integers.

## Backend Behavior

`loadConfig()` should return a normalized `runtime` object on every successful config load.

Existing route behavior remains unchanged:

- `/api/whisper/*` still uses `config.whisper`.
- `/api/cosyvoice/*` still uses `config.cosyvoice`.
- `/api/remote-tools/*` still uses `config.tools`.

The new `runtime` object is intentionally metadata for later broker/provider work.

## Validation

Config loading should reject:

- unknown speech mode values outside `local` and `service`
- unknown runtime provider values outside supported provider sets
- zero, negative, or non-numeric concurrency and TTL values
- non-array `fixedPool.endpoints`
- non-string endpoint entries after trimming
- unknown HPC endpoint access values outside `direct`, `ssh-tunnel`, and `reverse-tunnel`

## Testing

Add focused backend config tests:

- default runtime config is present when no `runtime` block is provided
- custom runtime provider values are normalized
- malformed runtime provider values fail config load with clear messages

Then run the existing backend and frontend build/test suites plus compose config validation.
