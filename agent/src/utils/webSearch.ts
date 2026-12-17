// search the internet tool, u give it a natuaral language (user's query), it returns a clean array of search hits -> WebSearchResultSchema.
// This file responsible for searching the internet using Tavily API and returning clean, validated search results.
// It's a tool that AI Agent can use when it needs information from the internet.
import { env } from "../shared/env";
import { WebSearchResultSchema, WebSearchResultsSchema } from "./schemas";

export async function webSearch(q: string) {
  const query = (q ?? "").trim();
  if (!query) return [];

  return await searchTavilyUtil(query);
}

async function searchTavilyUtil(query: string) {
  if (!env.TAVILY_API_KEY) {
    throw new Error("TAVILY_API_KEY is missing.");
  }
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.TAVILY_API_KEY}`,
    },
    body: JSON.stringify({
      query,
      search_depth: "basic",
      max_results: 5,
      include_answer: false,
      include_images: false,
    }),
  });
  if (!response.ok) {
    const text = await safeText(response);
    throw new Error(`Tavily error, ${response.status} - ${text}`);
  }
  const data = await response.json();
  const results = Array.isArray(data?.results) ? data.results : [];
  const normalized = results.slice(0, 5).map((res: any) =>
    WebSearchResultSchema.parse({
      title: String(res.title ?? "").trim() || "Untitled",
      url: String(res?.url ?? "").trim(),
      snippet: String(res?.content ?? "")
        .trim()
        .slice(0, 220),
    }),
  );
  return WebSearchResultsSchema.parse(normalized);
}
async function safeText(res: Response) {
  try {
    return await res.json();
  } catch (error) {
    return "<no body>";
  }
}
