import React, { useContext, useState } from "react";
import { Link, useHistory } from "react-router-dom";
import NavBar from "./NavBar";
import { CartContext } from "./cart";

const sectionCard = {
  background: "#fffdf7",
  borderRadius: "20px",
  padding: "24px",
  boxShadow: "0 10px 24px rgba(0, 0, 0, 0.08)"
};

const DeliveryTimePage = () => {
  const history = useHistory();
  const { cart, clearCart, resetDeliveryInfo, totalPrice, deliveryFee, grandTotal, deliveryInfo, setDeliveryInfo } = useContext(CartContext);
  const [message, setMessage] = useState("");

  const placeOrder = () => {
    if (!cart.length) {
      setMessage("Your cart is empty. Add items before placing an order.");
      return;
    }

    if (!deliveryInfo.fullName || !deliveryInfo.addressLine || !deliveryInfo.pinCode) {
      setMessage("Please complete your address details before placing the order.");
      return;
    }

    if (!deliveryInfo.paymentMethod) {
      setMessage("Please choose a payment method.");
      return;
    }

    const orderId = `FD${Date.now().toString().slice(-6)}`;
    window.localStorage.setItem("foody_last_react_order", JSON.stringify({
      orderId,
      fullName: deliveryInfo.fullName,
      paymentMethod: deliveryInfo.paymentMethod,
      deliveryTime: deliveryInfo.deliveryTime,
      pinCode: deliveryInfo.pinCode,
      total: grandTotal
    }));

    setMessage("");
    clearCart();
    resetDeliveryInfo();
    history.push("/order-success");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#fcf1cc" }}>
      <NavBar />
      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "30px 20px 50px" }}>
        <section style={{ marginBottom: "24px" }}>
          <h1 style={{ color: "#134957", marginBottom: "8px" }}>Delivery Time</h1>
          <p style={{ color: "#44626b" }}>Choose the delivery time on a separate final page.</p>
        </section>

        {!cart.length && (
          <div style={sectionCard}>
            <p style={{ marginBottom: "12px" }}>Your cart is empty right now.</p>
            <Link to="/menu" style={{ color: "#134957", fontWeight: "700", textDecoration: "none" }}>
              Go back to menu
            </Link>
          </div>
        )}

        {!!cart.length && (
          <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "24px" }}>
            <div style={sectionCard}>
              <h2 style={{ color: "#134957", marginBottom: "16px" }}>Select Delivery Slot</h2>
              <div style={{ display: "grid", gap: "12px" }}>
                {["30-45 mins", "45-60 mins", "Tonight 8 PM - 9 PM", "Schedule for tomorrow"].map((slot) => (
                  <label key={slot} style={{ display: "flex", gap: "10px", alignItems: "center", background: "#fff7eb", padding: "12px 14px", borderRadius: "12px" }}>
                    <input
                      type="radio"
                      name="deliveryTime"
                      checked={deliveryInfo.deliveryTime === slot}
                      onChange={() => setDeliveryInfo((current) => ({ ...current, deliveryTime: slot }))}
                    />
                    {slot}
                  </label>
                ))}
              </div>

              {message && <p style={{ marginTop: "16px", color: "#134957", fontWeight: "600" }}>{message}</p>}

              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "20px" }}>
                <Link to="/payment" style={{ padding: "12px 18px", borderRadius: "12px", background: "#fff7eb", color: "#134957", textDecoration: "none", fontWeight: "700" }}>
                  Back to Payment
                </Link>
                <button onClick={placeOrder} style={{ padding: "14px 18px", borderRadius: "12px", border: "none", background: "#f2bd12", color: "#fff", fontWeight: "700", cursor: "pointer" }}>
                  Place Order
                </button>
              </div>
            </div>

            <aside style={sectionCard}>
              <h2 style={{ color: "#134957", marginBottom: "16px" }}>Final Summary</h2>
              <p style={{ color: "#57727a" }}>Payment: <strong style={{ color: "#134957" }}>{deliveryInfo.paymentMethod}</strong></p>
              <p style={{ color: "#57727a" }}>Delivery Time: <strong style={{ color: "#134957" }}>{deliveryInfo.deliveryTime}</strong></p>
              <p style={{ color: "#57727a" }}>Pin Code: <strong style={{ color: "#134957" }}>{deliveryInfo.pinCode || "-"}</strong></p>
              <div style={{ marginTop: "20px", color: "#134957" }}>
                <p>Subtotal: Rs. {totalPrice}</p>
                <p>Delivery Fee: Rs. {deliveryFee}</p>
                <h3>Grand Total: Rs. {grandTotal}</h3>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};

export default DeliveryTimePage;
