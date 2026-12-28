import { useEffect, useRef, useState } from "react";
import { API_URL } from "../../config/api";
import { DS } from "../../styles/ds";
import { focusFirstInvalidField, handleEnterNextField } from "../../utils/formValidation";
import { ClipboardList, Activity, Search, Camera, Bot, Cpu, Target, BookOpen, Pill, FlaskConical, Sprout, Scissors, Check, ShieldCheck, Phone, Calendar, Eye, Trash2, Bug, FileText, CheckCircle2, AlertTriangle, AlertOctagon, RefreshCw } from "lucide-react";

export default function CropDiagnosis() {
  const formRef = useRef(null);
  const [cropName, setCropName] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("scan");
  const [viewItem, setViewItem] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const token = localStorage.getItem("agroconnect_token");

  const fetchHistory = async () => {
    try {
      const r = await fetch(`${API_URL}/api/diagnosis/my`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      if (r.ok) setHistory(d.diagnoses || []);
    } catch (e) { console.error(e); }
    finally { setHistoryLoading(false); }
  };

  const deleteDiagnosis = async (id) => {
    if (!window.confirm("Delete this diagnosis record?")) return;
    setDeleting(id);
    try {
      const r = await fetch(`${API_URL}/api/diagnosis/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (r.ok) {
        setHistory((prev) => prev.filter((h) => h._id !== id));
        if (viewItem?._id === id) setViewItem(null);
      } else {
        const d = await r.json();
        alert(d.message || "Delete failed");
      }
    } catch (e) { alert("Network error. Please try again."); }
    finally { setDeleting(null); }
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      const msg = "Please select a JPG, PNG or WEBP image.";
      setError(msg);
      setFieldErrors(prev => ({ ...prev, image: msg }));
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const msg = "Image must be smaller than 5 MB.";
      setError(msg);
      setFieldErrors(prev => ({ ...prev, image: msg }));
      e.target.value = "";
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setImage(file); setPreview(URL.createObjectURL(file)); setResult(null); setError("");
    setFieldErrors(prev => ({ ...prev, image: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!cropName.trim()) errs.cropName = "Please fill in this field";
    if (!image) errs.image = "Please upload a crop or leaf photo";
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setError(errs.cropName ? "Please fill in all required fields." : errs.image);
      focusFirstInvalidField(formRef.current, errs.cropName ? "cropName" : "image");
      return;
    }
    setLoading(true); setError(""); setFieldErrors({}); setResult(null);
    try {
      const fd = new FormData();
      fd.append("cropName", cropName.trim());
      fd.append("symptoms", symptoms.trim());
      fd.append("image", image);
      const r = await fetch(`${API_URL}/api/diagnosis`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Unable to analyze crop image");
      setResult(d.diagnosis);
      await fetchHistory();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const severityBadge = (s) => {
    const m = { low: "badge-green", medium: "badge-amber", high: "badge-red", critical: "badge-red" };
    return (
      <span className={`badge ${m[s] || "badge-blue"}`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        {s === "low" ? <CheckCircle2 size={12} /> : s === "medium" ? <AlertTriangle size={12} /> : <AlertOctagon size={12} />}
        {s}
      </span>
    );
  };

  return (
    <>
      <style>{DS + `
        .diag-tabs{display:flex;gap:0;margin-bottom:24px;background:var(--surface);border-radius:12px;padding:4px;border:1px solid var(--border);width:fit-content;}
        .diag-tab{padding:9px 22px;border-radius:9px;font-size:14px;font-weight:600;cursor:pointer;border:none;background:none;color:#475569;font-family:'Inter',sans-serif;transition:all 0.2s;}
        .diag-tab.active{background:var(--green-dim);color:#15803d;border:1px solid rgba(34,197,94,0.2);}
        /* Modal */
        .modal-overlay{position:fixed;inset:0;background:rgba(15,23,42,0.45);z-index:200;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(8px);}
        .modal-box{background:#ffffff;border:1px solid #e2e8f0;border-radius:24px;padding:0;width:100%;max-width:560px;max-height:90vh;overflow-y:auto;animation:fadeIn 0.2s ease;box-shadow:0 20px 60px rgba(0,0,0,0.12);}
        @keyframes fadeIn{from{opacity:0;transform:scale(0.96);}to{opacity:1;transform:scale(1);}}
        .modal-img{width:100%;height:220px;object-fit:cover;border-radius:20px 20px 0 0;}
        .modal-body{padding:24px 28px;}
        .modal-title{font-family:'Space Grotesk',sans-serif;font-size:22px;font-weight:800;color:#0f172a;margin-bottom:4px;}
        .modal-row{display:flex;flex-direction:column;gap:6px;padding:14px 0;border-bottom:1px solid #e2e8f0;}
        .modal-row:last-child{border-bottom:none;}
        .modal-lbl{font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.06em;}
        .modal-val{font-size:14px;color:#1e293b;line-height:1.7;}
        /* History buttons */
        .hist-btns{display:flex;gap:8px;}
        .btn-view{padding:7px 16px;border-radius:9px;border:1px solid rgba(56,189,248,0.25);background:rgba(56,189,248,0.07);color:#0369a1;font-size:12px;font-weight:700;cursor:pointer;font-family:'Inter',sans-serif;transition:all 0.2s;white-space:nowrap;}
        .btn-view:hover{background:rgba(56,189,248,0.14);}
        .btn-del{padding:7px 14px;border-radius:9px;border:1px solid rgba(239,68,68,0.25);background:rgba(239,68,68,0.07);color:#dc2626;font-size:12px;font-weight:700;cursor:pointer;font-family:'Inter',sans-serif;transition:all 0.2s;white-space:nowrap;}
        .btn-del:hover{background:rgba(239,68,68,0.14);}
        .btn-del:disabled{opacity:0.4;cursor:not-allowed;}
      `}</style>

      <div className="pg-head">
        <div>
          <div className="eyebrow">AI-Powered Tools</div>
          <h1 className="pg-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Activity size={24} color="#16a34a" /> Crop Disease Detection
          </h1>
          <p className="pg-sub">Upload a leaf or crop photo for instant AI diagnosis and treatment advice.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="diag-tabs">
        <button className={`diag-tab ${activeTab === "scan" ? "active" : ""}`} onClick={() => setActiveTab("scan")} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Search size={14} /> New Scan
        </button>
        <button className={`diag-tab ${activeTab === "history" ? "active" : ""}`} onClick={() => setActiveTab("history")} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <ClipboardList size={14} /> History {history.length > 0 && <span style={{ marginLeft: 4, background: "rgba(34,197,94,0.2)", padding: "1px 7px", borderRadius: 10, fontSize: 11 }}>{history.length}</span>}
        </button>
      </div>

      {/* ── SCAN TAB ── */}
      {activeTab === "scan" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <Camera size={18} color="#16a34a" /> Upload Crop Image
            </div>
            {error && <div className="alert-error" style={{ display: "flex", alignItems: "center", gap: 8 }}><AlertTriangle size={16} /> {error}</div>}
            <form ref={formRef} onSubmit={handleSubmit} onKeyDown={(e) => handleEnterNextField(e, ["cropName", "symptoms"])} noValidate style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <label className="field-label">Crop Name *</label>
                <input name="cropName" className={`field-input${fieldErrors.cropName ? " field-input-error" : ""}`} placeholder="e.g. Tomato, Wheat, Rice" value={cropName} onChange={(e) => { setCropName(e.target.value); if (fieldErrors.cropName) setFieldErrors(p => ({ ...p, cropName: "" })); }} />
                {fieldErrors.cropName && <div className="field-error-text">{fieldErrors.cropName}</div>}
              </div>
              <div>
                <label className="field-label">Symptoms (optional)</label>
                <textarea name="symptoms" className="field-input" rows={3} placeholder="Describe what you see — yellowing, spots, wilting…" value={symptoms} onChange={(e) => setSymptoms(e.target.value)} style={{ resize: "vertical" }} />
              </div>
              <div data-field="image" tabIndex={-1}>
                <label className="field-label">Leaf / Crop Photo *</label>
                {preview ? (
                  <div style={{ position: "relative" }}>
                    <img src={preview} alt="Preview" style={{ width: "100%", height: 220, objectFit: "cover", borderRadius: 12, border: "1px solid var(--border)" }} />
                    <button type="button" onClick={() => { if (preview) URL.revokeObjectURL(preview); setImage(null); setPreview(""); setResult(null); }} style={{ position: "absolute", top: 8, right: 8, background: "rgba(239,68,68,0.9)", border: "none", borderRadius: 8, padding: "4px 10px", color: "#ffffff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>✕ Remove</button>
                  </div>
                ) : (
                  <label style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "32px 16px", borderRadius: 12, border: `2px dashed ${fieldErrors.image ? "#dc2626" : "var(--border2)"}`, background: fieldErrors.image ? "rgba(239,68,68,0.03)" : "var(--surface)", cursor: "pointer", transition: "border-color 0.2s" }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = fieldErrors.image ? "#dc2626" : "rgba(167,139,250,0.4)"}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = fieldErrors.image ? "#dc2626" : "var(--border2)"}
                  >
                    <Camera size={44} color={fieldErrors.image ? "#dc2626" : "#16a34a"} />
                    <span style={{ fontSize: 14, color: "var(--text2)", textAlign: "center" }}>Click to upload a leaf or crop photo<br /><span style={{ fontSize: 12 }}>JPG, PNG, WEBP — max 5MB</span></span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} style={{ display: "none" }} />
                  </label>
                )}
                {fieldErrors.image && <div className="field-error-text">{fieldErrors.image}</div>}
              </div>
              <button type="submit" className="btn-green" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: "16px", display: "inline-flex", alignItems: "center", gap: 8 }}>
                {loading ? <><RefreshCw size={16} className="animate-spin" /> Analyzing with AI…</> : <><Bot size={16} /> Run AI Diagnosis</>}
              </button>
            </form>
          </div>

          {/* Result panel */}
          <div>
            {loading && (
              <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
                <div style={{ marginBottom: 16, display: "flex", justifyContent: "center" }}>
                  <Cpu size={56} color="#16a34a" />
                </div>
                <div className="loading-wrap" style={{ padding: 0 }}><div className="spinner" /><span>AI is analyzing your crop image…</span></div>
                <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 12 }}>This may take 10-20 seconds</div>
              </div>
            )}

            {result && !loading && (
              <div className="card" style={{ background: result.isHealthy ? "rgba(34,197,94,0.04)" : "rgba(239,68,68,0.04)", borderColor: result.isHealthy ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)" }}>
                {/* Status Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div className="card-title" style={{ fontSize: 18, color: result.isHealthy ? "#16a34a" : "#f87171", display: "flex", alignItems: "center", gap: 8 }}>
                    {result.isHealthy ? <><CheckCircle2 size={18} color="#15803d" /> Healthy Crop!</> : <><AlertTriangle size={18} color="#dc2626" /> Disease Detected</>}
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {result.severity && severityBadge(result.severity)}
                    {typeof result.confidence === "number" && result.confidence > 0 && (
                      <span className="badge badge-blue" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Target size={12} /> {result.confidence}% Match
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {/* Disease Title Box */}
                  {result.disease && (
                    <div style={{ padding: "16px 18px", background: "var(--surface)", borderRadius: 12, border: "1px solid var(--border)" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text2)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
                        DISEASE IDENTIFIED
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: result.isHealthy ? "#16a34a" : "#fff" }}>
                        {result.disease}
                      </div>
                    </div>
                  )}

                  {/* Description & Impact */}
                  {result.description && (
                    <div style={{ padding: "16px 18px", background: "#f0f9ff", borderRadius: 12, border: "1px solid rgba(56,189,248,0.18)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <BookOpen size={16} color="#0369a1" />
                        <span style={{ fontSize: 12, fontWeight: 800, color: "#0369a1", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                          Description & Crop Impact
                        </span>
                      </div>
                      <div style={{ fontSize: 14, color: "var(--text)", lineHeight: 1.75, whiteSpace: "pre-line" }}>
                        {result.description}
                      </div>
                    </div>
                  )}

                  {/* Causes */}
                  {(result.causes?.length > 0 || result.cause) && (
                    <div style={{ padding: "14px 16px", background: "var(--surface)", borderRadius: 12, border: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                        <Search size={16} color="var(--text2)" />
                        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text2)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          Probable Causes & Triggers
                        </span>
                      </div>
                      {result.causes?.length > 0 ? (
                        <ul style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6 }}>
                          {result.causes.map((c, idx) => (
                            <li key={idx} style={{ fontSize: 13.5, color: "var(--text)", lineHeight: 1.6 }}>{c}</li>
                          ))}
                        </ul>
                      ) : (
                        <div style={{ fontSize: 14, color: "var(--text)", lineHeight: 1.7 }}>{result.cause}</div>
                      )}
                    </div>
                  )}

                  {/* Treatment Recommendations */}
                  {(result.treatments?.length > 0 || result.treatment) && (
                    <div style={{ background: "#f0fdf4", borderRadius: 14, padding: "18px 20px", border: "1px solid rgba(34,197,94,0.22)" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <Pill size={18} color="#15803d" />
                          <span style={{ fontSize: 13, fontWeight: 800, color: "#15803d", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                            Treatment Recommendations
                          </span>
                        </div>
                        <span style={{ fontSize: 11, background: "rgba(34,197,94,0.15)", color: "#15803d", padding: "2px 8px", borderRadius: 8, fontWeight: 700 }}>
                          Dosage Guide
                        </span>
                      </div>
                      {result.treatments?.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          {result.treatments.map((t, idx) => {
                            const isChem = t.toLowerCase().includes("chemical");
                            const isOrg = t.toLowerCase().includes("organic");
                            const isCult = t.toLowerCase().includes("cultural");
                            const TreatmentIcon = isChem ? FlaskConical : isOrg ? Sprout : isCult ? Scissors : Check;
                            return (
                              <div key={idx} style={{ display: "flex", gap: 10, alignItems: "flex-start", background: "#f1f5f9", padding: "10px 12px", borderRadius: 10, border: "1px solid #e2e8f0" }}>
                                <span style={{ flexShrink: 0, marginTop: 2 }}><TreatmentIcon size={15} color="#15803d" /></span>
                                <div style={{ fontSize: 13.5, color: "var(--text)", lineHeight: 1.6 }}>{t}</div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div style={{ fontSize: 14, color: "var(--text)", lineHeight: 1.7 }}>{result.treatment}</div>
                      )}
                    </div>
                  )}

                  {/* Prevention */}
                  {(result.preventions?.length > 0 || result.prevention) && (
                    <div style={{ background: "rgba(59,130,246,0.05)", borderRadius: 14, padding: "18px 20px", border: "1px solid rgba(59,130,246,0.2)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                        <ShieldCheck size={18} color="#60a5fa" />
                        <span style={{ fontSize: 13, fontWeight: 800, color: "#60a5fa", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                          Prevention & Field Protection
                        </span>
                      </div>
                      {result.preventions?.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {result.preventions.map((p, idx) => (
                            <div key={idx} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                              <span style={{ color: "#60a5fa", fontWeight: 700, fontSize: 14 }}>•</span>
                              <div style={{ fontSize: 13.5, color: "var(--text)", lineHeight: 1.6 }}>{p}</div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: 14, color: "var(--text)", lineHeight: 1.7 }}>{result.prevention}</div>
                      )}
                    </div>
                  )}

                  {/* Confidence Meter */}
                  {typeof result.confidence === "number" && (
                    <div style={{ padding: "12px 16px", background: "var(--surface)", borderRadius: 12, border: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text2)", marginBottom: 6 }}>
                        <span>AI Diagnostic Confidence</span>
                        <span style={{ color: "#15803d", fontWeight: 700 }}>{result.confidence}%</span>
                      </div>
                      <div style={{ height: 8, background: "rgba(255,255,255,0.06)", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${result.confidence}%`, background: "linear-gradient(90deg,#16a34a,#16a34a)", borderRadius: 4, transition: "width 1s ease" }} />
                      </div>
                    </div>
                  )}

                  {/* Helpline Support Note */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: "rgba(234,179,8,0.05)", borderRadius: 10, border: "1px solid rgba(234,179,8,0.15)" }}>
                    <Phone size={20} color="#b45309" />
                    <div style={{ fontSize: 12, color: "var(--text2)", lineHeight: 1.5 }}>
                      <strong style={{ color: "#facc15" }}>Kisan Helpline:</strong> Call toll-free <span style={{ color: "#0f172a", fontWeight: 700 }}>1800-180-1551</span> or consult your nearest Krishi Vigyan Kendra (KVK) for regional chemical advice.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!loading && !result && (
              <div className="card" style={{ padding: "40px 24px", textAlign: "center" }}>
                <div style={{ marginBottom: 16, display: "flex", justifyContent: "center" }}>
                  <Sprout size={60} color="#16a34a" />
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginBottom: 8 }}>AI Disease Scanner Ready</div>
                <div style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.7 }}>Upload a clear photo of a diseased leaf or crop. The AI will identify the disease, its cause, and provide treatment recommendations.</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── HISTORY TAB ── */}
      {activeTab === "history" && (
        <div>
          {historyLoading && <div className="loading-wrap"><div className="spinner" /><span>Loading history…</span></div>}
          {!historyLoading && history.length === 0 && (
            <div className="card empty-state">
              <div className="empty-emoji"><ClipboardList size={40} strokeWidth={1.5} color="#bbf7d0" /></div>
              <div className="empty-title">No scan history</div>
              <div className="empty-sub">Your past diagnosis results will appear here.</div>
              <button className="btn-green" onClick={() => setActiveTab("scan")} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <FlaskConical size={16} /> Run First Scan
              </button>
            </div>
          )}
          {!historyLoading && history.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {history.map((h, i) => (
                <div key={h._id || i} className="card" style={{ padding: "16px 20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    {/* Left: image + info */}
                    <div style={{ display: "flex", gap: 14, alignItems: "center", flex: 1, minWidth: 0 }}>
                      {h.imageUrl
                        ? <img src={h.imageUrl} alt={h.cropName} style={{ width: 54, height: 54, borderRadius: 10, objectFit: "cover", border: "1px solid var(--border)", flexShrink: 0 }} />
                        : <div style={{ width: 54, height: 54, borderRadius: 10, background: "var(--surface)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "1px solid var(--border)" }}><Sprout size={24} color="#16a34a" /></div>
                      }
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 15 }}>{h.cropName}</div>
                        <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 2 }}>{h.disease || "Healthy"}</div>
                        <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}><Calendar size={12} /> {new Date(h.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
                      </div>
                    </div>
                    {/* Right: badges + buttons */}
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flexShrink: 0 }}>
                      {h.severity && severityBadge(h.severity)}
                      {h.isHealthy && <span className="badge badge-green" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={12} /> Healthy</span>}
                      <div className="hist-btns">
                        <button className="btn-view" onClick={() => setViewItem(h)} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <Eye size={12} /> View
                        </button>
                        <button className="btn-del" disabled={deleting === h._id} onClick={() => deleteDiagnosis(h._id)} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {deleting === h._id ? <RefreshCw size={12} className="animate-spin" /> : <><Trash2 size={12} /> Delete</>}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── VIEW DETAIL MODAL ── */}
      {viewItem && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setViewItem(null)}>
          <div className="modal-box">
            {viewItem.imageUrl
              ? <img src={viewItem.imageUrl} alt={viewItem.cropName} className="modal-img" />
              : <div style={{ height: 100, background: "var(--surface)", borderRadius: "20px 20px 0 0", display: "flex", alignItems: "center", justifyContent: "center" }}><Sprout size={48} color="#16a34a" /></div>
            }
            <div className="modal-body">
              {/* Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div>
                  <div className="modal-title">{viewItem.cropName}</div>
                  <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                    <Calendar size={13} /> {new Date(viewItem.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                  </div>
                </div>
                <button onClick={() => setViewItem(null)} style={{ background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 8, padding: "6px 12px", color: "#475569", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>✕</button>
              </div>

              {/* Status badges */}
              <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                {viewItem.severity && severityBadge(viewItem.severity)}
                {viewItem.isHealthy && <span className="badge badge-green" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={12} /> Healthy Crop</span>}
                {typeof viewItem.confidence === "number" && (
                  <span className="badge badge-blue" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Target size={12} /> {viewItem.confidence}% confidence</span>
                )}
              </div>

              {viewItem.disease && (
                <div className="modal-row">
                  <div className="modal-lbl" style={{ display: "flex", alignItems: "center", gap: 6 }}><Bug size={14} color="#dc2626" /> Disease Identified</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: viewItem.isHealthy ? "#16a34a" : "#f87171" }}>{viewItem.disease}</div>
                </div>
              )}

              {viewItem.description && (
                <div style={{ padding: "14px 16px", background: "#f0f9ff", borderRadius: 12, border: "1px solid rgba(56,189,248,0.18)", margin: "8px 0" }}>
                  <div className="modal-lbl" style={{ color: "#0369a1", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}><BookOpen size={14} color="#0369a1" /> Description & Impact</div>
                  <div className="modal-val" style={{ whiteSpace: "pre-line" }}>{viewItem.description}</div>
                </div>
              )}

              {viewItem.symptoms && (
                <div className="modal-row">
                  <div className="modal-lbl" style={{ display: "flex", alignItems: "center", gap: 6 }}><FileText size={14} color="#16a34a" /> Reported Symptoms</div>
                  <div className="modal-val">{viewItem.symptoms}</div>
                </div>
              )}

              {(viewItem.causes?.length > 0 || viewItem.cause) && (
                <div className="modal-row">
                  <div className="modal-lbl" style={{ display: "flex", alignItems: "center", gap: 6 }}><Search size={14} color="#16a34a" /> Causes & Environmental Factors</div>
                  {viewItem.causes?.length > 0 ? (
                    <ul style={{ margin: "6px 0 0 0", paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4 }}>
                      {viewItem.causes.map((c, i) => (
                        <li key={i} className="modal-val" style={{ fontSize: 13 }}>{c}</li>
                      ))}
                    </ul>
                  ) : (
                    <div className="modal-val">{viewItem.cause}</div>
                  )}
                </div>
              )}

              {(viewItem.treatments?.length > 0 || viewItem.treatment) && (
                <div style={{ background: "#f0fdf4", borderRadius: 12, padding: "14px 16px", border: "1px solid rgba(34,197,94,0.18)", margin: "8px 0" }}>
                  <div className="modal-lbl" style={{ color: "#15803d", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}><Pill size={14} color="#15803d" /> Treatment Recommendations</div>
                  {viewItem.treatments?.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {viewItem.treatments.map((t, i) => (
                        <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", background: "#ffffff", border: "1px solid #e2e8f0", padding: "8px 10px", borderRadius: 8 }}>
                          <span>✓</span>
                          <span className="modal-val" style={{ fontSize: 13 }}>{t}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="modal-val">{viewItem.treatment}</div>
                  )}
                </div>
              )}

              {(viewItem.preventions?.length > 0 || viewItem.prevention) && (
                <div style={{ background: "rgba(59,130,246,0.05)", borderRadius: 12, padding: "14px 16px", border: "1px solid rgba(59,130,246,0.18)", margin: "8px 0" }}>
                  <div className="modal-lbl" style={{ color: "#0369a1", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}><ShieldCheck size={14} color="#0369a1" /> Prevention Guidelines</div>
                  {viewItem.preventions?.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {viewItem.preventions.map((p, i) => (
                        <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                          <span style={{ color: "#0369a1", fontWeight: 700 }}>•</span>
                          <span className="modal-val" style={{ fontSize: 13 }}>{p}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="modal-val">{viewItem.prevention}</div>
                  )}
                </div>
              )}

              {typeof viewItem.confidence === "number" && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text2)", marginBottom: 6 }}>
                    <span>AI Confidence</span>
                    <span style={{ color: "#15803d", fontWeight: 700 }}>{viewItem.confidence}%</span>
                  </div>
                  <div style={{ height: 8, background: "#e2e8f0", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${viewItem.confidence}%`, background: "linear-gradient(90deg,#16a34a,#16a34a)", borderRadius: 4 }} />
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
                <button className="btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setViewItem(null)}>← Close</button>
                <button
                  className="btn-del"
                  style={{ flex: 1, justifyContent: "center", padding: "12px", borderRadius: 12, display: "inline-flex", alignItems: "center", gap: 6 }}
                  disabled={deleting === viewItem._id}
                  onClick={() => deleteDiagnosis(viewItem._id)}
                >
                  {deleting === viewItem._id ? (
                    <><RefreshCw size={14} className="animate-spin" /> Deleting…</>
                  ) : (
                    <><Trash2 size={14} /> Delete Record</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}