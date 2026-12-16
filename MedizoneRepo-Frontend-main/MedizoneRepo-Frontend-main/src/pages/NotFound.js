import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Compass } from "lucide-react";

const NotFound = () => (
  <div className="auth-shell" style={{ gridTemplateColumns: "1fr" }}>
    <div className="auth-panel" style={{ minHeight: "100vh" }}>
      <motion.div className="auth-card" style={{ textAlign: "center", maxWidth: 560 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div style={{ width: 64, height: 64, borderRadius: 18, display: "grid", placeItems: "center", margin: "0 auto 1.25rem", background: "rgba(45,212,191,.12)", color: "#2dd4bf", border: "1px solid rgba(45,212,191,.2)" }}><Compass size={30} /></div>
        <h2 style={{ marginBottom: ".5rem" }}>Page not found</h2>
        <p className="auth-sub" style={{ marginBottom: "1.5rem" }}>The page you’re looking for doesn’t exist or has been moved.</p>
        <Link to="/login" className="btn-primary-auth" style={{ textDecoration: "none", width: "auto", paddingInline: "1.5rem", margin: "0 auto" }}><ArrowLeft size={18} /> Back to login</Link>
      </motion.div>
    </div>
  </div>
);

export default NotFound;
