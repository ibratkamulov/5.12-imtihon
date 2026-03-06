# 🚗 AutoKatalog — Car Catalog Web Application

Full-stack loyiha: **Node.js/Express** backend + **React/Vite** frontend.

---

## 📁 Loyiha tuzilmasi

```
car-project/
├── backend/          # Node.js + Express + MongoDB
│   ├── src/
│   │   ├── app.js
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── car.controller.js
│   │   │   ├── category.controller.js
│   │   │   └── profile.controller.js
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js
│   │   │   ├── validate.middleware.js
│   │   │   └── errorHandler.middleware.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Category.js
│   │   │   └── Car.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── car.routes.js
│   │   │   ├── category.routes.js
│   │   │   └── profile.routes.js
│   │   ├── utils/
│   │   │   ├── logger.js
│   │   │   ├── jwt.js
│   │   │   ├── multer.js
│   │   │   └── apiResponse.js
│   │   └── validators/
│   │       ├── auth.validator.js
│   │       ├── car.validator.js
│   │       └── category.validator.js
│   └── logs/
│
└── frontend/         # React + Vite
    └── src/
        ├── App.jsx
        ├── api/axios.js
        ├── store/AuthContext.jsx
        ├── components/Navbar.jsx
        └── pages/
            ├── Home.jsx
            ├── ModelsPage.jsx
            ├── CarDetailPage.jsx
            ├── ProfilePage.jsx
            ├── auth/
            │   ├── LoginPage.jsx
            │   ├── RegisterPage.jsx
            │   ├── VerifyPage.jsx
            │   └── ForgotPasswordPage.jsx
            └── admin/
                ├── AdminPanel.jsx
                └── AdminCarsPage.jsx
```

---

## 🚀 O'rnatish va ishga tushirish

### Backend

```bash
cd backend
npm install
cp .env.example .env
# .env faylni to'ldiring (MongoDB URI, JWT secrets)
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api
npm run dev
```

---

## 🔑 API Endpointlar

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Ro'yxatdan o'tish |
| POST | /api/auth/verify | Email tasdiqlash |
| POST | /api/auth/login | Kirish |
| POST | /api/auth/refresh | Token yangilash |
| POST | /api/auth/logout | Chiqish |
| POST | /api/auth/forgot-password | Parol tiklash kodi |
| POST | /api/auth/reset-password | Parolni tiklash |
| PUT | /api/auth/change-password | Parol o'zgartirish |

### Categories
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/categories | — | Barcha kategoriyalar |
| GET | /api/categories/:id | — | Bitta kategoriya |
| POST | /api/categories | Admin | Kategoriya qo'shish |
| PUT | /api/categories/:id | Admin | Yangilash |
| DELETE | /api/categories/:id | Admin | O'chirish |

### Cars
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/cars | — | Barcha mashinalar |
| GET | /api/cars/category/:categoryId | — | Kategoriya bo'yicha |
| GET | /api/cars/:id | — | Bitta mashina |
| POST | /api/cars | Admin | Mashina qo'shish |
| PUT | /api/cars/:id | Admin | Yangilash |
| DELETE | /api/cars/:id | Admin | O'chirish |
| POST | /api/cars/:id/save | User | Saqlash/bekor qilish |

### Profile
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/profile | User | Profil ma'lumotlari |
| PUT | /api/profile | User | Profilni yangilash |
| GET | /api/profile/saved | User | Saqlangan mashinalar |

---

## 🛡️ Xavfsizlik

- JWT **access** (15 daqiqa) + **refresh** (7 kun) token strategiyasi
- **Bcrypt** bilan parol xashlash
- **Joi** validatsiya barcha inputlarda
- Admin va user **role** ajratish
- Fayl yuklashda MIME type tekshirish

## 📊 Logging (Winston)

- `logs/combined.log` — barcha loglar
- `logs/error.log` — faqat errorlar
- `logs/warn.log` — faqat warninglar
- Console'da rangli chiqish

---

## 📌 .env fayl (Backend)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/car-catalog
JWT_ACCESS_SECRET=your_very_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
CLIENT_URL=http://localhost:3000
```