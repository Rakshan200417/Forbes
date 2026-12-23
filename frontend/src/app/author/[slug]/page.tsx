export const dynamic = "force-dynamic";

import React from "react";
import AuthorPageClient from "@/components/author/AuthorPageClient";
import { fetchAuthorData } from "@/lib/articleApi";

export default async function AuthorPage({
  params,
}: {
  params: { slug: string };
}) {
  const data = await fetchAuthorData(params.slug, "latest");

  return (
    <AuthorPageClient
      authorSlug={params.slug}
      profile={data.profile}
      articles={data.articles}
    />
  );
}
