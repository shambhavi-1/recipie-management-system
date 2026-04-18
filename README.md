# 🍽️ RMS — Recipe Management System

A premium, editorial-grade Recipe Management System built with the **MERN** stack. Designed with a focus on visual excellence, smooth animations, and comprehensive administrative control.

![RMS Preview](https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80)

## ✨ Key Features

### 👩‍🍳 For Users
- **Discovery Journal**: Explore recipes with a beautiful editorial-style grid and advanced filtering.
- **Recipe Composition**: Create and edit your own culinary manuscripts with detailed ingredients and steps.
- **Treasures**: Bookmark your favorite recipes to your personal collection.
- **Reflections**: Share your feedback through a dual rating and commenting system.
- **Live Notifications**: Real-time updates when others interact with your recipes (powered by Socket.io).

### 🛠️ For Admins (The Curator)
- **Central Dashboard**: High-level overview of system stats and activity logs.
- **Recipe Archives**: Moderate submitted recipes and manage their visibility.
- **Item Ratings**: A dedicated pagination-powered moderation interface for managing user ratings.
- **Community Management**: Role-based access control (Admin/User) and user status management.
- **Conversations**: Advanced comment moderation with flagging capabilities.

## 🚀 Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Framer Motion, Zustand, Lucide/Hi Icons.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose).
- **Real-time**: Socket.io.
- **Image Hosting**: Cloudinary.

## 🛠️ Installation & Setup

Follow these steps to get the project running locally:

### 1. Prerequisites
- Node.js (v18 or higher)
- MongoDB (Local or Atlas)
- Git

### 2. Clone the Repository
```bash
git clone https://github.com/creativethink28-glitch/CTCS-128-RECIPE-MANAGEMENT-SYSTEM.git
cd CTCS-128-RECIPE-MANAGEMENT-SYSTEM
```

### 3. Server Configuration
```bash
cd server
npm install
```
Create a `.env` file in the `server` directory:
```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
REFRESH_TOKEN_SECRET=your_refresh_secret
CLOUDINARY_CLOUD_NAME=name
CLOUDINARY_API_KEY=key
CLOUDINARY_API_SECRET=secret
```

### 4. Client Configuration
```bash
cd ../client
npm install
```

### 5. Running the Application
Open two terminals:

**Terminal 1 (Server):**
```bash
cd server
npm start
```

**Terminal 2 (Client):**
```bash
cd client
npm run dev
```

The application will be available at `http://localhost:5173`.

## 📁 Project Structure
```text
├── client/          # Frontend - React + Vite
│   ├── src/
│   │   ├── components/  # Reusable UI elements
│   │   ├── pages/       # Page views & Admin sub-pages
│   │   ├── context/     # Auth & Socket state
│   │   └── utils/       # API & Image helpers
├── server/          # Backend - Node + Express
│   ├── controllers/ # Business logic
│   ├── models/      # MongoDB Schemas
│   ├── routes/      # API Endpoints
│   └── services/    # Third-party integrations
```

---
Developed with ❤️ for the Culinary Community.
