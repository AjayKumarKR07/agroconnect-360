const express = require("express");
const upload = require("../middleware/uploadMiddleware");

const {
  completeProfile,
  updateProfile,
  getProfile,
  getFarmDetails,
  updateFarmDetails,
  uploadAvatar,
  deleteAvatar,
} = require("../controllers/profileController");

const {
  protect,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", protect, getProfile);
router.put("/me", protect, updateProfile);
router.put("/update", protect, updateProfile);

router.put(
  "/complete",
  protect,
  completeProfile
);

// Profile photo upload / remove
router.post("/avatar", protect, upload.single("avatar"), uploadAvatar);
router.delete("/avatar", protect, deleteAvatar);

// Farm-specific fields
router.get("/farm", protect, getFarmDetails);
router.put("/farm", protect, updateFarmDetails);

module.exports = router;
