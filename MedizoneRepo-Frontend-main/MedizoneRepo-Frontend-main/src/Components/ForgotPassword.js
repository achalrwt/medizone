import React, { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { Mail, ShieldCheck, ArrowLeft, Send } from "lucide-react";
import loginImage from "../images/pic3.jpg";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) {
        setError(resetError.message || "Could not send reset link.");
        return;
      }
      setSuccess("If an account exists for that email, a password reset link has been sent. Please check your inbox.");
    } catch (err) {
      console.error("Password reset request failed:", err);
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
          <h1>Reset your password securely.</h1>
          <p>Enter the email linked to your Medizon account and we&apos;ll send you a secure link to choose a new password.</p>
        </div>
      </div>
      <div className="auth-panel">
        <div className="auth-card">
          <h2>Forgot password</h2>
          <p className="auth-sub">We&apos;ll email you a link to reset your password.</p>
          {error && <div className="form-error" role="alert">{error}</div>}
          {success && <div className="form-success" role="status">{success}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <div className="input-wrap">
                <Mail />
                <input id="email" type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
              </div>
            </div>
            <button type="submit" className="btn-primary-auth" disabled={loading}>
              <Send size={18} /> {loading ? "Sending link..." : "Send reset link"}
            </button>
          </form>
          <p className="auth-alt"><Link to="/login"><ArrowLeft size={14} style={{ verticalAlign: "-2px", marginRight: 4 }} />Back to sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
