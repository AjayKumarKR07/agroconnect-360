const dns = require("node:dns");
dns.setDefaultResultOrder("ipv4first");

const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const { ensureAuthorizedAdmin } = require("../utils/adminAuth");

async function run() {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is required");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
    const result = await ensureAuthorizedAdmin({ syncPassword: true, enforceExclusive: true });
    if (result.skipped) {
      console.error("Admin provisioning skipped:", result.reason);
      process.exitCode = 1;
    } else {
      console.log(
        `Authorized admin ready: ${result.email} (created=${result.created}, deactivatedOtherAdmins=${result.deactivatedCount})`
      );
    }
  } catch (err) {
    console.error("Admin provisioning failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run();
