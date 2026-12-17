// search the internet tool.
// u give it a natuaral language (user's query)
// it returns a clean array of search hits -> WebSearchResultSchema.
import { env } from "../shared/env";

export async function webSearch(q: string) {
  const query = (q ?? "").trim();
  if (!query) return [];

  return await searchTavilyUtil(query);
}

async function searchTavilyUtil(query: string) {
  if (!env.TAVILY_API_KEY) {
    throw new Error("TAVILY_API_KEY is missing.");
  }
}
