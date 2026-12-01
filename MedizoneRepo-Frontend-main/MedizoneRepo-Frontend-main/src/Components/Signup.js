import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "../styles/auth.css";
import signupImage from "../images/pic3.jpg";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("manufacturer");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [city, setCity] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await axios.post("https://medizonerepo-backend-3yro.onrender.com/api/auth/register", {
        name,
        email,
        password,
        role,
        city
      });

      alert(
        role === "manufacturer"
          ? "Signed up! Awaiting master admin approval."
          : "Signed up successfully!"
      );
      navigate("/login");
    } catch (err) {
       const msg = err.response?.data?.message || "Signup failed";
  console.error("❌ Signup error:", err.response || err);
  alert("❌ Registration failed: " + msg)
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <h2>Signup</h2>
      <form onSubmit={handleSignup}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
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
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="manufacturer">Manufacturer</option>
          <option value="master">Master</option>
        </select>
        <select value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="Nagpur">Nagpur</option>
          <option value="Amravati">Amravati</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Pune">Pune</option>
          <option value="Aurangabad">Aurangabad</option>
          <option value="Nashik">Nashik</option>
          <option value="Thane">Thane</option>
          <option value="Bhopal">Bhopal</option>
          <option value="Indore">Indore</option>
          <option value="Gwalior">Gwalior</option>
          <option value="Jabalpur">Jabalpur</option>
        </select>
        <button type="submit" disabled={loading}>
          {loading ? "Signing up..." : "Signup"}
        </button>
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;
