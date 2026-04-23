const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const env = require("../config/env");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/httpError");

const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, role, targetCountries, interestedFields, preferredIntake, maxBudgetUsd, englishTest } = req.body;

  if (!fullName || !email || !password) {
    throw new HttpError(400, "Full name, email, and password are required.");
  }

  if (password.length < 8) {
    throw new HttpError(400, "Password must be at least 8 characters long.");
  }

  const existingStudent = await Student.findOne({ email: email.toLowerCase() });
  if (existingStudent) {
    throw new HttpError(409, "Email already registered.");
  }

  const student = await Student.create({
    fullName,
    email,
    password,
    role: role || "student",
    targetCountries: targetCountries || [],
    interestedFields: interestedFields || [],
    preferredIntake,
    maxBudgetUsd,
    englishTest,
  });

  const token = jwt.sign(
    { sub: student._id, role: student.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  res.status(201).json({
    success: true,
    data: {
      user: {
        id: student._id,
        fullName: student.fullName,
        email: student.email,
        role: student.role,
      },
      token,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new HttpError(400, "Email and password are required.");
  }

  const student = await Student.findOne({ email: email.toLowerCase() });
  if (!student) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const isPasswordValid = await student.comparePassword(password);
  if (!isPasswordValid) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const token = jwt.sign(
    { sub: student._id, role: student.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  res.json({
    success: true,
    data: {
      user: {
        id: student._id,
        fullName: student.fullName,
        email: student.email,
        role: student.role,
      },
      token,
    },
  });
});

const me = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.user._id).select("-password");

  if (!student) {
    throw new HttpError(404, "User not found.");
  }

  res.json({
    success: true,
    data: student,
  });
});

module.exports = {
  register,
  login,
  me,
};
