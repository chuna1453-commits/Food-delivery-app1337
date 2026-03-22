import React from "react";

const Payment = () => {
  const placeOrder = () => {
    alert("Order placed successfully 🎉");
  };

  return (
    <div>
      <h2>Payment 💳</h2>

      <label>
        <input type="radio" name="pay" /> Cash on Delivery
      </label><br />

      <label>
        <input type="radio" name="pay" /> UPI
      </label><br />

      <label>
        <input type="radio" name="pay" /> Debit / Credit Card
      </label><br /><br />

      <button onClick={placeOrder}>Place Order</button>
    </div>
  );
};

export default Payment;
