const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

const MAX_INLINE_AVATAR_BYTES = 2 * 1024 * 1024;

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function uploadAvatarToCloudinary(fileBuffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "agroconnect360/avatars",
        resource_type: "image",
        transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
}

function formatUserProfile(user) {
  return {
    _id: user._id,
    id: user._id,
    email: user.email,
    name: user.name || "",
    phone: user.phone || "",
    district: user.district || "",
    state: user.state || "",
    location: user.location || "",
    pincode: user.pincode || "",
    bio: user.bio || "",
    preferredLanguage: user.preferredLanguage || "auto",
    avatar: user.avatar || "",
    role: user.role,
    isEmailVerified: Boolean(user.isEmailVerified),
    lastLogin: user.lastLogin || null,
    profileCompleted: Boolean(user.profileCompleted),
    profileComplete: Boolean(user.profileCompleted),
    farmName: user.farmName || "",
    farmArea: user.farmArea ?? null,
    areaUnit: user.areaUnit || "Acre",
    createdAt: user.createdAt,
  };
}

function validateAndCleanOptionalFields({ pincode, bio, preferredLanguage }) {
  const clean = {};
  if (pincode !== undefined) {
    const trimmed = String(pincode).trim();
    if (trimmed && !/^\d{6}$/.test(trimmed)) {
      return { error: "PIN code must be a valid 6-digit number" };
    }
    clean.pincode = trimmed;
  }
  if (bio !== undefined) {
    clean.bio = String(bio).trim().slice(0, 240);
  }
  if (preferredLanguage !== undefined) {
    const lang = String(preferredLanguage).trim().toLowerCase();
    clean.preferredLanguage = lang || "auto";
  }
  return { clean };
}

// COMPLETE PROFILE
const completeProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      location,
      district,
      state,
      role,
      pincode,
      bio,
      preferredLanguage,
    } = req.body;

    const finalDistrict = district?.trim() || "";
    const finalState = state?.trim() || "";
    const trimmedName = typeof name === "string" ? name.trim() : "";
    let finalLocation = location?.trim() || "";
    if (!finalLocation && (finalDistrict || finalState)) {
      finalLocation = [finalDistrict, finalState].filter(Boolean).join(", ");
    }

    if (!trimmedName || !role) {
      return res.status(400).json({
        success: false,
        message: "Name and role are required",
      });
    }

    const normalizedRole = String(role).trim().toLowerCase();
    if (normalizedRole === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin role cannot be self-assigned through profile setup.",
      });
    }

    const allowedRoles = ["farmer", "user", "exporter"];
    if (!allowedRoles.includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    const opt = validateAndCleanOptionalFields({ pincode, bio, preferredLanguage });
    if (opt.error) {
      return res.status(400).json({ success: false, message: opt.error });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.name = trimmedName;
    user.phone = phone?.trim() || "";
    user.district = finalDistrict;
    user.state = finalState;
    user.location = finalLocation;
    user.role = user.role === "admin" ? "admin" : normalizedRole;
    if (opt.clean.pincode !== undefined) user.pincode = opt.clean.pincode;
    if (opt.clean.bio !== undefined) user.bio = opt.clean.bio;
    if (opt.clean.preferredLanguage !== undefined) user.preferredLanguage = opt.clean.preferredLanguage;
    user.profileCompleted = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile completed successfully",
      user: formatUserProfile(user),
    });
  } catch (error) {
    console.error("Complete profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to complete profile",
    });
  }
};

// GET CURRENT USER
const getProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: formatUserProfile(req.user),
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load profile",
    });
  }
};

// GET FARM DETAILS — GET /api/profile/farm
const getFarmDetails = async (req, res) => {
  try {
    const user = req.user;
    return res.status(200).json({
      success: true,
      farm: {
        farmName: user.farmName || "",
        farmArea: user.farmArea ?? null,
        areaUnit: user.areaUnit || "Acre",
        soilType: user.soilType || "",
        irrigation: user.irrigation || "",
        waterSource: user.waterSource || "",
        season: user.season || "",
        previousCrop: user.previousCrop || "",
        farmingExperience: user.farmingExperience ?? null,
        name: user.name || "",
        location: user.location || "",
        district: user.district || "",
        state: user.state || "",
      },
    });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to load farm details" });
  }
};

// UPDATE FARM DETAILS — PUT /api/profile/farm
const updateFarmDetails = async (req, res) => {
  try {
    const {
      farmName,
      farmArea,
      areaUnit,
      soilType,
      irrigation,
      waterSource,
      season,
      previousCrop,
      farmingExperience,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (farmName !== undefined) {
      const trimmedFarm = String(farmName).trim();
      if (!trimmedFarm) {
        return res.status(400).json({ success: false, message: "Farm name cannot be empty" });
      }
      user.farmName = trimmedFarm;
    }
    if (farmArea !== undefined) {
      const areaNum = Number(farmArea);
      if (farmArea === "" || farmArea === null || !Number.isFinite(areaNum) || areaNum <= 0) {
        return res.status(400).json({ success: false, message: "Farm area must be greater than 0" });
      }
      user.farmArea = areaNum;
    }
    if (areaUnit !== undefined) user.areaUnit = areaUnit;
    if (soilType !== undefined) user.soilType = soilType;
    if (irrigation !== undefined) user.irrigation = irrigation;
    if (waterSource !== undefined) user.waterSource = waterSource;
    if (season !== undefined) user.season = season;
    if (previousCrop !== undefined) user.previousCrop = previousCrop.trim();
    if (farmingExperience !== undefined) {
      user.farmingExperience = farmingExperience ? Number(farmingExperience) : null;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Farm details updated successfully",
      farm: {
        farmName: user.farmName,
        farmArea: user.farmArea,
        areaUnit: user.areaUnit,
        soilType: user.soilType,
        irrigation: user.irrigation,
        waterSource: user.waterSource,
        season: user.season,
        previousCrop: user.previousCrop,
        farmingExperience: user.farmingExperience,
        name: user.name,
        location: user.location,
        district: user.district,
        state: user.state,
      },
    });
  } catch (error) {
    console.error("Update farm details error:", error);
    return res.status(500).json({ success: false, message: "Unable to update farm details" });
  }
};

// UPDATE GENERAL PROFILE (Admin, User, Exporter, Farmer)
const updateProfile = async (req, res) => {
  try {
    const { name, phone, location, district, state, pincode, bio, preferredLanguage } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(400).json({ success: false, message: "Name cannot be empty" });
      }
      user.name = trimmedName;
    }

    const opt = validateAndCleanOptionalFields({ pincode, bio, preferredLanguage });
    if (opt.error) {
      return res.status(400).json({ success: false, message: opt.error });
    }

    if (phone !== undefined) user.phone = phone.trim();
    if (district !== undefined) user.district = district.trim();
    if (state !== undefined) user.state = state.trim();
    if (location !== undefined) user.location = location.trim();
    if (opt.clean.pincode !== undefined) user.pincode = opt.clean.pincode;
    if (opt.clean.bio !== undefined) user.bio = opt.clean.bio;
    if (opt.clean.preferredLanguage !== undefined) user.preferredLanguage = opt.clean.preferredLanguage;
    user.profileCompleted = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: formatUserProfile(user),
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ success: false, message: "Unable to update profile" });
  }
};

// POST /api/profile/avatar — Upload or replace profile photo
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: "Please choose a JPG, PNG, or WEBP photo to upload",
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const previousPublicId = user.avatarPublicId || "";
    let avatarUrl = "";
    let nextPublicId = "";

    if (isCloudinaryConfigured()) {
      try {
        const result = await uploadAvatarToCloudinary(req.file.buffer);
        avatarUrl = result.secure_url;
        nextPublicId = result.public_id || "";
      } catch (cloudErr) {
        console.warn("[Avatar] Cloudinary upload failed, falling back to inline data URL:", cloudErr.message);
      }
    }

    if (!avatarUrl) {
      if (req.file.buffer.length > MAX_INLINE_AVATAR_BYTES) {
        return res.status(400).json({
          success: false,
          message: "Profile photo must be smaller than 2 MB",
        });
      }
      avatarUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    }

    user.avatar = avatarUrl;
    user.avatarPublicId = nextPublicId;
    await user.save();

    if (previousPublicId && previousPublicId !== nextPublicId && isCloudinaryConfigured()) {
      cloudinary.uploader.destroy(previousPublicId).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully",
      avatar: user.avatar,
      user: formatUserProfile(user),
    });
  } catch (error) {
    console.error("Upload avatar error:", error);
    return res.status(500).json({ success: false, message: "Unable to upload profile photo" });
  }
};

// DELETE /api/profile/avatar — Remove profile photo
const deleteAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const previousPublicId = user.avatarPublicId || "";
    user.avatar = "";
    user.avatarPublicId = "";
    await user.save();

    if (previousPublicId && isCloudinaryConfigured()) {
      cloudinary.uploader.destroy(previousPublicId).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: "Profile photo removed",
      user: formatUserProfile(user),
    });
  } catch (error) {
    console.error("Delete avatar error:", error);
    return res.status(500).json({ success: false, message: "Unable to remove profile photo" });
  }
};

module.exports = {
  completeProfile,
  updateProfile,
  getProfile,
  getFarmDetails,
  updateFarmDetails,
  uploadAvatar,
  deleteAvatar,
};
