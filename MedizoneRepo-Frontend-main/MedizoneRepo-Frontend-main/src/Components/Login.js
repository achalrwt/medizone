import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabaseClient"; // ⬅️ Make sure this path is correct
import "../styles/auth.css";
import loginImage from "../images/pic3.jpg";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("manufacturer");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert("❌ " + error.message);
        return;
      }

      const token = data.session.access_token;
      const userId = data.user.id;

      // Fetch user's role from Supabase `users` table
      const { data: userRecord, error: userError } = await supabase
        .from("users")
        .select("role")
        .eq("id", userId)
        .single();

      if (userError || !userRecord) {
        alert("❌ Could not find user role.");
        return;
      }

      const role = userRecord.role;

      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("userId", userId);

      alert("✅ Login successful!");

      if (role === "manufacturer") {
        navigate("/manufacturer-dashboard");
      } else if (role === "master") {
        navigate("/master-dashboard");
      } else {
        alert("❌ Unknown role");
      }
    } catch (err) {
      console.error("Login failed:", err);
      alert("❌ Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-image">
          <img src={loginImage} alt="Login" />
        </div>
        <div className="auth-form">
          <h2>Login</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <select value={role} onChange={(e) => setRole(e.target.value)} required>
              <option value="master">Master Admin</option>
              <option value="manufacturer">Manufacturer</option>
            </select>
            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
          <p>
            Don't have an account? <Link to="/signup">Sign up here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
