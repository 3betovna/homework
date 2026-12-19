const initHeroSlider = () => {
    const slider = document.querySelector(".hero__slider");
    if (!slider) return;

    const wrapper = slider.querySelector(".swiper-wrapper");
    const originalSlides = Array.from(wrapper.querySelectorAll(".swiper-slide"));
    const prevBtn = document.querySelector(".hero__slider-btn--prev");
    const nextBtn = document.querySelector(".hero__slider-btn--next");
    const pagination = slider.querySelector(".hero__pagination");

    if (!wrapper || originalSlides.length === 0) return;

    const realCount = originalSlides.length;
    const useLoop = realCount > 1;

    let currentIndex = useLoop ? 1 : 0;
    let totalSlides = realCount;

    if (useLoop) {
        const firstClone = originalSlides[0].cloneNode(true);
        const lastClone = originalSlides[realCount - 1].cloneNode(true);

        firstClone.classList.add("swiper-slide-clone");
        lastClone.classList.add("swiper-slide-clone");

        wrapper.append(firstClone);
        wrapper.prepend(lastClone);

        totalSlides = realCount + 2;
    }

    if (pagination) {
        pagination.innerHTML = "";

        originalSlides.forEach((_, index) => {
            const bullet = document.createElement("button");
            bullet.type = "button";
            bullet.className = "swiper-pagination-bullet";
            bullet.setAttribute("aria-label", `Go to slide ${index + 1}`);

            if (index === 0) {
                bullet.classList.add("swiper-pagination-bullet-active");
            }

            bullet.addEventListener("click", () => {
                currentIndex = useLoop ? index + 1 : index;
                animateToCurrent();
            });

            pagination.append(bullet);
        });
    }

    const bullets = pagination
        ? pagination.querySelectorAll(".swiper-pagination-bullet")
        : [];

    const updateBullets = () => {
        let realIndex = currentIndex;

        if (useLoop) {
            realIndex = ((currentIndex - 1) % realCount + realCount) % realCount;
        }

        bullets.forEach((bullet, index) => {
            bullet.classList.toggle(
                "swiper-pagination-bullet-active",
                index === realIndex
            );
        });
    };

    const setTransform = (withTransition = true) => {
        wrapper.style.transition = withTransition ? "transform 0.5s ease" : "none";
        wrapper.style.transform = `translateX(-${currentIndex * 100}%)`;
        updateBullets();
    };

    const jumpWithoutTransition = (newIndex) => {
        wrapper.style.transition = "none";
        currentIndex = newIndex;
        wrapper.style.transform = `translateX(-${currentIndex * 100}%)`;
        updateBullets();

        void wrapper.offsetWidth;

        wrapper.style.transition = "transform 0.5s ease";
    };

    const animateToCurrent = () => {
        setTransform(true);
    };

    const normalizeAfterAnimation = () => {
        if (!useLoop) return;

        if (currentIndex === 0) {
            jumpWithoutTransition(realCount); 
        } else if (currentIndex === totalSlides - 1) {
            jumpWithoutTransition(1); 
        }
    };

    wrapper.addEventListener("transitionend", (event) => {
        if (event.propertyName === "transform") {
            normalizeAfterAnimation();
        }
    });

    const goToNext = () => {
        if (!useLoop) {
            currentIndex = (currentIndex + 1) % totalSlides;
            animateToCurrent();
            return;
        }

        if (currentIndex >= totalSlides - 1) {
            jumpWithoutTransition(1);
        }

        currentIndex += 1;
        animateToCurrent();
    };

    const goToPrev = () => {
        if (!useLoop) {
            currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
            animateToCurrent();
            return;
        }

        if (currentIndex <= 0) {
            jumpWithoutTransition(realCount);
        }

        currentIndex -= 1;
        animateToCurrent();
    };

    nextBtn?.addEventListener("click", goToNext);
    prevBtn?.addEventListener("click", goToPrev);

    let autoplayId = setInterval(goToNext, 5000);

    const stopAutoplay = () => clearInterval(autoplayId);
    const startAutoplay = () => {
        clearInterval(autoplayId);
        autoplayId = setInterval(goToNext, 5000);
    };

    slider.addEventListener("mouseenter", stopAutoplay);
    slider.addEventListener("mouseleave", startAutoplay);

    let isDragging = false;
    let startX = 0;
    let currentX = 0;
    const DRAG_THRESHOLD = 50;

    const onPointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;

    isDragging = true;
    slider.classList.add("is-dragging");
    startX = event.clientX;
    currentX = startX;

    stopAutoplay();
    wrapper.style.transition = "none";
    slider.setPointerCapture?.(event.pointerId);
};

const onPointerMove = (event) => {
    if (!isDragging) return;

    currentX = event.clientX;
    let deltaX = currentX - startX;

    if (useLoop) {
        const slideWidth = slider.clientWidth;

        if (slideWidth > 0) {
            let wrapped = false;

            while (deltaX <= -slideWidth) {
                currentIndex++;
                if (currentIndex >= totalSlides - 1) {
                    currentIndex = 1;
                    wrapped = true;
                }
                startX -= slideWidth;
                deltaX = currentX - startX;
            }

            while (deltaX >= slideWidth) {
                currentIndex--;
                if (currentIndex <= 0) {
                    currentIndex = realCount;
                    wrapped = true;
                }
                startX += slideWidth;
                deltaX = currentX - startX;
            }

            if (wrapped) updateBullets();
        }
    }

    wrapper.style.transform = `translateX(calc(-${currentIndex * 100}% + ${deltaX}px))`;
};

const onPointerUp = (event) => {
    if (!isDragging) return;
    isDragging = false;
    slider.classList.remove("is-dragging");

    if (slider.hasPointerCapture?.(event.pointerId)) {
        slider.releasePointerCapture(event.pointerId);
    }

    const deltaX = currentX - startX;
    wrapper.style.transition = "transform 0.5s ease";

    if (deltaX < -DRAG_THRESHOLD) {
        currentIndex += 1;
        if (useLoop && currentIndex > totalSlides - 1) {
            currentIndex = 1;
        }
    } else if (deltaX > DRAG_THRESHOLD) {
        currentIndex -= 1;
        if (useLoop && currentIndex < 0) {
            currentIndex = realCount;
        }
    }

    if (!useLoop) {
        currentIndex = Math.max(0, Math.min(totalSlides - 1, currentIndex));
    }

    setTransform(true);
    startAutoplay();
};

    slider.addEventListener("pointerdown", onPointerDown);
    slider.addEventListener("pointermove", onPointerMove);
    slider.addEventListener("pointerup", onPointerUp);
    slider.addEventListener("pointercancel", onPointerUp);

    setTransform(false);
    void wrapper.offsetWidth;
    wrapper.style.transition = "transform 0.5s ease";
};

export default initHeroSlider;