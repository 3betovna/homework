const initSearchModal = () => {
    const searchWrapper = document.querySelector(".header__search");
    const searchBtn = document.querySelector('.header__actions-btn[aria-label="Search"]');
    const searchInput = document.querySelector(".header__search-input");

    if (!searchWrapper || !searchBtn || !searchInput) return;

    const STORAGE_KEY = "searchHistory";
    const productCards = document.querySelectorAll(".products__card");

    const saveQuery = (query) => {
        const clean = query.trim();
        if (!clean) return;

        let history = [];
        try {
            history = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            history = [];
        }

        const updated = [clean, ...history.filter(item => item !== clean)].slice(0, 5);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    };

    const runSearch = () => {
        const query = searchInput.value.trim();
        if (!query) return;
        saveQuery(query);

        const value = query.toLowerCase();
        const targetCard = Array.from(productCards).find(card =>
            card.textContent.toLowerCase().includes(value)
        );

        if (targetCard) {
            targetCard.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        } else {
            console.log(`Товар по запросу "${query}" не найден`);
        }
    };

    const closeSearch = () => {
        searchWrapper.classList.remove("open");
        searchInput.value = "";
    };

    searchBtn.addEventListener("click", () => {
        const isOpen = searchWrapper.classList.contains("open");

        if (!isOpen) {
            searchWrapper.classList.add("open");
            setTimeout(() => searchInput.focus(), 350);
        } else {
            runSearch();
        }
    });

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            runSearch();
        }

        if (event.key === "Escape") {
            closeSearch();
        }
    });

    document.addEventListener("click", (event) => {
        const isClickInside = event.target.closest(".header__search");

        if (!isClickInside && searchWrapper.classList.contains("open")) {
            closeSearch();
        }
    });
};

export default initSearchModal;