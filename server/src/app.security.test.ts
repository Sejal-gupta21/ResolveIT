import request from "supertest";

import { createApp } from "./app";

describe("application security headers and CORS", () => {
  const originalVercel = process.env.VERCEL;

  beforeAll(() => {
    process.env.CLIENT_ORIGIN = "http://127.0.0.1:5175";
  });

  afterAll(() => {
    if (originalVercel === undefined) {
      delete process.env.VERCEL;
    } else {
      process.env.VERCEL = originalVercel;
    }
  });

  it("trusts one proxy hop on Vercel for client IP rate limiting", () => {
    process.env.VERCEL = "1";
    expect(createApp().get("trust proxy")).toBe(1);
  });

  it("does not trust forwarded headers outside Vercel", () => {
    delete process.env.VERCEL;
    expect(createApp().get("trust proxy")).toBe(false);
  });

  it("allows the configured origin", async () => {
    const response = await request(createApp())
      .get("/api/health")
      .set("Origin", "http://127.0.0.1:5175");
    expect(response.status).toBe(200);
    expect(response.headers["access-control-allow-origin"]).toBe(
      "http://127.0.0.1:5175",
    );
  });

  it("rejects an unconfigured origin", async () => {
    const response = await request(createApp())
      .get("/api/health")
      .set("Origin", "https://untrusted.example");
    expect(response.status).toBe(200);
    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("adds Helmet security headers", async () => {
    const response = await request(createApp())
      .get("/api/health")
      .set("Origin", "http://127.0.0.1:5175");
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });
});
