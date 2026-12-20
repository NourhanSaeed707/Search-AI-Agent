//The Direct Pipeline is the simple and cheap path.
//Instead of searching the web, fetching URLs, and summarizing pages, it simply asks the LLM to answer the user's question directly.
//Get the model(gemini, openAi,Groq) -> Invoke the model send user's question to the model using model.invoke(), Get the answer, Return results(answer, sources, mode).

import { RunnableLambda } from "@langchain/core/runnables";
import { candidate } from "./types";
import { getChatModel } from "../shared/models";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export const directPath = RunnableLambda.from(
  async (input: { q: string; mode: "web" | "direct" }): Promise<candidate> => { // q: user's question
    const model = getChatModel({ temperature: 0.2 });//temperature: 0.2 means we want relatively predictable and focused answers rather than highly creative ones.
    //Send question to the model
    const res = await model.invoke([
      // Gives the AI instructions about how to behave.
      new SystemMessage(
        [
          "You answer briefly and clearly for beginners",
          "If unsure, say so",
        ].join("\n"),
      ),
      // Contains the user's actual answer
      new HumanMessage(input.q),
    ]);
// Extract AI answer
    const directAns = (
      typeof res.content === "string" ? res.content : String(res.content)
    ).trim();

    return {
      answer: directAns,
      sources: [],
      mode: "direct",
    };
  },
);
//User's question
//      ↓
//Get the LLM model
//      ↓
//Send instructions + user's question
//      ↓
//LLM generates an answer
//      ↓
// Extract the answer
//      ↓
// Return answer + empty sources + direct mode
