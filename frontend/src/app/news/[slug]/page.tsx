export const dynamic = "force-dynamic";

import React from "react";
import { notFound } from "next/navigation";
import TopArticleView from "@/components/article/TopArticleView";
import StandardArticleView from "@/components/article/StandardArticleView";
import { fetchArticleBySlug, fetchRelatedArticles } from "@/lib/articleApi";

export default async function ArticleDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const article = await fetchArticleBySlug(params.slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = await fetchRelatedArticles(
    article.category,
    article.slug,
    8
  );

  // Automatic Dynamic Dual-Layout Rule:
  // #1 newest Cover Story OR #1 newest lead article in a homepage main section
  // automatically gets TopArticleView (Dark Banner Hero Layout).
  // All other articles automatically get StandardArticleView (Topline + 2-col Layout).
  if (article.isTopArticle) {
    return (
      <TopArticleView article={article} relatedArticles={relatedArticles} />
    );
  }

  return (
    <StandardArticleView article={article} relatedArticles={relatedArticles} />
  );
}
