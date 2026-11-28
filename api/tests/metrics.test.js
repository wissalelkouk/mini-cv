import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("métriques Prometheus", () => {
  it("GET /metrics -> 200 au format Prometheus", async () => {
    await request(app).get("/api/health");
    const res = await request(app).get("/metrics");
    expect(res.status).toBe(200);
    expect(res.text).toContain("http_requests_total");
    expect(res.text).toContain("http_request_duration_seconds");
  });

  it("compte les erreurs 404", async () => {
    await request(app).get("/api/inexistant");
    const res = await request(app).get("/metrics");
    expect(res.text).toContain("http_errors_total");
  });
});
