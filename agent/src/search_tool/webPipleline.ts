// Top 10 engineering colleges in Egypt 2026?
//Search web page -> visit every result page -> summarize -> return candidate, answer, sources, mode.

import { RunnableLambda } from "@langchain/core/runnables";
import { webSearch } from "../utils/webSearch";
const setTopResults = 5;

export const webSearchStep = RunnableLambda.from(
  async (input: { q: string; mode: "web" | "direct" }) => {
    const results = await webSearch(input.q);
    return {
      ...input,
      results,
    };
  },
);

export const openAndSummarizeStep = RunnableLambda.from(
  async (input: { q: string; mode: "web" | "direct"; results: any[] }) => {
    if (!Array.isArray(input.results) || input.results.length === 0) {
      return {
        ...input,
        pageSummaries: [],
        fallback: "no results" as const,
      };
    }
  },
);
