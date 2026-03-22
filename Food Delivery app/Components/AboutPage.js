import React from "react";
import NavBar from "./NavBar";

const cardStyle = {
  background: "#fffdf7",
  borderRadius: "18px",
  padding: "24px",
  boxShadow: "0 10px 24px rgba(0, 0, 0, 0.08)"
};

const AboutPage = () => {
  return (
    <div style={{ minHeight: "100vh", background: "#fcf1cc" }}>
      <NavBar />
      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" }}>
        <section style={{ textAlign: "center", marginBottom: "30px" }}>
          <h1 style={{ color: "#134957", fontSize: "42px", marginBottom: "10px" }}>About Foody</h1>
          <p style={{ color: "#355c66", fontSize: "18px" }}>
            Your trusted partner for fresh, fast, and delicious food delivery.
          </p>
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
          <div style={cardStyle}>
            <h2 style={{ color: "#134957" }}>Our Story</h2>
            <p>
              Foody started with one simple idea: make quality food easy to order for everyone.
              We bring favorite meals from trusted kitchens straight to your doorstep.
            </p>
          </div>
          <div style={cardStyle}>
            <img
              src="images/paneer-butter-masala.webp"
              alt="Foody dish"
              style={{ width: "100%", height: "260px", objectFit: "cover", borderRadius: "14px" }}
            />
          </div>
        </section>

        <section style={{ marginTop: "30px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
          <div style={cardStyle}>
            <h3 style={{ color: "#134957" }}>Quality First</h3>
            <p>Every meal is prepared fresh and delivered with care.</p>
          </div>
          <div style={cardStyle}>
            <h3 style={{ color: "#134957" }}>Fast Delivery</h3>
            <p>Quick order handling so your food reaches you hot.</p>
          </div>
          <div style={cardStyle}>
            <h3 style={{ color: "#134957" }}>Customer Focus</h3>
            <p>We keep the ordering experience simple and friendly.</p>
          </div>
          <div style={cardStyle}>
            <h3 style={{ color: "#134957" }}>Fresh Choices</h3>
            <p>Veg and non-veg options with a strong local menu mix.</p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AboutPage;
