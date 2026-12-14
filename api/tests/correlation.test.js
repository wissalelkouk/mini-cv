import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("correlation ID", () => {
  it("renvoie l'identifiant fourni par le client", async () => {
    const res = await request(app).get("/api/health").set("x-correlation-id", "test-123");
    expect(res.headers["x-correlation-id"]).toBe("test-123");
  });

  it("en génère un quand il est absent", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-correlation-id"]).toMatch(/^[0-9a-f-]{36}$/);
  });
});
