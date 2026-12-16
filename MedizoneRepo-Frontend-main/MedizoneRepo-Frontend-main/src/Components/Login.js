import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { Mail, Lock, LogIn, ShieldCheck } from "lucide-react";
import loginImage from "../images/pic3.jpg";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (authError) {
        setError(authError.message || "Login failed.");
        return;
      }
      if (!data?.session?.access_token || !data?.user?.id) {
        setError("Could not start a login session. Please try again.");
        return;
      }
      const token = data.session.access_token;
      const userId = data.user.id;
      const { data: userRecord, error: userError } = await supabase
        .from("users")
        .select("role")
        .eq("id", userId)
        .single();
      if (userError || !userRecord) {
        setError("Could not find user role.");
        return;
      }
      const role = userRecord.role;
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("userId", userId);
      if (role === "manufacturer") navigate("/manufacturer-dashboard");
      else if (role === "master") navigate("/master-dashboard");
      else setError("Unknown role.");
    } catch (err) {
      console.error("Login failed:", err);
      setError("Login failed. Please try again.");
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
          <h1>Pharmaceutical operations, simplified.</h1>
          <p>Manage products, orders, manufacturers, and approvals from one secure dashboard.</p>
        </div>
      </div>
      <div className="auth-panel">
        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="auth-sub">Sign in to your Medizon account to continue.</p>
          {error && <div className="form-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <div className="input-wrap">
                <Mail />
                <input id="email" type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
              </div>
            </div>
            <div className="field">
              <div className="field-head">
                <label htmlFor="password">Password</label>
                <Link to="/forgot-password" className="auth-forgot-link">Forgot password?</Link>
              </div>
              <div className="input-wrap">
                <Lock />
                <input id="password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              </div>
            </div>
            <button type="submit" className="btn-primary-auth" disabled={loading}>
              <LogIn size={18} /> {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <p className="auth-alt">Don&apos;t have an account? <Link to="/signup">Create account</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
