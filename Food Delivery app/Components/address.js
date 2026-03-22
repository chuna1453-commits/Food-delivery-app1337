import React, { useState } from "react";

const Address = () => {
  const [address, setAddress] = useState("");

  return (
    <div>
      <h2>Delivery Address 📍</h2>
      <textarea
        placeholder="Enter full delivery address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />
      <br />
      <button>Save Address</button>
    </div>
  );
};

export default Address;
