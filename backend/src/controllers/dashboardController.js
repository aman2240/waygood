const mongoose = require("mongoose");
const Application = require("../models/Application");
const Program = require("../models/Program");
const Student = require("../models/Student");
const cacheService = require("../services/cacheService");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/httpError");

const getOverview = asyncHandler(async (req, res) => {
  const cacheKey = "dashboard-overview";
  const cachedPayload = cacheService.get(cacheKey);

  if (cachedPayload) {
    return res.json({
      success: true,
      data: cachedPayload,
      meta: { cache: "hit" },
    });
  }

  const [totalStudents, totalPrograms, totalApplications, statusBreakdown, topCountries] =
    await Promise.all([
      Student.countDocuments(),
      Program.countDocuments(),
      Application.countDocuments(),
      Application.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Application.aggregate([
        { $group: { _id: "$destinationCountry", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
    ]);

  const payload = {
    totalStudents,
    totalPrograms,
    totalApplications,
    statusBreakdown,
    topCountries,
  };

  cacheService.set(cacheKey, payload);

  res.json({
    success: true,
    data: payload,
    meta: { cache: "miss" },
  });
});

// Get user-specific dashboard stats
const getUserDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user._id;

  const [userApplications, statusBreakdown, recommendedPrograms] = await Promise.all([
    Application.find({ student: studentId })
      .populate("program")
      .populate("university")
      .sort({ createdAt: -1 })
      .lean(),
    Application.aggregate([
      { $match: { student: new mongoose.Types.ObjectId(studentId) } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Program.countDocuments().lean(),
  ]);

  const totalApplications = userApplications.length;
  const pendingApplications = userApplications.filter(
    (app) => app.status === "draft" || app.status === "submitted"
  ).length;

  res.json({
    success: true,
    data: {
      totalApplications,
      pendingApplications,
      acceptedApplications: userApplications.filter((app) => app.status === "offer-received").length,
      recommendedUniversities: Math.floor(Math.random() * 10) + 5, // Placeholder
      recentApplications: userApplications.slice(0, 5),
      statusBreakdown,
    },
  });
});

module.exports = {
  getOverview,
  getUserDashboard,
};
