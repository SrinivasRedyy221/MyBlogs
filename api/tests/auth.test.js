import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, startMemoryMongo, stopMemoryMongo } from "./testUtils.js";

let app;
let agent;

beforeAll(async () => {
  const uri = await startMemoryMongo();
  app = await buildApp({ databaseUrl: uri });
  agent = request.agent(app);
});

afterAll(async () => {
  await stopMemoryMongo();
});

describe("auth", () => {
  it("registers a user", async () => {
    const res = await agent
      .post("/auth/register")
      .send({ username: "alice", password: "password123" });
    expect(res.status).toBe(201);
    expect(res.body.user.username).toBe("alice");
  });

  it("rejects invalid credentials with 401", async () => {
    const res = await agent
      .post("/auth/login")
      .send({ username: "alice", password: "wrong" });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toMatch(/invalid username or password/i);
  });

  it("logs in and sets refresh cookie", async () => {
    const res = await agent
      .post("/auth/login")
      .send({ username: "alice", password: "password123" });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.headers["set-cookie"]?.join(";") || "").toMatch(/refreshToken=/);
  });

  it("refreshes access token using cookie", async () => {
    const res = await agent.post("/auth/refresh").send();
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.user.username).toBe("alice");
  });

  it("logs out and clears refresh session", async () => {
    const res = await agent.post("/auth/logout").send();
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const refreshRes = await agent.post("/auth/refresh").send();
    expect(refreshRes.status).toBe(401);
  });
});

