import { describe, expect, it } from "vitest";
import { signSession, verifySession } from "@/lib/auth/token";

describe("session tokens", () => {
  it("round-trips a signed session", async () => {
    const token = await signSession({ userId: 7, name: "Sadia" });
    expect(await verifySession(token)).toEqual({ userId: 7, name: "Sadia" });
  });

  it("rejects tampered or missing tokens", async () => {
    const token = await signSession({ userId: 7, name: "Sadia" });
    const [h, p, s] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "1", name: "Admin" })).toString("base64url");
    expect(await verifySession(`${h}.${forged}.${s}`)).toBeNull();
    expect(await verifySession(`${h}.${p}.invalidsignature`)).toBeNull();
    expect(await verifySession(undefined)).toBeNull();
    expect(await verifySession("not-a-jwt")).toBeNull();
  });
});
