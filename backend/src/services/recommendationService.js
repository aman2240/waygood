const Program = require("../models/Program");
const Student = require("../models/Student");
const HttpError = require("../utils/httpError");

/**
 * Build program recommendations using MongoDB aggregation pipeline
 * 
 * This implementation uses MongoDB's aggregation framework to compute recommendations
 * entirely at the database level, providing significant performance benefits:
 * 
 * Performance Benefits:
 * - Single database round-trip (vs multiple queries + JavaScript processing)
 * - Leverages database indexes for filtering
 * - Reduces data transfer (only top matches returned)
 * - Parallel processing on database server
 * 
 * Scoring System:
 * - Country match: 35 points (highest priority)
 * - Field alignment: 30 points (academic fit)
 * - Budget compatibility: 20 points (affordability)
 * - Intake availability: 10 points (timing)
 * - IELTS requirement: 5 points (eligibility)
 * 
 * Maximum possible score: 100 points
 * 
 * @param {string} studentId - MongoDB ObjectId of the student
 * @returns {Promise<Object>} Recommendations with student info and matched programs
 * @throws {HttpError} 404 if student not found
 */
async function buildProgramRecommendations(studentId) {
  const student = await Student.findById(studentId).lean();

  if (!student) {
    throw new HttpError(404, "Student not found.");
  }

  // MongoDB aggregation pipeline for intelligent recommendations
  // Pipeline executes in sequence, each stage transforms the data for the next stage
  const recommendations = await Program.aggregate([
    // ============================================================
    // Stage 1: MATCH - Filter programs by target countries
    // ============================================================
    // Uses index on 'country' field for fast filtering
    // Only programs in student's target countries are considered
    {
      $match: {
        country: { $in: student.targetCountries || [] },
      },
    },
    
    // ============================================================
    // Stage 2: ADD FIELDS - Calculate match score and reasons
    // ============================================================
    // Computes a weighted score (0-100) based on multiple factors
    // Also builds an array of human-readable reasons for each match
    {
      $addFields: {
        // Calculate total match score by adding individual factor scores
        matchScore: {
          $add: [
            // Country match: 35 points
            {
              $cond: [
                { $in: ["$country", student.targetCountries || []] },
                35,
                0,
              ],
            },
            // Field match: 30 points (check if any interested field is substring of program field)
            {
              $cond: [
                {
                  $gt: [
                    {
                      $size: {
                        $filter: {
                          input: student.interestedFields || [],
                          as: "field",
                          cond: {
                            $regexMatch: {
                              input: { $toLower: "$field" },
                              regex: { $toLower: "$$field" },
                            },
                          },
                        },
                      },
                    },
                    0,
                  ],
                },
                30,
                0,
              ],
            },
            // Budget match: 20 points
            {
              $cond: [
                { $lte: ["$tuitionFeeUsd", student.maxBudgetUsd || 999999] },
                20,
                0,
              ],
            },
            // Intake match: 10 points
            {
              $cond: [
                {
                  $and: [
                    { $ne: [student.preferredIntake, null] },
                    { $in: [student.preferredIntake, "$intakes"] },
                  ],
                },
                10,
                0,
              ],
            },
            // IELTS score match: 5 points
            {
              $cond: [
                {
                  $gte: [
                    student.englishTest?.score || 0,
                    "$minimumIelts",
                  ],
                },
                5,
                0,
              ],
            },
          ],
        },
        
        // Build array of reasons explaining why this program matches
        // Filters out null values to only include applicable reasons
        reasons: {
          $filter: {
            input: [
              {
                $cond: [
                  { $in: ["$country", student.targetCountries || []] },
                  { $concat: ["Preferred country match: ", "$country"] },
                  null,
                ],
              },
              {
                $cond: [
                  {
                    $gt: [
                      {
                        $size: {
                          $filter: {
                            input: student.interestedFields || [],
                            as: "field",
                            cond: {
                              $regexMatch: {
                                input: { $toLower: "$field" },
                                regex: { $toLower: "$$field" },
                              },
                            },
                          },
                        },
                      },
                      0,
                    ],
                  },
                  { $concat: ["Field alignment: ", "$field"] },
                  null,
                ],
              },
              {
                $cond: [
                  { $lte: ["$tuitionFeeUsd", student.maxBudgetUsd || 999999] },
                  "Within budget range",
                  null,
                ],
              },
              {
                $cond: [
                  {
                    $and: [
                      { $ne: [student.preferredIntake, null] },
                      { $in: [student.preferredIntake, "$intakes"] },
                    ],
                  },
                  { $concat: ["Preferred intake available: ", student.preferredIntake] },
                  null,
                ],
              },
              {
                $cond: [
                  {
                    $gte: [
                      student.englishTest?.score || 0,
                      "$minimumIelts",
                    ],
                  },
                  "English test score meets requirement",
                  null,
                ],
              },
            ],
            as: "reason",
            cond: { $ne: ["$$reason", null] },
          },
        },
      },
    },
    
    // ============================================================
    // Stage 3: SORT - Order by match score (descending)
    // ============================================================
    // Primary sort: matchScore (highest first)
    // Secondary sort: tuitionFeeUsd (lowest first for same score)
    {
      $sort: { matchScore: -1, tuitionFeeUsd: 1 },
    },
    
    // ============================================================
    // Stage 4: LIMIT - Return only top 10 recommendations
    // ============================================================
    // Reduces data transfer and provides focused recommendations
    {
      $limit: 10,
    },
    
    // ============================================================
    // Stage 5: PROJECT - Select fields to return
    // ============================================================
    // Explicitly specify fields to reduce payload size
    {
      $project: {
        _id: 1,
        university: 1,
        universityName: 1,
        country: 1,
        city: 1,
        title: 1,
        field: 1,
        degreeLevel: 1,
        tuitionFeeUsd: 1,
        intakes: 1,
        durationMonths: 1,
        minimumIelts: 1,
        scholarshipAvailable: 1,
        stem: 1,
        matchScore: 1,
        reasons: 1,
      },
    },
  ]);

  return {
    data: {
      student: {
        id: student._id,
        fullName: student.fullName,
        targetCountries: student.targetCountries,
        interestedFields: student.interestedFields,
        preferredIntake: student.preferredIntake,
        maxBudgetUsd: student.maxBudgetUsd,
      },
      recommendations,
    },
    meta: {
      implementationStatus: "mongodb-aggregation-pipeline",
      totalRecommendations: recommendations.length,
    },
  };
}

module.exports = {
  buildProgramRecommendations,
};
