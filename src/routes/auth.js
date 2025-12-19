const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { isGuest } = require("../middleware/auth");

router.get("/login", isGuest, authController.showLogin);
router.post("/login", isGuest, authController.login);
router.post("/logout", authController.logout);

module.exports = router;
