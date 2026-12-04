import { describe, it, expect } from "vitest";
import worker, { type EnvBindings } from "../index";

describe("axiomid-piverify Worker", () => {
  it("handles health check endpoint", async () => {
    const req = new Request("https://piverify.axiomid.app/health");
    const res = await worker.fetch(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as { status: string; service: string };
    expect(json.status).toBe("healthy");
    expect(json.service).toBe("axiomid-piverify");
  });

  it("issues an Ed25519-signed passport and resolves its DID", async () => {
    const store = new Map<string, string>();
    const env: EnvBindings = {
      PASSPORTS: {
        get: async (k) => store.get(k) ?? null,
        put: async (k, v) => {
          store.set(k, v);
        },
      },
    };

    const issueReq = new Request("https://piverify.axiomid.app/api/v1/passport/issue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "Pioneer710", piUid: "pi-uid-710" }),
    });
    const issueRes = await worker.fetch(issueReq, env);
    expect(issueRes.status).toBe(200);
    const issued = (await issueRes.json()) as {
      success: boolean;
      did: string;
      passport: { proof: { proofValue: string } };
    };
    expect(issued.success).toBe(true);
    expect(issued.did).toBe("did:axiom:pi-uid-710");
    expect(issued.passport.proof.proofValue.length).toBeGreaterThan(10);

    const resolveReq = new Request("https://piverify.axiomid.app/did:axiom:pi-uid-710");
    const resolveRes = await worker.fetch(resolveReq, env);
    expect(resolveRes.status).toBe(200);
    const resolved = (await resolveRes.json()) as { id: string; passport: { credentialSubject: { username: string } } };
    expect(resolved.id).toBe("did:axiom:pi-uid-710");
    expect(resolved.passport.credentialSubject.username).toBe("Pioneer710");
  });
});
