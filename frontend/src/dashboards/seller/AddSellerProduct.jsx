import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../config/api";
import { DS } from "../../styles/ds";
import { Plus, ArrowLeft, Camera, AlertTriangle, CheckCircle2, PauseCircle, Save, Loader2, X } from "lucide-react";
import { validateFields, focusFirstInvalidField, handleEnterNextField } from "../../utils/formValidation";

const CATEGORIES = ["vegetables", "fruits", "grains", "spices", "dairy", "poultry", "other"];
const UNITS = ["kg", "quintal", "ton"];


export default function AddSellerProduct() {
  const navigate = useNavigate();
  const formRef = useRef(null);
  const token = localStorage.getItem("agroconnect_token");
  const [form, setForm] = useState({ name: "", category: "vegetables", price: "", unit: "kg", stock: "", description: "", status: "active" });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(p => ({ ...p, [name]: "" }));
    if (error) setError("");
  };

  const handleImageChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      const msg = "Please select a JPG, PNG or WEBP image.";
      setError(msg);
      setFieldErrors(p => ({ ...p, image: msg }));
      e.target.value = "";
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      const msg = "Image must be smaller than 5 MB.";
      setError(msg);
      setFieldErrors(p => ({ ...p, image: msg }));
      e.target.value = "";
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setImage(f);
    setPreview(URL.createObjectURL(f));
    setFieldErrors(p => ({ ...p, image: "" }));
    setError("");
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const { errors, firstInvalidKey } = validateFields(form, {
      name: { required: "Please fill in the product name" },
      category: { required: "Please select a category" },
      unit: { required: "Please select a unit" },
      price: { required: "Please enter the price", positiveNumber: "Price must be greater than ₹0" },
      stock: { required: "Please enter available stock", positiveNumber: "Stock must be greater than 0" },
    });
    const allErrors = { ...errors };
    let firstKey = firstInvalidKey;
    if (!image) {
      allErrors.image = "Please upload a product photo";
      if (!firstKey) firstKey = "image";
    }
    if (Object.keys(allErrors).length > 0) {
      setFieldErrors(allErrors);
      setError(
        allErrors.image && Object.keys(errors).length === 0
          ? "Please upload a product photo before adding product."
          : "Please fill in all required fields and upload a product photo."
      );
      focusFirstInvalidField(formRef.current, firstKey);
      return;
    }
    setFieldErrors({});
    setSaving(true); setError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, typeof v === "string" ? v.trim() : v));
      if (image) fd.append("image", image);
      const r = await fetch(`${API_URL}/api/seller/products`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Failed to add product");
      navigate("/seller/products");
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <>
      <style>{DS}</style>
      <div className="pg-head">
        <div>
          <div className="eyebrow">Inventory</div>
          <h1 className="pg-title"><Plus size={24} style={{ marginRight: 8, verticalAlign: "middle", color: "#7c3aed" }} />Add New Product</h1>
          <p className="pg-sub">List a new product on the AgroConnect marketplace.</p>
        </div>
        <button className="btn-ghost" onClick={() => navigate("/seller/products")} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <ArrowLeft size={14} /> Back
        </button>
      </div>

      <div style={{ maxWidth: 700 }}>
        <div className="card">
          {error && (
            <div className="alert-error" style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <AlertTriangle size={16} /> <span>{error}</span>
            </div>
          )}
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            onKeyDown={(e) => handleEnterNextField(e, ["name", "category", "unit", "price", "stock", "description"])}
            noValidate
            style={{ display: "flex", flexDirection: "column", gap: 20 }}
          >

            {/* Image */}
            <div data-field="image" tabIndex={-1}>
              <label className="field-label">Product Photo *</label>
              {preview
                ? <div style={{ position: "relative" }}>
                    <img src={preview} alt="preview" style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 12, border: "1px solid var(--border)" }} />
                    <button type="button" onClick={() => { if (preview) URL.revokeObjectURL(preview); setImage(null); setPreview(""); }} style={{ position: "absolute", top: 8, right: 8, background: "rgba(239,68,68,0.85)", border: "none", borderRadius: 8, padding: "4px 10px", color: "#ffffff", cursor: "pointer", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <X size={14} /> Remove
                    </button>
                  </div>
                : <label style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "28px 16px", borderRadius: 12, border: `2px dashed ${fieldErrors.image ? "#dc2626" : "var(--border2)"}`, background: fieldErrors.image ? "rgba(239,68,68,0.03)" : "var(--surface)", cursor: "pointer" }}>
                    <Camera size={40} style={{ color: fieldErrors.image ? "#dc2626" : "#a78bfa", opacity: 0.8 }} />
                    <span style={{ fontSize: 13, color: "var(--text2)", textAlign: "center" }}>Click to upload product image<br /><span style={{ fontSize: 11 }}>JPG, PNG, WEBP — max 5MB</span></span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={handleImageChange} />
                  </label>
              }
              {fieldErrors.image && <div className="field-error-text">{fieldErrors.image}</div>}
            </div>

            {/* Name */}
            <div>
              <label className="field-label">Product Name *</label>
              <input name="name" className={`field-input${fieldErrors.name ? " field-input-error" : ""}`} required value={form.name} onChange={handleChange} placeholder="e.g. Fresh Tomatoes, Basmati Rice" />
              {fieldErrors.name && <div className="field-error-text">{fieldErrors.name}</div>}
            </div>

            {/* Category + Unit */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label className="field-label">Category *</label>
                <select name="category" className={`field-input${fieldErrors.category ? " field-input-error" : ""}`} value={form.category} onChange={handleChange} style={{ cursor: "pointer" }}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
                {fieldErrors.category && <div className="field-error-text">{fieldErrors.category}</div>}
              </div>
              <div>
                <label className="field-label">Unit *</label>
                <select name="unit" className={`field-input${fieldErrors.unit ? " field-input-error" : ""}`} value={form.unit} onChange={handleChange} style={{ cursor: "pointer" }}>
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
                {fieldErrors.unit && <div className="field-error-text">{fieldErrors.unit}</div>}
              </div>
            </div>

            {/* Price + Stock */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label className="field-label">Price (₹ per {form.unit}) *</label>
                <input name="price" type="number" min="1" className={`field-input${fieldErrors.price ? " field-input-error" : ""}`} required value={form.price} onChange={handleChange} placeholder="e.g. 45" />
                {fieldErrors.price && <div className="field-error-text">{fieldErrors.price}</div>}
              </div>
              <div>
                <label className="field-label">Stock Available *</label>
                <input name="stock" type="number" min="1" className={`field-input${fieldErrors.stock ? " field-input-error" : ""}`} required value={form.stock} onChange={handleChange} placeholder={`in ${form.unit}`} />
                {fieldErrors.stock && <div className="field-error-text">{fieldErrors.stock}</div>}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="field-label">Description</label>
              <textarea name="description" className="field-input" rows={3} value={form.description} onChange={handleChange} placeholder="Quality, origin, usage, certifications…" style={{ resize: "vertical" }} />
            </div>

            {/* Status */}
            <div>
              <label className="field-label">Listing Status</label>
              <div style={{ display: "flex", gap: 10 }}>
                {["active", "inactive"].map(s => (
                  <div key={s} onClick={() => setForm(p => ({ ...p, status: s }))} style={{ flex: 1, padding: "12px", borderRadius: 12, border: `1px solid ${form.status === s ? "rgba(167,139,250,0.3)" : "var(--border)"}`, background: form.status === s ? "rgba(167,139,250,0.08)" : "var(--surface)", cursor: "pointer", textAlign: "center", fontWeight: 700, fontSize: 14, color: form.status === s ? "#a78bfa" : "var(--text2)", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    {s === "active" ? <><CheckCircle2 size={15} /> Active</> : <><PauseCircle size={15} /> Inactive</>}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, paddingTop: 8 }}>
              <button type="button" className="btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => navigate("/seller/products")}>Cancel</button>
              <button type="submit" className="btn-green" disabled={saving} style={{ flex: 2, justifyContent: "center", background: "linear-gradient(135deg,#7c3aed,#a78bfa)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                {saving ? <><Loader2 size={16} className="spinner" /> Saving…</> : <><Save size={16} /> Add Product</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
