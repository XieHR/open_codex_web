# Simulation Pool Runtime Profile

The `simulation-pool` profile describes queued or leased simulation resources.

- COMSOL should be accessed through a provider contract.
- 42 build/run can be local for development and pooled for shared deployments.
- Heavy jobs need queue limits, lease heartbeat, failure cleanup, and result collection.
