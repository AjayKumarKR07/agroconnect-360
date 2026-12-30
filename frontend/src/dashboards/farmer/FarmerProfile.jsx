import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_URL } from "../../config/api";
import { DS } from "../../styles/ds";
import { validateFields, focusFirstInvalidField, handleEnterNextField } from "../../utils/formValidation";
import ProfilePhotoUploader from "../../components/ProfilePhotoUploader";
import { REGIONAL_LANGUAGES, loadSavedAssistantLanguage, saveAssistantLanguage } from "../../utils/regionalLanguages";
import { calculateProfileCompletion, syncStoredUser } from "../../utils/profileUtils";
import {
  ClipboardList, RefreshCw, User, Edit3, Save, CheckCircle2, AlertTriangle,
  LogOut, Mail, MapPin, Globe, Shield, Hash, Tractor, Sprout, BarChart3,
  Bot, Copy, Check, Calendar, Sparkles, ArrowRight
} from "lucide-react";

const getToken = () => localStorage.getItem("agroconnect_token");
const authH = () => ({ Authorization: `Bearer ${getToken()}`, "Content-Type": "application/json" });
const REQUIRED_PROFILE_KEYS = ["name", "phone", "state", "district"];

export default function FarmerProfile() {
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [profileUser, setProfileUser] = useState(() =>
    JSON.parse(localStorage.getItem("agroconnect_user") || "{}")
  );

  const [form, setForm] = useState({
    name:              profileUser.name              || "",
    phone:             profileUser.phone             || "",
    district:          profileUser.district          || "",
    state:             profileUser.state             || "",
    location:          profileUser.location          || "",
    pincode:           profileUser.pincode           || "",
    bio:               profileUser.bio               || "",
    preferredLanguage: profileUser.preferredLanguage || loadSavedAssistantLanguage(),
  });

  const [farm,        setFarm]        = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving,      setSaving]      = useState(false);
  const [success,     setSuccess]     = useState("");
  const [error,       setError]       = useState("");
  const [copiedId,    setCopiedId]    = useState(false);

  const [states,    setStates]    = useState([]);
  const [districts, setDistricts] = useState([]);
  const [loadingS,  setLoadingS]  = useState(true);
  const [loadingD,  setLoadingD]  = useState(false);

  // Sync latest profile & farm details from backend on mount
  useEffect(() => {
    const tk = getToken();
    if (!tk) return;

    fetch(`${API_URL}/api/profile/me`, { headers: { Authorization: `Bearer ${tk}` } })
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.user) {
          const merged = syncStoredUser(d.user);
          setProfileUser(merged);
          setForm({
            name:              merged.name              || "",
            phone:             merged.phone             || "",
            district:          merged.district          || "",
            state:             merged.state             || "",
            location:          merged.location          || "",
            pincode:           merged.pincode           || "",
            bio:               merged.bio               || "",
            preferredLanguage: merged.preferredLanguage || loadSavedAssistantLanguage(),
          });
          if (merged.preferredLanguage) {
            saveAssistantLanguage(merged.preferredLanguage);
          }
        }
      })
      .catch(() => {});

    fetch(`${API_URL}/api/profile/farm`, { headers: { Authorization: `Bearer ${tk}` } })
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.farm) setFarm(d.farm);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/api/prices/catalog/states`, { headers: authH() })
      .then((r) => r.json())
      .then((d) => { if (d.states?.length) setStates(d.states); })
      .catch(() => {})
      .finally(() => setLoadingS(false));
  }, []);

  useEffect(() => {
    if (!form.state) {
      setDistricts([]);
      return;
    }
    setLoadingD(true);
    setDistricts([]);
    fetch(`${API_URL}/api/prices/catalog/districts?state=${encodeURIComponent(form.state)}`, { headers: authH() })
      .then((r) => r.json())
      .then((d) => { if (d.districts?.length) setDistricts(d.districts); })
      .catch(() => {})
      .finally(() => setLoadingD(false));
  }, [form.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let sanitized = value;
    if (name === "phone") sanitized = value.replace(/\D/g, "").slice(0, 10);
    if (name === "pincode") sanitized = value.replace(/\D/g, "").slice(0, 6);
    if (name === "bio") sanitized = value.slice(0, 240);

    setForm((p) => ({
      ...p,
      [name]: sanitized,
      ...(name === "state" ? { district: "" } : {}),
    }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    if (name === "state" && fieldErrors.district) setFieldErrors((prev) => ({ ...prev, district: "" }));
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { valid, errors, firstInvalidKey } = validateFields(form, {
      name:     { required: "Please fill in your full name" },
      phone:    { required: "Please enter a 10-digit mobile number", phone: true },
      state:    { required: "Please select a state" },
      district: { required: "Please select or enter a district" },
      pincode:  { pincode: true },
    });
    if (!valid) {
      setFieldErrors(errors);
      setError(errors[firstInvalidKey] || "Please check the highlighted profile fields before saving.");
      focusFirstInvalidField(formRef.current, firstInvalidKey);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    setFieldErrors({});
    try {
      const location = form.location?.trim()
        || [form.district?.trim(), form.state?.trim()].filter(Boolean).join(", ");
      const r = await fetch(`${API_URL}/api/profile/complete`, {
        method: "PUT",
        headers: authH(),
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone,
          state: form.state,
          district: form.district.trim(),
          location,
          pincode: form.pincode,
          bio: form.bio.trim(),
          preferredLanguage: form.preferredLanguage,
          role: profileUser.role || "farmer",
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Update failed");

      const merged = syncStoredUser(d.user);
      setProfileUser(merged);
      saveAssistantLanguage(merged.preferredLanguage || form.preferredLanguage);
      setSuccess("Profile updated! Your photo, contact info, and preferences are saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpdated = (mergedUser, messageText) => {
    setProfileUser(mergedUser);
    setError("");
    setSuccess(messageText);
  };

  const handleCopyId = () => {
    const idVal = String(profileUser.id || profileUser._id || "");
    if (!idVal || !navigator?.clipboard) return;
    navigator.clipboard.writeText(idVal).then(() => {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }).catch(() => {});
  };

  const handleLogout = () => {
    localStorage.removeItem("agroconnect_token");
    localStorage.removeItem("agroconnect_user");
    navigate("/login", { replace: true });
  };

  const completion = calculateProfileCompletion(
    {
      ...profileUser,
      name: form.name,
      phone: form.phone,
      state: form.state,
      district: form.district,
      location: form.location,
      pincode: form.pincode,
      bio: form.bio,
    },
    profileUser.role || "farmer",
    farm
  );

  const memberSince = profileUser.createdAt
    ? new Date(profileUser.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : "—";

  const preferredLangObj = REGIONAL_LANGUAGES.find((l) => l.code === form.preferredLanguage);

  return (
    <>
      <style>{DS + `
        .pf-layout { display:grid; grid-template-columns:1fr 330px; gap:24px; align-items:start; }
        .pf-hero {
          display:flex; align-items:center; justify-content:space-between; gap:20px; flex-wrap:wrap;
          margin-bottom:22px; padding:22px 24px;
          background:linear-gradient(135deg,#f0fdf4 0%,#f8fafc 100%);
          border-radius:18px; border:1px solid #dcfce7;
        }
        .pf-comp-box {
          padding:16px 18px; border-radius:14px; background:#f8fafc;
          border:1px solid #e2e8f0; margin-bottom:22px;
        }
        .pf-comp-bar {
          width:100%; height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin:10px 0 12px;
        }
        .pf-comp-fill {
          height:100%; border-radius:999px;
          background:linear-gradient(90deg,#16a34a,#22c55e);
          transition:width 0.4s ease;
        }
        .pf-chip-list { display:flex; flex-wrap:wrap; gap:6px; }
        .pf-chip {
          display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:600;
          padding:4px 9px; border-radius:20px; border:1px solid #e2e8f0; background:#ffffff; color:#64748b;
        }
        .pf-chip.done { background:#f0fdf4; border-color:#bbf7d0; color:#15803d; }
        .pf-grid   { display:grid; grid-template-columns:1fr 1fr; gap:18px; }
        .pf-group  { display:flex; flex-direction:column; gap:6px; }
        .pf-group.full { grid-column:1/-1; }
        .pf-select { width:100%; background:var(--surface); border:1px solid var(--border2); border-radius:12px; padding:12px 16px; color:var(--text); font-size:14px; font-family:'Inter',sans-serif; outline:none; appearance:none; transition:border-color .2s,box-shadow .2s; }
        .pf-select:focus { border-color:rgba(34,197,94,.4); box-shadow:0 0 0 4px rgba(34,197,94,.07); }
        .pf-select option { background:#ffffff; color:#0f172a; }
        .pf-farm-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(145px,1fr)); gap:10px; margin-top:14px; }
        .pf-farm-stat { padding:11px 13px; border-radius:12px; background:#f8fafc; border:1px solid #e2e8f0; }
        .pf-farm-stat-lbl { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:#64748b; margin-bottom:4px; }
        .pf-farm-stat-val { font-size:14px; font-weight:700; color:#0f172a; }
        .pf-quick-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
        .pf-quick-btn {
          display:flex; align-items:center; gap:8px; padding:10px 12px; border-radius:12px;
          border:1px solid #e2e8f0; background:#f8fafc; color:#0f172a; text-decoration:none;
          font-size:12.5px; font-weight:600; transition:all 0.15s;
        }
        .pf-quick-btn:hover { background:#f0fdf4; border-color:#bbf7d0; color:#15803d; }
        @media(max-width:960px){ .pf-layout{grid-template-columns:1fr;} }
        @media(max-width:600px){ .pf-grid{grid-template-columns:1fr;} .pf-group.full{grid-column:1;} }
      `}</style>

      <div className="pg-head">
        <div>
          <div className="eyebrow">Account Settings</div>
          <h1 className="pg-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <User size={24} color="#16a34a" /> My Profile
          </h1>
          <p className="pg-sub">Manage your photo, contact details, farm overview, and assistant preferences.</p>
        </div>
      </div>

      <div className="pf-layout">
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card">
            {/* Hero with Photo Upload */}
            <div className="pf-hero">
              <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
                <ProfilePhotoUploader
                  user={profileUser}
                  accentColor="#16a34a"
                  size={90}
                  onUploaded={handleAvatarUpdated}
                  onError={setError}
                />
              </div>

              <div style={{ textAlign: "right", marginLeft: "auto" }}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 20, fontWeight: 800, color: "#0f172a" }}>
                  {form.name || profileUser.name || "Farmer"}
                </div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>{profileUser.email}</div>
                <div style={{ display: "flex", gap: 6, justifyContent: "flex-end", flexWrap: "wrap", marginTop: 8 }}>
                  <span className="badge" style={{ background: "#dcfce7", color: "#15803d", borderColor: "#bbf7d0" }}>
                    ● Farmer
                  </span>
                  {profileUser.isEmailVerified && (
                    <span className="badge" style={{ background: "#f0f9ff", color: "#0369a1", borderColor: "#bae6fd" }}>
                      <CheckCircle2 size={11} /> Verified
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Completeness Meter */}
            <div className="pf-comp-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Sparkles size={14} color="#16a34a" /> Profile Strength
                </span>
                <span style={{ fontSize: 12.5, fontWeight: 800, color: completion.percent === 100 ? "#15803d" : "#0284c7" }}>
                  {completion.percent}% Complete ({completion.completedCount}/{completion.totalCount})
                </span>
              </div>
              <div className="pf-comp-bar">
                <div className="pf-comp-fill" style={{ width: `${completion.percent}%` }} />
              </div>
              <div className="pf-chip-list">
                {completion.items.map((item) => (
                  <span key={item.key} className={`pf-chip ${item.done ? "done" : ""}`}>
                    {item.done ? <Check size={11} /> : null}
                    {item.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="card-title" style={{ marginBottom: 18, display: "flex", alignItems: "center", gap: 8 }}>
              <Edit3 size={16} color="#16a34a" /> Personal & Preferences
            </div>

            {success && (
              <div style={{ padding: "12px 16px", borderRadius: 12, background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", color: "#15803d", fontSize: 14, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <CheckCircle2 size={16} color="#15803d" /> {success}
              </div>
            )}
            {error && (
              <div className="alert-error" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit} onKeyDown={(e) => handleEnterNextField(e, REQUIRED_PROFILE_KEYS)} noValidate>
              <div className="pf-grid">
                <div className="pf-group full">
                  <label className="field-label">Full Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} className={`field-input${fieldErrors.name ? " field-input-error" : ""}`} placeholder="Your full name" />
                  {fieldErrors.name && <div className="field-error-text">{fieldErrors.name}</div>}
                </div>

                <div className="pf-group">
                  <label className="field-label">Mobile Number *</label>
                  <input name="phone" type="tel" value={form.phone} onChange={handleChange} className={`field-input${fieldErrors.phone ? " field-input-error" : ""}`} placeholder="9876543210" maxLength={10} />
                  {fieldErrors.phone && <div className="field-error-text">{fieldErrors.phone}</div>}
                </div>

                <div className="pf-group">
                  <label className="field-label">PIN Code</label>
                  <input name="pincode" value={form.pincode} onChange={handleChange} className={`field-input${fieldErrors.pincode ? " field-input-error" : ""}`} placeholder="e.g. 583101" maxLength={6} />
                  {fieldErrors.pincode && <div className="field-error-text">{fieldErrors.pincode}</div>}
                </div>

                <div className="pf-group">
                  <label className="field-label">
                    State <span style={{ color: "#15803d" }}>*</span>
                    {loadingS && <span style={{ color: "var(--text2)", fontWeight: 400, marginLeft: 6 }}>loading…</span>}
                  </label>
                  <select name="state" value={form.state} onChange={handleChange} className={`pf-select${fieldErrors.state ? " field-input-error" : ""}`}>
                    <option value="">— Select State —</option>
                    {states.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {fieldErrors.state && <div className="field-error-text">{fieldErrors.state}</div>}
                </div>

                <div className="pf-group">
                  <label className="field-label">
                    District <span style={{ color: "#15803d" }}>*</span>
                    {loadingD && <span style={{ color: "var(--text2)", fontWeight: 400, marginLeft: 6 }}>loading…</span>}
                  </label>
                  {districts.length > 0 ? (
                    <select name="district" value={form.district} onChange={handleChange} className={`pf-select${fieldErrors.district ? " field-input-error" : ""}`}>
                      <option value="">— Select District —</option>
                      {districts.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  ) : (
                    <input
                      name="district"
                      value={form.district}
                      onChange={handleChange}
                      className={`field-input${fieldErrors.district ? " field-input-error" : ""}`}
                      placeholder={form.state ? (loadingD ? "Loading districts…" : "Type district name") : "Select a state first"}
                    />
                  )}
                  {fieldErrors.district && <div className="field-error-text">{fieldErrors.district}</div>}
                </div>

                <div className="pf-group">
                  <label className="field-label">Village / Town / Mandi Address</label>
                  <input name="location" value={form.location} onChange={handleChange} className="field-input" placeholder="e.g. Hospet Road, Ballari" />
                </div>

                <div className="pf-group">
                  <label className="field-label">Preferred AI Assistant Language</label>
                  <select name="preferredLanguage" value={form.preferredLanguage} onChange={handleChange} className="pf-select">
                    {REGIONAL_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.code === "auto" ? "Auto Detect" : lang.code === "en" ? "English" : `${lang.nativeName} · ${lang.name}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pf-group full">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <label className="field-label">Bio / Farming Focus</label>
                    <span style={{ fontSize: 11, color: "#64748b" }}>{form.bio.length}/240</span>
                  </div>
                  <textarea
                    name="bio"
                    rows={2}
                    value={form.bio}
                    onChange={handleChange}
                    className="field-input"
                    placeholder="Briefly describe your crops, organic practices, or orchard experience…"
                    style={{ resize: "vertical" }}
                  />
                </div>

                <div className="pf-group full">
                  <label className="field-label">Email Address</label>
                  <input value={profileUser.email || ""} disabled className="field-input" style={{ opacity: 0.55, cursor: "not-allowed" }} />
                </div>
              </div>

              <button type="submit" className="btn-green" disabled={saving} style={{ marginTop: 20, minWidth: 180, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {saving ? <><RefreshCw size={15} /> Saving…</> : <><Save size={15} /> Save Changes</>}
              </button>
            </form>
          </div>

          {/* Farm Identity Summary Card */}
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Tractor size={16} color="#16a34a" /> Farm Profile Summary
              </div>
              <Link to="/farmer/my-farm" className="btn-ghost" style={{ padding: "6px 14px", fontSize: 12, display: "inline-flex", alignItems: "center", gap: 6, textDecoration: "none" }}>
                Edit My Farm <ArrowRight size={13} />
              </Link>
            </div>
            <div className="pf-farm-grid">
              <div className="pf-farm-stat">
                <div className="pf-farm-stat-lbl">Farm Name</div>
                <div className="pf-farm-stat-val">{farm?.farmName || "Not set"}</div>
              </div>
              <div className="pf-farm-stat">
                <div className="pf-farm-stat-lbl">Farm Area</div>
                <div className="pf-farm-stat-val">{farm?.farmArea ? `${farm.farmArea} ${farm.areaUnit || "Acre"}` : "—"}</div>
              </div>
              <div className="pf-farm-stat">
                <div className="pf-farm-stat-lbl">Soil & Irrigation</div>
                <div className="pf-farm-stat-val">{[farm?.soilType, farm?.irrigation].filter(Boolean).join(" · ") || "—"}</div>
              </div>
              <div className="pf-farm-stat">
                <div className="pf-farm-stat-lbl">Main / Previous Crop</div>
                <div className="pf-farm-stat-val">{farm?.previousCrop || "—"}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>
              <ClipboardList size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#16a34a", verticalAlign: "middle" }} />Account Info
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
              <span style={{ color: "var(--text2)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Hash size={14} color="#16a34a" /> User ID
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                title="Copy User ID"
                style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "3px 8px", fontSize: 12, fontWeight: 600, color: "#0f172a", cursor: "pointer", maxWidth: 160 }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profileUser.id || profileUser._id || "—"}</span>
                {copiedId ? <Check size={12} color="#16a34a" /> : <Copy size={12} color="#64748b" />}
              </button>
            </div>
            {[
              { Icon: Mail,         label: "Email",       val: profileUser.email    || "—" },
              { Icon: MapPin,       label: "Location",    val: form.district && form.state ? `${form.district}, ${form.state}` : "—" },
              { Icon: Globe,        label: "PIN Code",    val: form.pincode         || "—" },
              { Icon: Bot,          label: "AI Language", val: preferredLangObj?.name || "Auto Detect" },
              { Icon: Shield,       label: "Role",        val: profileUser.role     || "farmer" },
              { Icon: Calendar,     label: "Member Since",val: memberSince },
              { Icon: CheckCircle2, label: "Profile",     val: profileUser.profileCompleted ? "Complete" : "Incomplete" },
            ].map(({ Icon, label, val }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                <span style={{ color: "var(--text2)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Icon size={14} color="#16a34a" /> {label}
                </span>
                <span style={{ fontWeight: 600, color: "#0f172a", maxWidth: 165, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textAlign: "right" }}>{val}</span>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>Quick Shortcuts</div>
            <div className="pf-quick-grid">
              <Link to="/farmer/my-farm" className="pf-quick-btn"><Tractor size={14} color="#16a34a" /> My Farm</Link>
              <Link to="/farmer/crops" className="pf-quick-btn"><Sprout size={14} color="#16a34a" /> My Crops</Link>
              <Link to="/farmer/farm-analytics" className="pf-quick-btn"><BarChart3 size={14} color="#0284c7" /> Analytics</Link>
              <Link to="/farmer/assistant" className="pf-quick-btn"><Bot size={14} color="#7c3aed" /> AI Assistant</Link>
            </div>
          </div>

          <div className="card" style={{ borderColor: "rgba(56,189,248,0.15)" }}>
            <div className="card-title" style={{ marginBottom: 10 }}>
              <RefreshCw size={15} strokeWidth={1.75} style={{ marginRight: 6, color: "#16a34a", verticalAlign: "middle" }} />Switch Role
            </div>
            <p style={{ fontSize: 13, color: "var(--text2)", marginBottom: 14, lineHeight: 1.6 }}>
              Want to use AgroConnect as a different user? Switch your role here.
            </p>
            <button className="btn-ghost" style={{ width: "100%", justifyContent: "center", display: "inline-flex", alignItems: "center", gap: 8, color: "#0369a1", borderColor: "rgba(56,189,248,0.2)" }} onClick={() => navigate("/select-role", { state: { isNewUser: false } })}>
              <RefreshCw size={14} /> Change My Role
            </button>
          </div>

          <div className="card" style={{ borderColor: "rgba(239,68,68,0.15)" }}>
            <div style={{ fontWeight: 700, color: "#dc2626", marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
              <AlertTriangle size={16} color="#dc2626" /> Danger Zone
            </div>
            <button
              onClick={handleLogout}
              style={{ width: "100%", justifyContent: "center", display: "inline-flex", alignItems: "center", gap: 8, padding: "12px", borderRadius: 12, border: "1px solid rgba(239,68,68,0.2)", background: "#fef2f2", color: "#dc2626", cursor: "pointer", fontWeight: 700, fontSize: 14, fontFamily: "'Inter',sans-serif", transition: "background 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.12)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "#fef2f2"; }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
