# 🏥 HealVerse - Hospital Management System

A modern **Full Stack Hospital Management System** designed to streamline healthcare operations by connecting hospitals, doctors, staff, and patients through a secure digital platform.

HealVerse provides a centralized system for managing hospital workflows including patient records, appointments, prescriptions, medical reports, emergency cases, and hospital resources.

The project focuses on building a scalable healthcare platform with secure authentication, role-based access control, and efficient data management.

---

# ✨ Features

## 🔐 Authentication & Security

* Secure user registration and login
* Email verification system
* JWT-based authentication
* HTTP-only cookie-based token storage
* Password encryption
* Protected routes
* Role-based authorization

### Supported Roles

| Role    | Access                              |
| ------- | ----------------------------------- |
| Admin   | Complete hospital management        |
| Doctor  | Patient care and medical operations |
| Staff   | Hospital operations                 |
| Patient | Personal healthcare information     |

---

# 🏥 Hospital Management

### Hospital Module

Manage hospital information:

* Hospital profile
* Hospital departments
* Doctors
* Staff members
* Hospital resources

---

# 🏢 Department Management

Features:

* Create departments
* Assign doctors
* Manage department information
* Track department activities

Examples:

* Cardiology
* Neurology
* Orthopedics
* Emergency

---

# 👨‍⚕️ Doctor Management

Doctors can:

* Create professional profiles
* Manage appointments
* Access patient information
* Add medical records
* Generate prescriptions

---

# 👥 Staff Management

Hospital administrators can:

* Add staff members
* Assign roles
* Manage permissions
* Track staff information

---

# 🧑 Patient Management

Patient features:

* Patient registration
* Personal profile
* Medical history
* Appointment history
* Prescriptions
* Reports

---

# 📅 Appointment Management

The appointment system allows:

* Doctor availability management
* Appointment scheduling
* Appointment status updates
* Patient-doctor interaction tracking

Future enhancement:

* Real-time appointment notifications using Socket.IO

---

# 🩺 Medical Record Management

Digital medical records allow doctors to maintain:

* Diagnosis information
* Treatment history
* Patient observations
* Healthcare notes

Benefits:

* Faster access to patient history
* Reduced paperwork
* Centralized healthcare data

---

# 💊 Prescription Management

Doctors can:

* Create prescriptions
* Update prescriptions
* View previous prescriptions

Patients can:

* Access prescribed medicines
* View prescription history

---

# 📄 Medical Report Management

The report module manages:

* Lab reports
* Medical documents
* Diagnostic records

Future integration:

* Cloud file storage

---

# 🚨 Emergency Patient Management

Handles emergency workflows:

* Emergency patient registration
* Priority handling
* Quick access to patient information

---

# 🛏️ Room & Bed Management

Hospital infrastructure management:

* Room creation
* Bed allocation
* Bed availability tracking

---

# 🏗️ System Architecture

```
                 Client Layer

        React.js + Tailwind CSS

                    |
                    |

              API Communication

                    |
                    |

             Backend Application

          Node.js + Express.js

                    |
                    |

             Business Logic Layer

 Authentication | Authorization | Validation

                    |
                    |

                 Database

                 MongoDB
```

---

# 🛠️ Tech Stack

## Frontend

* React.js
* Tailwind CSS
* Axios
* React Router
* Context API / State Management

---

## Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT Authentication
* Joi Validation
* Nodemailer

---

## Development Tools

* Git
* GitHub
* Postman
* VS Code
* MongoDB Compass

---

# 📂 Project Structure

```
HealVerse
│
├── frontend
│   │
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── hooks
│   │   ├── services
│   │   └── utils
│   │
│   └── package.json
│
│
├── backend
│   │
│   ├── controllers
│   ├── models
│   ├── routes
│   ├── middleware
│   ├── services
│   ├── utils
│   └── server.js
│
│
└── README.md
```

---

# 🗄️ Database Design

## Main Collections

### User

Stores:

* Name
* Email
* Password
* Role
* Verification status

### Hospital

Stores:

* Hospital information
* Departments
* Staff

### Doctor

Stores:

* Doctor details
* Specialization
* Department

### Patient

Stores:

* Personal details
* Healthcare information

### Appointment

Stores:

* Patient
* Doctor
* Date
* Status

### Medical Record

Stores:

* Diagnosis
* Treatment
* Medical history

### Prescription

Stores:

* Medicines
* Dosage
* Instructions

### Report

Stores:

* Medical reports
* Documents

### Room

Stores:

* Room details
* Capacity

### Bed

Stores:

* Bed number
* Availability

---

# 🔑 Authentication Flow

```
             User Registration

                    |

                    ↓

          Email Verification Token

                    |

                    ↓

               User Login

                    |

                    ↓

              JWT Generation

                    |

                    ↓

          Protected API Access

                    |

                    ↓

        Role Based Authorization
```

---

# 🔒 Security Implementation

Implemented security practices:

✅ JWT authentication
✅ HTTP-only cookies
✅ Password hashing
✅ Input validation
✅ Protected API routes
✅ Role-based access control

---

# 📡 API Modules

| Module             | Purpose                 |
| ------------------ | ----------------------- |
| Authentication API | Register, Login, Verify |
| Hospital API       | Hospital management     |
| Department API     | Department operations   |
| Doctor API         | Doctor management       |
| Staff API          | Staff management        |
| Patient API        | Patient operations      |
| Appointment API    | Scheduling              |
| Medical Record API | Patient history         |
| Prescription API   | Medicines               |
| Report API         | Medical documents       |
| Emergency API      | Emergency cases         |
| Room API           | Room management         |
| Bed API            | Bed allocation          |

---

# ⚙️ Installation & Setup

## Clone Repository

```bash
git clone https://github.com/NikhilNaik23/healverse.git

cd healverse
```

---

# Backend Setup

```bash
cd backend

npm install
```

Create `.env` file:

```env
PORT=5000

MONGO_URI=your_mongodb_connection

JWT_SECRET=your_secret_key

EMAIL_HOST=smtp_service

EMAIL_USER=email

EMAIL_PASSWORD=password
```

Run backend:

```bash
npm run dev
```

---

# Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

---

# 📸 Screenshots

Add screenshots here:

```
/assets/screenshots

├── dashboard.png
├── patient.png
├── doctor.png
├── appointment.png
└── reports.png
```

---

# 🚀 Future Enhancements

## Real-Time Features

* Socket.IO notifications
* Live appointment updates
* Doctor availability tracking

## Advanced Healthcare Features

* Online consultation
* Video calling
* Payment integration
* AI-assisted healthcare insights

## Platform Improvements

* Mobile application
* Cloud storage integration
* Analytics dashboard
* Hospital performance reports

---

# 📈 Learning Outcomes

Through HealVerse, the following concepts were implemented:

* Full-stack application architecture
* REST API development
* Authentication systems
* Authorization design
* Database modeling
* Healthcare workflow design
* Production-level backend development

---

# 🤝 Contribution

Contributions are welcome.

Steps:

1. Fork the repository
2. Create a new branch

```bash
git checkout -b feature/new-feature
```

3. Commit changes

```bash
git commit -m "Added new feature"
```

4. Push changes

```bash
git push origin feature/new-feature
```

5. Open a Pull Request

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Developer

## Nikhil Naik

Full Stack Developer

Focused on:

* Backend Engineering
* System Design
* Secure Application Development

---

⭐ If you find this project useful, consider giving it a star.
