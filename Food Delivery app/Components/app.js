import React from "react";
import { BrowserRouter as Router, Redirect, Route, Switch } from "react-router-dom";
import CartProvider from "./cart";
import Menu from "./Menu";
import Cart from "./cartpage";
import NavBar from "./NavBar";
import AboutPage from "./AboutPage";
import LoginPage from "./LoginPage";
import SignupPage from "./SignupPage";
import OrderPage from "./OrderPage";
import PaymentStepPage from "./PaymentStepPage";
import DeliveryTimePage from "./DeliveryTimePage";
import OrderSuccessPage from "./OrderSuccessPage";

const MenuPage = () => {
  return (
    <div style={{ minHeight: "100vh", background: "#fcf1cc" }}>
      <NavBar />
      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "30px 20px 50px" }}>
        <Menu />
        <Cart />
      </main>
    </div>
  );
};

const App = () => {
  return (
    <CartProvider>
      <Router>
        <Switch>
          <Route exact path="/menu" component={MenuPage} />
          <Route exact path="/about" component={AboutPage} />
          <Route exact path="/login" component={LoginPage} />
          <Route exact path="/signup" component={SignupPage} />
          <Route exact path="/order" component={OrderPage} />
          <Route exact path="/payment" component={PaymentStepPage} />
          <Route exact path="/delivery-time" component={DeliveryTimePage} />
          <Route exact path="/order-success" component={OrderSuccessPage} />
          <Redirect to="/menu" />
        </Switch>
      </Router>
    </CartProvider>
  );
};

export default App;
