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
