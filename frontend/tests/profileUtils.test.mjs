import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getUserInitials,
  validateAvatarFile,
  calculateProfileCompletion,
} from "../src/utils/profileUtils.js";

describe("profileUtils utility", () => {
  it("computes initials cleanly with fallback", () => {
    assert.equal(getUserInitials("Ajay Kumar"), "AK");
    assert.equal(getUserInitials("Ajay"), "A");
    assert.equal(getUserInitials("", "f"), "F");
  });

  it("validates avatar MIME types and file size limits", () => {
    assert.equal(validateAvatarFile({ type: "image/jpeg", size: 120000 }), "");
    assert.equal(validateAvatarFile({ type: "image/webp", size: 500000 }), "");
    assert.match(validateAvatarFile({ type: "application/pdf", size: 1000 }), /JPG, PNG/i);
    assert.match(validateAvatarFile({ type: "image/png", size: 6 * 1024 * 1024 }), /5 MB/i);
  });

  it("calculates farmer and buyer profile completion accurately", () => {
    const partial = calculateProfileCompletion(
      { name: "Ajay", phone: "7349552922", state: "Karnataka", district: "Ballari" },
      "farmer",
      null
    );
    assert.equal(partial.completedCount, 3);
    assert.equal(partial.totalCount, 7);
    assert.equal(partial.percent, 43);

    const full = calculateProfileCompletion(
      {
        name: "Ajay Kumar",
        phone: "7349552922",
        state: "Karnataka",
        district: "Ballari",
        pincode: "583101",
        bio: "Organic mango farmer",
        avatar: "https://example.com/a.jpg",
      },
      "farmer",
      { farmName: "Green Valley Farm" }
    );
    assert.equal(full.percent, 100);
    assert.equal(full.completedCount, 7);
  });
});
