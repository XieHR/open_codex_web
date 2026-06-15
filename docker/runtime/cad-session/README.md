# CAD Session Runtime Profile

The `cad-session` profile describes stateful GUI/RPC sessions.

- FreeCAD RPC/noVNC should be owned by one user/workspace session.
- ParaView noVNC should be owned by one user/workspace session.
- Production deployments need session ownership, per-user caps, global caps, idle TTL, and cleanup.
