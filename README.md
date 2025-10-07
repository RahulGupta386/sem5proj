# Environmental Reporting System

A crowdsourced environmental reporting application with admin panel for managing reports and their statuses.

## Features

### User Side
- User registration and authentication
- Create environmental reports with images
- View reports by city and status
- Comment on reports
- User profiles

### Admin Side
- **Admin Dashboard**: Comprehensive overview of all reports
- **Report Management**: View, filter, and update report statuses
- **Status Tracking**: Manage reports through different stages:
  - **Pending**: New reports awaiting admin review
  - **Approved**: Reports approved for action
  - **In Progress**: Work has begun on the issue
  - **Resolved**: Issue has been resolved
  - **Rejected**: Reports that don't meet criteria
- **Filtering & Sorting**: Filter by status, city, date, and sort by various criteria
- **Statistics**: Dashboard with key metrics and insights
- **Pagination**: Handle large numbers of reports efficiently

## Backend API

The backend provides RESTful APIs for both user and admin operations:

### Admin Endpoints
- `GET /api/admin/reports` - Get all reports with filtering and pagination
- `GET /api/admin/reports/status/:status` - Get reports by specific status
- `GET /api/admin/reports/city/:city` - Get reports by city
- `GET /api/admin/reports/pending` - Get pending reports
- `GET /api/admin/reports/:id` - Get specific report details
- `PATCH /api/admin/reports/:id/status` - Update report status
- `GET /api/admin/stats` - Get admin dashboard statistics

### Authentication Endpoints
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/auth/admin/create` - Create admin user
- `GET /api/auth/profile` - Get current user profile

### Report Endpoints
- `GET /api/reports` - Get all reports (public)
- `POST /api/reports` - Create new report (authenticated)
- `GET /api/reports/:id` - Get specific report
- `PUT /api/reports/:id` - Update report (author only)
- `DELETE /api/reports/:id` - Delete report (author only)

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Backend Server**
   ```bash
   npm run dev:server
   ```
   The backend will run on `http://localhost:5000`

3. **Start the Frontend**
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`

### Environment Configuration

Create a `.env` file in the root directory:
```env
PORT=5000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

## Admin Access

### Demo Admin Account
- **Email**: admin@example.com
- **Password**: admin123

### Creating New Admin Users
1. Login with an existing admin account
2. Use the admin creation endpoint: `POST /api/auth/admin/create`
3. New admin users will have full access to the admin dashboard

## Report Status Workflow

1. **Pending** (Default): All new reports start with this status
2. **Approved**: Admin approves the report for action
3. **In Progress**: Work has begun on resolving the issue
4. **Resolved**: The environmental issue has been addressed
5. **Rejected**: Report doesn't meet criteria or is invalid

## Technology Stack

### Frontend
- React 19
- React Router DOM
- Tailwind CSS (utility classes)
- Context API for state management

### Backend
- Node.js
- Express.js
- JWT for authentication
- CORS enabled
- Local storage (localStorage) for data persistence

### Data Storage
- Browser localStorage for development
- Easy to migrate to database (MongoDB, PostgreSQL, etc.)

## Project Structure

```
newproj/
├── server/                 # Backend server
│   ├── index.js           # Main server file
│   ├── routes/            # API route definitions
│   │   ├── admin.js       # Admin-specific routes
│   │   ├── auth.js        # Authentication routes
│   │   └── reports.js     # Report management routes
│   ├── controllers/       # Business logic
│   │   └── adminController.js
│   └── middleware/        # Authentication middleware
│       └── auth.js
├── src/                   # Frontend React app
│   ├── components/        # Reusable components
│   ├── pages/            # Page components
│   │   ├── AdminDashboard.jsx
│   │   └── AdminLogin.jsx
│   ├── context/          # React context
│   └── lib/              # Utility functions
└── package.json
```

## Development Notes

- The system uses localStorage for data persistence in development
- JWT tokens are stored in localStorage for authentication
- Admin routes are protected with middleware
- All new reports automatically get 'pending' status
- Status updates are tracked with timestamps and admin IDs

## Future Enhancements

- Database integration (MongoDB/PostgreSQL)
- File upload for images
- Email notifications
- Mobile app
- Advanced analytics and reporting
- Multi-language support
- Geographic mapping integration
