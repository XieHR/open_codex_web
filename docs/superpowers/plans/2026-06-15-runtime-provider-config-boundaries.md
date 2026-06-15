# Runtime Provider Config Boundaries Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add normalized runtime provider metadata to backend config without changing existing runtime behavior.

**Architecture:** Extend `AppConfig` with a `runtime` block loaded from optional JSON config. Keep existing `whisper`, `cosyvoice`, and `tools` keys as the active behavior path while `runtime` records provider mode, concurrency, session caps, leases, and future HPC metadata.

**Tech Stack:** TypeScript, Node test runner, JSON config, Markdown docs.

---

## File Structure

- Modify `backend/tests/unit/config.test.ts`: add failing tests for runtime defaults, runtime normalization, and malformed runtime config.
- Modify `backend/src/config.ts`: add runtime types and normalization helpers.
- Modify `backend/tests/helpers/testConfig.ts`: add normalized test defaults for `AppConfig.runtime`.
- Modify `config.example.json`: add a safe `runtime` block.
- Modify `docs/architecture/backend-boundaries.md`: mention executable config boundary.
- Modify `docs/architecture/runtime-resource-model.md`: reference `runtime` config metadata.
- Modify `docs/architecture/comsol-mphserver-providers.md`: reference `runtime.comsol`.

## Task 1: Runtime Config Tests

**Files:**
- Modify: `backend/tests/unit/config.test.ts`

- [ ] **Step 1: Add default runtime config assertion**

Add assertions to `loads the project config with normalized defaults`:

```ts
assert.equal(config.runtime.speech.whisper.mode, "local")
assert.equal(config.runtime.speech.cosyvoice.mode, "service")
assert.equal(config.runtime.comsol.provider, "local-process")
assert.equal(config.runtime.comsol.maxConcurrency, 1)
assert.equal(config.runtime.sessions.freecad.maxPerUser, 1)
assert.equal(config.runtime.simulation.gnc42.provider, "local-process")
```

- [ ] **Step 2: Add custom runtime normalization test**

Add a test that loads `minimalConfig({ runtime: ... })` and asserts:

```ts
assert.equal(config.runtime.speech.whisper.mode, "service")
assert.equal(config.runtime.speech.whisper.serviceUrl, "http://127.0.0.1:7001")
assert.equal(config.runtime.speech.whisper.maxConcurrency, 2)
assert.equal(config.runtime.speech.cosyvoice.mode, "service")
assert.equal(config.runtime.sessions.freecad.provider, "container")
assert.equal(config.runtime.sessions.freecad.globalMax, 8)
assert.equal(config.runtime.comsol.provider, "hpc-scheduler")
assert.equal(config.runtime.comsol.hpcScheduler.scheduler, "slurm")
assert.equal(config.runtime.comsol.hpcScheduler.endpointAccess, "ssh-tunnel")
assert.deepEqual(config.runtime.comsol.fixedPool.endpoints, ["mph-a:2036", "mph-b:2036"])
assert.equal(config.runtime.simulation.gnc42.provider, "fixed-pool")
```

- [ ] **Step 3: Add malformed runtime cases**

Extend malformed config cases with:

```ts
[minimalConfig({ runtime: { speech: { whisper: { mode: "remote" } } } }), /runtime\.speech\.whisper\.mode 必须是以下值之一/u],
[minimalConfig({ runtime: { speech: { whisper: { maxConcurrency: 0 } } } }), /runtime\.speech\.whisper\.maxConcurrency 必须是正整数/u],
[minimalConfig({ runtime: { sessions: { freecad: { provider: "hpc-scheduler" } } } }), /runtime\.sessions\.freecad\.provider 必须是以下值之一/u],
[minimalConfig({ runtime: { comsol: { provider: "bad-provider" } } }), /runtime\.comsol\.provider 必须是以下值之一/u],
[minimalConfig({ runtime: { comsol: { fixedPool: { endpoints: "mph-a:2036" } } } }), /runtime\.comsol\.fixedPool\.endpoints 必须是字符串数组/u],
[minimalConfig({ runtime: { comsol: { hpcScheduler: { endpointAccess: "vpn" } } } }), /runtime\.comsol\.hpcScheduler\.endpointAccess 必须是以下值之一/u],
```

- [ ] **Step 4: Run focused test and verify RED**

Run:

```bash
cd backend
npm test -- tests/unit/config.test.ts
```

Expected: FAIL because `config.runtime` does not exist yet.

## Task 2: Runtime Config Implementation

**Files:**
- Modify: `backend/src/config.ts`
- Modify: `backend/tests/helpers/testConfig.ts`

- [ ] **Step 1: Add runtime config types**

Add union types for speech modes and provider values, then add `runtime` to `AppConfig`.

- [ ] **Step 2: Add parser helpers**

Add helpers for optional object records and optional string arrays. Reuse `optionalEnum`, `optionalString`, and `positiveInteger`.

- [ ] **Step 3: Implement runtime normalization**

Add a `normalizeRuntimeConfig(cfg.runtime)` function that returns defaults plus normalized user values.

- [ ] **Step 4: Add runtime to `loadConfig()` return value**

Set:

```ts
runtime: normalizeRuntimeConfig(cfg.runtime)
```

- [ ] **Step 5: Update test helper default config**

Add the same normalized runtime defaults to `createTestConfig()`, and merge nested runtime override objects.

- [ ] **Step 6: Run focused test and verify GREEN**

Run:

```bash
cd backend
npm test -- tests/unit/config.test.ts
```

Expected: PASS.

## Task 3: Examples And Docs

**Files:**
- Modify: `config.example.json`
- Modify: `docs/architecture/backend-boundaries.md`
- Modify: `docs/architecture/runtime-resource-model.md`
- Modify: `docs/architecture/comsol-mphserver-providers.md`

- [ ] **Step 1: Add safe runtime block to config example**

Add the normalized `runtime` block from the spec after `tools`.

- [ ] **Step 2: Update architecture docs**

Mention that `runtime` now captures provider metadata, while behavior still uses existing compatibility keys until broker work lands.

## Task 4: Verification And Commit

**Files:**
- All changed files

- [ ] **Step 1: Run backend build**

Run:

```bash
cd backend
npm run build
```

- [ ] **Step 2: Run backend tests**

Run with temporary root config if needed:

```bash
temp=0; if [ ! -f config.json ]; then cp config.example.json config.json; temp=1; fi; (cd backend && npm test); rc=$?; if [ "$temp" = 1 ]; then rm -f config.json; fi; exit $rc
```

- [ ] **Step 3: Run frontend build and tests**

Run:

```bash
cd frontend
npm run build
NODE_OPTIONS=--no-experimental-webstorage npm test -- --run
```

- [ ] **Step 4: Validate compose config**

Run:

```bash
docker compose -f compose.yaml config >/tmp/ocw-compose-app.yaml
docker compose -f compose.yaml -f compose.runtime.yaml config >/tmp/ocw-compose-runtime.yaml
```

- [ ] **Step 5: Commit changes**

Run:

```bash
git add backend/src/config.ts backend/tests/helpers/testConfig.ts backend/tests/unit/config.test.ts config.example.json docs/architecture docs/superpowers/specs/2026-06-15-runtime-provider-config-boundaries-design.md docs/superpowers/plans/2026-06-15-runtime-provider-config-boundaries.md
git commit -m "feat: add runtime provider config boundaries"
```
