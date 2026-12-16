import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { Lock, ShieldCheck, ArrowLeft, KeyRound } from "lucide-react";
import loginImage from "../images/pic3.jpg";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setHasSession(Boolean(data?.session));
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || session) {
        setHasSession(Boolean(session));
        setChecking(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message || "Could not update password.");
        return;
      }
      setSuccess("Your password has been updated. Redirecting to sign in...");
      await supabase.auth.signOut();
      setTimeout(() => navigate("/login"), 1600);
    } catch (err) {
      console.error("Password update failed:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <img src={loginImage} alt="" aria-hidden="true" />
        <div className="auth-visual-content">
          <div className="brand"><ShieldCheck size={18} /> Medizon</div>
          <h1>Choose a new password.</h1>
          <p>Set a strong password to regain access to your Medizon account and dashboards.</p>
        </div>
      </div>
      <div className="auth-panel">
        <div className="auth-card">
          <h2>Set new password</h2>
          <p className="auth-sub">Enter and confirm your new password below.</p>
          {error && <div className="form-error" role="alert">{error}</div>}
          {success && <div className="form-success" role="status">{success}</div>}
          {checking ? (
            <p className="auth-sub">Verifying reset link...</p>
          ) : hasSession ? (
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="password">New password</label>
                <div className="input-wrap">
                  <Lock />
                  <input id="password" type="password" placeholder="Create a new password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete="new-password" />
                </div>
              </div>
              <div className="field">
                <label htmlFor="confirmPassword">Confirm password</label>
                <div className="input-wrap">
                  <Lock />
                  <input id="confirmPassword" type="password" placeholder="Re-enter new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} autoComplete="new-password" />
                </div>
              </div>
              <button type="submit" className="btn-primary-auth" disabled={loading}>
                <KeyRound size={18} /> {loading ? "Updating..." : "Update password"}
              </button>
            </form>
          ) : (
            <div className="form-error" role="alert">
              This reset link is invalid or has expired. Please request a new password reset email.
            </div>
          )}
          <p className="auth-alt"><Link to="/login"><ArrowLeft size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />Back to sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
