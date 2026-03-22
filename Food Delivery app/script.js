const API_BASE =
    window.location.protocol === "file:" || !window.location.host
        ? "http://127.0.0.1:5000"
        : "";
const DELIVERY_FEE = 40;
const CART_STORAGE_KEY = "foody_cart_v1";
const ORDER_STORAGE_KEY = "foody_last_order_v1";
const DEFAULT_MENU_IMAGE = "images/Online_Shoping_29.jpg";

let allMenuItems = [];
let cart = loadCart();
let activeTrackingTimer = null;

function getFirebaseBridge() {
    return window.FoodyFirebase || null;
}

function byId(id) {
    return document.getElementById(id);
}

function getCurrentPage() {
    const path = window.location.pathname.toLowerCase();
    return path.substring(path.lastIndexOf("/") + 1) || "index.html";
}

function isAuthPage() {
    return window.location.pathname.toLowerCase().includes("/auth/");
}

function withBasePath(path) {
    if (!path) return path;
    if (/^(?:[a-z]+:|#|\/)/i.test(path)) return path;
    return isAuthPage() ? `../${path}` : path;
}

function formatPrice(value) {
    return `Rs. ${Number(value || 0)}`;
}

function safeParse(value, fallback) {
    try {
        return JSON.parse(value);
    } catch (error) {
        return fallback;
    }
}

function getTrackingSnapshot(createdAt) {
    const steps = ["Order Placed", "Preparing", "Out for Delivery", "Delivered"];
    const created = createdAt ? new Date(createdAt) : new Date();
    const elapsedMinutes = Math.max(0, (Date.now() - created.getTime()) / 60000);
    let currentIndex = 0;

    if (elapsedMinutes >= 45) {
        currentIndex = 3;
    } else if (elapsedMinutes >= 25) {
        currentIndex = 2;
    } else if (elapsedMinutes >= 10) {
        currentIndex = 1;
    }

    return {
        current_status: steps[currentIndex],
        steps: steps.map((step, index) => ({
            name: step,
            done: index <= currentIndex,
            current: index === currentIndex,
        })),
    };
}

async function syncOrderToFirebase(order) {
    const firebaseBridge = getFirebaseBridge();
    if (!firebaseBridge?.saveOrder || !order) return;

    try {
        await firebaseBridge.saveOrder(order);
    } catch (error) {
        console.warn("Order sync to Firebase failed.", error);
    }
}

async function syncSupportToFirebase(ticket) {
    const firebaseBridge = getFirebaseBridge();
    if (!firebaseBridge?.saveSupportTicket || !ticket) return;

    try {
        await firebaseBridge.saveSupportTicket(ticket);
    } catch (error) {
        console.warn("Support ticket sync to Firebase failed.", error);
    }
}

function loadCart() {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = safeParse(raw, {});
    if (!parsed || typeof parsed !== "object") return {};
    return parsed;
}

function resolveMenuImageUrl(item) {
    const imagePath = String(item?.image || "").trim().replace(/^\/+/, "");
    if (!imagePath) return DEFAULT_MENU_IMAGE;
    return imagePath;
}

function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function clearCart() {
    cart = {};
    saveCart();
    updateCartBadge();
    renderCart();
}

function getCartCount() {
    return Object.values(cart).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}

function updateCartBadge() {
    const badges = document.querySelectorAll(".cart-value");
    const count = getCartCount();
    badges.forEach((badge) => {
        badge.textContent = String(count);
    });
}

function setCartLinks() {
    const links = document.querySelectorAll(".cart-icon");
    links.forEach((link) => {
        link.setAttribute("href", withBasePath("menu.html#checkout"));
    });
}

function toast(message, type = "info") {
    let container = byId("toastContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.className = "toast-container";
        document.body.appendChild(container);
    }
    const item = document.createElement("div");
    item.className = `toast toast-${type}`;
    item.textContent = message;
    container.appendChild(item);
    setTimeout(() => {
        item.classList.add("hide");
        setTimeout(() => item.remove(), 250);
    }, 2600);
}

function setButtonState(button, label, disabled) {
    if (!button) return;
    if (!button.dataset.defaultLabel) {
        button.dataset.defaultLabel = button.innerHTML;
    }
    button.textContent = disabled ? label : "";
    if (!disabled) {
        button.innerHTML = button.dataset.defaultLabel;
    }
    button.disabled = disabled;
}

function getCurrentUrl() {
    return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function syncAuthAction() {
    const auth = window.FoodyAuth;
    const session = auth?.getSession?.();
    const buttons = document.querySelectorAll(".desktop-action > .btn:not(.auth-btn)");

    buttons.forEach((button) => {
        if (!(button instanceof HTMLAnchorElement)) return;

        if (session) {
            const firstName = String(session.name || "Account").trim().split(/\s+/)[0] || "Account";
            button.innerHTML = `${firstName} &nbsp; <i class="fa-solid fa-right-from-bracket"></i>`;
            button.setAttribute("href", "#");
            button.onclick = (event) => {
                event.preventDefault();
                auth.logout();
                toast("Logged out successfully.", "success");
                syncAuthAction();
            };
            return;
        }

        button.innerHTML = 'Login &nbsp; <i class="fa-solid fa-arrow-right-to-bracket"></i>';
        button.setAttribute("href", "#");
        button.onclick = (event) => {
            event.preventDefault();
            openLogin();
        };
    });
}

function openLogin() {
    const modal = byId("loginModal");
    if (modal) modal.style.display = "block";
}

function closeLogin() {
    const modal = byId("loginModal");
    if (modal) modal.style.display = "none";
}

function openSignUp() {
    const modal = byId("signupModal");
    if (modal) modal.style.display = "block";
}

function closeSignUp() {
    const modal = byId("signupModal");
    if (modal) modal.style.display = "none";
}

function switchToSignup() {
    closeLogin();
    openSignUp();
}

function switchToLogin() {
    closeSignUp();
    openLogin();
}

window.onclick = function (event) {
    const loginModal = byId("loginModal");
    const signupModal = byId("signupModal");
    if (event.target === loginModal) closeLogin();
    if (event.target === signupModal) closeSignUp();
};

function setupAuthForms() {
    const loginForm = byId("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const inputs = loginForm.querySelectorAll("input");
            const email = inputs[0]?.value.trim() || "";
            const password = inputs[1]?.value || "";
            const submitButton = loginForm.querySelector('button[type="submit"]');

            if (!window.FoodyAuth) {
                toast("Login is unavailable right now.", "error");
                return;
            }

            try {
                setButtonState(submitButton, "Logging in...", true);
                await window.FoodyAuth.login(email, password);
                toast("Login successful.", "success");
                closeLogin();
                loginForm.reset();
                syncAuthAction();
                window.location.href = getCurrentUrl();
            } catch (error) {
                toast(error instanceof Error ? error.message : "Login failed.", "error");
            } finally {
                setButtonState(submitButton, "Logging in...", false);
            }
        });
    }

    const signupForm = byId("signupForm");
    if (signupForm) {
        signupForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const inputs = signupForm.querySelectorAll("input");
            const fullName = inputs[0]?.value.trim() || "";
            const email = inputs[1]?.value.trim() || "";
            const password = inputs[2]?.value || "";
            const confirm = inputs[3]?.value || "";
            const submitButton = signupForm.querySelector('button[type="submit"]');

            if (password !== confirm) {
                toast("Passwords do not match.", "error");
                return;
            }

            if (!window.FoodyAuth) {
                toast("Signup is unavailable right now.", "error");
                return;
            }

            try {
                setButtonState(submitButton, "Creating account...", true);
                const user = await window.FoodyAuth.register({
                    name: fullName,
                    email,
                    password,
                });
                await window.FoodyAuth.login(user.email, password);
                toast("Signup successful.", "success");
                closeSignUp();
                signupForm.reset();
                syncAuthAction();
                window.location.href = getCurrentUrl();
            } catch (error) {
                toast(error instanceof Error ? error.message : "Signup failed.", "error");
            } finally {
                setButtonState(submitButton, "Creating account...", false);
            }
        });
    }
}

function setupContactForm() {
    const contactForm = byId("contactForm");
    if (!contactForm) return;
    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        toast("Thanks. Your message was submitted.", "success");
        contactForm.reset();
    });
}

function getActiveFilter() {
    const active = document.querySelector(".menu-filter.active-filter");
    return active ? active.dataset.filter : "all";
}

function getCartQuantity(itemId) {
    return cart[itemId] ? Number(cart[itemId].quantity || 0) : 0;
}

function addToCart(itemId) {
    const item = allMenuItems.find((entry) => entry.id === itemId);
    if (!item) return;
    if (!cart[itemId]) {
        cart[itemId] = {
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            type: item.type,
            quantity: 0,
        };
    }
    cart[itemId].quantity += 1;
    saveCart();
    updateCartBadge();
    renderMenuCards(getActiveFilter());
    renderCart();
}

function decreaseFromCart(itemId) {
    if (!cart[itemId]) return;
    cart[itemId].quantity -= 1;
    if (cart[itemId].quantity <= 0) {
        delete cart[itemId];
    }
    saveCart();
    updateCartBadge();
    renderMenuCards(getActiveFilter());
    renderCart();
}

function removeCartItem(itemId) {
    if (!cart[itemId]) return;
    delete cart[itemId];
    saveCart();
    updateCartBadge();
    renderMenuCards(getActiveFilter());
    renderCart();
}

function renderMenuCards(filterName = "all") {
    const container = byId("menuCards");
    if (!container) return;
    container.innerHTML = "";
    const filtered = allMenuItems.filter((item) => filterName === "all" || item.type === filterName);

    filtered.forEach((item) => {
        const qty = getCartQuantity(item.id);
        const imageSrc = resolveMenuImageUrl(item);
        const card = document.createElement("article");
        card.className = "menu-card";
        card.innerHTML = `
            <div class="badge ${item.type === "veg" ? "veg" : "nonveg"}">${item.type === "veg" ? "Veg" : "Non-Veg"}</div>
            <div class="menu-image">
                <img
                    class="food-item-image"
                    src="${imageSrc}"
                    alt="${item.name}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='${DEFAULT_MENU_IMAGE}'"
                >
            </div>
            <h3>${item.name}</h3>
            <p>${item.description}</p>
            <div class="menu-footer">
                <span class="price">${formatPrice(item.price)}</span>
                <button class="btn btn-add-cart" data-action="add" data-id="${item.id}">Add to Cart</button>
            </div>
            <div class="qty-box menu-qty-box">
                <button class="qty-btn" data-action="minus" data-id="${item.id}">-</button>
                <span class="qty-count">${qty}</span>
                <button class="qty-btn" data-action="plus" data-id="${item.id}">+</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function getCartTotals() {
    const rows = Object.values(cart);
    const subtotal = rows.reduce((sum, row) => sum + Number(row.price || 0) * Number(row.quantity || 0), 0);
    return {
        subtotal,
        delivery: DELIVERY_FEE,
        total: subtotal + DELIVERY_FEE,
    };
}

function renderCart() {
    const cartItems = byId("cartItems");
    const subtotalValue = byId("subtotalValue");
    const totalValue = byId("totalValue");
    if (!cartItems || !subtotalValue || !totalValue) return;

    const rows = Object.values(cart);
    if (!rows.length) {
        cartItems.innerHTML = "<p>No items in cart.</p>";
        subtotalValue.textContent = formatPrice(0);
        totalValue.textContent = formatPrice(DELIVERY_FEE);
        return;
    }

    cartItems.innerHTML = rows
        .map((row) => {
            const lineTotal = Number(row.price) * Number(row.quantity);
            return `
                <div class="cart-row">
                    <div>
                        <strong>${row.name}</strong>
                        <div class="cart-item-actions">
                            <button class="mini-btn" data-cart-action="minus" data-id="${row.id}">-</button>
                            <span>${row.quantity}</span>
                            <button class="mini-btn" data-cart-action="plus" data-id="${row.id}">+</button>
                            <button class="mini-btn remove-btn" data-cart-action="remove" data-id="${row.id}">Remove</button>
                        </div>
                    </div>
                    <span>${formatPrice(lineTotal)}</span>
                </div>
            `;
        })
        .join("");

    const totals = getCartTotals();
    subtotalValue.textContent = formatPrice(totals.subtotal);
    totalValue.textContent = formatPrice(totals.total);
}

async function loadMenu() {
    const menuCards = byId("menuCards");
    if (!menuCards) return;
    try {
        const response = await fetch(`${API_BASE}/api/menu`);
        const data = await response.json();
        allMenuItems = data.all || [];
        renderMenuCards("all");
    } catch (error) {
        menuCards.innerHTML = "<p>Menu unavailable. Start backend using: python app.py</p>";
    }
}

function setupMenuEvents() {
    const tabs = document.querySelectorAll(".menu-filter");
    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            tabs.forEach((item) => item.classList.remove("active-filter"));
            tab.classList.add("active-filter");
            renderMenuCards(tab.dataset.filter || "all");
        });
    });

    const cards = byId("menuCards");
    if (cards) {
        cards.addEventListener("click", (event) => {
            const target = event.target;
            if (!(target instanceof HTMLElement)) return;
            const id = target.dataset.id;
            const action = target.dataset.action;
            if (!id || !action) return;
            if (action === "add" || action === "plus") addToCart(id);
            if (action === "minus") decreaseFromCart(id);
        });
    }

    const cartItems = byId("cartItems");
    if (cartItems) {
        cartItems.addEventListener("click", (event) => {
            const target = event.target;
            if (!(target instanceof HTMLElement)) return;
            const action = target.dataset.cartAction;
            const id = target.dataset.id;
            if (!id || !action) return;
            if (action === "plus") addToCart(id);
            if (action === "minus") decreaseFromCart(id);
            if (action === "remove") removeCartItem(id);
        });
    }
}

function isValidPhone(value) {
    return /^\d{10}$/.test(value);
}

function isValidUpi(value) {
    return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(value);
}

function setupCheckoutForm() {
    const form = byId("checkoutForm");
    if (!form) return;
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const orderResult = byId("orderResult");
        if (!Object.keys(cart).length) {
            if (orderResult) orderResult.textContent = "Add items to cart first.";
            toast("Cart is empty.", "error");
            return;
        }

        const customerName = byId("customerName")?.value.trim() || "";
        const phone = byId("customerPhone")?.value.trim() || "";
        const address = byId("customerAddress")?.value.trim() || "";

        if (!customerName || !phone || !address) {
            toast("Name, phone and address are required.", "error");
            return;
        }
        if (!isValidPhone(phone)) {
            toast("Phone must be 10 digits.", "error");
            return;
        }

        const payload = {
            customer_name: customerName,
            phone,
            address,
            items: Object.values(cart).map((item) => ({ id: item.id, quantity: item.quantity })),
        };

        try {
            const response = await fetch(`${API_BASE}/api/orders`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await response.json();
            if (!response.ok) {
                const message = data.error || "Could not place order.";
                if (orderResult) orderResult.textContent = message;
                toast(message, "error");
                return;
            }

            localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(data.order));
            await syncOrderToFirebase(data.order);
            if (orderResult) {
                orderResult.innerHTML = `Order placed. Order ID: <strong>${data.order.order_id}</strong>. Redirecting to payment...`;
            }
            clearCart();
            form.reset();
            toast("Order placed successfully.", "success");
            setTimeout(() => {
                window.location.href = `payment.html?order_id=${encodeURIComponent(data.order.order_id)}`;
            }, 900);
        } catch (error) {
            if (orderResult) orderResult.textContent = "Server unavailable. Start backend using python app.py.";
            toast("Server unavailable.", "error");
        }
    });
}

function parseQuery() {
    return new URLSearchParams(window.location.search);
}

async function fetchOrder(orderId) {
    try {
        const response = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(orderId)}`);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || "Order not found.");
        }
        await syncOrderToFirebase(data.order);
        return data.order;
    } catch (apiError) {
        const firebaseBridge = getFirebaseBridge();
        if (firebaseBridge?.getOrder) {
            try {
                const order = await firebaseBridge.getOrder(orderId);
                if (order) return order;
            } catch (firebaseError) {
                console.warn("Firebase order lookup failed.", firebaseError);
            }
        }
        throw apiError instanceof Error ? apiError : new Error("Order not found.");
    }
}

async function fetchTracking(orderId) {
    try {
        const response = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(orderId)}`);
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || "Order not found.");
        }
        await syncOrderToFirebase(data.order);
        return data;
    } catch (apiError) {
        const firebaseBridge = getFirebaseBridge();
        if (firebaseBridge?.getOrder) {
            try {
                const order = await firebaseBridge.getOrder(orderId);
                if (order) {
                    return {
                        order,
                        tracking: getTrackingSnapshot(order.created_at),
                    };
                }
            } catch (firebaseError) {
                console.warn("Firebase tracking lookup failed.", firebaseError);
            }
        }
        throw apiError instanceof Error ? apiError : new Error("Order not found.");
    }
}

function setupPaymentMethodUI() {
    const methodInputs = document.querySelectorAll('input[name="paymentChoice"]');
    const upiBlock = byId("upiFields");
    const cardBlock = byId("cardFields");
    methodInputs.forEach((input) => {
        input.addEventListener("change", () => {
            const method = document.querySelector('input[name="paymentChoice"]:checked')?.value;
            if (upiBlock) upiBlock.style.display = method === "UPI" ? "block" : "none";
            if (cardBlock) cardBlock.style.display = method === "Card" ? "block" : "none";
            document.querySelectorAll(".payment-option").forEach((card) => card.classList.remove("active-method"));
            input.closest(".payment-option")?.classList.add("active-method");
        });
    });
}

function startFakeProcessing(targetEl, done) {
    let seconds = 0;
    targetEl.textContent = "Processing payment";
    const timer = setInterval(() => {
        seconds += 1;
        const dots = ".".repeat((seconds % 3) + 1);
        targetEl.textContent = `Processing payment${dots}`;
        if (seconds >= 4) {
            clearInterval(timer);
            done();
        }
    }, 700);
}

async function setupPaymentPage() {
    const paymentForm = byId("paymentPageForm");
    if (!paymentForm) return;

    const queryOrderId = parseQuery().get("order_id") || "";
    const storedOrder = safeParse(localStorage.getItem(ORDER_STORAGE_KEY), null);
    const orderId = queryOrderId || (storedOrder && storedOrder.order_id) || "";
    const info = byId("paymentPageOrderInfo");
    const result = byId("paymentPageResult");
    const orderIdEl = byId("paymentOrderId");
    const amountEl = byId("paymentAmount");
    const hiddenOrderId = byId("paymentOrderHidden");

    if (!orderId) {
        if (result) result.textContent = "Order ID missing. Place an order first.";
        return;
    }

    let order;
    try {
        order = await fetchOrder(orderId);
    } catch (error) {
        if (result) result.textContent = error.message;
        return;
    }

    if (info) info.style.display = "block";
    if (orderIdEl) orderIdEl.textContent = order.order_id;
    if (amountEl) amountEl.textContent = formatPrice(order.total);
    if (hiddenOrderId) hiddenOrderId.value = order.order_id;

    setupPaymentMethodUI();

    paymentForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const method = document.querySelector('input[name="paymentChoice"]:checked')?.value || "";
        const upiId = byId("upiId")?.value.trim() || "";
        const cardHolder = byId("cardHolder")?.value.trim() || "";
        const cardNumber = (byId("cardNumber")?.value || "").replace(/\s/g, "").trim();

        if (method === "UPI" && !isValidUpi(upiId)) {
            toast("Enter a valid UPI ID (example: name@upi).", "error");
            return;
        }
        if (method === "Card" && (!cardHolder || cardNumber.length < 12 || !/^\d+$/.test(cardNumber))) {
            toast("Enter valid card details.", "error");
            return;
        }

        if (result) result.textContent = "";
        startFakeProcessing(result, async () => {
            try {
                const payload = { method };
                if (method === "UPI") {
                    payload.upi_id = upiId;
                } else {
                    payload.card_holder = cardHolder;
                    payload.card_number = cardNumber;
                }
                const response = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(order.order_id)}/payment`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
                const data = await response.json();
                if (!response.ok) {
                    if (result) result.textContent = data.error || "Payment failed.";
                    toast(data.error || "Payment failed.", "error");
                    return;
                }
                localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(data.order));
                await syncOrderToFirebase(data.order);
                toast("Payment successful.", "success");
                window.location.href = `payment-success.html?order_id=${encodeURIComponent(data.order.order_id)}`;
            } catch (error) {
                if (result) result.textContent = "Payment service unavailable.";
                toast("Payment service unavailable.", "error");
            }
        });
    });
}

function renderTrackingSteps(container, steps, currentIndex) {
    const list = steps
        .map((step, idx) => {
            const doneClass = idx <= currentIndex ? "done-step" : "";
            const currentClass = idx === currentIndex ? "current-step" : "";
            return `<li class="${doneClass} ${currentClass}">${step}</li>`;
        })
        .join("");
    container.innerHTML = `<ol class="tracking-steps">${list}</ol>`;
}

function startTrackingSimulation(rootEl, startIndex) {
    const statusLabel = rootEl.querySelector(".sim-current-status");
    const stepContainer = rootEl.querySelector(".sim-steps");
    const steps = ["Order Placed", "Preparing", "Out for Delivery", "Delivered"];
    let currentIndex = Math.max(0, Math.min(startIndex, steps.length - 1));
    if (statusLabel) statusLabel.textContent = steps[currentIndex];
    if (stepContainer) renderTrackingSteps(stepContainer, steps, currentIndex);

    if (activeTrackingTimer) clearInterval(activeTrackingTimer);
    activeTrackingTimer = setInterval(() => {
        if (currentIndex >= steps.length - 1) {
            clearInterval(activeTrackingTimer);
            return;
        }
        currentIndex += 1;
        if (statusLabel) statusLabel.textContent = steps[currentIndex];
        if (stepContainer) renderTrackingSteps(stepContainer, steps, currentIndex);
    }, 4000);
}

function setupTrackingForm() {
    const form = byId("trackingForm");
    const result = byId("trackingResult");
    if (!form || !result) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const orderId = byId("trackingOrderId")?.value.trim() || "";
        if (!orderId) return;

        result.innerHTML = "Loading status...";
        try {
            const data = await fetchTracking(orderId);

            const currentIndex = data.tracking.steps.findIndex((step) => step.current);
            result.innerHTML = `
                <p><strong>Order ID:</strong> ${data.order.order_id}</p>
                <p><strong>Payment:</strong> ${data.order.payment_status}</p>
                <p><strong>Current Status:</strong> <span class="sim-current-status"></span></p>
                <div class="sim-steps"></div>
            `;
            startTrackingSimulation(result, currentIndex >= 0 ? currentIndex : 0);
        } catch (error) {
            result.textContent = "Tracking unavailable. Start backend.";
        }
    });
}

function setupPaymentSuccessPage() {
    const holder = byId("successOrderId");
    const tracker = byId("successTracking");
    if (!holder || !tracker) return;
    const queryOrderId = parseQuery().get("order_id") || "";
    const storedOrder = safeParse(localStorage.getItem(ORDER_STORAGE_KEY), null);
    const orderId = queryOrderId || (storedOrder && storedOrder.order_id) || "N/A";
    holder.textContent = orderId;

    tracker.innerHTML = `
        <p><strong>Current Status:</strong> <span class="sim-current-status">Order Placed</span></p>
        <div class="sim-steps"></div>
    `;
    startTrackingSimulation(tracker, 0);
}

function setupSupportForm() {
    const form = byId("supportForm");
    const result = byId("supportResult");
    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const payload = {
            name: byId("supportName")?.value.trim() || "",
            email: byId("supportEmail")?.value.trim() || "",
            order_id: byId("supportOrderId")?.value.trim() || "",
            message: byId("supportMessage")?.value.trim() || "",
        };
        try {
            const response = await fetch(`${API_BASE}/api/support`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await response.json();
            if (!response.ok) {
                if (result) result.textContent = data.error || "Support request failed.";
                toast(data.error || "Support request failed.", "error");
                return;
            }
            if (result) result.innerHTML = `Ticket created: <strong>${data.ticket.ticket_id}</strong>`;
            await syncSupportToFirebase(data.ticket);
            form.reset();
            toast("Support ticket submitted.", "success");
        } catch (error) {
            if (result) result.textContent = "Support service unavailable.";
            toast("Support service unavailable.", "error");
        }
    });
}

function setupLiveChat() {
    const chatForm = byId("liveChatForm");
    const feed = byId("chatFeed");
    const input = byId("chatInput");
    if (!chatForm || !feed || !input) return;

    const appendMessage = (who, text) => {
        const node = document.createElement("div");
        node.className = `chat-bubble ${who}`;
        node.textContent = text;
        feed.appendChild(node);
        feed.scrollTop = feed.scrollHeight;
    };

    chatForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const message = input.value.trim();
        if (!message) return;
        appendMessage("user", message);
        input.value = "";
        setTimeout(() => {
            appendMessage("bot", "Support agent: We received this. Please share your Order ID for faster help.");
        }, 600);
    });
}

function setupSupportPage() {
    setupSupportForm();
    setupLiveChat();
}

document.addEventListener("DOMContentLoaded", async () => {
    setupAuthForms();
    setupContactForm();
    setCartLinks();
    updateCartBadge();
    syncAuthAction();

    const page = getCurrentPage();
    if (page === "menu.html") {
        setupMenuEvents();
        setupCheckoutForm();
        setupTrackingForm();
        await loadMenu();
        renderCart();
    }
    if (page === "payment.html") {
        await setupPaymentPage();
    }
    if (page === "payment-success.html") {
        setupPaymentSuccessPage();
    }
    if (page === "support.html") {
        setupSupportPage();
    }
});
