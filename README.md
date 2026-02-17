# Tour Application

A tour application built with a RESTful backend API. The backend handles tour management (pricing, duration, scheduling), user-generated reviews with star ratings, secure authentication (JWT + password reset via email), role-based access control, and rate limiting for brute force protection.


## API Endpoints Overview

### Authentication
- POST /api/auth/signup → Register new user
- POST /api/auth/login → Authenticate user & receive JWT (HTTP-only cookie)
- POST /api/auth/logout → Logout user (Protected - JWT required)
- POST /api/auth/forgot-password → Send password reset token via email
- PATCH /api/auth/reset-password/:token → Reset password using token
- PATCH /api/auth/update-password → Update password (Protected – JWT required)


## Users 
### Account (Authenticated User)
- DELETE /api/user/delete-account → Deactivate own account (soft delete) (Protected – JWT required)
- PATCH /api/user/update-account → Update own profile information (non-password fields) (Protected – JWT required)
- GET /api/user/get-account → Get current authenticated user profile (Protected – JWT required)

### Admin Only (Protected - Role: admin)
- GET /api/user → Get all users
- POST /api/user → Create new user
- GET /api/user/:id → Get user by ID
- PATCH /api/user/:id → Update user by ID
- DELETE /api/user/:id → Delete user by ID


## Tours 

### Public
- GET /api/tours → Get all tours (filtering, sorting, pagination supported)
- GET /api/tours/:id → Get single tour by ID
- GET /api/tours/top-tours → Get top 5 highest-rated tours (alias route)

### Protected (Role-Based)
- POST /api/tours → Create new tour (lead-guide, admin)
- PATCH /api/tours/:id → Update tour (guide, lead-guide, admin)
- DELETE /api/tours/:id → Delete tour (lead-guide, admin)

### Admin Only
- GET /api/tours/stats → Get tour statistics 
- GET /api/tours/monthly-plan/:year → Get monthly plan for given year 



## Data Models

### Tour
Key fields:

- name (unique, indexed)
- duration, maxGroupSize, difficulty
- price & priceDiscount
- ratingsAverage, ratingsQuantity
- startDates
- locations (GeoJSON – 2dsphere index)
- imageCover, images

### User
Key fields:

- email (unique, indexed)
- password (hashed with bcrypt)
- role (RBAC: user / guide / lead-guide / admin)
- active (soft delete)
- passwordResetToken & passwordResetExpires



## Tech Stack

### Core
- **JavaScript** (ES6+)
- **Node.js** → Runtime
- **Express.js** → Web framework
- **MongoDB** → NoSQL database
- **Mongoose** → ODM for MongoDB

### Authentication & Security
- **JWT** (JSON Web Tokens) → Authentication
- **bcrypt** → Password hashing
- **cookie-parser** → Parse & manage HTTP cookies
- **helmet** → HTTP security headers
- **express-rate-limit** → Brute-force & abuse protection


### Development & Tools
- **Nodemon** → Auto-restart during dev
- **Validator.js** → Input validation
- **dotenv** → Loads .env variables
