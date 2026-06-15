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
