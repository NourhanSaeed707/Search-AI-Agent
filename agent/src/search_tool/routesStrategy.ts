//This file is to decide whether the user's question should be answered directly by the LLM or whether the agent need to search the web first.
//For example:
//- "What is Node.js?" → direct (the LLM can answer using its knowledge).
//- "What is the latest Node.js version in 2026?" → web (needs updated information).
//- "Compare Node.js and NestJS" → web (requires comparison).
import { RunnableLambda } from "@langchain/core/runnables";
import { SearchInputSchema } from "../utils/schemas";

export function routeStrategy(q: string): "web" | "direct" { // q: user's question
  //convert everything in question low case and remove unnecessary spaces from beginning and end.
  const trimedQuery = q.toLowerCase().trim();
 // check if the question is long if it's more than 70 characters it return true we assumes long questions might need web search
  const isLongQuery = trimedQuery.length > 70;
  // This Regex checks whether the question contains a year between 2024 and 2039.
  const recentYearRegex = /\b20(2[4-9]|3[0-9])\b/.test(trimedQuery);

  // this patterns can change based on the tool that u r creating
  // ppt,
  // e-commerce
  const patterns: RegExp[] = [
    /\btop[-\s]*\d+\b/u,
    /\bbest\b/u,
    /\brank(?:ing|ings)?\b/u,
    /\bwhich\s+is\s+better\b/u,
    /\b(?:vs\.?|versus)\b/u,
    /\bcompare|comparison\b/u,

    /\bprice|prices|pricing|cost|costs|cheapest|cheaper|affordable\b/u,
    /\bunder\s*\d+(?:\s*[kK])?\b/u,
    /\p{Sc}\s*\d+/u,

    /\blatest|today|now|current\b/u,
    /\bnews|breaking|trending\b/u,
    /\b(released?|launch|launched|announce|announced|update|updated)\b/u,
    /\bchangelog|release\s*notes?\b/u,

    /\bdeprecated|eol|end\s*of\s*life|sunset\b/u,
    /\broadmap\b/u,

    /\bworks\s+with|compatible\s+with|support(?:ed)?\s+on\b/u,
    /\binstall(ation)?\b/u,

    /\bnear\s+me|nearby\b/u,
  ];
// checks whether at least ONE pattern matches the question.
  const isQueryPresentInPatterns = patterns.some((pattern) =>
    pattern.test(trimedQuery)
  );

  if (isLongQuery || recentYearRegex || isQueryPresentInPatterns) {
    return "web";
  } else {
    return "direct";
  }
}

// routerstep
// LCEL
// q -> string, mode : web/direct
// {q, mode}

//Converts our function into a langChain Runnable.
export const routerStep = RunnableLambda.from(async (input: { q: string }) => {
  const { q } = SearchInputSchema.parse(input); // validates the input using Zod, extracts the q property from the validated object.

  // decide the mode -> web, direct
  const mode = routeStrategy(q);

  return {
    q,
    mode,
  };
});
