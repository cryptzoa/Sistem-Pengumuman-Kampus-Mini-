function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  req.flash("error", "Silakan login terlebih dahulu.");
  res.redirect("/login");
}

function isGuest(req, res, next) {
  if (req.session && req.session.user) {
    return res.redirect("/admin/dashboard");
  }
  next();
}

module.exports = {
  isAuthenticated,
  isGuest,
};
