# Internship Management System - Full-Stack MERN Application

A complete web application for managing internship processes between a company and students from various universities.

## Features

### Four User Roles with Role-Based Access Control (RBAC):

1. **Student**
   - Register and create profile
   - Wait for Dean verification
   - Apply for internship after verification
   - Track application status
   - View assigned advisor details
   - Chat with advisor
   - Upload files (reports, documents)
   - View final evaluation/grade

2. **Department Dean (University Staff)**
   - Verify or reject student registrations
   - View all students from their university
   - Access student evaluations and grades

3. **Company Admin**
   - Create Dean and Advisor accounts
   - Review student applications
   - Accept or reject applications
   - Assign advisors to accepted students
   - Manage all users

4. **Advisor (Company Employee)**
   - View assigned students
   - Chat with students
   - Review uploaded files
   - Submit student evaluations

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Context API** - State management
- **Axios** - HTTP client

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Edit the `.env` file
   - Update `MONGODB_URI` with your MongoDB connection string
   - Change `JWT_SECRET` to a secure random string

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Project Structure

### Backend Structure
```
backend/
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   ├── auth.js              # JWT authentication & authorization
│   └── upload.js            # Multer file upload configuration
├── models/
│   ├── User.js              # User model (all roles)
│   ├── Chat.js              # Chat messages
│   ├── Evaluation.js        # Student evaluations
│   └── File.js              # Uploaded files
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── student.js           # Student routes
│   ├── dean.js              # Dean routes
│   ├── admin.js             # Admin routes
│   ├── advisor.js           # Advisor routes
│   ├── chat.js              # Chat routes
│   └── files.js             # File upload/download routes
├── uploads/                 # File storage directory
├── .env                     # Environment variables
├── server.js                # Main server file
└── package.json
```

### Frontend Structure
```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── StudentDashboard.js
│   │   ├── DeanDashboard.js
│   │   ├── CompanyDashboard.js
│   │   ├── AdvisorDashboard.js
│   │   ├── Chat.js
│   │   ├── FileUpload.js
│   │   ├── PrivateRoute.js
│   │   ├── Chat.css
│   │   ├── FileUpload.css
│   │   └── Dashboard.css
│   ├── context/
│   │   └── AuthContext.js   # Authentication state management
│   ├── pages/
│   │   ├── LoginPage.js
│   │   ├── RegisterPage.js
│   │   ├── Dashboard.js
│   │   ├── Auth.css
│   │   └── Dashboard.css
│   ├── services/
│   │   └── api.js           # API calls & axios configuration
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new student
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Student Routes
- `POST /api/student/apply` - Apply for internship
- `GET /api/student/status` - Get application status
- `GET /api/student/evaluation` - Get evaluation

### Dean Routes
- `GET /api/dean/pending-students` - Get pending students
- `PUT /api/dean/verify/:studentId` - Verify student
- `PUT /api/dean/reject/:studentId` - Reject student
- `GET /api/dean/evaluations` - Get all evaluations
- `GET /api/dean/verified-students` - Get verified students

### Admin Routes
- `POST /api/admin/create-dean` - Create dean account
- `POST /api/admin/create-advisor` - Create advisor account
- `GET /api/admin/applications` - Get pending applications
- `GET /api/admin/all-applications` - Get all applications
- `PUT /api/admin/accept/:studentId` - Accept application
- `PUT /api/admin/reject/:studentId` - Reject application
- `PUT /api/admin/assign-advisor/:studentId` - Assign advisor
- `GET /api/admin/advisors` - Get all advisors
- `GET /api/admin/deans` - Get all deans

### Advisor Routes
- `GET /api/advisor/students` - Get assigned students
- `POST /api/advisor/evaluate/:studentId` - Submit evaluation
- `GET /api/advisor/evaluation/:studentId` - Get evaluation
- `GET /api/advisor/evaluations` - Get all evaluations

### Chat Routes
- `POST /api/chat/send` - Send message
- `GET /api/chat/conversation/:userId` - Get conversation
- `GET /api/chat/conversations` - Get all conversations
- `GET /api/chat/unread-count` - Get unread count

### File Routes
- `POST /api/files/upload` - Upload file
- `GET /api/files/my-files` - Get student's files
- `GET /api/files/student/:studentId` - Get student files (advisor)
- `GET /api/files/all-files` - Get all files (advisor)
- `GET /api/files/download/:fileId` - Download file
- `DELETE /api/files/:fileId` - Delete file

## Workflow

1. **Student Registration**
   - Student signs up with email, password, name, university, and department
   - Status: Pending verification

2. **Dean Verification**
   - Dean logs in and sees pending students from their university
   - Dean verifies or rejects the student
   - If verified, student can now apply

3. **Student Application**
   - Verified student submits internship application
   - Application status: Pending

4. **Admin Review**
   - Company admin reviews applications
   - Admin accepts or rejects
   - If accepted, admin assigns an advisor

5. **Internship Period**
   - Student can chat with advisor
   - Student uploads files/reports
   - Advisor reviews files

6. **Evaluation**
   - Advisor submits final evaluation with grades and comments
   - Student and Dean can view the evaluation

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- File upload validation
- Input validation

## Default Credentials for Testing

You'll need to create a company admin account manually in MongoDB:

```javascript
{
  email: "admin@company.com",
  password: "$2a$10$...", // hashed version of "admin123"
  fullName: "Company Admin",
  role: "company-admin"
}
```

Then the admin can create Dean and Advisor accounts through the UI.

## Notes

- Ensure MongoDB is running before starting the backend
- The proxy is configured in `frontend/package.json` to forward API requests to `http://localhost:5000`
- File uploads are stored in the `backend/uploads` directory
- Chat messages are polled every 3 seconds (can be improved with WebSockets)

## Future Enhancements

- Real-time chat using Socket.io
- Email notifications
- File preview functionality
- Search and filter features
- Dashboard analytics
- Export evaluations to PDF
- Profile photo uploads
- Password reset functionality

## License

MIT

## Author

Built as a full-stack MERN demonstration project for internship management.
