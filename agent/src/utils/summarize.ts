//This file creates a summarization tool for my AI Agent, By using openUrl to fetch an article from website. The article might be 10,000 characters. Instead of giving all that content to user, my agent send it to summarize() function.
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getChatModel } from "../shared/models";
import { SummarizeInputSchema, SummarizeOutputSchema } from "./schemas";

export async function summarize(text: string) {
  const { text: raw } = SummarizeInputSchema.parse({ text });
  const clipped = clip(raw, 4000); // This to have only 4000 characters from article.
  const model = getChatModel({ temperature: 0.2 }); //Temperature controls how random or creative the model's responses can be.(0.2:Low randomness)
  //Send message to LLM
  const res = await model.invoke([ // send message to the model and waits for its response.
    //Represent instructions that tell the LLM how it should behave.
    new SystemMessage(
      [
        "You are a helpful assistant that writes short, accurate summaries.",
        "Guidelines:",
        "- Be factual and neutral, avoid marketing language.",
        "- 5-8 sentences; no lists unless absolutely necessary.",
        "- Do NOT invent sources; you only summarize the provided text.",
        "- Keep it readable for beginners",
      ].join("\n"),
    ),
    //This is actual task we want the LLM to perform.
    new HumanMessage(
      [
        "Summarize the following content for a beginner friendly audience.",
        "Focus on key facts and remove fluff",
        "TEXT:",
        clipped,
      ].join("\n\n"),
    ),
  ]);
  //Extract the LLM response.
  const rawModelOutput =
    typeof res.content === "string" ? res.content : String(res.content);
  const summary = normalizeSummary(rawModelOutput); // validates the output by zod.
  return SummarizeOutputSchema.parse({ summary });
}
//This function limits the text length.
function clip(s: string, max: number) {
  return s.length > max ? s.slice(0, max) : s; //Checks whether the text is longer than the maximum.
}

function normalizeSummary(s: string) {
  const t = s
    .replace(/\s+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return t.slice(0, 2500);
}
