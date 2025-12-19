/**
 * Sistem Pengumuman Kampus (Mini)
 * Main Application Entry Point
 *
 * Tech Stack: Node.js + Express.js + MySQL + EJS + Tailwind CSS
 */

const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const csrf = require("csurf");
const methodOverride = require("method-override");
const expressLayouts = require("express-ejs-layouts");
const path = require("path");
require("dotenv").config();

const { testConnection } = require("./src/config/db");

// Import Routes
const authRoutes = require("./src/routes/auth");
const announcementRoutes = require("./src/routes/announcement");

const app = express();
const PORT = process.env.PORT || 3000;

// =====================================================
// Middleware Setup
// =====================================================

// Body Parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Method Override (untuk PUT dan DELETE di form HTML)
app.use(methodOverride("_method"));

// Static Files
app.use(express.static(path.join(__dirname, "public")));

// View Engine Setup (EJS)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src", "views"));
app.use(expressLayouts);
app.set("layout", "layouts/main");

// Session Configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || "campus-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // set true jika menggunakan HTTPS
      maxAge: 24 * 60 * 60 * 1000, // 24 jam
    },
  })
);

// Flash Messages
app.use(flash());

// CSRF Protection
const csrfProtection = csrf();
app.use(csrfProtection);

// Global Variables (untuk semua views)
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.csrfToken = req.csrfToken();
  next();
});

// =====================================================
// Routes
// =====================================================

// Auth Routes
app.use("/", authRoutes);

// Announcement Routes
app.use("/", announcementRoutes);

// =====================================================
// Error Handlers
// =====================================================

// CSRF Error Handler
app.use((err, req, res, next) => {
  if (err.code === "EBADCSRFTOKEN") {
    req.flash("error", "Form tidak valid. Silakan coba lagi.");
    return res.redirect("back");
  }
  next(err);
});

// 404 Handler
app.use((req, res) => {
  res.status(404).render("errors/404", {
    title: "404 - Halaman Tidak Ditemukan",
  });
});

// General Error Handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).render("errors/500", {
    title: "500 - Server Error",
  });
});

// =====================================================
// Start Server
// =====================================================

async function startServer() {
  // Test database connection
  const dbConnected = await testConnection();

  if (!dbConnected) {
    console.log("\n⚠️  Pastikan MySQL sudah berjalan di Laragon!");
    console.log("📌 Jalankan SQL di database/schema.sql terlebih dahulu.\n");
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 Server berjalan di http://localhost:${PORT}`);
    console.log(`📋 Public Page: http://localhost:${PORT}/`);
    console.log(`🔐 Admin Login: http://localhost:${PORT}/login`);
    console.log(`\n📌 Demo Credentials:`);
    console.log(`   Email: admin@kampus.ac.id`);
    console.log(`   Password: Admin123!\n`);
  });
}

startServer();
