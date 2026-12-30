import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  REGIONAL_LANGUAGES,
  getLanguageMeta,
  getAssistantLocaleCopy,
  saveAssistantLanguage,
  shouldRefreshGreeting,
} from "../src/utils/regionalLanguages.js";

describe("regionalLanguages utility", () => {
  it("lists Auto Detect, English, and all 12 Indian regional languages cleanly", () => {
    assert.equal(REGIONAL_LANGUAGES.length, 14);
    const codes = REGIONAL_LANGUAGES.map((l) => l.code);
    assert.equal(new Set(codes).size, 14);
    assert.deepEqual(codes, [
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
    assert.equal(getLanguageMeta("ur").dir, "rtl");
    assert.equal(getLanguageMeta("kn").dir, "ltr");
    assert.equal(getLanguageMeta("nonexistent").code, "auto");
    assert.equal(saveAssistantLanguage("kn"), "kn");
    assert.equal(saveAssistantLanguage("invalid-lang"), "auto");
  });

  it("provides native-script greetings, placeholders, and quick prompts across Farmer, Seller, and Exporter roles", () => {
    const expectedPromptCount = { farmer: 6, seller: 8, exporter: 6 };
    const regionalCodes = ["hi", "kn", "te", "ta", "ml", "mr", "bn", "gu", "pa", "or", "as", "ur"];

    for (const role of ["farmer", "seller", "exporter"]) {
      for (const lang of REGIONAL_LANGUAGES) {
        const copy = getAssistantLocaleCopy(role, lang.code);
        assert.ok(copy.greeting.trim().length > 20, `${role}/${lang.code} missing greeting`);
        assert.ok(copy.clearGreeting.trim().length > 10, `${role}/${lang.code} missing clearGreeting`);
        assert.ok(copy.placeholder.trim().length > 10, `${role}/${lang.code} missing placeholder`);
        assert.ok(copy.thinkingLabel.trim().length > 2, `${role}/${lang.code} missing thinkingLabel`);
        assert.equal(
          copy.quickPrompts.length,
          expectedPromptCount[role],
          `${role}/${lang.code} prompt count mismatch`
        );
        for (const p of copy.quickPrompts) {
          assert.ok(p.trim().length > 3, `Blank prompt in ${role}/${lang.code}`);
        }
        if (regionalCodes.includes(lang.code)) {
          assert.ok(
            [...copy.greeting].some((ch) => (ch.codePointAt(0) ?? 0) > 127),
            `${role}/${lang.code} greeting should use native script`
          );
        }
      }
    }
  });

  it("detects when initial greeting should live-update on language switch", () => {
    assert.equal(shouldRefreshGreeting([{ role: "assistant", text: "Hi" }]), true);
    assert.equal(
      shouldRefreshGreeting([
        { role: "assistant", text: "Hi" },
        { role: "user", text: "Hello" },
      ]),
      false
    );
    assert.equal(shouldRefreshGreeting([]), false);
  });
});
