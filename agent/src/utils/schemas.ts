import { z } from "zod";

export const WebSearchResultSchema = z.object({
  title: z.string().min(1), // this tells title must be string and must contain at least one character.
  url: z.url(),
  snippet: z.string().optional().default(""),
});

export const WebSearchResultsSchema = z.array(WebSearchResultSchema).max(10);
//This line creates a TypeScript type automatically from your Zod schema.
export type WebSearchResult = z.infer<typeof WebSearchResultsSchema>;

// This defines what our openUrl tool expects to receive. it expect an object containing one property {url: "https://example.com"} this URL must be valid
export const OpenUrlInputSchema = z.object({
  url: z.url(),
});

// This defines what our openUrl tool must return.
export const OpenUrlOutputSchema = z.object({
  url: z.url(),
  content: z.string().min(1),
});

export const SummarizeInputSchema = z.object({
  text: z.string().min(50, "Need a bit more text to summarize"),
});

export const SummarizeOutputSchema = z.object({
  summary: z.string().min(1),
});

export const SearchInputSchema = z.object({
  q: z.string().min(5, "Please ask a soecific query"),
});
export type SearchInput = z.infer<typeof SearchInputSchema>;

export const SearchAnswerSchema = z.object({
  answer: z.string().min(1),
  sources: z.array(z.url()).default([]),
});
export type SearchAnswer = z.infer<typeof SearchAnswerSchema>;
