from __future__ import annotations

import json
import os
import re
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from flask import Flask, jsonify, request, send_from_directory

APP_DIR = Path(__file__).resolve().parent
DATA_DIR = APP_DIR / "data"
ORDERS_FILE = DATA_DIR / "orders.json"
SUPPORT_FILE = DATA_DIR / "support_tickets.json"

IST = timezone(timedelta(hours=5, minutes=30))

MENU_ITEMS = [
    {"id": "veg-001", "name": "Paneer Butter Masala", "category": "north-indian", "type": "veg", "price": 289, "image": "images/paneer-butter-masala.webp", "description": "Creamy paneer curry with rich tomato gravy."},
    {"id": "veg-002", "name": "Masala Dosa", "category": "south-indian", "type": "veg", "price": 149, "image": "images/masaladosa - Copy.jpg", "description": "Crispy dosa with potato masala and coconut chutney."},
    {"id": "veg-003", "name": "Kadai Paneer", "category": "north-indian", "type": "veg", "price": 279, "image": "images/Paneer-kathi-Roll-Featured-1.jpg", "description": "Paneer cubes tossed in spicy kadai masala."},
    {"id": "veg-004", "name": "Veg Dum Biryani", "category": "rice", "type": "veg", "price": 239, "image": "images/aromatic.jpg", "description": "Aromatic rice with saffron, herbs, and vegetables."},
    {"id": "veg-005", "name": "Tandoori Veg Platter", "category": "tandoor", "type": "veg", "price": 259, "image": "images/Falafel-Bowl-50.jpg", "description": "Char-grilled veggies and tikka in Indian spices."},
    {"id": "veg-006", "name": "Delhi Street Chaat", "category": "street-food", "type": "veg", "price": 169, "image": "images/salad.jpg", "description": "Tangy and crunchy Indian street style chaat."},
    {"id": "veg-007", "name": "Aloo Tikki Burger", "category": "street-food", "type": "veg", "price": 189, "image": "images/gril sandwich.jpg", "description": "Indian style aloo tikki burger with chutneys."},
    {"id": "veg-008", "name": "Cheese Kulcha Wrap", "category": "wraps", "type": "veg", "price": 219, "image": "images/margherita-pizza-recipe.jpg", "description": "Soft wrap loaded with paneer and masala cheese."},
    {"id": "nonveg-001", "name": "Butter Chicken", "category": "north-indian", "type": "nonveg", "price": 349, "image": "images/butter-chicken-recipe-500x500.jpg", "description": "Tender chicken in creamy tomato sauce."},
    {"id": "nonveg-002", "name": "Chicken Dum Biryani", "category": "rice", "type": "nonveg", "price": 339, "image": "images/aromatic.jpg", "description": "Hyderabadi dum biryani with juicy chicken pieces."},
    {"id": "nonveg-003", "name": "Goan Fish Curry", "category": "coastal", "type": "nonveg", "price": 329, "image": "images/goan fisg.jpeg", "description": "Tangy coconut fish curry with coastal spices."},
    {"id": "nonveg-004", "name": "Tandoori Chicken", "category": "tandoor", "type": "nonveg", "price": 369, "image": "images/Tandoori-Chicken-Recipe.jpg", "description": "Clay oven roasted chicken marinated with spices."},
    {"id": "nonveg-005", "name": "Chicken Kathi Roll", "category": "rolls", "type": "nonveg", "price": 249, "image": "images/chicken-kathi-roll.jpg", "description": "Kolkata style chicken roll with onions and sauces."},
    {"id": "nonveg-006", "name": "Mughlai Chicken Burger", "category": "fusion", "type": "nonveg", "price": 259, "image": "images/burger.png", "description": "Indian spiced chicken patty with mint mayo."},
    {"id": "nonveg-007", "name": "Chicken Masala Noodles", "category": "indo-chinese", "type": "nonveg", "price": 299, "image": "images/chicken-noodles.jpg", "description": "Indo-Chinese noodles tossed with chicken masala."},
    {"id": "nonveg-008", "name": "Chicken Tikka Pizza", "category": "fusion", "type": "nonveg", "price": 389, "image": "images/chicekn pizza.jpg", "description": "Pizza topped with smoky chicken tikka and onions."},
]

PAYMENT_METHODS = ["UPI", "Card"]
STATUS_STEPS = ["Order Placed", "Preparing", "Out for Delivery", "Delivered"]
PHONE_PATTERN = re.compile(r"^\d{10}$")
UPI_PATTERN = re.compile(r"^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$")

app = Flask(__name__, static_folder=str(APP_DIR), static_url_path="")


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


def _init_storage() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not ORDERS_FILE.exists():
        ORDERS_FILE.write_text("[]", encoding="utf-8")
    if not SUPPORT_FILE.exists():
        SUPPORT_FILE.write_text("[]", encoding="utf-8")


def _read_json(path: Path) -> list[dict[str, Any]]:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return []


def _write_json(path: Path, payload: list[dict[str, Any]]) -> None:
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def _menu_map() -> dict[str, dict[str, Any]]:
    return {item["id"]: item for item in MENU_ITEMS}


def _serialize_menu_item(item: dict[str, Any]) -> dict[str, Any]:
    payload = dict(item)
    image_path = str(item.get("image", "")).lstrip("/")
    payload["image_url"] = request.host_url.rstrip("/") + "/" + image_path
    return payload


def _safe_int(value: Any) -> int:
    try:
        return int(value)
    except Exception:
        return 0


def _calculate_status(created_at: str) -> dict[str, Any]:
    created = datetime.fromisoformat(created_at)
    elapsed = datetime.now(IST) - created
    if elapsed < timedelta(minutes=10):
        current = 0
    elif elapsed < timedelta(minutes=25):
        current = 1
    elif elapsed < timedelta(minutes=45):
        current = 2
    else:
        current = 3

    steps = []
    for idx, step in enumerate(STATUS_STEPS):
        steps.append(
            {
                "name": step,
                "done": idx <= current,
                "current": idx == current,
            }
        )

    return {"current_status": STATUS_STEPS[current], "steps": steps}


def _generate_order_id(existing_ids: set[str]) -> str:
    while True:
        value = f"FD{uuid.uuid4().int % 100000:05d}"
        if value not in existing_ids:
            return value


_init_storage()


@app.get("/")
def home() -> Any:
    return send_from_directory(APP_DIR, "index.html")


@app.get("/<path:path>")
def static_files(path: str) -> Any:
    return send_from_directory(APP_DIR, path)


@app.get("/api/menu")
def get_menu() -> Any:
    all_items = [_serialize_menu_item(item) for item in MENU_ITEMS]
    veg = [item for item in all_items if item["type"] == "veg"]
    nonveg = [item for item in all_items if item["type"] == "nonveg"]
    return jsonify({"veg": veg, "nonveg": nonveg, "all": all_items})


@app.get("/api/payment-methods")
def get_payment_methods() -> Any:
    return jsonify({"methods": PAYMENT_METHODS})


@app.get("/health")
def health() -> Any:
    return jsonify({"status": "ok"}), 200


@app.post("/api/orders")
def create_order() -> Any:
    body = request.get_json(silent=True) or {}
    customer_name = str(body.get("customer_name", "")).strip()
    phone = str(body.get("phone", "")).strip()
    address = str(body.get("address", "")).strip()
    items = body.get("items") or []

    if not customer_name or not phone or not address:
        return jsonify({"error": "customer_name, phone, and address are required."}), 400
    if not PHONE_PATTERN.fullmatch(phone):
        return jsonify({"error": "Phone must be a valid 10-digit number."}), 400
    if not isinstance(items, list) or not items:
        return jsonify({"error": "At least one item is required."}), 400

    menu = _menu_map()
    normalized_items = []
    subtotal = 0
    for item in items:
        item_id = str(item.get("id", "")).strip()
        qty = _safe_int(item.get("quantity", 0))
        if item_id not in menu or qty < 1:
            return jsonify({"error": "Invalid item in cart."}), 400
        menu_item = menu[item_id]
        line_total = menu_item["price"] * qty
        subtotal += line_total
        normalized_items.append(
            {
                "id": menu_item["id"],
                "name": menu_item["name"],
                "price": menu_item["price"],
                "quantity": qty,
                "line_total": line_total,
                "type": menu_item["type"],
            }
        )

    delivery_fee = 40
    total = subtotal + delivery_fee
    orders = _read_json(ORDERS_FILE)
    existing_ids = {str(order.get("order_id", "")) for order in orders}
    order_id = _generate_order_id(existing_ids)
    now = datetime.now(IST).isoformat()
    order = {
        "order_id": order_id,
        "created_at": now,
        "customer_name": customer_name,
        "phone": phone,
        "address": address,
        "payment_method": None,
        "payment_status": "Pending",
        "items": normalized_items,
        "subtotal": subtotal,
        "delivery_fee": delivery_fee,
        "total": total,
    }

    orders.append(order)
    _write_json(ORDERS_FILE, orders)

    status = _calculate_status(now)
    return jsonify(
        {
            "message": "Order placed successfully. Complete payment to confirm.",
            "order": order,
            "tracking": status,
        }
    ), 201


@app.post("/api/orders/<order_id>/payment")
def pay_order(order_id: str) -> Any:
    body = request.get_json(silent=True) or {}
    method = str(body.get("method", "")).strip()
    if method not in PAYMENT_METHODS:
        return jsonify({"error": "Invalid payment method. Use UPI or Card."}), 400

    upi_id = str(body.get("upi_id", "")).strip()
    card_holder = str(body.get("card_holder", "")).strip()
    card_number = str(body.get("card_number", "")).strip().replace(" ", "")

    if method == "UPI":
        if not upi_id or not UPI_PATTERN.fullmatch(upi_id):
            return jsonify({"error": "Valid UPI ID is required for UPI payment."}), 400
        payment_info = {"upi_id": upi_id}
    else:
        if len(card_number) < 12 or not card_number.isdigit() or not card_holder:
            return jsonify({"error": "Valid card details are required for Card payment."}), 400
        payment_info = {"card_holder": card_holder, "card_last4": card_number[-4:]}

    orders = _read_json(ORDERS_FILE)
    order = next((o for o in orders if o.get("order_id") == order_id), None)
    if not order:
        return jsonify({"error": "Order not found."}), 404
    if order.get("payment_status") == "Paid":
        return jsonify({"error": "Payment is already completed for this order."}), 400

    order["payment_method"] = method
    order["payment_status"] = "Paid"
    order["payment_at"] = datetime.now(IST).isoformat()
    order["payment_info"] = payment_info
    _write_json(ORDERS_FILE, orders)

    return jsonify({"message": "Payment successful.", "order": order}), 200


@app.get("/api/orders/<order_id>")
def track_order(order_id: str) -> Any:
    orders = _read_json(ORDERS_FILE)
    order = next((o for o in orders if o.get("order_id") == order_id), None)
    if not order:
        return jsonify({"error": "Order not found."}), 404
    status = _calculate_status(order["created_at"])
    return jsonify({"order": order, "tracking": status})


@app.post("/api/support")
def create_support_ticket() -> Any:
    body = request.get_json(silent=True) or {}
    name = str(body.get("name", "")).strip()
    email = str(body.get("email", "")).strip()
    message = str(body.get("message", "")).strip()
    order_id = str(body.get("order_id", "")).strip()

    if not name or not email or not message:
        return jsonify({"error": "name, email, and message are required."}), 400

    ticket_id = f"SUP-{uuid.uuid4().hex[:7].upper()}"
    ticket = {
        "ticket_id": ticket_id,
        "created_at": datetime.now(IST).isoformat(),
        "name": name,
        "email": email,
        "order_id": order_id,
        "message": message,
        "status": "Open",
    }
    tickets = _read_json(SUPPORT_FILE)
    tickets.append(ticket)
    _write_json(SUPPORT_FILE, tickets)

    return jsonify({"message": "Support ticket created.", "ticket": ticket}), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
