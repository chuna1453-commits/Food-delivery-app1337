import React, { useState } from "react";
import NavBar from "./NavBar";

const SignupPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    alert(`Welcome to Foody, ${form.name}`);
    setForm({ name: "", email: "", password: "", confirmPassword: "" });
  };

  return (
    <div style={{ minHeight: "100vh", background: "#fcf1cc" }}>
      <NavBar />
      <main style={{ maxWidth: "560px", margin: "0 auto", padding: "50px 20px" }}>
        <div style={{ background: "#fffdf7", padding: "30px", borderRadius: "20px", boxShadow: "0 10px 24px rgba(0, 0, 0, 0.08)" }}>
          <h1 style={{ textAlign: "center", color: "#134957" }}>Sign Up</h1>
          <p style={{ textAlign: "center", color: "#355c66" }}>Create your account and start ordering.</p>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: "14px", marginTop: "20px" }}>
            <input
              type="text"
              placeholder="Enter your full name"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              required
              style={{ padding: "14px", borderRadius: "12px", border: "1px solid #d9d9d9" }}
            />
            <input
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              required
              style={{ padding: "14px", borderRadius: "12px", border: "1px solid #d9d9d9" }}
            />
            <input
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              required
              style={{ padding: "14px", borderRadius: "12px", border: "1px solid #d9d9d9" }}
            />
            <input
              type="password"
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={(event) => updateField("confirmPassword", event.target.value)}
              required
              style={{ padding: "14px", borderRadius: "12px", border: "1px solid #d9d9d9" }}
            />
            <button type="submit" style={{ padding: "14px", border: "none", borderRadius: "12px", background: "#f2bd12", color: "#fff", fontWeight: "700", cursor: "pointer" }}>
              Sign Up
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default SignupPage;
