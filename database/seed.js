/**
 * Database Seed Script
 * Membuat database, tabel, dan default admin user
 *
 * Email: admin@kampus.ac.id
 * Password: Admin123!
 */

const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
require("dotenv").config();

async function seed() {
  let connection;

  try {
    console.log("🌱 Starting database seed...\n");

    const dbName = process.env.DB_NAME || "campus_announcement";

    // Step 1: Connect without database to create it
    console.log("📦 Creating database if not exists...");
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      port: process.env.DB_PORT || 3306,
      multipleStatements: true,
    });

    // Create database using query() instead of execute()
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`✅ Database '${dbName}' ready!`);

    // Close first connection
    await connection.end();

    // Step 2: Reconnect with database selected
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      port: process.env.DB_PORT || 3306,
      database: dbName,
      multipleStatements: true,
    });

    // Step 3: Create tables
    console.log("\n📋 Creating tables...");

    // Users table
    await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                name VARCHAR(100) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
    console.log("✅ Table users created!");

    // Items table
    await connection.query(`
            CREATE TABLE IF NOT EXISTS items (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
    console.log("✅ Table items created!");

    // Step 4: Create admin user
    console.log("\n👤 Creating admin user...");
    const password = "Admin123!";
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    console.log("📧 Email: admin@kampus.ac.id");
    console.log("🔑 Password: Admin123!");
    console.log("🔐 Hashed Password:", hashedPassword);

    // Check if admin already exists
    const [existing] = await connection.execute(
      "SELECT id FROM users WHERE email = ?",
      ["admin@kampus.ac.id"]
    );

    if (existing.length > 0) {
      console.log("\n⚠️  Admin user already exists. Updating password...");
      await connection.execute(
        "UPDATE users SET password = ?, name = ? WHERE email = ?",
        [hashedPassword, "Administrator", "admin@kampus.ac.id"]
      );
      console.log("✅ Admin password updated!");
    } else {
      await connection.execute(
        "INSERT INTO users (email, password, name) VALUES (?, ?, ?)",
        ["admin@kampus.ac.id", hashedPassword, "Administrator"]
      );
      console.log("✅ Admin user created!");
    }

    // Step 5: Create sample announcements
    const [adminUser] = await connection.execute(
      "SELECT id FROM users WHERE email = ?",
      ["admin@kampus.ac.id"]
    );

    if (adminUser.length > 0) {
      const adminId = adminUser[0].id;

      const [existingItems] = await connection.query(
        "SELECT COUNT(*) as count FROM items"
      );

      if (existingItems[0].count === 0) {
        console.log("\n📝 Creating sample announcements...");

        const sampleAnnouncements = [
          {
            title: "Pendaftaran Semester Ganjil 2024/2025",
            content:
              "Pendaftaran mata kuliah untuk semester ganjil tahun ajaran 2024/2025 dibuka mulai tanggal 1 Agustus 2024. Mahasiswa wajib melakukan registrasi melalui portal akademik sebelum tanggal 15 Agustus 2024.",
          },
          {
            title: "Pengumuman Libur Hari Raya",
            content:
              "Sehubungan dengan Hari Raya Idul Adha, kampus akan libur pada tanggal 17-19 Juni 2024. Kegiatan perkuliahan akan kembali normal pada tanggal 20 Juni 2024.",
          },
          {
            title: "Seminar Teknologi AI",
            content:
              'Fakultas Teknik mengadakan seminar bertema "Artificial Intelligence dalam Industri 4.0" pada hari Sabtu, 25 Juni 2024, pukul 09.00-12.00 WIB di Auditorium Utama. Pendaftaran gratis untuk mahasiswa aktif.',
          },
          {
            title: "Beasiswa Prestasi Akademik",
            content:
              "Dibuka pendaftaran beasiswa prestasi akademik untuk mahasiswa dengan IPK minimal 3.50. Pendaftaran dibuka hingga 30 Juni 2024. Formulir dapat diunduh di website resmi kampus.",
          },
          {
            title: "Jadwal UTS Semester Ganjil",
            content:
              "Ujian Tengah Semester (UTS) akan dilaksanakan pada tanggal 1-10 Oktober 2024. Jadwal detail per mata kuliah dapat dilihat di portal akademik masing-masing mahasiswa.",
          },
          {
            title: "Workshop Penulisan Karya Ilmiah",
            content:
              "Perpustakaan kampus mengadakan workshop penulisan karya ilmiah bagi mahasiswa tingkat akhir. Acara akan dilaksanakan setiap Rabu pukul 14.00-16.00 WIB selama bulan Juli 2024.",
          },
          {
            title: "Pengumuman Wisuda Periode September",
            content:
              "Wisuda periode September 2024 akan dilaksanakan pada tanggal 28 September 2024 di Gedung Serba Guna. Pendaftaran wisuda dibuka mulai 1 Agustus hingga 31 Agustus 2024.",
          },
        ];

        for (const announcement of sampleAnnouncements) {
          await connection.execute(
            "INSERT INTO items (user_id, title, content) VALUES (?, ?, ?)",
            [adminId, announcement.title, announcement.content]
          );
        }

        console.log(
          `✅ Created ${sampleAnnouncements.length} sample announcements!`
        );
      } else {
        console.log("\n⚠️  Sample announcements already exist. Skipping...");
      }
    }

    console.log("\n🎉 Database seed completed successfully!");
    console.log("\n📌 You can now login with:");
    console.log("   Email: admin@kampus.ac.id");
    console.log("   Password: Admin123!\n");

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Seed failed:", error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
}

seed();
