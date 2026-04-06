# School Management System

This document explains how to set up and run the School Management System application.

## Prerequisites
- Node.js (v16 or higher recommended)
- PostgreSQL database
- npm or yarn package manager

## Project Structure //TODO: REQUIRES update
```
backend/
  ├── helpers/               # helper functions for routes
  ├── schema/                # Database models
  |     └── migrations/      # Database migration files    
  ├── seeders/               # Data seeding files
  ├── routes/                # API route definitions
  ├── middleware/            # Server middleware actions
  ├── prisma/                # Instantiate client
  ├── services/              # Run automated repetative tasks
  ├── utils/                 # Utility functions
  ├── scripts/               # Useful scripts
  ├── server.js              # Main server file
  └── .env                   # Environment variables
frontend/
  ├── public/                # Global resources
  ├── src/                   # Root 
  |     ├── components/      # Route guard and app shell
  |     ├── state/           # App state manager
  |     ├── lib/             # Auxiliary services eg api
  |     └── pages/           # Actual UI
  ├── index.html
  └── .env

```

## Installation

1. Start by cloning the repository:
```bash
git clone (https://github.com/Dravis-Xam/Alegra.git)
cd Alegra
```

2. Then install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```
Edit the `.env` file with your database credentials and other configurations.

required variables include: 
  - DATABASE_URL

## Available Commands: BACKEND

```bash
cd backend
```

### Development
```bash
npm run run:dev
```
- Starts the development server with hot-reloading
- Uses `nodemon` to watch for file changes

### Production Start
```bash
npm run run:start
```
- Starts the server in production mode
- Uses `node` directly (no hot-reloading)

### Database Management
The system by default runs migrate when you run start or dev scripts. But you can explicitly migrate using: 
```bash
npm run migrate
```

Other commands include: 
```bash
npm run seed
```
- Populates the database with sample data
- Useful for development and testing

```bash
npm run reset
```
- Resets the database by:
  1. Dropping all tables
  2. Re-running migrations
  3. Re-seeding sample data
- Use with caution in production!

- To run local instance of database
  ```bash
  npm run local-db
  ```

## First-Time Setup
1. Create a PostgreSQL database
2. Configure database credentials in `.env`
3. Run : (development)
   ```bash
   npm run run:dev
   ```
   or  (production)
   ```bash
   npm run run:start
   ```
4. (Optional) Seed sample data:
   ```bash
   npm run seed
   ```

The application should now be running at `http://localhost:<PORT>` (check your `.env` for the exact port).

 ## Available commands: FRONTEND
 
```bash
cd frontend
```

### To explicitly start development server
```bash
npm run dev
```
### To build the app
```bash
npm run build
```
