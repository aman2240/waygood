const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const Application = require("../src/models/Application");
const Student = require("../src/models/Student");
const Program = require("../src/models/Program");
const University = require("../src/models/University");
const env = require("../src/config/env");

describe("Application Workflow API", () => {
  let testStudent;
  let testUniversity;
  let testProgram;
  let authToken;

  beforeAll(async () => {
    await mongoose.connect(env.mongoUri);

    // Create test data
    testStudent = await Student.create({
      fullName: "Application Test Student",
      email: "app.test@example.com",
      password: "TestPass123!",
      targetCountries: ["Canada"],
      interestedFields: ["Computer Science"],
      maxBudgetUsd: 30000,
    });

    // Generate auth token for the test student
    authToken = jwt.sign(
      { sub: testStudent._id, role: testStudent.role },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    testUniversity = await University.create({
      name: "Test University",
      country: "Canada",
      city: "Toronto",
      partnerType: "direct",
    });

    testProgram = await Program.create({
      university: testUniversity._id,
      universityName: testUniversity.name,
      country: testUniversity.country,
      city: testUniversity.city,
      title: "Master of Computer Science",
      field: "Computer Science",
      degreeLevel: "master",
      tuitionFeeUsd: 25000,
      intakes: ["Fall 2024", "Spring 2025"],
      minimumIelts: 6.5,
    });
  });

  afterAll(async () => {
    await Application.deleteMany({ student: testStudent._id });
    await Program.deleteOne({ _id: testProgram._id });
    await University.deleteOne({ _id: testUniversity._id });
    await Student.deleteOne({ _id: testStudent._id });
    await mongoose.connection.close();
  });

  describe("POST /api/applications", () => {
    it("should create a new application successfully", async () => {
      const response = await request(app)
        .post("/api/applications")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          programId: testProgram._id.toString(),
          universityId: testUniversity._id.toString(),
          destinationCountry: "Canada",
          intake: "Fall 2024",
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe("draft");
      expect(response.body.data.timeline).toHaveLength(1);
      expect(response.body.data.timeline[0].status).toBe("draft");
    });

    it("should prevent duplicate applications", async () => {
      // First application
      await request(app)
        .post("/api/applications")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          programId: testProgram._id.toString(),
          universityId: testUniversity._id.toString(),
          destinationCountry: "Canada",
          intake: "Spring 2025",
        });

      // Duplicate application
      const response = await request(app)
        .post("/api/applications")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          programId: testProgram._id.toString(),
          universityId: testUniversity._id.toString(),
          destinationCountry: "Canada",
          intake: "Spring 2025",
        });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });

    it("should reject application with missing required fields", async () => {
      const response = await request(app)
        .post("/api/applications")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          programId: testProgram._id.toString(),
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("should reject unauthenticated requests", async () => {
      const response = await request(app).post("/api/applications").send({
        programId: testProgram._id.toString(),
        universityId: testUniversity._id.toString(),
        destinationCountry: "Canada",
        intake: "Fall 2024",
      });

      expect(response.status).toBe(401);
    });
  });

  describe("GET /api/applications", () => {
    it("should fetch user's applications", async () => {
      const response = await request(app)
        .get("/api/applications")
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it("should reject unauthenticated requests", async () => {
      const response = await request(app).get("/api/applications");

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /api/applications/:id/status", () => {
    let testApplication;

    beforeEach(async () => {
      // Create a fresh application for each test
      testApplication = await Application.create({
        student: testStudent._id,
        program: testProgram._id,
        university: testUniversity._id,
        destinationCountry: "Canada",
        intake: "Fall 2025",
        status: "draft",
      });
    });

    afterEach(async () => {
      await Application.deleteOne({ _id: testApplication._id });
    });

    it("should update application status with valid transition", async () => {
      const response = await request(app)
        .patch(`/api/applications/${testApplication._id}/status`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          status: "submitted",
          note: "Application submitted by student",
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe("submitted");
      expect(response.body.data.timeline).toHaveLength(2);
      expect(response.body.data.timeline[1].status).toBe("submitted");
      expect(response.body.data.timeline[1].note).toBe(
        "Application submitted by student"
      );
    });

    it("should reject invalid status transition", async () => {
      const response = await request(app)
        .patch(`/api/applications/${testApplication._id}/status`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          status: "enrolled",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("Invalid status transition");
    });

    it("should follow complete workflow: draft -> submitted -> under-review -> offer-received", async () => {
      // draft -> submitted
      let response = await request(app)
        .patch(`/api/applications/${testApplication._id}/status`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ status: "submitted" });
      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("submitted");

      // submitted -> under-review
      response = await request(app)
        .patch(`/api/applications/${testApplication._id}/status`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ status: "under-review" });
      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("under-review");

      // under-review -> offer-received
      response = await request(app)
        .patch(`/api/applications/${testApplication._id}/status`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ status: "offer-received" });
      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("offer-received");
      expect(response.body.data.timeline).toHaveLength(4);
    });

    it("should handle rejection at any stage", async () => {
      // Move to submitted
      await request(app)
        .patch(`/api/applications/${testApplication._id}/status`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ status: "submitted" });

      // Reject from submitted
      const response = await request(app)
        .patch(`/api/applications/${testApplication._id}/status`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          status: "rejected",
          note: "Does not meet requirements",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe("rejected");
      expect(response.body.data.timeline[2].note).toBe(
        "Does not meet requirements"
      );
    });

    it("should reject status update for non-existent application", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .patch(`/api/applications/${fakeId}/status`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({ status: "submitted" });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});

