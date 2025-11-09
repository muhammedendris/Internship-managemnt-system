# Quick Start Guide

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)

## Step-by-Step Setup

### 1. Install MongoDB (if not already installed)

**Option A: Local MongoDB**
- Download from https://www.mongodb.com/try/download/community
- Install and start MongoDB service

**Option B: MongoDB Atlas (Cloud)**
- Create free account at https://www.mongodb.com/cloud/atlas
- Create a cluster and get connection string

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit the .env file and update:
# - MONGODB_URI (your MongoDB connection string)
# - JWT_SECRET (change to a secure random string)

# Create admin user
npm run create-admin

# Start the backend server
npm run dev
```

Backend will run on **http://localhost:5000**

### 3. Frontend Setup

Open a new terminal:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the React app
npm start
```

Frontend will run on **http://localhost:3000**

## Testing the Application

### 1. Login as Admin
- Open http://localhost:3000
- Click "Login"
- Email: `admin@company.com`
- Password: `admin123`

### 2. Create Dean Account
- From admin dashboard, go to "Deans" tab
- Click "Create New Dean"
- Fill in the form:
  - Full Name: John Doe
  - Email: dean@university.edu
  - Password: dean123
  - University: ABC University
  - Department: Computer Science

### 3. Create Advisor Account
- From admin dashboard, go to "Advisors" tab
- Click "Create New Advisor"
- Fill in the form:
  - Full Name: Jane Smith
  - Email: advisor@company.com
  - Password: advisor123

### 4. Register as Student
- Logout from admin
- Go to Register page
- Fill in student details:
  - Full Name: Alice Johnson
  - Email: alice@student.edu
  - Password: student123
  - University: ABC University
  - Department: Computer Science

### 5. Verify Student (as Dean)
- Logout from student account
- Login as Dean (dean@university.edu / dean123)
- Go to "Pending Students" tab
- Click "Verify" for Alice Johnson

### 6. Apply for Internship (as Student)
- Logout from dean account
- Login as Student (alice@student.edu / student123)
- Click "Apply for Internship" button

### 7. Accept Application & Assign Advisor (as Admin)
- Logout from student account
- Login as Admin
- Go to "Applications" tab
- Click "Accept" for Alice's application
- Select an advisor from the dropdown
- The advisor is now assigned

### 8. Test Chat & Files (as Student & Advisor)
- Login as Student
- You can now:
  - See assigned advisor
  - Chat with advisor
  - Upload files
  - View evaluation (once submitted)

- Login as Advisor
- You can:
  - See assigned students
  - Chat with students
  - Download student files
  - Submit evaluations

## Complete Workflow Example

```
1. Student registers → Status: Pending
2. Dean verifies student → Status: Verified
3. Student applies → Application Status: Pending
4. Admin accepts → Application Status: Accepted
5. Admin assigns advisor → Student & Advisor can now interact
6. Student uploads files, chats with advisor
7. Advisor reviews files, submits evaluation
8. Student & Dean can view evaluation
```

## Common Issues & Solutions

### Backend won't start
- Check if MongoDB is running
- Verify MONGODB_URI in .env file
- Check if port 5000 is available

### Frontend won't connect to backend
- Ensure backend is running on port 5000
- Check the proxy setting in frontend/package.json

### "Network Error" when making requests
- Make sure both frontend and backend are running
- Check browser console for CORS errors
- Verify API base URL in frontend/src/services/api.js

### File uploads not working
- Ensure the uploads/ directory exists in backend
- Check file size (max 10MB)
- Verify file types (pdf, doc, docx, jpg, png, txt)

## Default Ports
- Backend: http://localhost:5000
- Frontend: http://localhost:3000
- MongoDB: mongodb://localhost:27017 (local)

## Next Steps
- Change default passwords
- Configure production environment variables
- Set up email notifications (future enhancement)
- Deploy to production server

## Support
If you encounter any issues, check:
1. Node.js version (should be v14+)
2. MongoDB connection
3. All dependencies installed
4. Correct environment variables
5. Both servers running

Enjoy using the Internship Management System!
