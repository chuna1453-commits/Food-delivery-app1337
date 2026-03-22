import React, { useState } from "react";
import NavBar from "./NavBar";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    alert(`Login successful for ${email}`);
    setEmail("");
    setPassword("");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#fcf1cc" }}>
      <NavBar />
      <main style={{ maxWidth: "520px", margin: "0 auto", padding: "50px 20px" }}>
        <div style={{ background: "#fffdf7", padding: "30px", borderRadius: "20px", boxShadow: "0 10px 24px rgba(0, 0, 0, 0.08)" }}>
          <h1 style={{ textAlign: "center", color: "#134957" }}>Login</h1>
          <p style={{ textAlign: "center", color: "#355c66" }}>Sign in to continue your Foody experience.</p>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: "14px", marginTop: "20px" }}>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              style={{ padding: "14px", borderRadius: "12px", border: "1px solid #d9d9d9" }}
            />
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              style={{ padding: "14px", borderRadius: "12px", border: "1px solid #d9d9d9" }}
            />
            <button type="submit" style={{ padding: "14px", border: "none", borderRadius: "12px", background: "#f2bd12", color: "#fff", fontWeight: "700", cursor: "pointer" }}>
              Login
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
