# Sistem Pengumuman Kampus (Mini)

Aplikasi web CRUD untuk manajemen pengumuman kampus menggunakan **Node.js + Express.js + MySQL + Tailwind CSS**.

![Node.js](https://img.shields.io/badge/Node.js-v18+-green?logo=node.js)
![MySQL](https://img.shields.io/badge/MySQL-v8+-blue?logo=mysql)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v3-38B2AC?logo=tailwind-css)

---

## 📋 Fitur

- ✅ **Admin Login** - Single admin user (seeded)
- ✅ **CRUD Pengumuman** - Create, Read, Update, Delete
- ✅ **Public Page** - Halaman publik menampilkan semua pengumuman (read-only)
- ✅ **Authorization** - Admin hanya bisa edit/delete pengumuman miliknya sendiri
- ✅ **Search** - Pencarian berdasarkan judul
- ✅ **Pagination** - 5 item per halaman
- ✅ **CSRF Protection** - Proteksi pada create/edit/delete
- ✅ **Password Hashing** - Menggunakan bcrypt
- ✅ **Prepared Statements** - Semua query database aman dari SQL Injection

---

## 🛠️ Tech Stack

| Layer      | Technology                         |
| ---------- | ---------------------------------- |
| Backend    | Node.js + Express.js               |
| Database   | MySQL (via mysql2)                 |
| Templating | EJS                                |
| Styling    | Tailwind CSS (CDN)                 |
| Auth       | bcrypt + express-session           |
| Security   | csurf (CSRF) + prepared statements |

---

## 📦 Persyaratan

- **Node.js** v18 atau lebih baru
- **MySQL** v8 atau lebih baru (tersedia di Laragon)
- **Laragon** (opsional, untuk kemudahan setup)

---

## 🚀 Cara Instalasi

### 1. Clone/Download Project

```bash
# Clone repository
git clone <repository-url>
cd Crud-Node
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Database

**Menggunakan Laragon:**

1. Buka Laragon dan start MySQL
2. Buka HeidiSQL atau phpMyAdmin
3. Jalankan SQL dari file `database/schema.sql`

**Atau via terminal:**

```bash
mysql -u root -p < database/schema.sql
```

### 4. Konfigurasi Environment

Copy file `.env.example` ke `.env` dan sesuaikan:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=campus_announcement
DB_PORT=3306

SESSION_SECRET=your-secret-key
PORT=3000
```

> **Note:** Password default Laragon kosong (tidak ada password)

### 5. Seed Database (Buat Admin User)

```bash
npm run seed
```

Output akan menampilkan:

```
🌱 Starting database seed...

📧 Email: admin@kampus.ac.id
🔑 Password: Admin123!
🔐 Hashed Password: $2b$10$...

✅ Admin user created successfully!
✅ Created 7 sample announcements!
🎉 Database seed completed!
```

### 6. Jalankan Aplikasi

```bash
# Development (dengan auto-reload)
npm run dev

# Production
npm start
```

Buka browser: **http://localhost:3000**

---

## 🔐 Demo Credentials

| Field    | Value                |
| -------- | -------------------- |
| Email    | `admin@kampus.ac.id` |
| Password | `Admin123!`          |

---

## 📁 Struktur Project

```
Crud-Node/
├── src/
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── controllers/
│   │   ├── authController.js  # Login/logout logic
│   │   └── announcementController.js
│   ├── middleware/
│   │   └── auth.js            # Auth middleware
│   ├── routes/
│   │   ├── auth.js            # Auth routes
│   │   └── announcement.js    # CRUD routes
│   └── views/
│       ├── layouts/
│       │   └── main.ejs       # Base layout
│       ├── public/
│       │   └── index.ejs      # Homepage
│       ├── admin/
│       │   ├── dashboard.ejs
│       │   ├── create.ejs
│       │   └── edit.ejs
│       ├── auth/
│       │   └── login.ejs
│       └── errors/
│           ├── 404.ejs
│           └── 500.ejs
├── database/
│   ├── schema.sql             # Database schema
│   └── seed.js                # Seed script
├── screenshots/               # Screenshots untuk dokumentasi
├── app.js                     # Main application
├── package.json
├── .env.example
└── README.md
```

---


## 📝 Penting

### Security Features:

1. **CSRF Token** - Semua form dilindungi dengan CSRF token
2. **Prepared Statements** - Mencegah SQL Injection
3. **Password Hashing** - Menggunakan bcrypt dengan salt rounds 10
4. **Session Security** - Session disimpan server-side

### Database Schema:

```sql
-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Items table (announcements)
CREATE TABLE items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 👤 Nama : Rayhan Soeangkupon Lubis (2025806013)


---

## 📄 License

ISC
