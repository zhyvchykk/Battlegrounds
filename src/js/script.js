import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "../sass/style.scss";

try {
    const swiper = new Swiper('.game__slider', {
        slidesPerView: 1,
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        navigation: {
            nextEl: '.icon-right',
            prevEl: '.icon-left',
        },
        breakpoints: {
            // when window width is >= 1200px
            // 1200: {
            //     slidesPerView: 4,
            //     loop: true,
            //     spaceBetween: 39,
            // },
            1920: {
                spaceBetween: 39,
                slidesPerView: 4,
            },
        },
        modules: [Navigation, Pagination],
    });
} catch (e) { }