const initSubscribe = () => {
    const tagsContainer = document.querySelector(".subscribe__tags");
    const searchInput = document.querySelector(".subscribe__search-input");

    if (!tagsContainer || !searchInput) return;

    tagsContainer.addEventListener("click", (event) => {
        const tagBtn = event.target.closest(".subscribe__tag-btn");
        if (!tagBtn) return;

        const tagText = tagBtn.dataset.tag || tagBtn.textContent.trim();

        searchInput.value = tagText;

        searchInput.focus();
        searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
};

export default initSubscribe;