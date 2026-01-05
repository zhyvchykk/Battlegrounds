import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "../sass/style.scss";
// Initialize Swiper per `.game__slider-container` and wire up tabs
try {
    const sliderContainers = document.querySelectorAll('.game__slider-container');
    const tabs = document.querySelectorAll('.game__buttons-tab');
    const swiperInstances = [];

    sliderContainers.forEach((container) => {
        const swiperEl = container.querySelector('.game__slider');
        if (!swiperEl) return;

        let paginationEl = container.querySelector('.swiper-pagination');
        let nextEl = container.querySelector('.icon-right');
        let prevEl = container.querySelector('.icon-left');

        // If controls are missing in this container, create them so each swiper has its own controls
        if (!paginationEl || !nextEl || !prevEl) {
            const wrapper = document.createElement('div');
            wrapper.className = 'game__useslide';
            wrapper.innerHTML =
                '<button class="icon-left game__slider-nav"></button>' +
                '<div class="swiper-pagination"></div>' +
                '<button class="icon-right game__slider-nav"></button>';
            // append after the .swiper element
            container.appendChild(wrapper);
            paginationEl = wrapper.querySelector('.swiper-pagination');
            nextEl = wrapper.querySelector('.icon-right');
            prevEl = wrapper.querySelector('.icon-left');
        }

        const swiper = new Swiper(swiperEl, {
            modules: [Navigation, Pagination],
            slidesPerView: 1,
            spaceBetween: 20,
            observer: true,
            observeParents: true,
            pagination: {
                el: paginationEl,
                clickable: true,
            },
            navigation: {
                nextEl: nextEl,
                prevEl: prevEl,
            },
            breakpoints: {
                1200: {
                    slidesPerView: 4,
                    spaceBetween: 39,
                },
                1920: {
                    spaceBetween: 39,
                    slidesPerView: 4,
                },
            },
        });

        swiperInstances.push(swiper);
    });

    // Initial visibility: show first slider, hide others
    sliderContainers.forEach((c, i) => (c.style.display = i === 0 ? 'flex' : 'none'));

    // Tabs logic: show container and update corresponding Swiper
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            tabs.forEach((t) => t.classList.remove('game__buttons-tab_active'));
            tab.classList.add('game__buttons-tab_active');

            sliderContainers.forEach((container, i) => {
                if (i === index) {
                    container.style.display = 'flex';
                    if (swiperInstances[i]) {
                        swiperInstances[i].update();
                        swiperInstances[i].slideTo(0);
                    }
                } else {
                    container.style.display = 'none';
                }
            });
        });
    });
} catch (e) { }