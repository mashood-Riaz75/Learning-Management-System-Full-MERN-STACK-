# Teacher-Student LMS (Learning Management System)

A full-stack MERN application for managing teachers, students, and their learning progress. This system allows teachers to sign up, get approved by admins, add students, and manage their courses.

 Features

### Teacher Features
 Sign up with email verification
 Pending status until admin approval
 Add multiple students with details
 View all added students
 Update student information
 View student count
 Profile image upload

### Student Features
-  Automatic account creation when added by teacher
-  Receive login credentials via email
-  View personal profile
-  Profile image upload
-  Access courses assigned by teacher

### Admin Features
 Approve/reject pending teachers
 Schedule student deletions
 Manage all users

---

##  Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **Email Service:** Nodemailer
- **File Upload:** Multer
- **Scheduling:** Node-cron

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite
- **HTTP Client:** Axios
- **Styling:** CSS3
- **State Management:** Context API


##  Installation

### Prerequisites
- Node.js (v14+)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (see Environment Variables section)
echo "MONGO_URI=your_mongodb_uri" > .env
echo "JWT_SECRET=your_jwt_secret" >> .env
echo "MAIL_USER=your_email@gmail.com" >> .env
echo "MAIL_PASS=your_app_password" >> .env
echo "PORT=5000" >> .env

# Start development server
npm run dev
```

### Frontend Setup

```bash
cd my-react-app

# Install dependencies
npm install

# Start development server
npm run dev
```

---

##  Environment Variables

### Backend (.env)

```env
# Database
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/lms_database

# JWT
JWT_SECRET=your_super_secret_jwt_key_here

# Email Configuration (Gmail)
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_specific_password

# Server
PORT=5000
NODE_ENV=development
```

**Note:** For Gmail, generate an [App Password](https://myaccount.google.com/apppasswords) instead of using your regular password.

---

##  Running the Application

### Development Mode

**Backend:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

**Frontend:**
```bash
cd my-react-app
npm run dev
# Client runs on http://localhost:5173
```

### Production Mode

**Backend:**
```bash
npm start
```

**Frontend:**
```bash
npm run build
npm run preview
```

---

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### **Teacher Registration**
```http
POST /auth/register-teacher
```

**Request Body:**
```json
{
  "name": "John Teacher",
  "email": "teacher@example.com",
  "password": "securepassword123"
}
```

**Response (201):**
```json
{
  "message": "Teacher registration successful. Please wait for admin approval.",
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "John Teacher",
    "email": "teacher@example.com",
    "role": "teacher",
    "status": "pending"
  }
}
```

**Status Flow:** `pending` → (admin approval) → `accepted` OR `rejected`

---

#### **Login (Teacher/Student)**
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "teacher@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "teacher",
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "John Teacher",
    "email": "teacher@example.com",
    "role": "teacher",
    "profileImage": "",
    "status": "accepted"
  }
}
```

**Error (403 - Pending Teacher):**
```json
{
  "message": "Your account is pending admin approval"
}
```

---

### Teacher Endpoints

All teacher endpoints require:
- **Header:** `Authorization: Bearer <token>`

#### **Add Student**
```http
POST /teacher/add-student
```

**Request Body:**
```json
{
  "name": "Alice Student",
  "email": "alice@example.com",
  "rollNo": "2024001",
  "gender": "female",
  "department": "Computer Science",
  "courses": ["Mathematics", "Physics", "Chemistry"]
}
```

**Response (201):**
```json
{
  "message": "Student added successfully",
  "student": {
    "_id": "65a2b3c4d5e6f7g8h9i0j1k2",
    "user": "65a1b2c3d4e5f6g7h8i9j0k1",
    "teacher": "65a1b2c3d4e5f6g7h8i9j0k1",
    "rollNo": "2024001",
    "gender": "female",
    "department": "Computer Science",
    "courses": ["Mathematics", "Physics", "Chemistry"],
    "isDeleted": false,
    "createdAt": "2024-01-20T10:30:00Z"
  }
}
```

**Email Sent to Student:**
```
Subject: Your LMS Login Credentials
Body:
  Email: alice@example.com
  Password: (auto-generated password)
  Please login and change your password.
```

---

#### **Get My Students**
```http
GET /teacher/students
```

**Query Parameters:**
```
?search=alice  (optional - search by name or email)
```

**Response (200):**
```json
[
  {
    "_id": "65a2b3c4d5e6f7g8h9i0j1k2",
    "user": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "Alice Student",
      "email": "alice@example.com"
    },
    "teacher": "65a0b1c2d3e4f5g6h7i8j9k0",
    "rollNo": "2024001",
    "gender": "female",
    "department": "Computer Science",
    "courses": ["Mathematics", "Physics", "Chemistry"],
    "createdAt": "2024-01-20T10:30:00Z"
  }
]
```

---

#### **Get Student Count**
```http
GET /teacher/students/count
```

**Response (200):**
```json
{
  "count": 15
}
```

---

#### **Update Student**
```http
PUT /teacher/student/:studentId
```

**URL Parameter:**
```
:studentId = 65a2b3c4d5e6f7g8h9i0j1k2
```

**Request Body:**
```json
{
  "name": "Alice Updated",
  "email": "alice.new@example.com",
  "rollNo": "2024001",
  "gender": "female",
  "department": "Information Technology",
  "courses": ["DataStructures", "Algorithms", "Database"]
}
```

**Response (200):**
```json
{
  "message": "Student updated successfully",
  "student": {
    "_id": "65a2b3c4d5e6f7g8h9i0j1k2",
    "user": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "Alice Updated",
      "email": "alice.new@example.com"
    },
    "rollNo": "2024001",
    "gender": "female",
    "department": "Information Technology",
    "courses": ["DataStructures", "Algorithms", "Database"]
  }
}
```

---

### Student Endpoints

All student endpoints require:
- **Header:** `Authorization: Bearer <token>`

#### **Get My Profile**
```http
GET /student/me
```

**Response (200):**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "name": "Alice Student",
  "email": "alice@example.com",
  "role": "student",
  "profileImage": "http://localhost:5000/uploads/65a1b2c3d4e5f6g7h8i9j0k1.jpg",
  "createdAt": "2024-01-20T10:30:00Z"
}
```

---

#### **Upload Profile Image**
```http
PUT /student/upload-image
```

**Content-Type:** `multipart/form-data`

**Form Data:**
```
profileImage: <image_file>  (File object)
```

**Response (200):**
```json
{
  "message": "Image uploaded successfully",
  "profileImage": "http://localhost:5000/uploads/65a1b2c3d4e5f6g7h8i9j0k1.jpg",
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "Alice Student",
    "profileImage": "http://localhost:5000/uploads/65a1b2c3d4e5f6g7h8i9j0k1.jpg"
  }
}
```

---

#### **Get Students by Teacher** (Teacher viewing their students)
```http
GET /student/teacher/students
```

**Response (200):**
```json
[
  {
    "_id": "65a2b3c4d5e6f7g8h9i0j1k2",
    "user": {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "Alice Student",
      "email": "alice@example.com"
    },
    "rollNo": "2024001",
    "gender": "female",
    "department": "Computer Science",
    "courses": ["Mathematics", "Physics", "Chemistry"]
  }
]
```

---

##  Authentication

### JWT Token Structure

Tokens are valid for **7 days**. Include in request header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Protected Routes

| Route | Role Required | Status Required |
|-------|---------------|-----------------|
| POST /teacher/add-student | teacher | accepted |
| GET /teacher/students | teacher | accepted |
| GET /teacher/students/count | teacher | accepted |
| PUT /teacher/student/:id | teacher | accepted |
| GET /student/me | student | - |
| PUT /student/upload-image | student | - |
| GET /student/teacher/students | teacher | accepted |





### For Teachers

1. **Sign Up**
   - Navigate to Register
   - Fill in name, email, password
   - Submit - you'll see "Pending admin approval"

2. **Wait for Approval**
   - Admin must approve your account
   - You'll receive an email confirmation

3. **Login**
   - Once approved, login with your credentials
   - Access Teacher Dashboard

4. **Add Student**
   - Click "Add Student" button
   - Fill in: name, email, rollNo, gender, department, courses
   - Student receives login credentials via email

5. **Manage Students**
   - View all your students
   - Search by name or email
   - Update student information
   - View total student count

### For Students

1. **Receive Email**
   - Teacher adds you → you get credentials via email

2. **First Login**
   - Use email and auto-generated password
   - IMPORTANT: Change password on first login

3. **Access Dashboard**
   - View profile
   - Upload profile picture
   - View assigned courses

---



---



---

