# Connectly – Mini Social Media Application

Connectly is a full-stack social media application where users can create accounts, share posts, upload images, like posts, and interact with other users through comments.

## 🚀 Features

- User Registration and Login
- Secure Authentication using JWT
- Password Hashing using bcrypt
- Create text-based posts
- Upload images with posts using Cloudinary
- View posts in a public social feed
- Like and Unlike posts
- Add comments with usernames
- Delete your own posts
- Responsive user interface
- Light and Dark Mode
- Pagination support

## 🛠️ Tech Stack

**Frontend**
- React.js
- React Bootstrap
- CSS
- Axios
- React Router DOM

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Multer
- Cloudinary

## 📁 Project Structure

```text
Social-media/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Student-Lavkush/Social-media.git
cd Social-media
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend:

```bash
npm run dev
```

## 🔐 Security

- Passwords are hashed before storing in MongoDB.
- JWT is used to authenticate protected routes.
- Environment variables are used to store sensitive credentials.
- Users can delete only their own posts.

## 🌐 Live Demo

- **Frontend:** https://social-media-pearl-zeta.vercel.app/
- **Backend:** https://social-media-8e0o.onrender.com
- **GitHub:** https://github.com/Student-Lavkush/Social-media

## 👨‍💻 Developer

**Lavkush Parashar**

B.Tech – Computer Science and Engineering

ABES Engineering College

---

Built as a Full Stack Development Internship Assignment.