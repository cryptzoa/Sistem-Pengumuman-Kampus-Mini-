const express = require("express");
const router = express.Router();
const announcementController = require("../controllers/announcementController");
const { isAuthenticated } = require("../middleware/auth");

router.get("/", announcementController.index);

router.get(
  "/admin/dashboard",
  isAuthenticated,
  announcementController.dashboard
);

router.get(
  "/admin/announcements/create",
  isAuthenticated,
  announcementController.create
);

router.post(
  "/admin/announcements",
  isAuthenticated,
  announcementController.store
);

router.get(
  "/admin/announcements/:id/edit",
  isAuthenticated,
  announcementController.edit
);

router.post(
  "/admin/announcements/:id",
  isAuthenticated,
  announcementController.update
);

router.delete(
  "/admin/announcements/:id",
  isAuthenticated,
  announcementController.destroy
);

module.exports = router;
