"use strict";

jest.mock("../config/db", () => jest.fn().mockResolvedValue(undefined));
jest.mock("mongoose", () => {
  const m = jest.requireActual("mongoose");
  m.connect = jest.fn().mockResolvedValue(true);
  m.connection = { readyState: 1, host: "mock-atlas" };
  return m;
});
jest.mock("../models/User");
jest.mock("jsonwebtoken");

const mockCreate = jest.fn();
jest.mock("groq-sdk", () => {
  return jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: mockCreate,
      },
    },
  }));
});

const request = require("supertest");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const app = require("../app");
const {
  INDIAN_LANGUAGES,
  resolveLanguage,
  buildLanguageDirective,
} = require("../utils/indianLanguages");

beforeEach(() => {
  jest.clearAllMocks();
  process.env.GROQ_API_KEY = "test-groq-key";
  jwt.verify = jest.fn().mockReturnValue({ userId: "aaaaaaaaaaaaaaaaaaaaaaaa", role: "farmer" });
  const userDoc = {
    _id: "aaaaaaaaaaaaaaaaaaaaaaaa",
    id: "aaaaaaaaaaaaaaaaaaaaaaaa",
    name: "Test User",
    email: "farmer@test.com",
    role: "farmer",
    isActive: true,
    profileCompleted: true,
  };
  User.findById = jest.fn().mockImplementation(() => {
    const q = Promise.resolve(userDoc);
    q.lean = jest.fn().mockResolvedValue(userDoc);
    return q;
  });
});

describe("Indian Regional Languages utility & AI Assistant routes", () => {
  test("supports Auto, English, and 12 Indian regional languages with script directives", () => {
    expect(INDIAN_LANGUAGES.map((l) => l.code)).toEqual([
      "auto",
      "en",
      "hi",
      "kn",
      "te",
      "ta",
      "ml",
      "mr",
      "bn",
      "gu",
      "pa",
      "or",
      "as",
      "ur",
    ]);

    expect(resolveLanguage("Kannada").code).toBe("kn");
    expect(resolveLanguage("Oriya").code).toBe("or");
    expect(resolveLanguage("ಕನ್ನಡ").code).toBe("kn");
    expect(resolveLanguage("unknown-code").code).toBe("auto");

    expect(buildLanguageDirective("auto")).toMatch(/Detect the language/i);
    expect(buildLanguageDirective("kn")).toMatch(/Kannada \(ಕನ್ನಡ\)/);
    expect(buildLanguageDirective("ur")).toMatch(/Urdu \(اردو\)/);
  });

  test("GET /api/assistant/languages returns supported Indian regional languages", async () => {
    const res = await request(app)
      .get("/api/assistant/languages")
      .set("Authorization", "Bearer token");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.languages).toHaveLength(14);
  });

  test("POST /api/assistant/chat injects selected regional language & exporter portal directive", async () => {
    mockCreate.mockResolvedValueOnce({
      choices: [{ message: { content: "ಟೊಮೇಟೊ ಬೆಳೆಗೆ ಹನಿ ನೀರಾವರಿ ಉತ್ತಮ." } }],
    });

    const knRes = await request(app)
      .post("/api/assistant/chat")
      .set("Authorization", "Bearer token")
      .send({
        message: "Tomato crop care?",
        language: "kn",
        history: [{ role: "user", content: "ನಮಸ್ಕಾರ" }],
      });

    expect(knRes.status).toBe(200);
    expect(knRes.body.success).toBe(true);
    expect(knRes.body.language).toBe("kn");
    expect(knRes.body.reply).toContain("ಟೊಮೇಟೊ");

    const systemMsg = mockCreate.mock.calls[0][0].messages[0].content;
    expect(systemMsg).toContain("Kannada (ಕನ್ನಡ)");
    expect(mockCreate.mock.calls[0][0].messages[1]).toEqual({ role: "user", content: "ನಮಸ್ಕಾರ" });
    expect(mockCreate.mock.calls[0][0].messages[2].content).toContain("Kannada (ಕನ್ನಡ)");

    mockCreate.mockResolvedValueOnce({
      choices: [{ message: { content: "ஏற்றுமதிக்கு APEDA சான்றிதழ் தேவை." } }],
    });

    const expRes = await request(app)
      .post("/api/assistant/chat")
      .set("Authorization", "Bearer token")
      .send({
        message: "Phytosanitary process?",
        language: "ta",
        portal: "exporter",
      });

    expect(expRes.status).toBe(200);
    expect(expRes.body.language).toBe("ta");
    const expSys = mockCreate.mock.calls[1][0].messages[0].content;
    expect(expSys).toContain("APEDA");
    expect(expSys).toContain("Tamil (தமிழ்)");
  });

  test("POST /api/assistant/seller-chat enforces regional language and rejects blank message", async () => {
    const emptyRes = await request(app)
      .post("/api/assistant/seller-chat")
      .set("Authorization", "Bearer token")
      .send({ message: "   ", language: "te" });
    expect(emptyRes.status).toBe(400);

    mockCreate.mockResolvedValueOnce({
      choices: [{ message: { content: "టమోటా హోల్‌సేల్ ధర ప్రస్తుతం..." } }],
    });

    const teRes = await request(app)
      .post("/api/assistant/seller-chat")
      .set("Authorization", "Bearer token")
      .send({ message: "Tomato wholesale rate?", language: "te" });

    expect(teRes.status).toBe(200);
    expect(teRes.body.language).toBe("te");
    const sys = mockCreate.mock.calls[0][0].messages[0].content;
    expect(sys).toContain("AgroConnect Seller AI");
    expect(sys).toContain("Telugu (తెలుగు)");
  });
});
