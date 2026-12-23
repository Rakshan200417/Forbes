import { NextResponse } from "next/server";
import { siteConfig } from "@/config/siteConfig";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeCdata(str: string): string {
  return String(str || "").replace(/\]\]>/g, "]]]]><![CDATA[>");
}

export async function GET(request: Request) {
  try {
    const host = request.headers.get("host") || "localhost:3000";
    const protocol = host.includes("localhost") ? "http" : "https";
    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || `${protocol}://${host}`).replace(/\/+$/, "");
    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

    let rows: any[] = [];
    try {
      const res = await fetch(`${apiUrl}/api/public?action=latest&limit=50`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        rows = Array.isArray(data?.articles) ? data.articles : [];
      }
    } catch {
      rows = [];
    }

    const itemsXml = rows
      .map((article: any) => {
        const articleUrl = escapeXml(`${baseUrl}/news/${article.slug}`);
        const pubDate = new Date(article.created_at || Date.now()).toUTCString();

        let desc = article.deck || "";
        if (!desc && article.content) {
          desc = String(article.content)
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 250);
          if (String(article.content).length > 250) desc += "…";
        }

        let enclosureTag = "";
        if (article.image && !String(article.image).startsWith("data:")) {
          let imgUrl = String(article.image);
          if (imgUrl.startsWith("/")) {
            imgUrl = `${baseUrl}${imgUrl}`;
          }
          const lower = imgUrl.toLowerCase();
          const mimeType = lower.includes(".webp")
            ? "image/webp"
            : lower.includes(".png")
            ? "image/png"
            : "image/jpeg";
          enclosureTag = `\n<enclosure url="${escapeXml(imgUrl)}" length="0" type="${mimeType}"/>`;
        }

        const authorName = article.writer_name || `${siteConfig.brandName} Editorial`;
        const categoryName = article.category || "Business";

        return `<item>
<title><![CDATA[ ${safeCdata(article.title)} ]]></title>
<link>${articleUrl}</link>
<guid isPermaLink="true">${articleUrl}</guid>
<description><![CDATA[ ${safeCdata(desc)} ]]></description>
<pubDate>${pubDate}</pubDate>
<author><![CDATA[ ${safeCdata(authorName)} ]]></author>
<category><![CDATA[ ${safeCdata(categoryName)} ]]></category>${enclosureTag}
</item>`;
      })
      .join("\n");

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom" version="2.0">
<channel>
<title>${escapeXml(siteConfig.brandName)}</title>
<link>${baseUrl}</link>
<description>${escapeXml(siteConfig.description)}</description>
<language>en-us</language>
<atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml"/>
<image>
<url>${baseUrl}${siteConfig.logos.footerDark}</url>
<title>${escapeXml(siteConfig.brandName)}</title>
<link>${baseUrl}</link>
</image>
${itemsXml}
</channel>
</rss>`;

    return new NextResponse(rssXml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "s-maxage=1200, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.error("RSS Feed error:", err);
    return new NextResponse("Error generating RSS feed", { status: 500 });
  }
}
