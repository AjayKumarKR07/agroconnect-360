import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API_URL } from "../../config/api";
import { DS } from "../../styles/ds";
import { validateFields, focusFirstInvalidField, handleEnterNextField, addMonthsToISODate, validateMinHarvestDuration } from "../../utils/formValidation";
import { Edit3, AlertTriangle, FileText, Camera, Save, ArrowLeft, X, Loader2, Calendar } from "lucide-react";

const CATEGORIES = ["Vegetables","Fruits","Grains","Pulses","Oilseeds","Spices","Flowers","Other"];
const UNITS = ["kg","quintal","ton"];
const STATUSES = ["growing","ready","listed","sold"];
const REQUIRED_KEYS = ["name", "category", "quantity", "unit", "price", "location", "sowingDate", "harvestDate"];

export default function EditCrop() {
  const navigate = useNavigate();
  const { id } = useParams();
  const formRef = useRef(null);
  const [form, setForm] = useState({ name:"", category:"", quantity:"", unit:"kg", price:"", location:"", sowingDate:"", harvestDate:"", description:"", status:"growing" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("agroconnect_token");
    fetch(`${API_URL}/api/crops/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => {
        if (!d.crop) throw new Error(d.message || "Unable to load crop");
        const c = d.crop;
        const matchedCat = CATEGORIES.find((cat) => cat.toLowerCase() === (c.category || "").toLowerCase()) || c.category || "";
        setForm({ name:c.name||"", category:matchedCat, quantity:c.quantity??"", unit:c.unit||"kg", price:c.price??"", location:c.location||"", sowingDate:c.sowingDate?c.sowingDate.split("T")[0]:"", harvestDate:c.harvestDate?c.harvestDate.split("T")[0]:"", description:c.description||"", status:c.status||"growing" });
        if (c.image?.url) setImagePreview(c.image.url);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    setFieldErrors((prev) => {
      const updated = { ...prev, [name]: "" };
      if ((name === "sowingDate" || name === "harvestDate") && nextForm.sowingDate && nextForm.harvestDate) {
        updated.harvestDate = validateMinHarvestDuration(nextForm.sowingDate, nextForm.harvestDate, 6);
      }
      return updated;
    });
    if (error) setError("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type)) {
      const msg = "Please select a JPG, PNG or WEBP image.";
      setError(msg);
      setFieldErrors((p) => ({ ...p, image: msg }));
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const msg = "Image must be smaller than 5 MB.";
      setError(msg);
      setFieldErrors((p) => ({ ...p, image: msg }));
      e.target.value = "";
      return;
    }
    if (imagePreview && imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
    setFieldErrors((p) => ({ ...p, image: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { errors, firstInvalidKey } = validateFields(form, {
      name:     { required: "Please fill in this field" },
      category: { required: "Please select a category" },
      quantity: { required: "Please fill in this field", positiveNumber: "Quantity must be greater than 0" },
      unit:     { required: "Please select a unit" },
      price:    { required: "Please fill in this field", positiveNumber: "Price must be greater than 0" },
      location: { required: "Please fill in this field" },
      sowingDate: { required: "Please select a sowing date" },
      harvestDate: {
        required: "Please select a harvest date",
        custom: (val, all) => validateMinHarvestDuration(all.sowingDate, val, 6),
      },
    });

    const allErrors = { ...errors };
    let firstKey = firstInvalidKey;
    if (!image && !imagePreview) {
      allErrors.image = "Please upload a crop photo";
      if (!firstKey) firstKey = "image";
    }

    if (Object.keys(allErrors).length > 0) {
      setFieldErrors(allErrors);
      setError(
        allErrors.image && Object.keys(errors).length === 0
          ? "Please upload a crop photo before saving changes."
          : "Please fill all required crop details and upload a crop photo before saving."
      );
      focusFirstInvalidField(formRef.current, firstKey);
      return;
    }

    setSaving(true); setError(""); setFieldErrors({});
    try {
      const token = localStorage.getItem("agroconnect_token");
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("category", form.category);
      fd.append("quantity", String(Number(form.quantity)));
      fd.append("unit", form.unit);
      fd.append("price", String(Number(form.price)));
      fd.append("location", form.location.trim());
      fd.append("status", form.status);
      fd.append("description", form.description.trim());
      fd.append("sowingDate", form.sowingDate || "");
      fd.append("harvestDate", form.harvestDate || "");
      if (image) fd.append("image", image);

      const r = await fetch(`${API_URL}/api/crops/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Unable to update crop");
      navigate("/farmer/crops", { replace: true });
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <>
      <style>{DS + `
        .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;}
        .form-group{display:flex;flex-direction:column;gap:6px;}
        .form-group.full{grid-column:1/-1;}
        @media(max-width:640px){.form-grid{grid-template-columns:1fr;}}
      `}</style>

      <button onClick={() => navigate("/farmer/crops")} className="btn-ghost" style={{ marginBottom: 24, fontSize: 13, display: "inline-flex", alignItems: "center", gap: 6 }}>
        <ArrowLeft size={14} /> Back to My Crops
      </button>

      <div className="pg-head" style={{ marginBottom: 28 }}>
        <div>
          <div className="eyebrow">Farm Management</div>
          <h1 className="pg-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Edit3 size={24} color="#16a34a" /> Edit Crop Listing
          </h1>
          <p className="pg-sub">Update your crop details and pricing.</p>
        </div>
      </div>

      {error && <div className="alert-error" style={{ display: "flex", alignItems: "center", gap: 8 }}><AlertTriangle size={16} /> {error}</div>}

      {loading ? (
        <div className="loading-wrap"><div className="spinner" /><span>Loading crop…</span></div>
      ) : (
        <form ref={formRef} onSubmit={handleSubmit} onKeyDown={(e) => handleEnterNextField(e, REQUIRED_KEYS)} noValidate>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" }}>
            {/* Fields */}
            <div className="card">
              <div className="card-title" style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
                <FileText size={18} color="#16a34a" /> Crop Details
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="field-label">Crop Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} className={`field-input${fieldErrors.name ? " field-input-error" : ""}`} />
                  {fieldErrors.name && <div className="field-error-text">{fieldErrors.name}</div>}
                </div>
                <div className="form-group">
                  <label className="field-label">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} className={`field-input field-select${fieldErrors.category ? " field-input-error" : ""}`}>
                    <option value="">Select category</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {fieldErrors.category && <div className="field-error-text">{fieldErrors.category}</div>}
                </div>
                <div className="form-group">
                  <label className="field-label">Quantity *</label>
                  <input name="quantity" type="number" min="1" value={form.quantity} onChange={handleChange} className={`field-input${fieldErrors.quantity ? " field-input-error" : ""}`} />
                  {fieldErrors.quantity && <div className="field-error-text">{fieldErrors.quantity}</div>}
                </div>
                <div className="form-group">
                  <label className="field-label">Unit *</label>
                  <select name="unit" value={form.unit} onChange={handleChange} className={`field-input field-select${fieldErrors.unit ? " field-input-error" : ""}`}>
                    {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                  {fieldErrors.unit && <div className="field-error-text">{fieldErrors.unit}</div>}
                </div>
                <div className="form-group">
                  <label className="field-label">Price per Unit (₹) *</label>
                  <input name="price" type="number" min="1" value={form.price} onChange={handleChange} className={`field-input${fieldErrors.price ? " field-input-error" : ""}`} />
                  {fieldErrors.price && <div className="field-error-text">{fieldErrors.price}</div>}
                </div>
                <div className="form-group">
                  <label className="field-label">Status</label>
                  <select name="status" value={form.status} onChange={handleChange} className="field-input field-select">
                    {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="field-label">Location *</label>
                  <input name="location" value={form.location} onChange={handleChange} className={`field-input${fieldErrors.location ? " field-input-error" : ""}`} />
                  {fieldErrors.location && <div className="field-error-text">{fieldErrors.location}</div>}
                </div>
                <div className="form-group">
                  <label className="field-label">Sowing Date *</label>
                  <input name="sowingDate" type="date" value={form.sowingDate} onChange={handleChange} className={`field-input${fieldErrors.sowingDate ? " field-input-error" : ""}`} />
                  {fieldErrors.sowingDate && <div className="field-error-text">{fieldErrors.sowingDate}</div>}
                </div>
                <div className="form-group">
                  <label className="field-label">Harvest Date *</label>
                  <input
                    name="harvestDate"
                    type="date"
                    min={addMonthsToISODate(form.sowingDate, 6) || undefined}
                    value={form.harvestDate}
                    onChange={handleChange}
                    className={`field-input${fieldErrors.harvestDate ? " field-input-error" : ""}`}
                  />
                  {form.sowingDate && !fieldErrors.harvestDate && (
                    <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 2 }}>
                      Minimum harvest date (6+ months): {addMonthsToISODate(form.sowingDate, 6)}
                    </div>
                  )}
                  {fieldErrors.harvestDate && <div className="field-error-text">{fieldErrors.harvestDate}</div>}
                </div>
                <div className="form-group full">
                  <label className="field-label">Description</label>
                  <textarea name="description" rows={4} value={form.description} onChange={handleChange} className="field-input" style={{ resize: "vertical" }} />
                </div>
              </div>
              <div style={{ marginTop: 20, padding: "16px 18px", borderRadius: 12, background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#1e293b" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, color: "#15803d", marginBottom: 6 }}>
                  <Calendar size={16} color="#16a34a" /> Harvest Duration Note (Minimum 6 to 8 Months)
                </div>
                <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.6, margin: 0 }}>
                  Both <strong>Sowing Date</strong> and <strong>Harvest Date</strong> are required. Short durations such as 2 months are not permitted — please select a minimum duration of <strong>6 to 8 months</strong> across all crop types:
                </p>
                <ul style={{ margin: "8px 0 0 18px", padding: 0, fontSize: 12.5, color: "#475569", lineHeight: 1.7 }}>
                  <li><strong>Fruits</strong> (e.g., Apple, Mango, Banana, Guava): minimum 6 to 8 months</li>
                  <li><strong>Vegetables</strong> (e.g., Tomato, Onion, Potato, Chilli): minimum 6 to 8 months</li>
                  <li><strong>Grains, Pulses, Oilseeds &amp; All Crops</strong> (e.g., Rice, Wheat, Groundnut, Spices): minimum 6 to 8 months</li>
                </ul>
              </div>
            </div>

            {/* Image + save */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card" data-field="image" tabIndex={-1}>
                <div className="card-title" style={{ marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  <Camera size={18} color="#16a34a" /> Crop Photo *
                </div>
                {imagePreview ? (
                  <div style={{ position: "relative" }}>
                    <img src={imagePreview} alt="Preview" style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 10, border: "1px solid var(--border)" }} />
                    <button type="button" onClick={() => { if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview); setImage(null); setImagePreview(""); }} style={{ position: "absolute", top: 8, right: 8, background: "rgba(239,68,68,0.9)", border: "none", borderRadius: 8, padding: "4px 8px", color: "#ffffff", cursor: "pointer", display: "flex", alignItems: "center" }}><X size={14} /></button>
                  </div>
                ) : (
                  <label style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "24px 12px", borderRadius: 10, border: `2px dashed ${fieldErrors.image ? "#dc2626" : "var(--border2)"}`, background: fieldErrors.image ? "rgba(239,68,68,0.03)" : "var(--surface)", cursor: "pointer" }}>
                    <Camera size={36} color={fieldErrors.image ? "#dc2626" : "#94a3b8"} />
                    <span style={{ fontSize: 13, color: "var(--text2)", textAlign: "center" }}>Upload new photo<br /><span style={{ fontSize: 11 }}>JPG, PNG, WEBP — max 5MB</span></span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} style={{ display: "none" }} />
                  </label>
                )}
                {fieldErrors.image && <div className="field-error-text">{fieldErrors.image}</div>}
              </div>

              <button type="submit" className="btn-green" disabled={saving} style={{ width: "100%", justifyContent: "center", padding: "16px", display: "inline-flex", alignItems: "center", gap: 8 }}>
                {saving ? <><Loader2 size={16} className="spinner" /> Saving…</> : <><Save size={16} /> Save Changes</>}
              </button>
              <button type="button" onClick={() => navigate("/farmer/crops")} className="btn-ghost" style={{ width: "100%", justifyContent: "center" }}>Cancel</button>
            </div>
          </div>
        </form>
      )}
    </>
  );
}