import { describe, expect, it } from "vitest";
import { missingCenterKeys, readCredentials, CenterConfigError } from "./center-env.js";

describe("center env", () => {
  it("names the missing hybrid keys and ignores CF_STOREID", () => {
    expect(missingCenterKeys({ CF_STOREID: "store" })).toEqual([
      "HYBRID_DB_API_URL",
      "HYBRID_DB_CLIENT_ID",
      "HYBRID_DB_SECRET",
    ]);
  });

  it("accepts DOCIFY aliases and defaults the blob base to the worker /r2 path", () => {
    const credentials = readCredentials({
      DOCIFY_API_URL: "https://docify-db-api.example.workers.dev/",
      DOCIFY_ACCESS_CLIENT_ID: "client",
      DOCIFY_ACCESS_CLIENT_SECRET: "secret",
    });
    expect(credentials.apiUrl).toBe("https://docify-db-api.example.workers.dev");
    expect(credentials.bucketUrl).toBe("https://docify-db-api.example.workers.dev/r2");
    expect(credentials.clientSecret).toBe("secret");
  });

  it("throws without embedding secret values in the message", () => {
    expect(() => readCredentials({ HYBRID_DB_SECRET: "super-secret" })).toThrow(CenterConfigError);
    try {
      readCredentials({ HYBRID_DB_SECRET: "super-secret" });
    } catch (error) {
      expect(String(error)).not.toContain("super-secret");
    }
  });
});
