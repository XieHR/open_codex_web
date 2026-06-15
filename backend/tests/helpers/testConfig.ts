import path from "node:path"
import type { AppConfig } from "../../src/config.js"

export function createTestConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  const dataRoot = path.resolve(process.cwd(), "..", "data", "input_data")
  const tmpRoot = process.env.CODEX_WEB_TEST_ROOT
    ? path.resolve(process.env.CODEX_WEB_TEST_ROOT)
    : path.resolve(process.cwd(), "..", "..", "tmp", `open-codex-web-tests-${process.pid}`)

  const config: AppConfig = {
    auth: {
      cookieName: "codex_user_id",
      devUserId: "default",
      enabled: false,
      headerName: "x-codex-user-id",
      usersDir: path.join(tmpRoot, "users"),
    },
    codex: {
      approvalPolicy: "never",
      modelReasoningEffort: "medium",
      sandboxMode: "workspace-write",
      sandboxWorkspaceWriteNetworkAccess: false,
      skipGitRepoCheck: true,
    },
    cosyvoice: {
      apiUrl: null,
      promptText: null,
      promptWav: null,
      root: null,
      streamCacheMaxItems: 64,
      streamCacheTtlMs: 600000,
      ttsMaxTextLength: 5000,
    },
    frontend: {
      host: "127.0.0.1",
      httpsPort: 5174,
      port: 5173,
      publicHost: null,
      strictPort: true,
    },
    logging: {
      alsoStdout: false,
      file: path.join(tmpRoot, "logs", "test.log"),
      level: "error",
    },
    openai: {
      apiKey: "test-api-key",
      baseUrl: "http://127.0.0.1:9",
      model: "test-model",
      modelProvider: null,
      modelProviderName: null,
      supportsWebsockets: null,
      wireApi: null,
    },
    chatModel: {
      apiKey: "test-chat-api-key",
      approvalPolicy: "never",
      baseUrl: "http://127.0.0.1:9",
      model: "test-chat-model",
      modelReasoningEffort: "medium",
      sandboxMode: "read-only",
      skipGitRepoCheck: true,
    },
    server: {
      corsOrigin: "http://localhost:5173",
      host: "127.0.0.1",
      port: 0,
    },
    runtime: {
      speech: {
        whisper: {
          maxConcurrency: 1,
          mode: "local",
          serviceUrl: null,
        },
        cosyvoice: {
          maxConcurrency: 1,
          mode: "service",
          serviceUrl: null,
        },
      },
      sessions: {
        freecad: {
          globalMax: 4,
          idleTtlMs: 1000 * 60 * 30,
          maxPerUser: 1,
          provider: "local-process",
        },
        paraview: {
          globalMax: 4,
          idleTtlMs: 1000 * 60 * 30,
          maxPerUser: 1,
          provider: "local-process",
        },
      },
      comsol: {
        fixedPool: {
          endpoints: [],
        },
        hpcScheduler: {
          cancelCommand: null,
          endpointAccess: null,
          scheduler: null,
          statusCommand: null,
          submitCommand: null,
        },
        leaseTtlMs: 1000 * 60 * 60,
        maxConcurrency: 1,
        provider: "local-process",
      },
      simulation: {
        gnc42: {
          leaseTtlMs: 1000 * 60 * 60,
          maxConcurrency: 1,
          provider: "local-process",
        },
      },
    },
    tools: {
      remoteDesktopLauncher: "/bin/true",
      cad: {
        bin: null,
        displayNum: "2",
        launcher: "/bin/true",
        noVncPort: 6081,
        vncPort: 5902,
      },
      comsol: {
        displayNum: "3",
        launcher: "/bin/true",
        noVncPort: 6082,
        sudo: "sudo",
        vncPort: 5903,
      },
      gnc: {
        url: null,
      },
      paraview: {
        displayNum: "4",
        launcher: "/bin/true",
        noVncPort: 6083,
        vncPort: 5904,
      },
    },
    whisper: {
      bin: null,
      cudaVisibleDevices: null,
      defaultLanguage: null,
      ffmpegBin: null,
      modelPath: null,
    },
    workspace: {
      filePreviewMaxBytes: 1024 * 1024,
      filesystemGroup: "test",
      rpcHost: "127.0.0.1",
      rpcPort: 65535,
      templateDir: dataRoot,
      textChunkBytes: 512 * 1024,
      textChunkMaxBytes: 1024 * 1024,
      textFileMaxBytes: 8 * 1024 * 1024,
      usersRoot: path.join(tmpRoot, "users"),
    },
  }

  return {
    ...config,
    ...overrides,
    auth: { ...config.auth, ...overrides.auth },
    codex: { ...config.codex, ...overrides.codex },
    cosyvoice: { ...config.cosyvoice, ...overrides.cosyvoice },
    frontend: { ...config.frontend, ...overrides.frontend },
    logging: { ...config.logging, ...overrides.logging },
    openai: { ...config.openai, ...overrides.openai },
    chatModel: { ...config.chatModel, ...overrides.chatModel },
    runtime: {
      ...config.runtime,
      ...overrides.runtime,
      speech: {
        ...config.runtime.speech,
        ...overrides.runtime?.speech,
        whisper: { ...config.runtime.speech.whisper, ...overrides.runtime?.speech?.whisper },
        cosyvoice: { ...config.runtime.speech.cosyvoice, ...overrides.runtime?.speech?.cosyvoice },
      },
      sessions: {
        ...config.runtime.sessions,
        ...overrides.runtime?.sessions,
        freecad: { ...config.runtime.sessions.freecad, ...overrides.runtime?.sessions?.freecad },
        paraview: { ...config.runtime.sessions.paraview, ...overrides.runtime?.sessions?.paraview },
      },
      comsol: {
        ...config.runtime.comsol,
        ...overrides.runtime?.comsol,
        fixedPool: { ...config.runtime.comsol.fixedPool, ...overrides.runtime?.comsol?.fixedPool },
        hpcScheduler: { ...config.runtime.comsol.hpcScheduler, ...overrides.runtime?.comsol?.hpcScheduler },
      },
      simulation: {
        ...config.runtime.simulation,
        ...overrides.runtime?.simulation,
        gnc42: { ...config.runtime.simulation.gnc42, ...overrides.runtime?.simulation?.gnc42 },
      },
    },
    server: { ...config.server, ...overrides.server },
    tools: {
      ...config.tools,
      ...overrides.tools,
      cad: { ...config.tools.cad, ...overrides.tools?.cad },
      comsol: { ...config.tools.comsol, ...overrides.tools?.comsol },
      gnc: { ...config.tools.gnc, ...overrides.tools?.gnc },
      paraview: { ...config.tools.paraview, ...overrides.tools?.paraview },
    },
    whisper: { ...config.whisper, ...overrides.whisper },
    workspace: { ...config.workspace, ...overrides.workspace },
  }
}
