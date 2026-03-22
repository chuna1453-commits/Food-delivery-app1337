import React, { createContext, useState } from "react";

export const CartContext = createContext();

const CartProvider = ({ children }) => {
  const defaultDeliveryInfo = {
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pinCode: "",
    paymentMethod: "Cash on Delivery",
    deliveryTime: "30-45 mins"
  };
  const [cart, setCart] = useState([]);
  const [deliveryInfo, setDeliveryInfo] = useState(defaultDeliveryInfo);

  const addToCart = (item) => {
    const exist = cart.find(i => i.id === item.id);
    if (exist) {
      setCart(
        cart.map(i =>
          i.id === item.id ? { ...i, qty: i.qty + 1 } : i
        )
      );
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const increaseQty = (id) => {
    setCart(cart.map(i =>
      i.id === id ? { ...i, qty: i.qty + 1 } : i
    ));
  };

  const decreaseQty = (id) => {
    setCart(
      cart
        .map(i =>
          i.id === id ? { ...i, qty: i.qty - 1 } : i
        )
        .filter(i => i.qty > 0)
    );
  };

  const removeItem = (id) => {
    setCart(cart.filter(i => i.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const resetDeliveryInfo = () => {
    setDeliveryInfo(defaultDeliveryInfo);
  };

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.qty,
    0
  );
  const cartCount = cart.reduce((total, item) => total + item.qty, 0);
  const deliveryFee = cart.length ? 40 : 0;
  const grandTotal = totalPrice + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        increaseQty,
        decreaseQty,
        removeItem,
        clearCart,
        resetDeliveryInfo,
        totalPrice,
        cartCount,
        deliveryFee,
        grandTotal,
        deliveryInfo,
        setDeliveryInfo
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartProvider;
