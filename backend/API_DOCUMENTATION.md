# API Documentation

## Base URL
```
http://localhost:4000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
Create a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "role": "student",
  "targetCountries": ["Canada", "UK"],
  "interestedFields": ["Computer Science", "Data Science"],
  "preferredIntake": "Fall 2024",
  "maxBudgetUsd": 30000,
  "englishTest": {
    "exam": "IELTS",
    "score": 7.0
  }
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": "student"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing required fields or invalid data
- `409 Conflict` - Email already registered

---

### Login
Authenticate and receive a JWT token.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": "student"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing email or password
- `401 Unauthorized` - Invalid credentials

---

### Get Current User
Get the authenticated user's profile.

**Endpoint:** `GET /auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "targetCountries": ["Canada", "UK"],
    "interestedFields": ["Computer Science"],
    "preferredIntake": "Fall 2024",
    "maxBudgetUsd": 30000,
    "englishTest": {
      "exam": "IELTS",
      "score": 7.0
    },
    "profileComplete": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token
- `404 Not Found` - User not found

---

## University Endpoints

### List Universities
Get a paginated list of universities with filtering and sorting.

**Endpoint:** `GET /universities`

**Query Parameters:**
- `country` (string) - Filter by country
- `partnerType` (string) - Filter by partner type (direct, recruitment-partner, institution-partner)
- `scholarshipAvailable` (boolean) - Filter by scholarship availability
- `q` (string) - Search term for name, country, city, or tags
- `sortBy` (string) - Sort order: `popular` (default), `name`, `ranking`
- `page` (number) - Page number (default: 1)
- `limit` (number) - Items per page (default: 10, max: 50)

**Example Request:**
```
GET /universities?country=Canada&scholarshipAvailable=true&page=1&limit=10
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "University of Toronto",
      "country": "Canada",
      "city": "Toronto",
      "partnerType": "direct",
      "qsRanking": 34,
      "scholarshipAvailable": true,
      "popularScore": 95,
      "tags": ["research", "technology"],
      "websiteUrl": "https://www.utoronto.ca"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5
  }
}
```

---

### Get Popular Universities
Get the most popular universities (cached).

**Endpoint:** `GET /universities/popular`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "University of Toronto",
      "country": "Canada",
      "city": "Toronto",
      "popularScore": 95
    }
  ],
  "meta": {
    "cache": "hit"
  }
}
```

---

## Program Endpoints

### List Programs
Get a paginated list of programs with filtering and sorting.

**Endpoint:** `GET /programs`

**Query Parameters:**
- `country` (string) - Filter by country
- `degreeLevel` (string) - Filter by degree level (bachelor, master, diploma, certificate)
- `field` (string) - Filter by field of study
- `intake` (string) - Filter by intake availability
- `maxTuition` (number) - Filter by maximum tuition fee in USD
- `scholarshipAvailable` (boolean) - Filter by scholarship availability
- `q` (string) - Search term for title, university name, or field
- `sortBy` (string) - Sort order: `relevance` (default), `tuitionAsc`, `tuitionDesc`
- `page` (number) - Page number (default: 1)
- `limit` (number) - Items per page (default: 10, max: 50)

**Example Request:**
```
GET /programs?country=Canada&degreeLevel=master&field=Computer Science&maxTuition=30000&page=1
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "university": "507f1f77bcf86cd799439012",
      "universityName": "University of Toronto",
      "country": "Canada",
      "city": "Toronto",
      "title": "Master of Computer Science",
      "field": "Computer Science",
      "degreeLevel": "master",
      "tuitionFeeUsd": 28000,
      "intakes": ["Fall 2024", "Spring 2025"],
      "durationMonths": 24,
      "minimumIelts": 6.5,
      "scholarshipAvailable": true,
      "stem": true
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 23,
    "totalPages": 3
  }
}
```

---

## Recommendation Endpoints

### Get Program Recommendations
Get personalized program recommendations for a student using MongoDB aggregation.

**Endpoint:** `GET /recommendations/:studentId`

**Path Parameters:**
- `studentId` (string) - Student ID

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "student": {
      "id": "507f1f77bcf86cd799439011",
      "fullName": "John Doe",
      "targetCountries": ["Canada", "UK"],
      "interestedFields": ["Computer Science"],
      "preferredIntake": "Fall 2024",
      "maxBudgetUsd": 30000
    },
    "recommendations": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "university": "507f1f77bcf86cd799439012",
        "universityName": "University of Toronto",
        "country": "Canada",
        "city": "Toronto",
        "title": "Master of Computer Science",
        "field": "Computer Science",
        "degreeLevel": "master",
        "tuitionFeeUsd": 28000,
        "intakes": ["Fall 2024", "Spring 2025"],
        "minimumIelts": 6.5,
        "scholarshipAvailable": true,
        "matchScore": 100,
        "reasons": [
          "Preferred country match: Canada",
          "Field alignment: Computer Science",
          "Within budget range",
          "Preferred intake available: Fall 2024",
          "English test score meets requirement"
        ]
      }
    ]
  },
  "meta": {
    "implementationStatus": "mongodb-aggregation-pipeline",
    "totalRecommendations": 10
  }
}
```

**Scoring System:**
- Country match: 35 points
- Field alignment: 30 points
- Budget compatibility: 20 points
- Intake availability: 10 points
- IELTS score requirement: 5 points

**Error Responses:**
- `404 Not Found` - Student not found

---

## Application Endpoints

### List Applications
Get a list of applications with optional filtering.

**Endpoint:** `GET /applications`

**Query Parameters:**
- `studentId` (string) - Filter by student ID
- `status` (string) - Filter by status

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "student": {
        "_id": "507f1f77bcf86cd799439011",
        "fullName": "John Doe",
        "email": "john@example.com",
        "role": "student"
      },
      "program": {
        "_id": "507f1f77bcf86cd799439013",
        "title": "Master of Computer Science",
        "degreeLevel": "master",
        "tuitionFeeUsd": 28000
      },
      "university": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "University of Toronto",
        "country": "Canada",
        "city": "Toronto"
      },
      "destinationCountry": "Canada",
      "intake": "Fall 2024",
      "status": "submitted",
      "timeline": [
        {
          "status": "draft",
          "note": "Application created.",
          "changedAt": "2024-01-15T10:30:00.000Z"
        },
        {
          "status": "submitted",
          "note": "Application submitted by student",
          "changedAt": "2024-01-16T14:20:00.000Z"
        }
      ],
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-16T14:20:00.000Z"
    }
  ]
}
```

---

### Create Application
Create a new application for a program.

**Endpoint:** `POST /applications`

**Request Body:**
```json
{
  "studentId": "507f1f77bcf86cd799439011",
  "programId": "507f1f77bcf86cd799439013",
  "universityId": "507f1f77bcf86cd799439012",
  "destinationCountry": "Canada",
  "intake": "Fall 2024"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "student": {
      "_id": "507f1f77bcf86cd799439011",
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": "student"
    },
    "program": {
      "_id": "507f1f77bcf86cd799439013",
      "title": "Master of Computer Science",
      "degreeLevel": "master",
      "tuitionFeeUsd": 28000
    },
    "university": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "University of Toronto",
      "country": "Canada",
      "city": "Toronto"
    },
    "destinationCountry": "Canada",
    "intake": "Fall 2024",
    "status": "draft",
    "timeline": [
      {
        "status": "draft",
        "note": "Application created.",
        "changedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing required fields
- `409 Conflict` - Duplicate application (same student, program, and intake)

---

### Update Application Status
Update the status of an application with validation.

**Endpoint:** `PATCH /applications/:id/status`

**Path Parameters:**
- `id` (string) - Application ID

**Request Body:**
```json
{
  "status": "submitted",
  "note": "Application submitted by student"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "status": "submitted",
    "timeline": [
      {
        "status": "draft",
        "note": "Application created.",
        "changedAt": "2024-01-15T10:30:00.000Z"
      },
      {
        "status": "submitted",
        "note": "Application submitted by student",
        "changedAt": "2024-01-16T14:20:00.000Z"
      }
    ]
  }
}
```

**Valid Status Transitions:**
- `draft` → `submitted`
- `submitted` → `under-review`, `rejected`
- `under-review` → `offer-received`, `rejected`
- `offer-received` → `visa-processing`, `rejected`
- `visa-processing` → `enrolled`, `rejected`
- `enrolled` → (terminal state)
- `rejected` → (terminal state)

**Error Responses:**
- `400 Bad Request` - Invalid status transition or missing status
- `404 Not Found` - Application not found

---

## Dashboard Endpoints

### Get Dashboard Overview
Get dashboard statistics (cached).

**Endpoint:** `GET /dashboard/overview`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "totalStudents": 150,
    "totalPrograms": 450,
    "totalApplications": 320,
    "statusBreakdown": [
      { "_id": "submitted", "count": 85 },
      { "_id": "under-review", "count": 65 },
      { "_id": "offer-received", "count": 45 },
      { "_id": "draft", "count": 40 },
      { "_id": "visa-processing", "count": 30 },
      { "_id": "enrolled", "count": 35 },
      { "_id": "rejected", "count": 20 }
    ],
    "topCountries": [
      { "_id": "Canada", "count": 120 },
      { "_id": "UK", "count": 85 },
      { "_id": "USA", "count": 65 },
      { "_id": "Australia", "count": 30 },
      { "_id": "Germany", "count": 20 }
    ]
  },
  "meta": {
    "cache": "hit"
  }
}
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error message describing what went wrong",
  "stack": "Error stack trace (only in development mode)"
}
```

**Common HTTP Status Codes:**
- `200 OK` - Successful GET/PATCH request
- `201 Created` - Successful POST request
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Missing or invalid authentication
- `404 Not Found` - Resource not found
- `409 Conflict` - Duplicate resource
- `500 Internal Server Error` - Server error

---

## Rate Limiting

Currently not implemented. For production, consider:
- 100 requests per 15 minutes per IP for general endpoints
- 5 requests per 15 minutes per IP for authentication endpoints

---

## Caching

The following endpoints use in-memory caching with a 5-minute TTL:
- `GET /universities/popular`
- `GET /dashboard/overview`

Cache status is indicated in the response `meta.cache` field (`hit` or `miss`).
