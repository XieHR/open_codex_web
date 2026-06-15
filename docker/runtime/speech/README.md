# Speech Runtime Profile

The `speech` profile groups optional shared workers for STT and TTS.

- Whisper: binary/model/runtime provider for `/api/whisper/*`
- CosyVoice: service/model/runtime provider for `/api/cosyvoice/*`

The backend remains the product API owner. Workers should expose health checks, model/cache volumes, GPU/CPU affinity, and max concurrency limits.
