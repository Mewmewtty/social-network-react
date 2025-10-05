# 🧠 Red Social – React + Node.js + MongoDB  
_App Full-Stack: Frontend con React/Vite + API REST con Node.js y MongoDB_

---

## 📑 Índice

- [Descripción](#-descripción)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Requisitos](#-requisitos)
- [Variables de entorno](#-variables-de-entorno)
- [Instalación y ejecución](#-instalación-y-ejecución)
- [Scripts disponibles](#-scripts-disponibles)
- [Endpoints principales](#-endpoints-principales)
- [Tecnologías](#-tecnologías)
- [Solución de problemas](#-solución-de-problemas)
- [Autor](#-autor)
- [Licencia](#-licencia)

---

## 🧾 Descripción

Esta aplicación full-stack simula una **red social completa**, compuesta por:

- Un **frontend** desarrollado en **React + Vite**
- Una **API REST** desarrollada en **Node.js + Express + MongoDB**

El sistema permite:

- Registro e inicio de sesión de usuarios (JWT)
- Edición de perfil con subida de avatar
- Seguir y dejar de seguir a otros usuarios
- Crear, listar y eliminar publicaciones con imagen opcional
- Ver un feed personalizado y listados paginados de usuarios

---

## 📁 Estructura del proyecto

```bash
Social_network/
├─ api-rest-social-network/     # Backend (Node/Express + MongoDB)
└─ social-network/              # Frontend (React + Vite)
```

> Este README pertenece a la carpeta raíz del proyecto.  
> Cada subcarpeta mantiene su propio `package.json`, pero desde la raíz puedes lanzar ambos a la vez.

---

## ⚙️ Requisitos

- **Node.js >= 18** (versión LTS recomendada)
- **npm / pnpm / yarn**
- **MongoDB** (local o en Atlas)

---

## 🔐 Variables de entorno

Crea archivos `.env` **en cada subproyecto**.  
**No los subas al repositorio.**

### 🖥️ Backend — `api-rest-social-network/.env`

```bash
PORT=3900
MONGO_URI=mongodb://localhost:27017/social_network
JWT_SECRET=your_jwt_secret_key_here
CLIENT_URL=http://localhost:5173
```

### 💻 Frontend — `social-network/.env`

```bash
VITE_API_URL=http://localhost:3900/api/
```

> La barra final (`/`) es intencional. Ajusta la URL al entorno de producción si es necesario.

---

## 🚀 Instalación y ejecución

Desde la **raíz** del proyecto:

```bash
# 1) Instalar dependencias de ambos subproyectos
npm --prefix social-network install
npm --prefix api-rest-social-network install

# 2) (Opcional) Instalar "concurrently" para ejecutar ambos a la vez
npm install -D concurrently

# 3) Crear los archivos .env según los ejemplos anteriores

# 4) Ejecutar ambos proyectos simultáneamente
npm run dev
```

> También puedes iniciar cada uno por separado entrando a su carpeta y usando `npm run dev`.

---

## 🧪 Scripts disponibles

Guarda este `package.json` en la **raíz** del monorepo:

```json
{
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm:dev:client\" \"npm:dev:server\"",
    "dev:client": "npm --prefix social-network run dev",
    "dev:server": "npm --prefix api-rest-social-network run dev",
    "build": "npm --prefix social-network run build",
    "start": "npm --prefix api-rest-social-network run start"
  },
  "devDependencies": {
    "concurrently": "^9.0.0"
  }
}
```

### Scripts locales

#### Frontend (`social-network/`)
- `npm run dev` → servidor de desarrollo (Vite)
- `npm run build` → build de producción en `dist/`
- `npm run preview` → vista previa local del build

#### Backend (`api-rest-social-network/`)
- `npm run dev` → servidor en modo desarrollo (nodemon)
- `npm start` → ejecución normal del servidor

---

## 📡 Endpoints principales

### 👤 Usuarios
- `POST /api/user/register` — Registrar usuario
- `POST /api/user/login` — Iniciar sesión
- `GET /api/user/profile/:id` — Obtener perfil
- `PUT /api/user/update` — Actualizar usuario
- `POST /api/user/upload` — Subir avatar
- `GET /api/user/avatar/:image` — Obtener avatar
- `GET /api/user/counters/:id?` — Contadores de seguidores/publicaciones

### 👥 Seguimientos
- `POST /api/follow/save` — Seguir usuario
- `DELETE /api/follow/unfollow/:id` — Dejar de seguir
- `GET /api/follow/following/:id?/:page?` — Usuarios seguidos
- `GET /api/follow/followers/:id?/:page?` — Seguidores

### 📝 Publicaciones
- `POST /api/publication/save` — Crear publicación
- `GET /api/publication/detail/:id` — Detalles de publicación
- `DELETE /api/publication/remove/:id` — Eliminar publicación
- `GET /api/publication/user/:id/:page?` — Publicaciones por usuario
- `GET /api/publication/feed/:page?` — Feed general
- `POST /api/publication/upload/:id` — Subir imagen
- `GET /api/publication/media/:image` — Obtener imagen

---

## 🧩 Tecnologías

**Frontend:**  
React 18 · Vite · React Router · Context API · CSS (Tailwind v4 opcional)

**Backend:**  
Node.js · Express · MongoDB/Mongoose · JWT · Multer · Bcrypt · dotenv · validator · moment

---

## 🛠️ Solución de problemas

- **401 / 403** → revisa el token en la cabecera `Authorization` y CORS en el backend.  
- **Imágenes** → asegúrate de incluir nombre y extensión correctos en la URL.  
- **Paginación** → comprueba los parámetros de consulta.  
- **`VITE_API_URL`** → debe apuntar a `http://localhost:3900/api/` en desarrollo.

---

## 👤 Autor

**Marta Camp**  
[GitHub](https://github.com/Mewmewtty)

---

## 📝 Licencia

MIT 

---

## 📦 `.gitignore` recomendado (raíz)

```bash
# Root
.env
node_modules
dist

# Frontend
social-network/node_modules
social-network/dist
social-network/.env

# Backend
api-rest-social-network/node_modules
api-rest-social-network/uploads
api-rest-social-network/.env
```

---

# 🧠 Social Network – React + Node.js + MongoDB  
_Full-Stack App: React/Vite Frontend + Node.js REST API + MongoDB_

---

## 📑 Table of Contents

- [Description](#description)
- [Project Structure](#project-structure)
- [Requirements](#requirements)
- [Environment Variables](#environment-variables)
- [Installation & Run](#installation--run)
- [Available Scripts](#available-scripts)
- [Main API Endpoints](#main-api-endpoints)
- [Tech Stack](#tech-stack)
- [Troubleshooting](#troubleshooting)
- [Author](#author)
- [License](#license)

---

## 🧾 Description

This full-stack application simulates a **complete social network**, composed of:

- A **frontend** built with **React + Vite**
- A **REST API** built with **Node.js + Express + MongoDB**

Features include:

- User registration and login (JWT)
- Profile editing with avatar upload
- Follow/unfollow other users
- Create, list and delete posts with optional images
- Personalized feed and paginated user lists

---

## 📁 Project Structure

```bash
Social_network/
├─ api-rest-social-network/     # Backend (Node/Express + MongoDB)
└─ social-network/              # Frontend (React + Vite)
```

> This README belongs to the project root.  
> Each subfolder has its own `package.json`, but you can run both from the root.

---

## ⚙️ Requirements

- **Node.js >= 18** (LTS recommended)
- **npm / pnpm / yarn**
- **MongoDB** (local or Atlas)

---

## 🔐 Environment Variables

Create `.env` files **in each subproject**.  
**Do not commit them to the repository.**

### 🖥️ Backend — `api-rest-social-network/.env`

```bash
PORT=3900
MONGO_URI=mongodb://localhost:27017/social_network
JWT_SECRET=your_jwt_secret_key_here
CLIENT_URL=http://localhost:5173
```

### 💻 Frontend — `social-network/.env`

```bash
VITE_API_URL=http://localhost:3900/api/
```

> The trailing slash (`/`) is intentional. Adjust for production if needed.

---

## 🚀 Installation & Run

From the **project root**:

```bash
# 1) Install dependencies for both subprojects
npm --prefix social-network install
npm --prefix api-rest-social-network install

# 2) (Optional) Install concurrently to run both together
npm install -D concurrently

# 3) Create the .env files using the examples above

# 4) Launch both projects simultaneously
npm run dev
```

> You can also run each one separately using `npm run dev` inside their folders.

---

## 🧪 Available Scripts

Save this `package.json` in the **project root**:

```json
{
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm:dev:client\" \"npm:dev:server\"",
    "dev:client": "npm --prefix social-network run dev",
    "dev:server": "npm --prefix api-rest-social-network run dev",
    "build": "npm --prefix social-network run build",
    "start": "npm --prefix api-rest-social-network run start"
  },
  "devDependencies": {
    "concurrently": "^9.0.0"
  }
}
```

### Local Scripts

#### Frontend (`social-network/`)
- `npm run dev` → Vite development server
- `npm run build` → production build in `dist/`
- `npm run preview` → local preview of build

#### Backend (`api-rest-social-network/`)
- `npm run dev` → development mode (nodemon)
- `npm start` → run normally

---

## 📡 Main API Endpoints

### 👤 Users
- `POST /api/user/register` — register
- `POST /api/user/login` — login
- `GET /api/user/profile/:id` — get profile
- `PUT /api/user/update` — update user
- `POST /api/user/upload` — upload avatar
- `GET /api/user/avatar/:image` — get avatar
- `GET /api/user/counters/:id?` — follower/post counters

### 👥 Follows
- `POST /api/follow/save` — follow user
- `DELETE /api/follow/unfollow/:id` — unfollow user
- `GET /api/follow/following/:id?/:page?` — following list
- `GET /api/follow/followers/:id?/:page?` — followers list

### 📝 Publications
- `POST /api/publication/save` — create post
- `GET /api/publication/detail/:id` — post details
- `DELETE /api/publication/remove/:id` — delete post
- `GET /api/publication/user/:id/:page?` — user posts
- `GET /api/publication/feed/:page?` — feed
- `POST /api/publication/upload/:id` — upload image
- `GET /api/publication/media/:image` — get image

---

## 🧩 Tech Stack

**Frontend:**  
React 18 · Vite · React Router · Context API · CSS (optional Tailwind v4)

**Backend:**  
Node.js · Express · MongoDB/Mongoose · JWT · Multer · Bcrypt · dotenv · validator · moment

---

## 🛠️ Troubleshooting

- **401 / 403** → check the `Authorization` header and backend CORS setup.
- **Images** → ensure correct filename + extension in URLs.
- **Pagination** → verify query params.
- **`VITE_API_URL`** → must point to `http://localhost:3900/api/` during development.

---

## 👤 Author

**Marta Camp**  
[GitHub](https://github.com/Mewmewtty)

---

## 📝 License

MIT 

---

## 📦 Recommended `.gitignore` (root)

```bash
# Root
.env
node_modules
dist

# Frontend
social-network/node_modules
social-network/dist
social-network/.env

# Backend
api-rest-social-network/node_modules
api-rest-social-network/uploads
api-rest-social-network/.env
```

---

## 📄 Archivos adicionales

### `api-rest-social-network/.env.example`

```bash
PORT=3900
MONGO_URI=mongodb://localhost:27017/social_network
JWT_SECRET=your_jwt_secret_key_here
CLIENT_URL=http://localhost:5173
```

### `social-network/.env.example`

```bash
VITE_API_URL=http://localhost:3900/api/
```
