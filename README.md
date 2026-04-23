# Waygood Study Abroad Platform

MERN stack platform for students to discover universities, receive personalized recommendations, and manage study abroad applications.

## Quick Setup

### Prerequisites
- Node.js v16+
- MongoDB v5+ (running locally or cloud instance)
- npm/yarn

### Installation

```bash
# Install all dependencies (backend & frontend)
npm install

# Backend setup
cd backend
npm install

# Frontend setup (from root)
cd ../frontend
npm install
cd ..
```

### Environment Variables

Create `.env` in the `backend` directory:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/waygood-evaluation
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=1d
CACHE_TTL_SECONDS=300
```

### Database Setup

```bash
cd backend
npm run seed
```

### Running the Application

**Option 1: Run both servers from root**
```bash
npm run dev:backend
npm run dev:frontend
```

**Option 2: Run separately**

Backend:
```bash
cd backend
npm run dev
```

Frontend (from root):
```bash
npm run dev:frontend
```

### Access Points
- **Backend API:** http://localhost:4000
- **Frontend:** http://localhost:5176

### Testing

```bash
cd backend
npm test
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get profile (protected)

### Universities
- `GET /api/universities` - List with filtering, pagination, sorting
- `GET /api/universities/popular` - Popular universities (cached)

### Programs
- `GET /api/programs` - List with filtering, pagination, sorting

### Recommendations
- `GET /api/recommendations/:studentId` - Personalized recommendations (protected)

### Applications
- `GET /api/applications` - List user applications (protected)
- `POST /api/applications` - Create application (protected)
- `PATCH /api/applications/:id/status` - Update status (protected)

### Dashboard
- `GET /api/dashboard/overview` - Global statistics
- `GET /api/dashboard/user` - User dashboard (protected)

## Features

✅ JWT authentication with role-based access
✅ Advanced filtering, pagination, sorting
✅ MongoDB aggregation-based recommendations
✅ Application workflow with status transitions
✅ Duplicate prevention with unique indexes
✅ Caching for performance (5-min TTL)
✅ Timeline tracking for applications
✅ Comprehensive test coverage
✅ Responsive React frontend

## Test Credentials

- **Email:** aarav@example.com
- **Password:** Candidate123!

## Useful Commands

```bash
# Backend commands
npm run dev              # Development with hot reload
npm start               # Production mode
npm test                # Run tests
npm run test:watch      # Watch mode tests
npm run seed            # Seed database

# Frontend commands
npm run build           # Production build
npm run preview         # Preview production build

# Root commands
npm run dev:backend     # Start backend from root
npm run dev:frontend    # Start frontend from root
npm run seed            # Seed database from root
```

## File Structure

```
backend/
  src/
    controllers/        # Business logic
    models/            # MongoDB schemas
    routes/            # API endpoints
    middleware/        # Auth, error handling
    services/          # Database operations
    utils/             # Helpers
  tests/               # Jest tests
  package.json

frontend/
  src/
    pages/             # React pages
    components/        # Reusable components
    services/          # API calls
  package.json

package.json           # Root workspace config
```


