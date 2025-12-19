const { pool } = require("../config/db");

const ITEMS_PER_PAGE = 5;

async function index(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const search = req.query.search || "";
    const offset = (page - 1) * ITEMS_PER_PAGE;

    let items, countResult;

    if (search) {
      [items] = await pool.query(
        `SELECT items.*, users.name as author_name 
                 FROM items 
                 JOIN users ON items.user_id = users.id 
                 WHERE items.title LIKE ? 
                 ORDER BY items.created_at DESC 
                 LIMIT ? OFFSET ?`,
        [`%${search}%`, ITEMS_PER_PAGE, offset]
      );

      [countResult] = await pool.execute(
        `SELECT COUNT(*) as total FROM items WHERE title LIKE ?`,
        [`%${search}%`]
      );
    } else {
      [items] = await pool.query(
        `SELECT items.*, users.name as author_name 
                 FROM items 
                 JOIN users ON items.user_id = users.id 
                 ORDER BY items.created_at DESC 
                 LIMIT ? OFFSET ?`,
        [ITEMS_PER_PAGE, offset]
      );

      [countResult] = await pool.query("SELECT COUNT(*) as total FROM items");
    }

    const totalItems = countResult[0].total;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

    res.render("public/index", {
      title: "Pengumuman Kampus",
      items,
      currentPage: page,
      totalPages,
      totalItems,
      search,
      layout: "layouts/main",
    });
  } catch (error) {
    console.error("Index error:", error);
    req.flash("error", "Gagal memuat pengumuman.");
    res.render("public/index", {
      title: "Pengumuman Kampus",
      items: [],
      currentPage: 1,
      totalPages: 0,
      totalItems: 0,
      search: "",
    });
  }
}

async function dashboard(req, res) {
  try {
    const userId = req.session.user.id;
    const page = parseInt(req.query.page) || 1;
    const offset = (page - 1) * ITEMS_PER_PAGE;

    const [items] = await pool.query(
      `SELECT * FROM items 
             WHERE user_id = ? 
             ORDER BY created_at DESC 
             LIMIT ? OFFSET ?`,
      [userId, ITEMS_PER_PAGE, offset]
    );

    const [countResult] = await pool.execute(
      "SELECT COUNT(*) as total FROM items WHERE user_id = ?",
      [userId]
    );
    const totalItems = countResult[0].total;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

    res.render("admin/dashboard", {
      title: "Dashboard Admin",
      items,
      currentPage: page,
      totalPages,
      totalItems,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    req.flash("error", "Gagal memuat dashboard.");
    res.redirect("/");
  }
}

async function create(req, res) {
  res.render("admin/create", {
    title: "Buat Pengumuman Baru",
  });
}

async function store(req, res) {
  try {
    const { title, content } = req.body;
    const userId = req.session.user.id;

    if (!title || !content) {
      req.flash("error", "Judul dan konten wajib diisi.");
      return res.redirect("/admin/announcements/create");
    }

    await pool.execute(
      "INSERT INTO items (user_id, title, content) VALUES (?, ?, ?)",
      [userId, title, content]
    );

    req.flash("success", "Pengumuman berhasil dibuat!");
    res.redirect("/admin/dashboard");
  } catch (error) {
    console.error("Store error:", error);
    req.flash("error", "Gagal membuat pengumuman.");
    res.redirect("/admin/announcements/create");
  }
}

async function edit(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.user.id;

    const [items] = await pool.execute(
      "SELECT * FROM items WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (items.length === 0) {
      req.flash(
        "error",
        "Pengumuman tidak ditemukan atau Anda tidak memiliki akses."
      );
      return res.redirect("/admin/dashboard");
    }

    res.render("admin/edit", {
      title: "Edit Pengumuman",
      item: items[0],
    });
  } catch (error) {
    console.error("Edit error:", error);
    req.flash("error", "Gagal memuat pengumuman.");
    res.redirect("/admin/dashboard");
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const userId = req.session.user.id;

    if (!title || !content) {
      req.flash("error", "Judul dan konten wajib diisi.");
      return res.redirect(`/admin/announcements/${id}/edit`);
    }

    const [existing] = await pool.execute(
      "SELECT id FROM items WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (existing.length === 0) {
      req.flash(
        "error",
        "Pengumuman tidak ditemukan atau Anda tidak memiliki akses."
      );
      return res.redirect("/admin/dashboard");
    }

    await pool.execute(
      "UPDATE items SET title = ?, content = ? WHERE id = ? AND user_id = ?",
      [title, content, id, userId]
    );

    req.flash("success", "Pengumuman berhasil diperbarui!");
    res.redirect("/admin/dashboard");
  } catch (error) {
    console.error("Update error:", error);
    req.flash("error", "Gagal memperbarui pengumuman.");
    res.redirect("/admin/dashboard");
  }
}

async function destroy(req, res) {
  try {
    const { id } = req.params;
    const userId = req.session.user.id;

    const [result] = await pool.execute(
      "DELETE FROM items WHERE id = ? AND user_id = ?",
      [id, userId]
    );

    if (result.affectedRows === 0) {
      req.flash(
        "error",
        "Pengumuman tidak ditemukan atau Anda tidak memiliki akses."
      );
    } else {
      req.flash("success", "Pengumuman berhasil dihapus!");
    }

    res.redirect("/admin/dashboard");
  } catch (error) {
    console.error("Delete error:", error);
    req.flash("error", "Gagal menghapus pengumuman.");
    res.redirect("/admin/dashboard");
  }
}

module.exports = {
  index,
  dashboard,
  create,
  store,
  edit,
  update,
  destroy,
};
