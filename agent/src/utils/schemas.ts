import { z } from "zod";

export const WebSearchResultSchema = z.object({
  title: z.string().min(1), // this tells title must be string and must contain at least one character.
  url: z.url(),
  snippet: z.string().optional().default(""),
});

export const WebSearchResultsSchema = z.array(WebSearchResultSchema).max(10);
//This line creates a TypeScript type automatically from your Zod schema.
export type WebSearchResult = z.infer<typeof WebSearchResultsSchema>;

export const OpenUrlInputSchema = z.object({
  url: z.url(),
});

export const OpenUrlOutputSchema = z.object({
  url: z.url(),
  content: z.string().min(1),
});
