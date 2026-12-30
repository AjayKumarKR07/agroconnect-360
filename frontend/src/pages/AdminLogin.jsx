import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../config/api";
import { validateFields, focusFirstInvalidField, handleEnterNextField } from "../utils/formValidation";
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertTriangle,
  ArrowRight,
  Check,
  Ban,
  LogOut,
} from "lucide-react";

const SECURITY_RULES = [
  "Authorized administrator credentials required",
  "Public user registration is strictly disabled",
  "Standard Farmer, Buyer & Exporter accounts are blocked",
  "Protected audit-logged command center access",
];

const ROLE_DASHBOARDS = {
  farmer: "/farmer/dashboard",
  user: "/user/dashboard",
  exporter: "/exporter/dashboard",
  admin: "/admin/dashboard",
};

export default function AdminLogin() {
  const navigate = useNavigate();
  const formRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const [sessionState, setSessionState] = useState(() => {
    const token = localStorage.getItem("agroconnect_token");
    try {
      const user = JSON.parse(localStorage.getItem("agroconnect_user") || "null");
      return token && user ? user : null;
    } catch {
      return null;
    }
  });

  const handleSignOutSession = () => {
    localStorage.removeItem("agroconnect_token");
    localStorage.removeItem("agroconnect_user");
    setSessionState(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { valid, errors, firstInvalidKey } = validateFields(
      { email, password },
      {
        email: {
          required: "Please enter the authorized administrator email",
          custom: (val) =>
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || "").trim())
              ? "Please enter a valid email address"
              : "",
        },
        password: { required: "Please enter the administrator password" },
      }
    );

    if (!valid) {
      setFieldErrors(errors);
      setError(errors[firstInvalidKey] || "Please enter your administrator credentials.");
      focusFirstInvalidField(formRef.current, firstInvalidKey);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/auth/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Admin authentication failed.");
      }

      localStorage.setItem("agroconnect_token", data.token);
      localStorage.setItem("agroconnect_user", JSON.stringify(data.user));
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to verify administrator credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .al-page {
          min-height: 100vh;
          background: #f8fafc;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: 'Inter', sans-serif;
          color: #0f172a;
        }

        .al-left {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px;
          background: linear-gradient(155deg, #0f172a 0%, #1e1b4b 58%, #312e81 100%);
          color: #ffffff;
        }

        .al-brand {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          margin-bottom: 44px;
        }
        .al-brand-logo {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: #4f46e5;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 6px 18px rgba(79, 70, 229, 0.35);
        }
        .al-brand-name {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: #ffffff;
        }
        .al-brand-tag {
          font-size: 11px;
          font-weight: 700;
          color: #a5b4fc;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .al-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(99, 102, 241, 0.2);
          border: 1px solid rgba(165, 180, 252, 0.35);
          color: #c7d2fe;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 18px;
        }

        .al-heading {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 34px;
          font-weight: 800;
          line-height: 1.2;
          margin-bottom: 14px;
        }
        .al-heading span { color: #a5b4fc; }
        .al-sub {
          font-size: 14.5px;
          color: #cbd5e1;
          line-height: 1.65;
          margin-bottom: 32px;
          max-width: 460px;
        }

        .al-rules {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 36px;
        }
        .al-rule-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 15px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(148, 163, 184, 0.18);
          border-radius: 12px;
          font-size: 13.5px;
          font-weight: 500;
          color: #e2e8f0;
        }
        .al-rule-check {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: rgba(79, 70, 229, 0.35);
          color: #c7d2fe;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .al-left-foot {
          padding-top: 20px;
          border-top: 1px solid rgba(148, 163, 184, 0.2);
          font-size: 12.5px;
          color: #94a3b8;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .al-right {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 32px;
          background: #ffffff;
        }
        .al-card {
          width: 100%;
          max-width: 440px;
        }

        .al-top-links {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }
        .al-link-muted {
          font-size: 13px;
          font-weight: 500;
          color: #64748b;
          text-decoration: none;
        }
        .al-link-muted:hover { color: #4f46e5; }

        .al-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 8px;
          background: #eef2ff;
          border: 1px solid #c7d2fe;
          color: #4338ca;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 12px;
        }

        .al-title {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 28px;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 6px;
        }
        .al-desc {
          font-size: 14px;
          color: #64748b;
          margin-bottom: 20px;
          line-height: 1.5;
        }

        .al-notice {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 14px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 10px;
          font-size: 12.5px;
          color: #991b1b;
          line-height: 1.5;
          margin-bottom: 20px;
          font-weight: 500;
        }

        .al-error {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 14px;
          background: #fef2f2;
          border: 1px solid #fca5a5;
          border-radius: 10px;
          font-size: 13px;
          color: #b91c1c;
          margin-bottom: 18px;
          font-weight: 500;
        }

        .al-form { display: flex; flex-direction: column; gap: 18px; }
        .al-label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: #334155;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 6px;
        }
        .al-input-wrap { position: relative; }
        .al-input-icon {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          display: flex;
          pointer-events: none;
        }
        .al-input {
          width: 100%;
          padding: 12px 14px 12px 40px;
          border: 1px solid #cbd5e1;
          border-radius: 10px;
          background: #ffffff;
          color: #0f172a;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .al-input:focus {
          border-color: #4f46e5;
          box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
        }
        .al-eye-btn {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
          display: flex;
          padding: 4px;
        }
        .al-eye-btn:hover { color: #0f172a; }

        .al-submit {
          margin-top: 4px;
          width: 100%;
          padding: 13px 16px;
          border-radius: 10px;
          border: none;
          background: #4f46e5;
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          font-family: 'Inter', sans-serif;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 2px 6px rgba(79, 70, 229, 0.25);
          transition: background 0.15s, transform 0.15s;
        }
        .al-submit:hover:not(:disabled) { background: #4338ca; transform: translateY(-1px); }
        .al-submit:disabled { opacity: 0.6; cursor: not-allowed; }

        .al-spinner {
          width: 17px;
          height: 17px;
          border: 2px solid #ffffff;
          border-top-color: transparent;
          border-radius: 50%;
          animation: alSpin 0.7s linear infinite;
        }
        @keyframes alSpin { to { transform: rotate(360deg); } }

        .al-foot {
          margin-top: 22px;
          padding-top: 16px;
          border-top: 1px solid #e2e8f0;
          font-size: 13px;
          color: #64748b;
          text-align: center;
        }
        .al-foot a {
          color: #4f46e5;
          font-weight: 600;
          text-decoration: none;
        }
        .al-foot a:hover { text-decoration: underline; }

        .al-blocked-box {
          padding: 20px;
          border-radius: 14px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }
        .al-blocked-actions {
          display: flex;
          gap: 10px;
          margin-top: 16px;
          flex-wrap: wrap;
        }
        .al-btn-secondary {
          padding: 10px 14px;
          border-radius: 9px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #334155;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
        }
        .al-btn-secondary:hover { background: #f1f5f9; }

        @media (max-width: 900px) {
          .al-page { grid-template-columns: 1fr; }
          .al-left { padding: 28px 20px; }
          .al-right { padding: 32px 20px; }
        }
        @media (max-width: 420px) {
          .al-left { padding: 22px 16px; }
          .al-right { padding: 24px 16px; }
          .al-heading { font-size: 26px; }
          .al-title { font-size: 24px; }
        }
      `}</style>

      <div className="al-page">
        <div className="al-left">
          <div>
            <Link to="/" className="al-brand">
              <div className="al-brand-logo">
                <ShieldCheck size={22} color="#ffffff" strokeWidth={2} />
              </div>
              <div>
                <div className="al-brand-name">AgroConnect 360</div>
                <div className="al-brand-tag">Admin Command Center</div>
              </div>
            </Link>

            <div className="al-pill">
              <Lock size={12} /> Restricted Access Control
            </div>

            <h1 className="al-heading">
              System Administration <span>Portal</span>
            </h1>
            <p className="al-sub">
              Central governance console for platform monitoring, user moderation, dispute resolution,
              and audit compliance.
            </p>

            <div className="al-rules">
              {SECURITY_RULES.map((rule) => (
                <div className="al-rule-item" key={rule}>
                  <div className="al-rule-check">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="al-left-foot">
            <ShieldAlert size={15} color="#a5b4fc" />
            <span>Unauthorized login or self-registration attempts are rejected by policy.</span>
          </div>
        </div>

        <div className="al-right">
          <div className="al-card">
            <div className="al-top-links">
              <Link to="/" className="al-link-muted">
                ← Back to Home
              </Link>
              <Link to="/login" className="al-link-muted">
                Standard User Login →
              </Link>
            </div>

            <div className="al-badge">
              <Lock size={11} /> Restricted Portal
            </div>

            <h2 className="al-title">Admin Portal Sign In</h2>
            <p className="al-desc">
              Enter your authorized administrator email and password to open the governance dashboard.
            </p>

            <div className="al-notice">
              <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Public registration is disabled for this portal. Regular users (Farmer, Buyer, Exporter)
                are not allowed to log in here.
              </span>
            </div>

            {sessionState && sessionState.role === "admin" ? (
              <div className="al-blocked-box">
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
                  Signed in as Administrator
                </div>
                <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>
                  Active session: <strong>{sessionState.email}</strong>
                </p>
                <div className="al-blocked-actions">
                  <button
                    type="button"
                    className="al-submit"
                    style={{ width: "auto", marginTop: 0 }}
                    onClick={() => navigate("/admin/dashboard", { replace: true })}
                  >
                    Open Admin Dashboard <ArrowRight size={15} />
                  </button>
                  <button type="button" className="al-btn-secondary" onClick={handleSignOutSession}>
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            ) : sessionState && sessionState.role !== "admin" ? (
              <div className="al-blocked-box">
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#b91c1c", fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
                  <Ban size={17} /> Regular Account Blocked
                </div>
                <p style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>
                  You are signed in as <strong>{sessionState.email}</strong> ({sessionState.role}). Regular
                  users are not allowed to access the Admin Portal.
                </p>
                <div className="al-blocked-actions">
                  <Link
                    to={ROLE_DASHBOARDS[sessionState.role] || "/"}
                    className="al-submit"
                    style={{ width: "auto", marginTop: 0, textDecoration: "none" }}
                  >
                    Go to My Dashboard <ArrowRight size={15} />
                  </Link>
                  <button type="button" className="al-btn-secondary" onClick={handleSignOutSession}>
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <>
                {error && (
                  <div className="al-error" role="alert">
                    <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{error}</span>
                  </div>
                )}

                <form
                  ref={formRef}
                  className="al-form"
                  onSubmit={handleSubmit}
                  onKeyDown={(e) => handleEnterNextField(e, ["email", "password"])}
                  noValidate
                >
                  <div>
                    <label className="al-label" htmlFor="admin-login-email">
                      Administrator Email
                    </label>
                    <div className="al-input-wrap">
                      <span className="al-input-icon">
                        <Mail size={16} />
                      </span>
                      <input
                        id="admin-login-email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
                          if (error) setError("");
                        }}
                        placeholder="Enter authorized admin email"
                        className={`al-input${fieldErrors.email ? " field-input-error" : ""}`}
                        autoComplete="username"
                        autoFocus
                      />
                    </div>
                    {fieldErrors.email && <div className="field-error-text">{fieldErrors.email}</div>}
                  </div>

                  <div>
                    <label className="al-label" htmlFor="admin-login-password">
                      Administrator Password
                    </label>
                    <div className="al-input-wrap">
                      <span className="al-input-icon">
                        <Lock size={16} />
                      </span>
                      <input
                        id="admin-login-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
                          if (error) setError("");
                        }}
                        placeholder="Enter password"
                        className={`al-input${fieldErrors.password ? " field-input-error" : ""}`}
                        autoComplete="current-password"
                        style={{ paddingRight: 42 }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="al-eye-btn"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {fieldErrors.password && <div className="field-error-text">{fieldErrors.password}</div>}
                  </div>

                  <button
                    id="admin-login-btn"
                    type="submit"
                    className="al-submit"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="al-spinner" />
                        Verifying Access…
                      </>
                    ) : (
                      <>
                        Sign In to Admin Portal <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </form>

                <div className="al-foot">
                  Not an administrator?{" "}
                  <Link to="/login">Use standard Farmer / Buyer / Exporter Login</Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
