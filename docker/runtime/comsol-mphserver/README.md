# COMSOL mphserver Runtime

COMSOL `mphserver` is a provider-backed runtime, not a normal app dependency.

Supported provider directions:

- `local-process`
- `container`
- `fixed-pool`
- `hpc-scheduler`

HPC deployment should be implemented through a runtime broker and scheduler adapter. Do not assume compute node ports are directly reachable.
