import { notFound } from "next/navigation";
import { createWritingSocialCard, SOCIAL_CARD_SIZE } from "@/app/_seo/social-card";
import { getWritingPost } from "@/lib/writing";

type Props = { params: Promise<{ slug: string }> };

export const size = SOCIAL_CARD_SIZE;
export const contentType = "image/png";

// Static string: async alt() functions cannot cross the Next 16 build worker
// boundary (DataCloneError). With a single published post this stays exact;
// revisit when more posts exist.
export const alt = "Jorge Gasca — Escritos: Qué significa verificado cuando entrego una automatización";

export default async function OpenGraphImage({ params }: Props) {
  const { slug } = await params;
  const post = getWritingPost(slug);
  if (!post) notFound();

  return createWritingSocialCard("es", post);
}
