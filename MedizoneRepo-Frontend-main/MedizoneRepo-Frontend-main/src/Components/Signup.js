import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { User, Mail, Lock, UserPlus, ShieldCheck, MapPin, Building2, ArrowRight, KeyRound } from "lucide-react";
import { motion } from "framer-motion";
import signupImage from "../images/pic3.jpg";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000") + "/api/auth";

const Signup = () => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [role, setRole] = useState("manufacturer");
  const [city, setCity] = useState("Nagpur");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const payload = () => ({ name: name.trim(), email: email.trim(), password, role, city });

  const sendOtp = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setSuccess("");
    try {
      const res = await axios.post(API_BASE + "/signup/send-otp", payload());
      if (res.data?.requiresOtp === false) {
        setSuccess("Account created successfully. Redirecting to login...");
        setTimeout(() => navigate("/login"), 1200);
        return;
      }
      setSuccess(res.data?.message || "OTP sent to your email.");
      setStep(2);
      setCooldown(60);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP.");
    } finally { setLoading(false); }
  };

  const resendOtp = async () => {
    if (cooldown > 0 || loading) return;
    setLoading(true); setError(""); setSuccess("");
    try {
      const res = await axios.post(API_BASE + "/signup/send-otp", payload());
      setSuccess(res.data?.message || "OTP resent.");
      setCooldown(60);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
    } finally { setLoading(false); }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setSuccess("");
    try {
      const res = await axios.post(API_BASE + "/signup/verify-otp", {
        email: email.trim(),
        otp: otp.trim(),
        password,
      });
      setSuccess(res.data?.message || "Account created successfully. Redirecting to login...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed.");
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <img src={signupImage} alt="" aria-hidden="true" />
        <div className="auth-visual-content">
          <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:.6}} className="brand"><ShieldCheck size={18} /> Medizon</motion.div>
          <motion.h1 initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.7,delay:.1}}>Join the Medizon network.</motion.h1>
          <motion.p initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.7,delay:.2}}>Create your account to manage products, track orders, and collaborate across a modern supply chain.</motion.p>
        </div>
      </div>
      <div className="auth-panel">
        <motion.div className="auth-card" initial={{opacity:0,y:24,scale:.98}} animate={{opacity:1,y:0,scale:1}} transition={{duration:.55,ease:[.22,1,.36,1]}}>
          <h2>Create account</h2>
          <p className="auth-sub">{step === 1 ? "Enter details to verify your email." : "Enter the 6-digit code, or open the verification link in your email."}</p>
          {error && <div className="form-error" role="alert">{error}</div>}
          {success && <div className="form-success" role="status">{success}</div>}

          {step === 1 && (
            <form onSubmit={sendOtp}>
              <div className="field"><label htmlFor="name">Full name</label><div className="input-wrap"><User /><input id="name" type="text" placeholder="Your full name" value={name} onChange={(e)=>setName(e.target.value)} required /></div></div>
              <div className="field"><label htmlFor="email">Email address</label><div className="input-wrap"><Mail /><input id="email" type="email" placeholder="you@company.com" value={email} onChange={(e)=>setEmail(e.target.value)} required /></div></div>
              <div className="field"><label htmlFor="password">Password</label><div className="input-wrap"><Lock /><input id="password" type="password" placeholder="Create a password" value={password} onChange={(e)=>setPassword(e.target.value)} required minLength={6} /></div></div>
              <div className="field"><label htmlFor="role">Role</label><div className="input-wrap"><Building2 /><select id="role" value={role} onChange={(e)=>setRole(e.target.value)}><option value="manufacturer">Manufacturer</option><option value="master">Master</option></select></div></div>
              <div className="field"><label htmlFor="city">City</label><div className="input-wrap"><MapPin /><select id="city" value={city} onChange={(e)=>setCity(e.target.value)}>{["Nagpur","Amravati","Mumbai","Pune","Aurangabad","Nashik","Thane","Bhopal","Indore","Gwalior","Jabalpur"].map(c=><option key={c} value={c}>{c}</option>)}</select></div></div>
              <motion.button whileHover={{y:-1}} whileTap={{scale:.99}} type="submit" className="btn-primary-auth" disabled={loading}><Mail size={18} /> {loading ? "Sending OTP..." : "Send OTP"} <ArrowRight size={16} style={{opacity:.8}} /></motion.button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={verifyOtp}>
              <div className="field"><label htmlFor="email2">Email</label><div className="input-wrap"><Mail /><input id="email2" type="email" value={email} disabled /></div></div>
              <div className="field"><label htmlFor="otp">Email OTP</label><div className="input-wrap"><KeyRound /><input id="otp" type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="Enter 6-digit OTP" value={otp} onChange={(e)=>setOtp(e.target.value.replace(/\D/g,''))} required /></div></div>
              <motion.button whileHover={{y:-1}} whileTap={{scale:.99}} type="submit" className="btn-primary-auth" disabled={loading}><UserPlus size={18} /> {loading ? "Verifying..." : "Verify & Create Account"}</motion.button>
              <p className="auth-alt" style={{marginTop:"1rem"}}>
                {cooldown > 0 ? <span>Resend OTP in {cooldown}s</span> : <button type="button" onClick={resendOtp} style={{background:"none",border:0,color:"var(--brand)",fontWeight:700,cursor:"pointer",padding:0}} disabled={loading}>Resend OTP</button>}
                {" "}| <button type="button" onClick={()=>{setStep(1); setOtp(""); setError(""); setSuccess("");}} style={{background:"none",border:0,color:"#94a3b8",fontWeight:600,cursor:"pointer",padding:0}}>Change details</button>
              </p>
            </form>
          )}

          <p className="auth-alt">Already have an account? <Link to="/login">Sign in</Link></p>
        </motion.div>
      </div>
    </div>
  );
};
export default Signup;
