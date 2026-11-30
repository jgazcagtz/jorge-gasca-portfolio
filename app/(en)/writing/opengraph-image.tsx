import { createWritingSocialCard, SOCIAL_CARD_SIZE } from "@/app/_seo/social-card";

export const alt = "Jorge Gasca — Writing: notes on product delivery, GTM systems, and AI automation";
export const size = SOCIAL_CARD_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return createWritingSocialCard("en");
}
