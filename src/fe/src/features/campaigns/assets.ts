import type { PublicCampaign } from "./contracts";
import heroDesktop from "./assets/home-hero-desktop.jpg";
import heroMobile from "./assets/home-hero-mobile.jpg";
import homeCanGioDesktop from "./assets/can-gio-home-desktop.jpg";
import homeCanGioMobile from "./assets/can-gio-home-mobile.jpg";
import homeExamDesktop from "./assets/mua-thi-home-desktop.jpg";
import homeExamMobile from "./assets/mua-thi-home-mobile.jpg";
import listCanGioDesktop from "./assets/can-gio-list-desktop.jpg";
import listCanGioMobile from "./assets/can-gio-list-mobile.jpg";
import listExamDesktop from "./assets/mua-thi-list-desktop.jpg";
import listExamMobile from "./assets/mua-thi-list-mobile.jpg";
import listLibraryDesktop from "./assets/ben-tre-list-desktop.jpg";
import listLibraryMobile from "./assets/ben-tre-list-mobile.jpg";
import coverCanGioDesktop from "./assets/can-gio-cover-desktop.jpg";
import coverCanGioMobile from "./assets/can-gio-cover-mobile.jpg";

export const heroImage = {
  desktop: heroDesktop,
  mobile: heroMobile,
  alt: "Sinh viên tình nguyện trồng cây bên bờ sông",
};
export const demoImages: Record<string, PublicCampaign["images"]> = {
  "can-gio": {
    home: {
      desktop: homeCanGioDesktop,
      mobile: homeCanGioMobile,
      alt: "Sinh viên tham gia hoạt động môi trường tại Cần Giờ",
    },
    listing: {
      desktop: listCanGioDesktop,
      mobile: listCanGioMobile,
      alt: "Sinh viên cùng trồng cây tại Cần Giờ",
    },
    cover: {
      desktop: coverCanGioDesktop,
      mobile: coverCanGioMobile,
      alt: "Các bạn trẻ trồng cây bên bờ sông Cần Giờ",
    },
  },
  "mua-thi": {
    home: {
      desktop: homeExamDesktop,
      mobile: homeExamMobile,
      alt: "Tình nguyện viên hỗ trợ thí sinh trong mùa thi",
    },
    listing: {
      desktop: listExamDesktop,
      mobile: listExamMobile,
      alt: "Sinh viên tiếp sức cho thí sinh tại cổng trường",
    },
    cover: null,
  },
  "ben-tre": {
    home: null,
    listing: {
      desktop: listLibraryDesktop,
      mobile: listLibraryMobile,
      alt: "Tình nguyện viên sắp xếp tủ sách tại Bến Tre",
    },
    cover: null,
  },
};
