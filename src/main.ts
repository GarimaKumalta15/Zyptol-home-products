import "./styles/main.css";
import { SITE } from "./config";
import { initCountdowns } from "./countdown";
import { initSlideshow } from "./slideshow";
import { initNav, initPrebookBuilder, initReveal, initWhatsAppLinks, initYear } from "./ui";

document.documentElement.classList.replace("no-js", "js");

initWhatsAppLinks();
initPrebookBuilder();
initCountdowns(SITE.launchISO);
initNav();
initSlideshow();
initReveal();
initYear();
