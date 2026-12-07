# ⚡ ChyperCodx — Developer Snippet & Architecture Flowchart Hub

![MERN Stack](https://img.shields.io/badge/Stack-MERN-10B981?style=for-the-badge)
![React Flow](https://img.shields.io/badge/Diagrams-React_Flow-09090B?style=for-the-badge&logo=react)
![Monaco Editor](https://img.shields.io/badge/Editor-Monaco-18181B?style=for-the-badge&logo=visualstudiocode)
![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=for-the-badge&logo=vercel)
![Render](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render)

**ChyperCodx** is a minimalist, dark-mode full-stack MERN application where developers can write, organize, and share code snippets alongside interactive system architecture flowcharts inside a single split-screen workspace.

🔗 **Live Demo:** [https://chypercodx.vercel.app/](https://chypercodx.vercel.app/)

---

## ✨ Key Features

- **Split-Screen Workspace:** Write code on the left (`Monaco Editor`) and design system architecture on the right (`React Flow`), with 1-click toggles for *Split View*, *Code Only*, and *Canvas Only*.
- **Interactive Flowchart Builder:** Drag-and-drop custom-styled nodes (*Frontend*, *API / Service*, *Database*, *Auth / Middleware*, *Note*), double-click to edit labels, connect with animated edges, and export diagrams as **PNG**.
- **VS Code-Grade Code Editor:** Syntax highlighting for JavaScript, TypeScript, Python, JSON, and Markdown with 1-click copy.
- **Zero-Friction Explore & Demo Mode:** Browse public blueprints and launch the interactive demo canvas without signing up.
- **1-Click Forking:** Clone any public snippet and flowchart into your personal dashboard to customize and build upon.
- **Public / Private Visibility:** Keep personal notes private or share public blueprints in your portfolio.
- **Fast Search & Tag Filtering:** Full-text MongoDB indexing on titles and tags (`MERN`, `Auth`, `API`, `Database`, `Microservices`).

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React (Vite), Tailwind CSS, React Flow, `@monaco-editor/react`, Lucide React, Axios, `html-to-image` |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, CORS, Dotenv |
| **Database** | MongoDB Atlas, Mongoose |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## 📁 Folder Structure

```text
chypercodx/
├── client/                       # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/           # Navbar, CodeEditor, FlowchartCanvas, ProjectCard
│   │   ├── pages/                # Explore, Workspace, Dashboard, Auth
│   │   ├── context/              # AuthContext
│   │   └── services/             # Axios API setup
│   └── package.json
│
├── server/                       # Node.js + Express + MongoDB
│   ├── config/db.js
│   ├── controllers/              # authController, projectController
│   ├── middleware/auth.js        # JWT protection
│   ├── models/                   # User, SnippetFlow
│   ├── routes/                   # authRoutes, projectRoutes
│   ├── seed.js                   # Seeds 3 public demo blueprints
│   └── server.js
│
└── package.json                  # Root concurrently script
```

---

## 🚀 Local Setup & Installation

### 1. Clone the Repository
```bash
git clone [https://github.com/anshumannegi245/chypercodx.git](https://github.com/anshumannegi245/chypercodx.git)
cd chypercodx
```

### 2. Install Dependencies
```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

### 3. Configure Environment Variables
Create a `.env` file inside `/server`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_super_secret_jwt_key
```

### 4. Seed Demo Templates (Optional)
```bash
cd server
node seed.js
cd ..
```

### 5. Run the App
```bash
npm run dev
```

---

## 🔌 API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Private | Get logged-in user profile |
| `GET` | `/api/projects/public` | Public | Fetch public projects (`?search=` & `?tag=`) |
| `GET` | `/api/projects/my` | Private | Fetch user's saved and forked projects |
| `POST` | `/api/projects` | Private | Create a new snippet + flowchart |
| `PUT` | `/api/projects/:id` | Private | Update existing project |
| `DELETE` | `/api/projects/:id` | Private | Delete owned project |
| `POST` | `/api/projects/:id/fork` | Private | Fork a public project |

---

## 📄 License

This project is licensed under the **MIT License**.
