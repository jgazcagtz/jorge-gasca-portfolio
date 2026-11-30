import { createWritingSocialCard, SOCIAL_CARD_SIZE } from "@/app/_seo/social-card";

export const alt = "Jorge Gasca — Escritos: notas sobre entrega de producto, sistemas GTM y automatización con IA";
export const size = SOCIAL_CARD_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return createWritingSocialCard("es");
}
