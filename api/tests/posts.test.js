import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, startMemoryMongo, stopMemoryMongo } from "./testUtils.js";

let app;
let agent;

async function registerAndLogin(username) {
  await agent.post("/auth/register").send({ username, password: "password123" });
  const loginRes = await agent
    .post("/auth/login")
    .send({ username, password: "password123" });
  return loginRes.body.accessToken;
}

beforeAll(async () => {
  const uri = await startMemoryMongo();
  app = await buildApp({ databaseUrl: uri });
  agent = request.agent(app);
});

afterAll(async () => {
  await stopMemoryMongo();
});

describe("posts", () => {
  it("requires auth for creating a post", async () => {
    const res = await agent.post("/posts").send({
      title: "t",
      summary: "s",
      content: "c",
    });
    expect(res.status).toBe(401);
  });

  it("allows authenticated user to create, update, delete own post", async () => {
    const accessToken = await registerAndLogin("bob");

    const createRes = await agent
      .post("/posts")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "Hello", summary: "Sum", content: "Body" });
    expect(createRes.status).toBe(201);
    const postId = createRes.body._id;

    const updateRes = await agent
      .put(`/posts/${postId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "Hello2", summary: "Sum2", content: "Body2" });
    expect(updateRes.status).toBe(200);

    const deleteRes = await agent
      .delete(`/posts/${postId}`)
      .set("Authorization", `Bearer ${accessToken}`);
    expect(deleteRes.status).toBe(204);
  });
});

