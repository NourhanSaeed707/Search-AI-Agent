// Search agent has two possible paths:
// 1- Web path -> serach the web, open and read useful webpages, summarize informations, return answer + source URLs.
// 2- Direct path -> Send the question to LLM, LLM generates the answer, Return the answer + empty sources array.

//Both paths sould return the same structure.
export type candidate = {
  answer: string; // The asnwer we will show the user.
  sources: string[]; //URLs of the websites used.
  mode: "web" | "direct"; //Tells us which path generated the answer.
};
