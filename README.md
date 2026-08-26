# Store Ratings App

A full-stack web application that allows users to submit ratings (1-5) for registered stores. Built with Express.js, PostgreSQL, and React.

## Tech Stack

- **Backend:** Express.js (Node.js)
- **Database:** PostgreSQL
- **Frontend:** React.js
- **Auth:** JWT (JSON Web Tokens)
- **Validation:** express-validator

## Features

### System Administrator
- Dashboard with total users, stores, and ratings count
- Add new users (normal, admin, store owner)
- Add new stores
- View, search, filter, and sort users and stores
- View detailed user profiles (including store rating for store owners)

### Normal User
- Sign up and log in
- View all registered stores with overall and personal ratings
- Search stores by name and address
- Submit and modify ratings (1-5)
- Update password

### Store Owner
- Dashboard showing average store rating
- View list of users who submitted ratings
- Update password

## Form Validations

- **Name:** 20-60 characters
- **Email:** Standard email format
- **Password:** 8-16 characters, at least 1 uppercase letter and 1 special character
- **Address:** Max 400 characters
- **Rating:** Integer between 1 and 5

## Project Structure

```
store-ratings-app/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── index.js          # PostgreSQL connection pool
│   │   │   └── setup.js          # Database and table creation
│   │   ├── middleware/
│   │   │   ├── auth.js           # JWT authentication middleware
│   │   │   └── roleCheck.js      # Role-based access control
│   │   ├── routes/
│   │   │   ├── auth.js           # Signup, login, update password
│   │   │   ├── admin.js          # Admin user and store management
│   │   │   ├── stores.js         # Store listing and ratings
│   │   │   └── owner.js          # Store owner dashboard
│   │   └── index.js              # Express app entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js         # Navigation bar
│   │   │   └── SortableTable.js  # Reusable sortable table
│   │   ├── context/
│   │   │   └── AuthContext.js    # Authentication state management
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── SignupPage.js
│   │   │   ├── UpdatePassword.js
│   │   │   ├── StoreList.js
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.js
│   │   │   │   ├── AdminUsers.js
│   │   │   │   ├── AdminStores.js
│   │   │   │   └── UserDetails.js
│   │   │   └── owner/
│   │   │       └── OwnerDashboard.js
│   │   ├── utils/
│   │   │   ├── api.js            # Axios instance with interceptors
│   │   │   └── validations.js    # Client-side form validations
│   │   ├── App.js                # Routes and protected routes
│   │   └── index.js
│   └── package.json
└── .gitignore
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or above)
- PostgreSQL installed and running

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/store-ratings-app.git
cd store-ratings-app
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```
DB_USER=postgres
DB_HOST=localhost
DB_NAME=store_ratings
DB_PASSWORD=your_password
DB_PORT=5432
JWT_SECRET=your_jwt_secret
PORT=5000
```

Set up the database and create default admin:

```bash
npm run setup-db
```

Start the backend server:

```bash
npm start
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm start
```

The app will be available at `http://localhost:3000`.

### 4. Default Admin Credentials

- **Email:** admin@system.com
- **Password:** Admin@123

## API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | /api/auth/signup | Register new user | No |
| POST | /api/auth/login | Login | No |
| PUT | /api/auth/update-password | Update password | Yes |
| GET | /api/admin/dashboard | Admin dashboard stats | Admin |
| POST | /api/admin/users | Create user | Admin |
| GET | /api/admin/users | List users | Admin |
| GET | /api/admin/users/:id | User details | Admin |
| POST | /api/admin/stores | Create store | Admin |
| GET | /api/admin/stores | List stores | Admin |
| GET | /api/stores | List stores (with ratings) | Yes |
| POST | /api/stores/:id/rate | Submit rating | Normal User |
| PUT | /api/stores/:id/rate | Update rating | Normal User |
| GET | /api/owner/dashboard | Owner dashboard | Store Owner |
