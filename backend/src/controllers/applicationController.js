const Application = require("../models/Application");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/httpError");

const listApplications = asyncHandler(async (req, res) => {
  const {
    status,
    destinationCountry,
    intake,
    sortBy = "recent",
    page = 1,
    limit = 10,
  } = req.query;

  const filters = { student: req.user._id };

  if (status) {
    filters.status = status;
  }

  if (destinationCountry) {
    filters.destinationCountry = destinationCountry;
  }

  if (intake) {
    filters.intake = intake;
  }

  const pageNumber = Math.max(Number(page), 1);
  const pageSize = Math.min(Math.max(Number(limit), 1), 50);

  const sortMap = {
    recent: { createdAt: -1 },
    oldest: { createdAt: 1 },
    statusAsc: { status: 1 },
    statusDesc: { status: -1 },
  };

  const [applications, total] = await Promise.all([
    Application.find(filters)
      .populate("student", "fullName email role")
      .populate("program", "title degreeLevel tuitionFeeUsd field")
      .populate("university", "name country city qsRanking")
      .sort(sortMap[sortBy] || sortMap.recent)
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    Application.countDocuments(filters),
  ]);

  res.json({
    success: true,
    data: applications,
    meta: {
      page: pageNumber,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  });
});

const createApplication = asyncHandler(async (req, res) => {
  const { programId, universityId, destinationCountry, intake } = req.body;
  const studentId = req.user._id;

  if (!programId || !universityId || !destinationCountry || !intake) {
    throw new HttpError(400, "Program, university, destination country, and intake are required.");
  }

  // Check for duplicate application
  const existingApplication = await Application.findOne({
    student: studentId,
    program: programId,
    intake,
  });

  if (existingApplication) {
    throw new HttpError(409, "Application already exists for this program and intake.");
  }

  const application = await Application.create({
    student: studentId,
    program: programId,
    university: universityId,
    destinationCountry,
    intake,
    status: "draft",
    timeline: [{ status: "draft", note: "Application created." }],
  });

  const populatedApplication = await Application.findById(application._id)
    .populate("student", "fullName email role")
    .populate("program", "title degreeLevel tuitionFeeUsd")
    .populate("university", "name country city")
    .lean();

  res.status(201).json({
    success: true,
    data: populatedApplication,
  });
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  if (!status) {
    throw new HttpError(400, "Status is required.");
  }

  const application = await Application.findById(id);
  if (!application) {
    throw new HttpError(404, "Application not found.");
  }

  // Ensure user can only update their own applications
  if (application.student.toString() !== req.user._id.toString()) {
    throw new HttpError(403, "You do not have permission to update this application.");
  }

  const { validStatusTransitions } = require("../config/constants");
  const allowedTransitions = validStatusTransitions[application.status] || [];

  if (!allowedTransitions.includes(status)) {
    throw new HttpError(
      400,
      `Invalid status transition from '${application.status}' to '${status}'. Allowed: ${allowedTransitions.join(", ")}`
    );
  }

  application.status = status;
  application.timeline.push({
    status,
    note: note || `Status changed to ${status}`,
    changedAt: new Date(),
  });

  await application.save();

  const populatedApplication = await Application.findById(application._id)
    .populate("student", "fullName email role")
    .populate("program", "title degreeLevel tuitionFeeUsd")
    .populate("university", "name country city")
    .lean();

  res.json({
    success: true,
    data: populatedApplication,
  });
});

module.exports = {
  createApplication,
  listApplications,
  updateApplicationStatus,
};
