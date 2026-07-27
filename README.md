# 🏢 Consultancy CRM

> A robust, full-stack Customer Relationship Management (CRM) system designed to streamline business operations, employee management, and client interactions.

Developed as a comprehensive Final Project during my May-July Internship.

---

## 📖 About The Project

In the fast-paced world of consultancy, managing relationships, sales pipelines, and human resources can become overwhelming. This CRM was built to provide a centralized, scalable, and intuitive platform to handle these core business operations. 

Whether you're an HR Manager overseeing employee records, a Sales Executive tracking leads, or a Super Admin managing the entire system, this application provides role-specific dashboards and tools to make your day-to-day tasks effortless.

### 🌟 Key Features

- **Role-Based Access Control (RBAC):** Secure, tailored experiences for Super Admins, HR Managers, HR Executives, Sales Managers, Sales Executives, and standard Employees.
- **Human Resources Management:** Streamlined employee onboarding, tracking, and management.
- **Sales Pipeline Tracking:** Efficient tools to monitor leads, conversions, and sales metrics.
- **Intuitive UI/UX:** A clean, responsive interface designed for productivity and ease of use.
- **Secure Authentication:** Robust login system ensuring data privacy and security.

## 🛠️ Tech Stack

This project is built using the **MERN** stack:

- **MongoDB** - NoSQL database for flexible data storage.
- **Express.js** - Fast, unopinionated web framework for Node.js.
- **React.js** - Dynamic frontend library for building user interfaces.
- **Node.js** - Powerful JavaScript runtime for the backend server.

---

## 🚀 Getting Started

Follow these steps to set up the project locally on your machine.

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v14 or higher)
- [npm](https://www.npmjs.com/)
- A [MongoDB Atlas](https://www.mongodb.com/atlas/database) account (or a local MongoDB instance)

### Installation

1. **Configure Environment Variables:**
   - Navigate to the `server` directory.
   - Set up your MongoDB Atlas connection in a `.env` file:
     ```env
     MONGO_URI=your_mongodb_connection_string_here
     ```

2. **Install Dependencies & Seed the Database:**
   Populate the database with initial roles and users so you can log in immediately.
   ```bash
   cd server
   npm install
   npm run seed
   ```

3. **Start the Backend Server:**
   ```bash
   # Still in the server directory
   npm run dev
   ```

4. **Start the Frontend Client:**
   Open a new terminal window/tab:
   ```bash
   cd client
   npm install
   npm run dev
   ```

The application should now be running! The frontend typically runs on `http://localhost:3000` or `http://localhost:5173` depending on your setup.

---

## 🔐 Default Login Credentials

After running the `npm run seed` command, the following default accounts are created for testing purposes:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@crm.com` | `admin1234` |
| **HR Manager** | `hr@crm.com` | `password123` |
| **HR Executive** | `hrexec@crm.com` | `password123` |
| **Sales Manager** | `sales@crm.com` | `password123` |
| **Sales Executive** | `salesexec@crm.com` | `password123` |
| **Employees (1-5)** | `emp1@crm.com` to `emp5@crm.com` | `password123` |

*Note: For security reasons, it is highly recommended to change these credentials in a production environment.*

---

## 🎓 Acknowledgements

This project was developed as my **Final Project** for my internship from May to July. It represents the culmination of my learning in full-stack development, system architecture, and modern web technologies. 

Thank you to my mentors and peers for their guidance and support throughout this journey!
