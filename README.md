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

### MongoDB Setup

#### Option 1: Local MongoDB Installation

**Windows:**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Run the installer and follow the setup wizard
3. MongoDB will run as a Windows service (default port: 27017)
4. Verify: MongoDB should be running in the background

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

#### Option 2: MongoDB Compass (GUI)

1. **Download:** https://www.mongodb.com/products/compass
2. **Install:** Run the installer for your OS
3. **Launch Compass**
4. **Connect to Local Database:**
   - URI: `mongodb://127.0.0.1:27017`
   - Click "Connect"
5. **Verify Database:**
   - After seeding, you should see `waygood-evaluation` database
   - Collections: Students, Universities, Programs, Applications

**Using Compass for Database Operations:**
- Browse collections and documents
- Create indexes
- Run aggregations
- Monitor database performance
- Manage user authentication

#### Option 3: MongoDB Atlas (Cloud)

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/waygood-evaluation`
4. Update `.env` with your connection string

### Environment Variables

Create `.env` in the `backend` directory:

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/waygood-evaluation
JWT_SECRET=bXlTdXBlclNlY3JldEtleTEyMzQ1Njc4OTBhYmNkZWY=
JWT_EXPIRES_IN=1d
CACHE_TTL_SECONDS=300
```

**Note:** Change `MONGODB_URI` if using MongoDB Atlas or a different local port.

### Database Seeding

Initialize the database with sample data:

```bash
cd backend
npm run seed
```

This script creates:
- Test users (students and counselors)
- Sample universities from multiple countries
- Study programs with varying tuition fees
- Initial application records

**View seeded data in MongoDB Compass:**
1. Open MongoDB Compass
2. Connect to `mongodb://127.0.0.1:27017`
3. Select `waygood-evaluation` database
4. Browse collections: Students, Universities, Programs, Applications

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


