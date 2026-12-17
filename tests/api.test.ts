import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app";
import { env } from "../src/config/env";
import * as auth from "../src/services/auth.service";
import * as items from "../src/services/items.service";

jest.mock("../src/services/auth.service", () => ({
  login: jest.fn(),
  me: jest.fn(),
}));
jest.mock("../src/services/items.service", () => ({ updateClaim: jest.fn() }));

const token = (role: "student" | "lecturer" | "admin") =>
  jwt.sign({ email: `${role}@rp-demo.test`, role }, env.JWT_SECRET, {
    subject: "1",
  });

describe("API auth and lost-and-found review", () => {
  it("logs in and returns the token and profile", async () => {
    jest.mocked(auth.login).mockResolvedValue({
      token: "demo.jwt.token",
      user: { id: 1, role: "student" },
    } as never);
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "student@rp-demo.test", password: "Student123!" });
    expect(response.status).toBe(200);
    expect(response.body.data.token).toBe("demo.jwt.token");
  });

  it("forbids a student from creating a course", async () => {
    const response = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${token("student")}`)
      .send({ code: "ITLAD701", name: "API Development", lecturer_id: 2 });
    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("FORBIDDEN");
  });

  it("allows an admin claim approval request", async () => {
    jest
      .mocked(items.updateClaim)
      .mockResolvedValue({ id: 8, status: "approved" } as never);
    const response = await request(app)
      .patch("/api/claims/8/status")
      .set("Authorization", `Bearer ${token("admin")}`)
      .send({ status: "approved" });
    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("approved");
    expect(items.updateClaim).toHaveBeenCalledWith(8, 1, "approved");
  });
});
