import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "./cart";

const Cart = () => {
  const { cart, increaseQty, decreaseQty, removeItem, totalPrice, deliveryFee, grandTotal } =
    useContext(CartContext);

  return (
    <div
      style={{
        marginTop: "30px",
        background: "#fffdf7",
        padding: "24px",
        borderRadius: "20px",
        boxShadow: "0 10px 24px rgba(0, 0, 0, 0.08)"
      }}
    >
      <h2 style={{ color: "#134957", marginBottom: "16px" }}>Your Cart</h2>

      {cart.length === 0 && <p>Cart is empty. Add food items to start your order.</p>}

      {cart.map(item => (
        <div
          key={item.id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            padding: "14px 0",
            borderBottom: "1px solid #ece6d9"
          }}
        >
          <div>
            <h4 style={{ margin: "0 0 6px", color: "#134957" }}>{item.name}</h4>
            <p style={{ margin: 0, color: "#4d646c" }}>Rs. {item.price} x {item.qty}</p>
          </div>

          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <button onClick={() => decreaseQty(item.id)} style={{ padding: "8px 12px", borderRadius: "10px", border: "none", background: "#f2bd12", cursor: "pointer" }}>-</button>
            <button onClick={() => increaseQty(item.id)} style={{ padding: "8px 12px", borderRadius: "10px", border: "none", background: "#f2bd12", cursor: "pointer" }}>+</button>
            <button onClick={() => removeItem(item.id)} style={{ padding: "8px 12px", borderRadius: "10px", border: "none", background: "#134957", color: "#fff", cursor: "pointer" }}>Remove</button>
          </div>
        </div>
      ))}

      <div style={{ marginTop: "18px", color: "#134957" }}>
        <p style={{ margin: "6px 0" }}>Subtotal: Rs. {totalPrice}</p>
        <p style={{ margin: "6px 0" }}>Delivery Fee: Rs. {deliveryFee}</p>
        <h3 style={{ margin: "10px 0" }}>Grand Total: Rs. {grandTotal}</h3>
      </div>

      {cart.length > 0 && (
        <Link
          to="/order"
          style={{
            display: "inline-block",
            marginTop: "12px",
            padding: "12px 18px",
            borderRadius: "12px",
            background: "#134957",
            color: "#fffdf7",
            textDecoration: "none",
            fontWeight: "700"
          }}
        >
          Continue to Order
        </Link>
      )}
    </div>
  );
};

export default Cart;
