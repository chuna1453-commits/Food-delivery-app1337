import React from "react";
import { Link } from "react-router-dom";
import NavBar from "./NavBar";

const OrderSuccessPage = () => {
  const order = (() => {
    try {
      const raw = window.localStorage.getItem("foody_last_react_order");
      return raw ? JSON.parse(raw) : null;
    } catch (_error) {
      return null;
    }
  })();

  return (
    <div style={{ minHeight: "100vh", background: "#fcf1cc" }}>
      <NavBar />
      <main style={{ maxWidth: "760px", margin: "0 auto", padding: "40px 20px 60px" }}>
        <div style={{ background: "#fffdf7", borderRadius: "24px", padding: "32px", boxShadow: "0 12px 28px rgba(0, 0, 0, 0.08)", textAlign: "center" }}>
          <h1 style={{ color: "#134957", marginBottom: "10px" }}>Order Placed Successfully</h1>
          <p style={{ color: "#55707a", marginBottom: "24px" }}>
            Your food order is confirmed and the kitchen has started preparing it.
          </p>

          {order && (
            <div style={{ textAlign: "left", background: "#fff7eb", borderRadius: "18px", padding: "20px", marginBottom: "24px" }}>
              <p><strong>Order ID:</strong> {order.orderId}</p>
              <p><strong>Name:</strong> {order.fullName}</p>
              <p><strong>Payment:</strong> {order.paymentMethod}</p>
              <p><strong>Delivery Time:</strong> {order.deliveryTime}</p>
              <p><strong>Pin Code:</strong> {order.pinCode}</p>
              <p><strong>Total:</strong> Rs. {order.total}</p>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
            <Link to="/menu" style={{ padding: "12px 18px", borderRadius: "12px", background: "#134957", color: "#fffdf7", textDecoration: "none", fontWeight: "700" }}>
              Back to Menu
            </Link>
            <Link to="/order" style={{ padding: "12px 18px", borderRadius: "12px", background: "#f2bd12", color: "#fffdf7", textDecoration: "none", fontWeight: "700" }}>
              Order Again
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrderSuccessPage;
