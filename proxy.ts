import { NextResponse, type NextRequest } from "next/server";
import { caseStudySlugs } from "./lib/case-studies";
import { cvVariantSlugs } from "./lib/cv";
import { writingSlugs } from "./lib/writing";

const published: Record<string, ReadonlySet<string>> = {
  work: new Set(caseStudySlugs), cv: new Set(cvVariantSlugs), writing: new Set(writingSlugs),
};

// These dynamic pages outrank the Spanish catch-all. Only intercept unknown
// slugs, before Next can stream a language-less client-side error document.
export function proxy(request: NextRequest) {
  const [, , kind, slug] = request.nextUrl.pathname.split("/");
  if (published[kind]?.has(slug) || /^(?:opengraph-image|twitter-image)(?:-[a-z0-9]+)?$/i.test(slug)) return NextResponse.next();
  return NextResponse.rewrite(new URL(`/es/no-encontrado/${kind}`, request.url));
}

export const config = { matcher: ["/es/work/:slug", "/es/cv/:slug", "/es/writing/:slug"] };
