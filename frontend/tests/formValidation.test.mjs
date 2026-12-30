import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validateFields,
  focusFirstInvalidField,
  handleEnterNextField,
  addMonthsToISODate,
  validateMinHarvestDuration,
  SMART_FARM_REQUIRED_ORDER,
  SMART_FARM_VALIDATION_RULES,
} from "../src/utils/formValidation.js";

describe("formValidation utility", () => {
  it("flags blank and whitespace-only required fields in field order", () => {
    const result = validateFields(
      { name: "   ", quantity: "", price: "20", location: "" },
      {
        name: { required: "Please fill in this field" },
        quantity: { required: "Please fill in this field", positiveNumber: true },
        price: { required: "Please fill in this field", positiveNumber: true },
        location: { required: "Please fill in this field" },
      }
    );

    assert.equal(result.valid, false);
    assert.equal(result.firstInvalidKey, "name");
    assert.equal(result.errors.name, "Please fill in this field");
    assert.equal(result.errors.quantity, "Please fill in this field");
    assert.equal(result.errors.price, undefined);
    assert.equal(result.errors.location, "Please fill in this field");
  });

  it("enforces positiveNumber, nonNegativeNumber, phone, pincode, minLength, max, and custom rules", () => {
    const bad = validateFields(
      {
        qty: "0",
        exp: "-1",
        phone: "12345",
        pincode: "4001",
        title: "Hi",
        sowingDate: "2026-06-10",
        harvestDate: "2026-06-01",
      },
      {
        qty: { required: true, positiveNumber: "Quantity must be > 0" },
        exp: { nonNegativeNumber: "Cannot be negative" },
        phone: { required: true, phone: true },
        pincode: { required: true, pincode: true },
        title: { required: true, minLength: { length: 3, message: "Min 3 chars" } },
        harvestDate: {
          custom: (val, all) =>
            val && all.sowingDate && val < all.sowingDate
              ? "Harvest date cannot be before sowing date"
              : "",
        },
      }
    );

    assert.equal(bad.valid, false);
    assert.equal(bad.firstInvalidKey, "qty");
    assert.equal(bad.errors.qty, "Quantity must be > 0");
    assert.equal(bad.errors.exp, "Cannot be negative");
    assert.match(bad.errors.phone, /10-digit/);
    assert.match(bad.errors.pincode, /6-digit/);
    assert.equal(bad.errors.title, "Min 3 chars");
    assert.equal(bad.errors.harvestDate, "Harvest date cannot be before sowing date");

    const good = validateFields(
      {
        qty: "50",
        exp: "0",
        phone: "9876543210",
        pincode: "560001",
        title: "Valid Title",
        sowingDate: "2026-06-01",
        harvestDate: "2026-08-01",
      },
      {
        qty: { required: true, positiveNumber: true },
        exp: { nonNegativeNumber: true },
        phone: { required: true, phone: true },
        pincode: { required: true, pincode: true },
        title: { required: true, minLength: { length: 3 } },
        harvestDate: {
          custom: (val, all) =>
            val && all.sowingDate && val < all.sowingDate ? "Invalid date" : "",
        },
      }
    );

    assert.equal(good.valid, true);
    assert.equal(good.firstInvalidKey, null);
    assert.deepEqual(good.errors, {});
  });

  it("scrolls to and focuses [name] or [data-field] elements", () => {
    let scrolled = false;
    let focused = false;
    const mockEl = {
      scrollIntoView: () => { scrolled = true; },
      focus: () => { focused = true; },
    };
    const mockContainer = {
      querySelector: (selector) => (selector === '[data-field="image"]' ? mockEl : null),
    };

    focusFirstInvalidField(mockContainer, "image");
    assert.equal(scrolled, true);
    assert.equal(focused, true);
  });

  it("advances focus to the next empty required control on Enter", () => {
    let defaultPrevented = false;
    let nextFocused = false;
    const nameInput = { name: "name", value: "Tomato", tagName: "INPUT" };
    const categorySelect = {
      name: "category",
      value: "",
      tagName: "SELECT",
      scrollIntoView: () => {},
      focus: () => { nextFocused = true; },
    };
    const form = {
      querySelector: (sel) => (sel === '[name="category"]' ? categorySelect : null),
    };

    handleEnterNextField(
      {
        key: "Enter",
        target: { ...nameInput, form },
        preventDefault: () => { defaultPrevented = true; },
      },
      ["name", "category", "quantity"]
    );

    assert.equal(defaultPrevented, true);
    assert.equal(nextFocused, true);
  });

  it("enforces minimum 6 to 8 months harvest duration with month-end clamping", () => {
    assert.equal(addMonthsToISODate("2026-06-01", 6), "2026-12-01");
    assert.equal(addMonthsToISODate("2026-08-31", 6), "2027-02-28");

    const twoMonthsErr = validateMinHarvestDuration("2026-06-01", "2026-08-01", 6);
    assert.match(twoMonthsErr, /minimum 6 to 8 months/i);

    assert.equal(validateMinHarvestDuration("2026-06-01", "2026-12-01", 6), "");
    assert.equal(validateMinHarvestDuration("2026-06-01", "2027-02-27", 6), "");
  });

  it("requires all Smart Farm Planner details before generating a plan", () => {
    const emptyRes = validateFields(
      {
        state: "",
        district: "",
        location: "",
        farmArea: "",
        areaUnit: "",
        soilType: "",
        irrigation: "",
        waterSource: "",
        season: "",
        budget: "",
        previousCrop: "",
      },
      SMART_FARM_VALIDATION_RULES
    );
    assert.equal(emptyRes.valid, false);
    assert.equal(emptyRes.firstInvalidKey, "state");
    assert.deepEqual(Object.keys(emptyRes.errors), SMART_FARM_REQUIRED_ORDER);

    const partialRes = validateFields(
      {
        state: "Karnataka",
        district: "Kolar",
        location: "Kolar",
        farmArea: "1",
        areaUnit: "Acre",
        soilType: "Loamy",
        irrigation: "Available",
        waterSource: "Borewell",
        season: "Current Season",
        budget: "",
        previousCrop: "",
      },
      SMART_FARM_VALIDATION_RULES
    );
    assert.equal(partialRes.valid, false);
    assert.equal(partialRes.firstInvalidKey, "budget");
    assert.ok(partialRes.errors.previousCrop);

    const validRes = validateFields(
      {
        state: "Karnataka",
        district: "Kolar",
        location: "Kolar",
        farmArea: "1",
        areaUnit: "Acre",
        soilType: "Loamy",
        irrigation: "Available",
        waterSource: "Borewell",
        season: "Current Season",
        budget: "50000",
        previousCrop: "Tomato",
      },
      SMART_FARM_VALIDATION_RULES
    );
    assert.equal(validRes.valid, true);
    assert.deepEqual(validRes.errors, {});
  });
});
