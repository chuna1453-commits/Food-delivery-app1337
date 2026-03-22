import React, { useContext, useState } from "react";
import { Link, useHistory } from "react-router-dom";
import NavBar from "./NavBar";
import { CartContext } from "./cart";

const fieldStyle = {
  padding: "14px",
  borderRadius: "12px",
  border: "1px solid #d9d9d9",
  width: "100%"
};

const sectionCard = {
  background: "#fffdf7",
  borderRadius: "20px",
  padding: "24px",
  boxShadow: "0 10px 24px rgba(0, 0, 0, 0.08)"
};

const OrderPage = () => {
  const history = useHistory();
  const {
    cart,
    totalPrice,
    deliveryFee,
    grandTotal,
    deliveryInfo,
    setDeliveryInfo
  } = useContext(CartContext);
  const [message, setMessage] = useState("");

  const updateField = (key, value) => {
    setDeliveryInfo((current) => ({ ...current, [key]: value }));
  };

  const continueToPayment = (event) => {
    event.preventDefault();

    if (!cart.length) {
      setMessage("Your cart is empty. Add items before placing an order.");
      return;
    }

    if (
      !deliveryInfo.fullName ||
      !deliveryInfo.phone ||
      !deliveryInfo.addressLine ||
      !deliveryInfo.city ||
      !deliveryInfo.state ||
      !deliveryInfo.pinCode
    ) {
      setMessage("Please fill your full address and pin code.");
      return;
    }

    if (!/^\d{6}$/.test(deliveryInfo.pinCode)) {
      setMessage("Pin code must be 6 digits.");
      return;
    }

    setMessage("");
    history.push("/payment");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#fcf1cc" }}>
      <NavBar />
      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "30px 20px 50px" }}>
        <section style={{ marginBottom: "24px" }}>
          <h1 style={{ color: "#134957", marginBottom: "8px" }}>Complete Your Order</h1>
          <p style={{ color: "#44626b" }}>Add your delivery address, pin code, and payment method like a food delivery app.</p>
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
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "24px" }}>
            <form onSubmit={continueToPayment} style={sectionCard}>
              <h2 style={{ color: "#134957", marginBottom: "16px" }}>Delivery Address</h2>
              <div style={{ display: "grid", gap: "14px" }}>
                <input type="text" placeholder="Full name" value={deliveryInfo.fullName} onChange={(e) => updateField("fullName", e.target.value)} style={fieldStyle} />
                <input type="tel" placeholder="Phone number" value={deliveryInfo.phone} onChange={(e) => updateField("phone", e.target.value)} style={fieldStyle} />
                <textarea placeholder="House number, street, area" value={deliveryInfo.addressLine} onChange={(e) => updateField("addressLine", e.target.value)} style={{ ...fieldStyle, minHeight: "110px", resize: "vertical" }} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "14px" }}>
                  <input type="text" placeholder="City" value={deliveryInfo.city} onChange={(e) => updateField("city", e.target.value)} style={fieldStyle} />
                  <input type="text" placeholder="State" value={deliveryInfo.state} onChange={(e) => updateField("state", e.target.value)} style={fieldStyle} />
                  <input type="text" placeholder="Pin code" value={deliveryInfo.pinCode} onChange={(e) => updateField("pinCode", e.target.value)} style={fieldStyle} />
                </div>
              </div>

              {message && <p style={{ marginTop: "16px", color: "#134957", fontWeight: "600" }}>{message}</p>}

              <button type="submit" style={{ marginTop: "20px", padding: "14px 18px", borderRadius: "12px", border: "none", background: "#f2bd12", color: "#fff", fontWeight: "700", cursor: "pointer" }}>
                Continue to Payment
              </button>
            </form>

            <aside style={sectionCard}>
              <h2 style={{ color: "#134957", marginBottom: "16px" }}>Order Summary</h2>
              <div style={{ display: "grid", gap: "14px" }}>
                {cart.map((item) => (
                  <div key={item.id} style={{ display: "flex", justifyContent: "space-between", gap: "12px", borderBottom: "1px solid #eee1c8", paddingBottom: "10px" }}>
                    <div>
                      <strong style={{ color: "#134957" }}>{item.name}</strong>
                      <p style={{ margin: "6px 0 0", color: "#57727a" }}>Qty: {item.qty}</p>
                    </div>
                    <span style={{ color: "#134957", fontWeight: "700" }}>Rs. {item.price * item.qty}</span>
                  </div>
                ))}
              </div>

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

export default OrderPage;
