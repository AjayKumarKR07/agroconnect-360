/**
 * tests/modulesValidation.test.js
 *
 * Cross-module validation, RBAC, and image-upload verification across:
 *  - Profile & MyFarm
 *  - AI Crop Diagnosis (image required + MIME guard)
 *  - Seller Products (create/update validation + image upload)
 *  - Exporter Compliance, Contracts, Shipments & Farmer Export Listings
 *  - Admin Broadcast & RBAC
 */

"use strict";

jest.mock("../config/db", () => jest.fn().mockResolvedValue(undefined));
jest.mock("mongoose", () => {
  const m = jest.requireActual("mongoose");
  m.connect = jest.fn().mockResolvedValue(true);
  m.connection = { readyState: 1, host: "mock-atlas" };
  return m;
});
jest.mock("../models/User");
jest.mock("../models/Crop");
jest.mock("../models/Order");
jest.mock("../models/Diagnosis");
jest.mock("../models/ComplianceDoc");
jest.mock("../models/ExportContract");
jest.mock("../models/ExportShipment");
jest.mock("../models/Notification");
jest.mock("jsonwebtoken");
jest.mock("../config/cloudinary", () => ({
  uploader: {
    upload_stream: jest.fn((_opts, cb) => {
      cb(null, { secure_url: "https://res.cloudinary.com/test/uploaded.png", public_id: "test/uploaded" });
      return { end: jest.fn() };
    }),
    destroy: jest.fn().mockResolvedValue({ result: "ok" }),
  },
}));
jest.mock("../services/geminiService", () => ({
  analyzeCropImage: jest.fn().mockResolvedValue({
    disease: "Healthy",
    confidence: 96,
    severity: "low",
    description: "Leaves appear healthy.",
    causes: [],
    treatment: [],
    prevention: [],
  }),
}));

const request = require("supertest");
const app = require("../app");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Crop = require("../models/Crop");
const Diagnosis = require("../models/Diagnosis");
const ComplianceDoc = require("../models/ComplianceDoc");
const ExportContract = require("../models/ExportContract");
const ExportShipment = require("../models/ExportShipment");

const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function setAuth(role = "farmer", id = "aaaaaaaaaaaaaaaaaaaaaaaa") {
  jwt.verify = jest.fn().mockReturnValue({ userId: id, role });
  const userDoc = {
    _id: id,
    id,
    name: "Test User",
    email: `${role}@test.com`,
    role,
    location: "Bengaluru, Karnataka",
    district: "Bengaluru",
    state: "Karnataka",
    isActive: true,
    profileCompleted: true,
    save: jest.fn().mockResolvedValue(true),
    toString: () => id,
  };
  User.findById = jest.fn().mockImplementation(() => {
    const q = Promise.resolve(userDoc);
    q.lean = jest.fn().mockResolvedValue(userDoc);
    return q;
  });
  return userDoc;
}

beforeEach(() => {
  jest.clearAllMocks();
});

// ════════════════════════════════════════════════════════════════════════════
// 1. PROFILE & FARM MODULE
// ════════════════════════════════════════════════════════════════════════════
describe("Profile & MyFarm module", () => {
  test("400 — rejects whitespace name on PUT /api/profile/complete and PUT /api/profile/me", async () => {
    setAuth("farmer");

    const resComplete = await request(app)
      .put("/api/profile/complete")
      .set("Authorization", "Bearer token")
      .send({ name: "   ", role: "farmer" });
    expect(resComplete.status).toBe(400);

    const resUpdate = await request(app)
      .put("/api/profile/me")
      .set("Authorization", "Bearer token")
      .send({ name: "   " });
    expect(resUpdate.status).toBe(400);
  });

  test("403 — blocks privilege escalation to admin on PUT /api/profile/complete", async () => {
    setAuth("farmer");
    const res = await request(app)
      .put("/api/profile/complete")
      .set("Authorization", "Bearer token")
      .send({ name: "Test Farmer", role: "admin" });
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test("400 / 200 — MyFarm rejects blank farmName or non-positive farmArea and saves valid data", async () => {
    setAuth("farmer");

    const blankFarm = await request(app)
      .put("/api/profile/farm")
      .set("Authorization", "Bearer token")
      .send({ farmName: "   ", farmArea: 5 });
    expect(blankFarm.status).toBe(400);

    const zeroArea = await request(app)
      .put("/api/profile/farm")
      .set("Authorization", "Bearer token")
      .send({ farmName: "Green Valley", farmArea: 0 });
    expect(zeroArea.status).toBe(400);

    const okRes = await request(app)
      .put("/api/profile/farm")
      .set("Authorization", "Bearer token")
      .send({ farmName: "Green Valley", farmArea: 4.5, soilType: "Red Soil" });
    expect(okRes.status).toBe(200);
    expect(okRes.body.success).toBe(true);
    expect(okRes.body.farm.farmName).toBe("Green Valley");
  });

  test("200 — farmer dashboard-stats counts listed crops in activeCrops and returns listedCrops", async () => {
    setAuth("farmer");
    const Order = require("../models/Order");
    Crop.countDocuments = jest
      .fn()
      .mockResolvedValueOnce(4) // totalCrops
      .mockResolvedValueOnce(4) // activeCrops (growing/ready/listed)
      .mockResolvedValueOnce(4); // listedCrops
    Order.countDocuments = jest.fn().mockResolvedValue(1);
    Order.find = jest.fn().mockImplementation(() => ({
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([]),
      lean: jest.fn().mockResolvedValue([]),
      then: (resolve) => resolve([]),
    }));

    const res = await request(app)
      .get("/api/orders/farmer/dashboard-stats")
      .set("Authorization", "Bearer token");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.stats.totalCrops).toBe(4);
    expect(res.body.stats.activeCrops).toBe(4);
    expect(res.body.stats.listedCrops).toBe(4);
    expect(Crop.countDocuments).toHaveBeenCalledWith({
      farmer: "aaaaaaaaaaaaaaaaaaaaaaaa",
      status: { $in: ["growing", "ready", "listed"] },
    });
  });

  test("400 / 200 — validates PIN code and persists bio & preferredLanguage on profile update", async () => {
    setAuth("farmer");

    const badPin = await request(app)
      .put("/api/profile/complete")
      .set("Authorization", "Bearer token")
      .send({ name: "Ajay", role: "farmer", pincode: "5831" });
    expect(badPin.status).toBe(400);

    const okPin = await request(app)
      .put("/api/profile/complete")
      .set("Authorization", "Bearer token")
      .send({
        name: "Ajay",
        role: "farmer",
        state: "Karnataka",
        district: "Ballari",
        pincode: "583101",
        bio: "Mango & paddy farmer in Ballari",
        preferredLanguage: "kn",
      });
    expect(okPin.status).toBe(200);
    expect(okPin.body.user.pincode).toBe("583101");
    expect(okPin.body.user.bio).toBe("Mango & paddy farmer in Ballari");
    expect(okPin.body.user.preferredLanguage).toBe("kn");
  });

  test("400 / 200 — uploads and deletes profile photo (/api/profile/avatar)", async () => {
    const userDoc = setAuth("farmer");

    const missing = await request(app)
      .post("/api/profile/avatar")
      .set("Authorization", "Bearer token");
    expect(missing.status).toBe(400);

    const badMime = await request(app)
      .post("/api/profile/avatar")
      .set("Authorization", "Bearer token")
      .attach("avatar", Buffer.from("not-an-image"), { filename: "doc.pdf", contentType: "application/pdf" });
    expect(badMime.status).toBe(400);

    const okUpload = await request(app)
      .post("/api/profile/avatar")
      .set("Authorization", "Bearer token")
      .attach("avatar", PNG_BYTES, { filename: "photo.png", contentType: "image/png" });
    expect(okUpload.status).toBe(200);
    expect(okUpload.body.success).toBe(true);
    expect(okUpload.body.avatar).toBeTruthy();

    userDoc.avatar = okUpload.body.avatar;
    const delRes = await request(app)
      .delete("/api/profile/avatar")
      .set("Authorization", "Bearer token");
    expect(delRes.status).toBe(200);
    expect(delRes.body.user.avatar).toBe("");
  });
});

// ════════════════════════════════════════════════════════════════════════════
// 2. CROP DISEASE DIAGNOSIS MODULE
// ════════════════════════════════════════════════════════════════════════════
describe("Crop Diagnosis module (/api/diagnosis)", () => {
  test("400 — rejects empty/whitespace cropName or missing leaf image", async () => {
    setAuth("farmer");

    const noCropName = await request(app)
      .post("/api/diagnosis")
      .set("Authorization", "Bearer token")
      .field("cropName", "   ")
      .attach("image", PNG_BYTES, { filename: "leaf.png", contentType: "image/png" });
    expect(noCropName.status).toBe(400);

    const noImage = await request(app)
      .post("/api/diagnosis")
      .set("Authorization", "Bearer token")
      .field("cropName", "Tomato");
    expect(noImage.status).toBe(400);
    expect(noImage.body.message).toMatch(/image/i);
  });

  test("400 — rejects invalid file MIME type cleanly with JSON", async () => {
    setAuth("farmer");

    const badMime = await request(app)
      .post("/api/diagnosis")
      .set("Authorization", "Bearer token")
      .field("cropName", "Tomato")
      .attach("image", Buffer.from("text"), { filename: "bad.txt", contentType: "text/plain" });
    expect(badMime.status).toBe(400);
    expect(badMime.body.success).toBe(false);
  });

  test("201 — runs AI diagnosis when cropName and PNG image are provided", async () => {
    setAuth("farmer");
    const mockDiag = {
      _id: "diag_1",
      cropName: "Tomato",
      symptoms: "Spots",
      image: { url: "https://res.cloudinary.com/test/uploaded.png" },
      status: "pending",
      diagnosis: {},
      createdAt: new Date(),
      save: jest.fn().mockResolvedValue(true),
    };
    Diagnosis.create = jest.fn().mockResolvedValue(mockDiag);

    const res = await request(app)
      .post("/api/diagnosis")
      .set("Authorization", "Bearer token")
      .field("cropName", "Tomato")
      .field("symptoms", "Yellow spots")
      .attach("image", PNG_BYTES, { filename: "leaf.png", contentType: "image/png" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.diagnosis.imageUrl).toBe("https://res.cloudinary.com/test/uploaded.png");
  });
});

// ════════════════════════════════════════════════════════════════════════════
// 3. SELLER PRODUCTS MODULE
// ════════════════════════════════════════════════════════════════════════════
describe("Seller Products module (/api/seller/products)", () => {
  test("400 — rejects whitespace name or non-positive price/stock on POST", async () => {
    setAuth("farmer");
    Crop.create = jest.fn();

    const badName = await request(app)
      .post("/api/seller/products")
      .set("Authorization", "Bearer token")
      .field("name", "   ")
      .field("price", "40")
      .field("stock", "10");
    expect(badName.status).toBe(400);
    expect(Crop.create).not.toHaveBeenCalled();

    const zeroPrice = await request(app)
      .post("/api/seller/products")
      .set("Authorization", "Bearer token")
      .field("name", "Organic Rice")
      .field("price", "0")
      .field("stock", "10");
    expect(zeroPrice.status).toBe(400);
    expect(Crop.create).not.toHaveBeenCalled();
  });

  test("201 — creates seller product with uploaded image", async () => {
    setAuth("farmer");
    Crop.create = jest.fn().mockResolvedValue({ _id: "prod_1", name: "Organic Rice" });

    const res = await request(app)
      .post("/api/seller/products")
      .set("Authorization", "Bearer token")
      .field("name", "Organic Rice")
      .field("category", "grains")
      .field("price", "80")
      .field("unit", "kg")
      .field("stock", "100")
      .attach("image", PNG_BYTES, { filename: "rice.png", contentType: "image/png" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  test("400 / 200 — PUT /api/seller/products/:id rejects empty name & allows stock=0 when updated", async () => {
    const id = "aaaaaaaaaaaaaaaaaaaaaaaa";
    setAuth("farmer", id);
    const prod = {
      _id: id,
      farmer: id,
      name: "Rice",
      price: 50,
      quantity: 20,
      image: { url: "https://example.com/old.png", publicId: "old" },
      save: jest.fn().mockResolvedValue(true),
    };
    Crop.findOne = jest.fn().mockResolvedValue(prod);

    const badEdit = await request(app)
      .put(`/api/seller/products/${id}`)
      .set("Authorization", "Bearer token")
      .field("name", "  ");
    expect(badEdit.status).toBe(400);

    const okEdit = await request(app)
      .put(`/api/seller/products/${id}`)
      .set("Authorization", "Bearer token")
      .field("name", "Basmati Rice")
      .field("price", "90")
      .field("stock", "0");
    expect(okEdit.status).toBe(200);
    expect(prod.quantity).toBe(0);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// 4. EXPORTER & EXPORT LISTINGS MODULES
// ════════════════════════════════════════════════════════════════════════════
describe("Exporter & Export Listing modules", () => {
  test("Compliance (/api/compliance): rejects whitespace title & creates valid doc", async () => {
    setAuth("exporter");
    ComplianceDoc.create = jest.fn().mockResolvedValue({ _id: "doc_1", title: "APEDA RCMC" });

    const bad = await request(app)
      .post("/api/compliance")
      .set("Authorization", "Bearer token")
      .send({ title: "   " });
    expect(bad.status).toBe(400);

    const ok = await request(app)
      .post("/api/compliance")
      .set("Authorization", "Bearer token")
      .send({ title: "APEDA RCMC" });
    expect(ok.status).toBe(201);
  });

  test("Contracts (/api/contracts): enforces exporter role and rejects empty buyer/crop or <= 0 value", async () => {
    setAuth("user");
    const forbidden = await request(app)
      .post("/api/contracts")
      .set("Authorization", "Bearer token")
      .send({ buyerName: "Al Maya", cropName: "Mango", contractValueUsd: 5000 });
    expect(forbidden.status).toBe(403);

    setAuth("exporter");
    ExportContract.create = jest.fn().mockResolvedValue({ _id: "cnt_1", buyerName: "Al Maya" });

    const bad = await request(app)
      .post("/api/contracts")
      .set("Authorization", "Bearer token")
      .send({ buyerName: "   ", cropName: "Mango", contractValueUsd: 5000 });
    expect(bad.status).toBe(400);

    const ok = await request(app)
      .post("/api/contracts")
      .set("Authorization", "Bearer token")
      .send({ buyerName: "Al Maya LLC", cropName: "Alphonso", contractValueUsd: 12000 });
    expect(ok.status).toBe(201);
  });

  test("Shipments (/api/exporter/shipments): rejects blank required fields and saves valid shipment", async () => {
    setAuth("exporter");
    ExportShipment.create = jest.fn().mockResolvedValue({ _id: "shp_1", containerNo: "MSKU-1" });

    const bad = await request(app)
      .post("/api/exporter/shipments")
      .set("Authorization", "Bearer token")
      .send({ containerNo: " ", vessel: "V1", cargo: "Mango", portOfOrigin: "JNPT", destPort: "Jebel Ali", destinationCountry: "UAE" });
    expect(bad.status).toBe(400);

    const ok = await request(app)
      .post("/api/exporter/shipments")
      .set("Authorization", "Bearer token")
      .send({ containerNo: "MSKU-1", vessel: "Maersk", cargo: "Mango", portOfOrigin: "JNPT", destPort: "Jebel Ali", destinationCountry: "UAE", quantityTons: 20 });
    expect(ok.status).toBe(201);
  });

  test("Farmer Export Listings (/api/export/listings): validates grade/name/qty", async () => {
    setAuth("farmer");
    Crop.create = jest.fn().mockResolvedValue({ _id: "exp_1", name: "Alphonso" });

    const bad = await request(app)
      .post("/api/export/listings")
      .set("Authorization", "Bearer token")
      .send({ name: "Alphonso", exportGrade: "   ", exportQuantity: 10 });
    expect(bad.status).toBe(400);

    const ok = await request(app)
      .post("/api/export/listings")
      .set("Authorization", "Bearer token")
      .send({ name: "Alphonso", exportGrade: "Grade A", exportQuantity: 10, expectedExportPrice: 80000 });
    expect(ok.status).toBe(201);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// 5. ADMIN BROADCAST & RBAC MODULE
// ════════════════════════════════════════════════════════════════════════════
describe("Admin RBAC & Broadcast (/api/admin/broadcast)", () => {
  test("403 — blocks non-admin roles from /api/admin/broadcast", async () => {
    setAuth("farmer");
    const res = await request(app)
      .post("/api/admin/broadcast")
      .set("Authorization", "Bearer token")
      .send({ title: "Notice", message: "Maintenance at midnight" });
    expect(res.status).toBe(403);
  });

  test("400 — rejects empty/whitespace broadcast title or message", async () => {
    setAuth("admin");
    const res = await request(app)
      .post("/api/admin/broadcast")
      .set("Authorization", "Bearer token")
      .send({ title: "   ", message: "Hello world" });
    expect(res.status).toBe(400);
  });
});
