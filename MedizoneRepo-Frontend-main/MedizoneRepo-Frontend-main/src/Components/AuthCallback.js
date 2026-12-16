import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { supabase } from "../supabaseClient";
import loginImage from "../images/pic3.jpg";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000") + "/api/auth";

const AuthCallback = () => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    let processing = false;

    const completeSignup = async (session) => {
      if (!active || processing || !session?.access_token || !session.user) return;
      processing = true;

      const { name, role, city } = session.user.user_metadata || {};
      if (!name || !role || !city) {
        setError("Signup details are missing. Please start signup again.");
        setLoading(false);
        return;
      }

      try {
        const { data } = await axios.post(
          API_BASE + "/complete-profile",
          { name, role, city },
          { headers: { Authorization: `Bearer ${session.access_token}` } }
        );
        const userRole = data.user?.role || role;

        if (!["master", "manufacturer"].includes(userRole)) {
          throw new Error("The account has an unsupported role.");
        }

        localStorage.setItem("token", session.access_token);
        localStorage.setItem("role", userRole);
        localStorage.setItem("userId", session.user.id);
        navigate(userRole === "master" ? "/master-dashboard" : "/manufacturer-dashboard", {
          replace: true,
        });
      } catch (requestError) {
        console.error("Email verification callback failed:", requestError);
        if (active) {
          setError(requestError.response?.data?.message || requestError.message || "Could not finish account setup.");
          setLoading(false);
        }
      }
    };

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) completeSignup(session);
    });

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) {
        setError(sessionError.message);
        setLoading(false);
        return;
      }
      if (data.session) {
        completeSignup(data.session);
        return;
      }
      setError("This verification link is invalid or has expired. Request a new email and try again.");
      setLoading(false);
    }).catch((sessionError) => {
      if (active) {
        console.error("Could not read verification session:", sessionError);
        setError("Could not verify this email link. Please request a new email.");
        setLoading(false);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <img src={loginImage} alt="" aria-hidden="true" />
        <div className="auth-visual-content">
          <div className="brand"><ShieldCheck size={18} /> Medizon</div>
          <h1>Secure email verification.</h1>
          <p>We&apos;re finishing your account setup.</p>
        </div>
      </div>
      <div className="auth-panel">
        <div className="auth-card">
          <h2>{loading ? "Verifying your email" : "Email verification"}</h2>
          {loading && <p className="auth-sub">Please wait while we finish setting up your account.</p>}
          {error && <div className="form-error" role="alert">{error}</div>}
          {!loading && <p className="auth-alt"><Link to="/signup">Back to signup</Link></p>}
        </div>
      </div>
    </div>
  );
};

export default AuthCallback;
