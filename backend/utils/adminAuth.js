const bcrypt = require("bcryptjs");
const User = require("../models/User");

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function getAuthorizedAdminEmails() {
  const raw = process.env.ADMIN_EMAIL;
  if (!raw || typeof raw !== "string") return [];
  return raw
    .split(",")
    .map((e) => normalizeEmail(e))
    .filter(Boolean);
}

function isConfiguredAdminEmail(email) {
  const allowlist = getAuthorizedAdminEmails();
  if (allowlist.length === 0) return false;
  return allowlist.includes(normalizeEmail(email));
}

function isAuthorizedAdminEmail(email) {
  const allowlist = getAuthorizedAdminEmails();
  if (allowlist.length === 0) return true;
  return allowlist.includes(normalizeEmail(email));
}

function isAuthorizedAdminUser(user) {
  return Boolean(
    user &&
      user.role === "admin" &&
      user.isActive &&
      isAuthorizedAdminEmail(user.email)
  );
}

/**
 * Ensures the configured authorized admin user exists in MongoDB.
 * Reads ADMIN_EMAIL and ADMIN_PASSWORD from environment variables.
 */
async function ensureAuthorizedAdmin({ syncPassword = false, enforceExclusive = false } = {}) {
  if (process.env.NODE_ENV === "test") {
    return { skipped: true, reason: "test-env" };
  }

  const allowlist = getAuthorizedAdminEmails();
  const primaryEmail = allowlist[0];
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = String(process.env.ADMIN_NAME || "Ajay Kumar K").trim();

  if (!primaryEmail || !adminPassword || String(adminPassword).length < 8) {
    return { skipped: true, reason: "missing-admin-env" };
  }

  let user = await User.findOne({ email: primaryEmail });
  let created = false;

  if (!user) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);
    user = await User.create({
      name: adminName,
      email: primaryEmail,
      password: hashedPassword,
      role: "admin",
      isActive: true,
      isEmailVerified: true,
      profileCompleted: true,
    });
    created = true;
  } else {
    let changed = false;
    if (user.role !== "admin") {
      user.role = "admin";
      changed = true;
    }
    if (!user.isActive) {
      user.isActive = true;
      changed = true;
    }
    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      changed = true;
    }
    if (!user.profileCompleted) {
      user.profileCompleted = true;
      changed = true;
    }
    if (!user.name && adminName) {
      user.name = adminName;
      changed = true;
    }
    if (syncPassword || !user.password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(adminPassword, salt);
      changed = true;
    }
    if (changed) {
      await user.save();
    }
  }

  let deactivatedCount = 0;
  if (enforceExclusive && allowlist.length > 0) {
    const result = await User.updateMany(
      { role: "admin", email: { $nin: allowlist }, isActive: true },
      { $set: { isActive: false } }
    );
    deactivatedCount = result?.modifiedCount || 0;
  }

  return {
    skipped: false,
    email: user.email,
    role: user.role,
    created,
    deactivatedCount,
  };
}

module.exports = {
  normalizeEmail,
  getAuthorizedAdminEmails,
  isConfiguredAdminEmail,
  isAuthorizedAdminEmail,
  isAuthorizedAdminUser,
  ensureAuthorizedAdmin,
};
