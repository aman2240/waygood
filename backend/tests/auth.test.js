const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");
const Student = require("../src/models/Student");
const env = require("../src/config/env");

describe("Authentication API", () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(env.mongoUri);
  });

  afterAll(async () => {
    // Clean up and close connection
    await Student.deleteMany({ email: /test.*@example\.com/ });
    await mongoose.connection.close();
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          fullName: "Test User",
          email: "test.register@example.com",
          password: "SecurePass123!",
          role: "student",
          targetCountries: ["Canada"],
          interestedFields: ["Computer Science"],
          maxBudgetUsd: 30000,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe("test.register@example.com");
      expect(response.body.data.token).toBeDefined();
    });

    it("should reject registration with duplicate email", async () => {
      // First registration
      await request(app).post("/api/auth/register").send({
        fullName: "Test User",
        email: "test.duplicate@example.com",
        password: "SecurePass123!",
      });

      // Duplicate registration
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          fullName: "Another User",
          email: "test.duplicate@example.com",
          password: "AnotherPass123!",
        });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });

    it("should reject registration with short password", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          fullName: "Test User",
          email: "test.short@example.com",
          password: "short",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("should reject registration with missing required fields", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          email: "test.missing@example.com",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeAll(async () => {
      // Create a test user for login tests
      await request(app).post("/api/auth/register").send({
        fullName: "Login Test User",
        email: "test.login@example.com",
        password: "LoginPass123!",
      });
    });

    it("should login successfully with correct credentials", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "test.login@example.com",
        password: "LoginPass123!",
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe("test.login@example.com");
      expect(response.body.data.token).toBeDefined();
    });

    it("should reject login with incorrect password", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "test.login@example.com",
        password: "WrongPassword123!",
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("should reject login with non-existent email", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "nonexistent@example.com",
        password: "SomePassword123!",
      });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("should reject login with missing credentials", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "test.login@example.com",
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/auth/me", () => {
    let authToken;

    beforeAll(async () => {
      // Register and login to get token
      const response = await request(app).post("/api/auth/register").send({
        fullName: "Me Test User",
        email: "test.me@example.com",
        password: "MePass123!",
      });
      authToken = response.body.data.token;
    });

    it("should return user profile with valid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe("test.me@example.com");
      expect(response.body.data.password).toBeUndefined();
    });

    it("should reject request without token", async () => {
      const response = await request(app).get("/api/auth/me");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("should reject request with invalid token", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid-token");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});
