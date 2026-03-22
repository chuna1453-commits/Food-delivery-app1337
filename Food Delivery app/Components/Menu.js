import React, { useContext, useEffect, useState } from "react";
import { CartContext } from "./cart";

const Menu = () => {
  const { addToCart } = useContext(CartContext);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_BASE =
    window.location.port === "3000"
      ? `${window.location.protocol}//${window.location.hostname}:5000`
      : window.location.origin;

  useEffect(() => {
    let active = true;

    const loadMenu = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/menu`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Unable to load menu.");
        }

        if (active) {
          setFoods(data.all || []);
        }
      } catch (_error) {
        if (active) {
          setFoods([
            { id: 1, name: "Pizza", price: 299, image: "images/margherita-pizza.svg" },
            { id: 2, name: "Burger", price: 149, image: "images/burger.png" },
            { id: 3, name: "Biryani", price: 199, image: "images/biryani.svg" }
          ]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadMenu();

    return () => {
      active = false;
    };
  }, [API_BASE]);

  const getImageUrl = (imagePath) => {
    const value = String(imagePath || "").replace(/^\/+/, "");
    return value || "images/Online_Shoping_29.jpg";
  };

  if (loading) {
    return <div style={{ padding: "20px" }}>Loading menu...</div>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2>Menu</h2>
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
      {foods.map(food => (
        <div
          key={food.id}
          style={{
            width: "220px",
            padding: "16px",
            borderRadius: "16px",
            background: "#fffdf7",
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.08)",
            textAlign: "center"
          }}
        >
          <img
            src={getImageUrl(food.image)}
            alt={food.name}
            onError={(event) => {
              event.currentTarget.src = "images/Online_Shoping_29.jpg";
            }}
            style={{
              width: "100%",
              height: "140px",
              objectFit: "contain",
              marginBottom: "12px"
            }}
          />
          <h3>{food.name}</h3>
          <p>Rs. {food.price}</p>
          <button onClick={() => addToCart(food)}>Add to Cart</button>
        </div>
      ))}
      </div>
    </div>
  );
};

export default Menu;
