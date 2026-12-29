const request = require("supertest");
const app = require("../src/app");
const Course = require("../src/models/courseModel");

describe("CourseHub API & Schema Tests", () => {
  test("GET /api/health responds with 200 and status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  test("GET / serves CourseHub Studio dashboard HTML", async () => {
    const res = await request(app).get("/");
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain("CourseHub Studio");
  });

  test("GET /api/courses/:id rejects malformed MongoDB IDs with 400", async () => {
    const res = await request(app).get("/api/courses/invalid-id-123");
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  test("Unknown paths return 404 JSON error", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty("error");
  });

  test("Course schema defaults enrolledStudents to 0 and rejects missing fields", async () => {
    const valid = new Course({
      title: "Cloud Deployment with Docker",
      description: "Package and ship Node.js apps with Docker & Railway.",
      instructorName: "Omar Khaled",
      price: 39.99,
      category: "DevOps & Cloud",
    });

    expect(valid.enrolledStudents).toBe(0);
    await expect(valid.validate()).resolves.toBeUndefined();

    const invalid = new Course({ title: "Missing Required Fields" });
    await expect(invalid.validate()).rejects.toThrow();
  });
});
