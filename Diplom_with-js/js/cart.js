const initCart = () => {
    const cartBtn = document.querySelector('.header__actions-btn[aria-label="Cart"]');
    const cartCount = document.querySelector(".header__cart-count");
    const productsGrid = document.querySelector(".products__grid");

    const modal = document.querySelector(".cart-modal");
    const listEl = document.querySelector(".cart-modal__list");
    const emptyEl = document.querySelector(".cart-modal__empty");
    const footerEl = document.querySelector(".cart-modal__footer");
    const totalEl = document.querySelector(".cart-modal__total-sum");
    const cartView = document.querySelector("[data-cart-view]");
    const checkoutForm = document.querySelector("[data-checkout-form]");
    const checkoutBtn = document.querySelector(".cart-modal__checkout");
    const backBtn = document.querySelector("[data-cart-back]");

    if (!cartBtn || !cartCount || !productsGrid || !modal) return;

    const STORAGE_KEY = "cart";
    const CUSTOMER_KEY = "customerData";

    const getCart = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    };

    const saveCart = (cart) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    };

    const updateCounter = () => {
        const cart = getCart();
        const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalCount;
        cartCount.classList.toggle("is-empty", totalCount === 0);
    };

    const updateCardButtons = () => {
        const cart = getCart();
        const cards = document.querySelectorAll(".products__card");

        cards.forEach(card => {
            const titleEl = card.querySelector(".products__card-link");
            const button = card.querySelector(".products__card-btn");
            if (!titleEl || !button) return;

            const id = titleEl.textContent.trim().toLowerCase();
            const item = cart.find(el => el.id === id);
            const count = item ? item.quantity : 0;

            let controls = card.querySelector(".products__card-controls");

            if (!controls) {
                controls = document.createElement("div");
                controls.className = "products__card-controls";
                controls.innerHTML = `
                    <button class="products__card-control-btn" type="button" data-card-action="minus" aria-label="Decrease quantity">−</button>
                    <span class="products__card-control-qty">0</span>
                    <button class="products__card-control-btn" type="button" data-card-action="plus" aria-label="Increase quantity">+</button>
                    <button class="products__card-control-btn" type="button" data-card-action="remove" aria-label="Remove from cart">&times;</button>
                    <button class="products__card-buy-btn" type="button" data-card-action="quick-buy">Buy</button>
                `;
                button.insertAdjacentElement("afterend", controls);
            }

            const qtyEl = controls.querySelector(".products__card-control-qty");
            if (qtyEl) qtyEl.textContent = count;

            button.hidden = count > 0;
            controls.hidden = count === 0;
        });
    };

    const addToCart = (product) => {
        const cart = getCart();
        const existing = cart.find(item => item.id === product.id);

        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        saveCart(cart);
        updateCounter();
        updateCardButtons();
        renderCart();
    };

    const changeQuantity = (id, delta) => {
        let cart = getCart();
        const item = cart.find(el => el.id === id);
        if (!item) return;

        item.quantity += delta;

        if (item.quantity <= 0) {
            cart = cart.filter(el => el.id !== id);
        }

        saveCart(cart);
        updateCounter();
        updateCardButtons();
        renderCart();
    };

    const removeFromCart = (id) => {
        const cart = getCart().filter(el => el.id !== id);
        saveCart(cart);
        updateCounter();
        updateCardButtons();
        renderCart();
    };

    const renderCart = () => {
        if (!listEl) return;

        const cart = getCart();
        listEl.innerHTML = "";

        if (cart.length === 0) {
            if (emptyEl) emptyEl.hidden = false;
            if (footerEl) footerEl.hidden = true;
            return;
        }

        if (emptyEl) emptyEl.hidden = true;
        if (footerEl) footerEl.hidden = false;

        let totalSum = 0;

        cart.forEach(item => {
            totalSum += item.price * item.quantity;

            const li = document.createElement("li");
            li.className = "cart-item";
            li.innerHTML = `
                <div class="cart-item__info">
                    <span class="cart-item__title">${item.title}</span>
                    <span class="cart-item__price">$${item.price.toFixed(2)}</span>
                </div>
                <div class="cart-item__controls">
                    <button class="cart-item__btn" type="button" data-action="minus">−</button>
                    <span class="cart-item__qty">${item.quantity}</span>
                    <button class="cart-item__btn" type="button" data-action="plus">+</button>
                    <button class="cart-item__remove" type="button" data-action="remove" aria-label="Remove item">&times;</button>
                </div>
            `;

            li.dataset.id = item.id;

            li.querySelector('[data-action="minus"]').addEventListener("click", () => changeQuantity(item.id, -1));
            li.querySelector('[data-action="plus"]').addEventListener("click", () => changeQuantity(item.id, 1));
            li.querySelector('[data-action="remove"]').addEventListener("click", () => removeFromCart(item.id));

            listEl.append(li);
        });

        if (totalEl) {
            totalEl.textContent = `$ ${totalSum.toFixed(2)} USD`;
        }
    };

    const openModal = () => {
        modal.classList.add("active");
        document.body.classList.add("page__body--no-scroll");

        if (cartView) cartView.hidden = false;
        if (checkoutForm) checkoutForm.hidden = true;

        renderCart();
    };

    const closeModal = () => {
        modal.classList.remove("active");
        document.body.classList.remove("page__body--no-scroll");
    };

    cartBtn.addEventListener("click", openModal);

    modal.querySelectorAll("[data-cart-close]").forEach(el => {
        el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal.classList.contains("active")) {
            closeModal();
        }
    });

    productsGrid.addEventListener("click", (event) => {
        const card = event.target.closest(".products__card");
        if (!card) return;

        const titleEl = card.querySelector(".products__card-link");
        const priceEl = card.querySelector(".products__card-price");
        if (!titleEl || !priceEl) return;

        const productId = titleEl.textContent.trim().toLowerCase();

        if (event.target.closest(".products__card-btn")) {
            const product = {
                id: productId,
                title: titleEl.textContent.trim(),
                price: Number(priceEl.value),
            };
            addToCart(product);
            return;
        }

        const controlBtn = event.target.closest("[data-card-action]");
        if (controlBtn) {
            const action = controlBtn.dataset.cardAction;

            if (action === "plus") {
                changeQuantity(productId, 1);
            } else if (action === "minus") {
                changeQuantity(productId, -1);
            } else if (action === "remove") {
                removeFromCart(productId);
            } else if (action === "quick-buy") {
                const cart = getCart();
                const exists = cart.some(el => el.id === productId);

                if (!exists) {
                    const product = {
                        id: productId,
                        title: titleEl.textContent.trim(),
                        price: Number(priceEl.value),
                    };
                    addToCart(product);
                }

                openModal();
            }
        }
    });

    if (checkoutBtn && cartView && checkoutForm) {
        checkoutBtn.addEventListener("click", () => {
            const cart = getCart();
            if (cart.length === 0) return;

            cartView.hidden = true;
            checkoutForm.hidden = false;
        });
    }

    if (backBtn) {
        backBtn.addEventListener("click", () => {
            closeModal();
        });
    }

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const customer = {
                name: checkoutForm.name.value.trim(),
                phone: checkoutForm.phone.value.trim(),
                email: checkoutForm.email.value.trim(),
            };

            localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));

            saveCart([]);
            updateCounter();
            updateCardButtons();
            renderCart();

            checkoutForm.reset();
            closeModal();
            alert("Thank you! Your order has been placed. We will contact you shortly.");
        });
    }

    updateCounter();
    updateCardButtons();
};

export default initCart;