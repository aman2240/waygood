# API Testing Examples

Quick reference for testing all API endpoints with curl commands.

## Setup

Make sure the backend server is running:
```bash
cd backend
npm run dev
```

Server should be running at: `http://localhost:4000`

---

## Authentication

### 1. Register New User

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test Student",
    "email": "test@example.com",
    "password": "TestPass123!",
    "role": "student",
    "targetCountries": ["Canada", "UK"],
    "interestedFields": ["Computer Science", "Data Science"],
    "preferredIntake": "Fall 2024",
    "maxBudgetUsd": 30000,
    "englishTest": {
      "exam": "IELTS",
      "score": 7.0
    }
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "aarav@example.com",
    "password": "Candidate123!"
  }'
```

**Save the token from the response for protected endpoints!**

### 3. Get Current User Profile (Protected)

```bash
# Replace YOUR_TOKEN with the token from login
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Universities

### 4. List All Universities (Basic)

```bash
curl http://localhost:4000/api/universities
```

### 5. Filter Universities by Country

```bash
curl "http://localhost:4000/api/universities?country=Canada"
```

### 6. Search Universities

```bash
curl "http://localhost:4000/api/universities?q=Toronto"
```

### 7. Filter with Pagination and Sorting

```bash
curl "http://localhost:4000/api/universities?country=UK&scholarshipAvailable=true&sortBy=ranking&page=1&limit=5"
```

### 8. Get Popular Universities (Cached)

```bash
curl http://localhost:4000/api/universities/popular
```

---

## Programs

### 9. List All Programs (Basic)

```bash
curl http://localhost:4000/api/programs
```

### 10. Filter Programs by Country and Degree Level

```bash
curl "http://localhost:4000/api/programs?country=Canada&degreeLevel=master"
```

### 11. Filter by Field and Budget

```bash
curl "http://localhost:4000/api/programs?field=Computer%20Science&maxTuition=30000"
```

### 12. Filter by Intake

```bash
curl "http://localhost:4000/api/programs?intake=Fall%202024"
```

### 13. Search Programs

```bash
curl "http://localhost:4000/api/programs?q=Data%20Science"
```

### 14. Complex Filter with Sorting

```bash
curl "http://localhost:4000/api/programs?country=UK&degreeLevel=master&field=Business&maxTuition=25000&scholarshipAvailable=true&sortBy=tuitionAsc&page=1&limit=10"
```

---

## Recommendations

### 15. Get Recommendations for a Student

First, get a student ID from the login response or database, then:

```bash
# Replace STUDENT_ID with actual student ID
curl http://localhost:4000/api/recommendations/STUDENT_ID
```

**Example with seeded student:**
```bash
# You'll need to get the actual student ID from the database or login response
# This is just an example format
curl http://localhost:4000/api/recommendations/507f1f77bcf86cd799439011
```

---

## Applications

### 16. List All Applications

```bash
curl http://localhost:4000/api/applications
```

### 17. Filter Applications by Student

```bash
# Replace STUDENT_ID with actual student ID
curl "http://localhost:4000/api/applications?studentId=STUDENT_ID"
```

### 18. Filter Applications by Status

```bash
curl "http://localhost:4000/api/applications?status=submitted"
```

### 19. Create New Application

```bash
# Replace IDs with actual values from your database
curl -X POST http://localhost:4000/api/applications \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "STUDENT_ID",
    "programId": "PROGRAM_ID",
    "universityId": "UNIVERSITY_ID",
    "destinationCountry": "Canada",
    "intake": "Fall 2024"
  }'
```

### 20. Update Application Status

```bash
# Replace APPLICATION_ID with actual application ID
curl -X PATCH http://localhost:4000/api/applications/APPLICATION_ID/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "submitted",
    "note": "Application submitted by student"
  }'
```

### 21. Complete Application Workflow

```bash
# Step 1: Create application (draft)
APP_ID=$(curl -X POST http://localhost:4000/api/applications \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "STUDENT_ID",
    "programId": "PROGRAM_ID",
    "universityId": "UNIVERSITY_ID",
    "destinationCountry": "Canada",
    "intake": "Fall 2024"
  }' | jq -r '.data._id')

# Step 2: Submit application (draft -> submitted)
curl -X PATCH http://localhost:4000/api/applications/$APP_ID/status \
  -H "Content-Type: application/json" \
  -d '{"status": "submitted", "note": "Application submitted"}'

# Step 3: Move to review (submitted -> under-review)
curl -X PATCH http://localhost:4000/api/applications/$APP_ID/status \
  -H "Content-Type: application/json" \
  -d '{"status": "under-review", "note": "Under review by admissions"}'

# Step 4: Offer received (under-review -> offer-received)
curl -X PATCH http://localhost:4000/api/applications/$APP_ID/status \
  -H "Content-Type: application/json" \
  -d '{"status": "offer-received", "note": "Offer letter received"}'
```

---

## Dashboard

### 22. Get Dashboard Overview (Cached)

```bash
curl http://localhost:4000/api/dashboard/overview
```

---

## Health Check

### 23. Check API Health

```bash
curl http://localhost:4000/api/health
```

---

## Testing Error Scenarios

### 24. Invalid Login Credentials

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "wrong@example.com",
    "password": "wrongpassword"
  }'
```

### 25. Duplicate Registration

```bash
# Try to register with an existing email
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Another User",
    "email": "aarav@example.com",
    "password": "AnotherPass123!"
  }'
```

### 26. Invalid Status Transition

```bash
# Try to move from draft directly to enrolled (invalid)
curl -X PATCH http://localhost:4000/api/applications/APPLICATION_ID/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "enrolled"
  }'
```

### 27. Missing Authorization Token

```bash
curl http://localhost:4000/api/auth/me
```

### 28. Invalid Token

```bash
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer invalid-token-here"
```

---

## Getting IDs for Testing

### Get Student IDs

```bash
# Login and extract user ID from response
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "aarav@example.com",
    "password": "Candidate123!"
  }' | jq '.data.user.id'
```

### Get University IDs

```bash
# Get first university ID
curl http://localhost:4000/api/universities?limit=1 | jq '.data[0]._id'
```

### Get Program IDs

```bash
# Get first program ID
curl http://localhost:4000/api/programs?limit=1 | jq '.data[0]._id'
```

### Get Application IDs

```bash
# Get first application ID
curl http://localhost:4000/api/applications | jq '.data[0]._id'
```

---

## PowerShell Examples (Windows)

If you're on Windows and prefer PowerShell:

### Login (PowerShell)

```powershell
$body = @{
    email = "aarav@example.com"
    password = "Candidate123!"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/api/auth/login" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

### Get Universities (PowerShell)

```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/universities?country=Canada"
```

### Protected Endpoint (PowerShell)

```powershell
$token = "YOUR_TOKEN_HERE"
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:4000/api/auth/me" `
  -Headers $headers
```

---

## Tips

1. **Save your token**: After login, save the token to use in protected endpoints
2. **Use jq**: Install jq for pretty JSON output: `curl ... | jq`
3. **URL encoding**: Spaces in query params should be encoded as `%20`
4. **Check response**: Always check the response status and message
5. **Database IDs**: Use actual IDs from your database, not the examples

## Common Response Formats

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ },
  "meta": { /* optional metadata */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [ /* items */ ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5
  }
}
```

---

## Quick Test Sequence

Run these commands in order for a complete test:

```bash
# 1. Health check
curl http://localhost:4000/api/health

# 2. Login
TOKEN=$(curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"aarav@example.com","password":"Candidate123!"}' \
  | jq -r '.data.token')

# 3. Get profile
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"

# 4. Get universities
curl "http://localhost:4000/api/universities?limit=5"

# 5. Get programs
curl "http://localhost:4000/api/programs?limit=5"

# 6. Get dashboard
curl http://localhost:4000/api/dashboard/overview

echo "All tests completed!"
```
