import { notFound } from "next/navigation";
import {
  createCaseSocialCard,
  SOCIAL_CARD_SIZE,
} from "@/app/_seo/social-card";
import { caseStudySlugs, getCaseStudy } from "@/lib/case-studies";

type Props = { params: Promise<{ slug: string }> };

export const alt = "Caso de producto de Jorge Gasca";
export const size = SOCIAL_CARD_SIZE;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudySlugs.map((slug) => ({ slug }));
}

export default async function OpenGraphImage({ params }: Props) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  return createCaseSocialCard("es", study);
}
