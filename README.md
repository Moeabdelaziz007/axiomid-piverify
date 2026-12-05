# AxiomID PiVerify (`axiomid-piverify`)

Cloudflare Worker (`axiomid-piverify`) serving `piverify.axiomid.app` with Cloudflare Workers AI chat/voice synthesis and WebCrypto Ed25519-signed W3C Verifiable Credential (`OpenIdentityPassport`) issuance backed by Cloudflare KV.

## What Exists in This Repository

| Module | Path | Purpose |
|---|---|---|
| **Worker Entrypoint** | [`src/index.ts`](./src/index.ts) | HTTP router with CORS headers for Pi Browser & AxiomID web client |
| **Pi SDK Bridge** | [`src/pi-sdk-bridge.ts`](./src/pi-sdk-bridge.ts) | Pi Network authentication & proof helper primitives |
| **KYA Passport Engine** | [`src/kya-passport-engine.ts`](./src/kya-passport-engine.ts) | W3C Verifiable Credential assembly & Ed25519 signing logic |
| **Worker Tests** | [`src/__tests__/worker.test.ts`](./src/__tests__/worker.test.ts) | Vitest test suite for worker endpoints |
| **Wrangler Config** | [`wrangler.jsonc`](./wrangler.jsonc) | Worker `axiomid-piverify`, route `piverify.axiomid.app/*`, bindings `AI` and `PASSPORTS` KV |

## Endpoints (`src/index.ts`)

| Method & Path | Backing Service | Description |
|---|---|---|
| `GET /` · `GET /health` | Worker JSON | Returns `{ status: "healthy", service: "axiomid-piverify", version: "1.0.0" }` |
| `POST /api/v1/chat` | Workers AI (`@cf/meta/llama-3.1-8b-instruct`) | Streaming SSE onboarding assistant response |
| `POST /api/v1/voice/stt` | Workers AI (`@cf/openai/whisper`) | Audio transcription from request body bytes |
| `POST /api/v1/voice/tts` | Workers AI (`@cf/myshell/melotts-english`) | Text-to-speech MPEG audio synthesis |
| `POST /api/v1/passport/issue` | WebCrypto `Ed25519` + `PASSPORTS` KV | Issues and signs an `OpenIdentityPassport` VC under `did:axiom:*` and persists to KV when bound |
| `GET /did:axiom:*` | `PASSPORTS` KV | Resolves a W3C DID document and stored `OpenIdentityPassport` VC when bound |

## Development & Verification

```bash
npm install
npm run dev        # wrangler dev local worker
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint check
npm test           # Vitest suite (src/__tests__/worker.test.ts)
npm run deploy     # wrangler deploy (requires Cloudflare authentication & PASSPORTS KV)
```

## Bindings (`wrangler.jsonc`)

- **`AI`**: Cloudflare Workers AI binding (`@cf/meta/llama-3.1-8b-instruct`, `@cf/openai/whisper`, `@cf/myshell/melotts-english`)
- **`PASSPORTS`**: Cloudflare KV namespace for signed passport credentials

## License

MIT — see [`LICENSE`](./LICENSE). Part of [PAI Universe (`pai-list`)](https://github.com/pai-list).
