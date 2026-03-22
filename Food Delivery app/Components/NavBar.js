import React, { useContext } from "react";
import { NavLink } from "react-router-dom";
import { CartContext } from "./cart";

const linkStyle = {
  padding: "10px 16px",
  borderRadius: "10px",
  color: "#134957",
  textDecoration: "none",
  fontWeight: "600"
};

const NavBar = () => {
  const { cartCount } = useContext(CartContext);

  return (
    <header style={{ background: "#fff7eb", boxShadow: "0 2px 14px rgba(0, 0, 0, 0.08)" }}>
      <nav
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "16px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px"
        }}
      >
        <NavLink to="/menu" style={{ fontSize: "28px", fontWeight: "700", color: "#134957", textDecoration: "none" }}>
          Foody
        </NavLink>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <NavLink to="/menu" style={linkStyle}>Menu</NavLink>
          <NavLink to="/order" style={linkStyle}>Order</NavLink>
          <NavLink to="/about" style={linkStyle}>About</NavLink>
          <NavLink to="/login" style={linkStyle}>Login</NavLink>
          <NavLink to="/signup" style={linkStyle}>Sign Up</NavLink>
          <NavLink
            to="/order"
            style={{
              ...linkStyle,
              background: "#134957",
              color: "#fffdf7",
              minWidth: "88px",
              textAlign: "center"
            }}
          >
            Cart ({cartCount})
          </NavLink>
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
