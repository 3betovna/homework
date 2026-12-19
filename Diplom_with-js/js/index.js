import HeaderFixed from "./header.js";
import BurgerMenu from "./burger.js";
import initSearchModal from "./search.js";
import initCart  from "./cart.js";
import initHeroSlider  from "./slider.js";
import initSubscribe from "./subscribe.js";


try {
const headerFixed = new HeaderFixed({
    HEADER: "header",
    HEADER_FIXED: "header--fixed",
});

new BurgerMenu(
    {
    BURGER: "burger",
    BURGER_OPEN: "burger--open",
    HEADER_MENU: "header__menu",
    HEADER_MENU_OPEN: "header__menu--open",
    lABEL: {
        OPEN: "Открыть меню",
        CLOSE: "Закрыть меню",
    },
    PAGE_BODY: "page__body",
    PAGE_BODY_NO_SCROLL: "page__body--no-scroll",
    MENU_LINK: "menu__link",
    BREAKPOINT: 768,
    MAIN: "main",
    },
    headerFixed
);

    initSearchModal();
    initCart();
    initHeroSlider();
    initSubscribe(); 
} catch (error) {
console.error(error);
}
