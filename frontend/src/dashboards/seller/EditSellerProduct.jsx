import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  Edit3, 
  AlertTriangle, 
  Camera, 
  CheckCircle2, 
  Sprout, 
  CheckCircle, 
  Package, 
  Save, 
  Loader2, 
  ArrowLeft,
  X
} from "lucide-react";
import { API_URL } from "../../config/api";
import { DS } from "../../styles/ds";
import { validateFields, focusFirstInvalidField, handleEnterNextField } from "../../utils/formValidation";

const CATEGORIES = ["vegetables", "fruits", "grains", "spices", "dairy", "poultry", "other"];
const UNITS = ["kg", "quintal", "ton"];

const STATUS_OPTIONS = [
  { val: "listed", label: "Listed (Active)", icon: CheckCircle2 },
  { val: "growing", label: "Growing", icon: Sprout },
  { val: "ready", label: "Ready", icon: CheckCircle },
  { val: "sold", label: "Sold Out", icon: Package },
];

export default function EditSellerProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const token = localStorage.getItem("agroconnect_token");

  const [form, setForm] = useState({ name: "", category: "vegetables", price: "", unit: "kg", stock: "", description: "", status: "listed" });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // Load existing product
  useEffect(() => {
    const load = async () => {
      try {
        const r = await fetch(`${API_URL}/api/seller/products`, { headers: { Authorization: `Bearer ${token}` } });
        const d = await r.json();
        const product = (d.products || []).find(p => p._id === id);
        if (product) {
          setForm({
            name: product.name || "",
            category: product.category || "vegetables",
            price: product.price || "",
            unit: product.unit || "kg",
            stock: product.stock || "",
            description: product.description || "",
            status: product.status || "listed",
          });
          if (product.imageUrl) setPreview(product.imageUrl);
        } else {
          setError("Product not found.");
        }
      } catch {
        setError("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, token]);

  const handleChange = (e) => {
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
    if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(f);
    setPreview(URL.createObjectURL(f));
    setFieldErrors(p => ({ ...p, image: "" }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { errors, firstInvalidKey } = validateFields(form, {
      name: { required: "Please fill in the product name" },
      category: { required: "Please select a category" },
      unit: { required: "Please select a unit" },
      price: { required: "Please enter the price", positiveNumber: "Price must be greater than ₹0" },
      stock: { required: "Please enter available stock", nonNegativeNumber: "Stock cannot be negative" },
    });
    const allErrors = { ...errors };
    let firstKey = firstInvalidKey;
    if (!image && !preview) {
      allErrors.image = "Please upload a product photo";
      if (!firstKey) firstKey = "image";
    }
    if (Object.keys(allErrors).length > 0) {
      setFieldErrors(allErrors);
      setError(
        allErrors.image && Object.keys(errors).length === 0
          ? "Please upload a product photo before saving changes."
          : allErrors[firstKey] || "Please fill in all required fields."
      );
      focusFirstInvalidField(formRef.current, firstKey);
      return;
    }
    setFieldErrors({});
    setSaving(true);
    setError("");

    try {
      const fd = new FormData();
      Object.keys(form).forEach(k => fd.append(k, typeof form[k] === "string" ? form[k].trim() : form[k]));
      if (image) fd.append("image", image);

      const r = await fetch(`${API_URL}/api/seller/products/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const d = await r.json();

      if (!r.ok) throw new Error(d.message || "Failed to update product");
      navigate("/seller/products");
    } catch (err) {
      setError(err.message || "Error updating product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 300, gap: 10, color: "var(--text2)" }}>
        <Loader2 size={24} className="spin" />
        <span>Loading product details…</span>
      </div>
    );
  }

  return (
    <>
      <style>{DS}</style>

      <div className="pg-head">
        <div>
          <div className="eyebrow">Inventory</div>
          <h1 className="pg-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Edit3 size={24} color="#a78bfa" /> Edit Product
          </h1>
          <p className="pg-sub">Update your product listing details.</p>
        </div>
        <button className="btn-ghost" onClick={() => navigate("/seller/products")} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <div style={{ maxWidth: 700 }}>
        <div className="card">
          {error && (
            <div className="alert-error" style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <AlertTriangle size={16} /> {error}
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
                    <button type="button" onClick={() => { if (preview.startsWith("blob:")) URL.revokeObjectURL(preview); setImage(null); setPreview(""); }}
                      style={{ position: "absolute", top: 8, right: 8, background: "rgba(239,68,68,0.9)", border: "none", borderRadius: 8, padding: "4px 10px", color: "#ffffff", cursor: "pointer", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <X size={14} /> Remove
                    </button>
                  </div>
                : <label style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "28px 16px", borderRadius: 12, border: `2px dashed ${fieldErrors.image ? "#dc2626" : "var(--border2)"}`, background: fieldErrors.image ? "rgba(239,68,68,0.03)" : "var(--surface)", cursor: "pointer" }}>
                    <Camera size={36} color={fieldErrors.image ? "#dc2626" : "var(--text2)"} />
                    <span style={{ fontSize: 13, color: "var(--text2)", textAlign: "center" }}>Click to upload a new image<br /><span style={{ fontSize: 11 }}>JPG, PNG, WEBP — max 5MB</span></span>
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
                <input name="stock" type="number" min="0" className={`field-input${fieldErrors.stock ? " field-input-error" : ""}`} required value={form.stock} onChange={handleChange} placeholder={`in ${form.unit}`} />
                {fieldErrors.stock && <div className="field-error-text">{fieldErrors.stock}</div>}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="field-label">Description</label>
              <textarea name="description" className="field-input" rows={3} value={form.description} onChange={handleChange}
                placeholder="Quality, origin, certifications…" style={{ resize: "vertical" }} />
            </div>

            {/* Status */}
            <div>
              <label className="field-label">Listing Status</label>
              <div style={{ display: "flex", gap: 10 }}>
                {STATUS_OPTIONS.map(s => {
                  const Icon = s.icon;
                  return (
                    <div key={s.val} onClick={() => setForm(p => ({ ...p, status: s.val }))}
                      style={{ flex: 1, padding: "11px", borderRadius: 12, border: `1px solid ${form.status === s.val ? "rgba(167,139,250,0.3)" : "var(--border)"}`, background: form.status === s.val ? "rgba(167,139,250,0.08)" : "var(--surface)", cursor: "pointer", textAlign: "center", fontWeight: 700, fontSize: 12, color: form.status === s.val ? "#a78bfa" : "var(--text2)", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                      <Icon size={14} />
                      <span>{s.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, paddingTop: 8 }}>
              <button type="button" className="btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => navigate("/seller/products")}>Cancel</button>
              <button type="submit" className="btn-green" disabled={saving}
                style={{ flex: 2, justifyContent: "center", background: "linear-gradient(135deg,#7c3aed,#a78bfa)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                {saving ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>Saving…</span>
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
