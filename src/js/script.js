import Swiper from 'swiper';
import { Navigation, Pagination, EffectFade, Mousewheel } from 'swiper/modules';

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

        const isMobile = window.matchMedia('(max-width: 767px)').matches;

        const swiper = new Swiper(swiperEl, {
            modules: [Navigation, Pagination, Mousewheel],
            direction: isMobile ? 'vertical' : 'horizontal',
            mousewheel: isMobile ? { forceToAxis: true, releaseOnEdges: true } : false,
            slidesPerView: 1,
            spaceBetween: isMobile ? 0 : 20,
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
                320: {
                    slidesPerView: 1,
                    spaceBetween: 20,
                },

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

    // Ensure Swiper instances switch to vertical + mousewheel on small screens
    const mq = window.matchMedia('(max-width: 767px)');
    function applySwiperDirection(isMobile) {
        swiperInstances.forEach((sw) => {
            const targetDir = isMobile ? 'vertical' : 'horizontal';
            if (sw.params.direction !== targetDir) {
                try { sw.changeDirection(targetDir); } catch (e) { }
            }

            if (isMobile) {
                try { sw.mousewheel && sw.mousewheel.enable(); } catch (e) { }
                sw.params.mousewheel = { forceToAxis: true, releaseOnEdges: true };
            } else {
                try { sw.mousewheel && sw.mousewheel.disable(); } catch (e) { }
                sw.params.mousewheel = false;
            }

            try { sw.update(); } catch (e) { }
        });
    }

    applySwiperDirection(mq.matches);
    if (mq.addEventListener) {
        mq.addEventListener('change', (ev) => applySwiperDirection(ev.matches));
    } else if (mq.addListener) {
        mq.addListener((ev) => applySwiperDirection(ev.matches));
    }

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

    // Start section background swiper (full-section background) with robust pagination
    const startBgContainer = document.querySelector('.start__bg');
    const startBgEl = startBgContainer ? startBgContainer.querySelector('.start__bg-swiper') : null;
    if (startBgEl && startBgContainer) {
        // find or create the pagination element (keeps using .swiper-pagination styles in top.scss)
        let paginationEl = startBgContainer.querySelector('.swiper-pagination');
        if (!paginationEl) {
            paginationEl = document.createElement('div');
            paginationEl.className = 'swiper-pagination';
            startBgContainer.appendChild(paginationEl);
        }

        // Render bullets with a data attribute and handle clicks manually to avoid
        // loop/index mismatches that can occur with duplicated slides.
        const startBgSwiper = new Swiper(startBgEl, {
            modules: [EffectFade, Pagination],
            loop: true,
            effect: 'fade',
            pagination: {
                el: paginationEl,
                clickable: false, // manual delegation below
                renderBullet: function (index, className) {
                    return '<span class="' + className + '" data-swiper-index="' + index + '"></span>';
                },
            },
            slidesPerView: 1,
            observer: true,
            observeParents: true,
            fadeEffect: { crossFade: true },
        });

        // Keep a delegated click to ensure looped indices navigate correctly,
        // and restart autoplay if a user interacts.
        paginationEl.addEventListener('click', (ev) => {
            const bullet = ev.target.closest('.' + startBgSwiper.params.pagination.bulletClass);
            if (!bullet) return;
            const idx = parseInt(bullet.getAttribute('data-swiper-index'), 10);
            if (!Number.isNaN(idx)) {
                startBgSwiper.slideToLoop(idx);
                try { startBgSwiper.autoplay && startBgSwiper.autoplay.start(); } catch (e) { }
            }
        });

        startBgSwiper.on('slideChange', () => {
            console.log('[startBg] slideChange -> realIndex:', startBgSwiper.realIndex, 'activeIndex:', startBgSwiper.activeIndex);
        });

        // No autoplay: keep manual pagination click handling and slide change logging
        document.addEventListener('visibilitychange', () => {
            console.log('[startBg] visibilitychange ->', document.visibilityState);
        });
    }
} catch (e) { }