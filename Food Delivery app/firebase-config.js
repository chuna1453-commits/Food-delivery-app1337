(function () {
    function createFallbackApi(state) {
        return {
            app: null,
            db: null,
            state,
            async saveOrder() {
                return null;
            },
            async getOrder() {
                return null;
            },
            async saveSupportTicket() {
                return null;
            },
        };
    }

    if (!window.firebase) {
        console.warn("Firebase SDK not loaded.");
        window.FoodyFirebase = createFallbackApi("local");
        return;
    }

    const firebaseConfig = {
        apiKey: "AIzaSyBO8-7UooSCEBhTc2SmZTmsC7IdHnIBI38EY",
        authDomain: "food-delivery-app-2bc0c.firebaseapp.com",
        projectId: "food-delivery-app-2bc0c",
    };

    try {
        const app = firebase.apps.length
            ? firebase.app()
            : firebase.initializeApp(firebaseConfig);
        const db = typeof firebase.firestore === "function" ? firebase.firestore() : null;

        async function saveOrder(order) {
            if (!db || !order?.order_id) return null;

            const payload = {
                ...order,
                updatedAt: new Date().toISOString(),
                source: "web-app",
            };

            await db.collection("orders").doc(String(order.order_id)).set(payload, { merge: true });
            return payload;
        }

        async function getOrder(orderId) {
            if (!db || !orderId) return null;
            const snapshot = await db.collection("orders").doc(String(orderId)).get();
            return snapshot.exists ? snapshot.data() : null;
        }

        async function saveSupportTicket(ticket) {
            if (!db || !ticket?.ticket_id) return null;

            const payload = {
                ...ticket,
                updatedAt: new Date().toISOString(),
                source: "web-app",
            };

            await db.collection("support_tickets").doc(String(ticket.ticket_id)).set(payload, { merge: true });
            return payload;
        }

        window.FoodyFirebase = {
            app,
            db,
            state: db ? "firebase" : "local",
            saveOrder,
            getOrder,
            saveSupportTicket,
        };
    } catch (error) {
        console.warn("Firebase initialization failed. Continuing with local auth.", error);
        window.FoodyFirebase = createFallbackApi("local");
    }
})();
