const bcrypt = require("bcrypt");
const { pool } = require("../config/db");

async function showLogin(req, res) {
  res.render("auth/login", {
    title: "Login Admin",
  });
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      req.flash("error", "Email dan password wajib diisi.");
      return res.redirect("/login");
    }

    const [users] = await pool.execute("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    if (users.length === 0) {
      req.flash("error", "Email atau password salah.");
      return res.redirect("/login");
    }

    const user = users[0];
    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      req.flash("error", "Email atau password salah.");
      return res.redirect("/login");
    }

    req.session.user = {
      id: user.id,
      email: user.email,
      name: user.name,
    };

    req.flash("success", `Selamat datang, ${user.name}!`);
    res.redirect("/admin/dashboard");
  } catch (error) {
    console.error("Login error:", error);
    req.flash("error", "Terjadi kesalahan. Silakan coba lagi.");
    res.redirect("/login");
  }
}

function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
    }
    res.redirect("/");
  });
}

module.exports = {
  showLogin,
  login,
  logout,
};
