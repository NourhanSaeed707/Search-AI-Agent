//This file is the main controller of your search pipeline.
// Its job is to:
// 1. Receive the user's question.
// 2. Decide whether to use the Web Pipeline or Direct Pipeline.
// 3. Execute the selected pipeline.
// 4. Validate and polish the final answer.
// 5. Return the result to the user.
import { RunnableBranch, RunnableSequence } from "@langchain/core/runnables";
import { finalValidateAndPolish } from "./finalValidate";
import { SearchInput } from "../utils/schemas"; //Imports the function that checks and improves the final answer.
import { directPath } from "./directPipline";//Imports the TypeScript type/schema that defines the expected user input.
import { webPath } from "./webPipleline";//Imports the TypeScript type/schema that defines the expected user input.
import { routerStep } from "./routesStrategy";//Imports the router that analyzes the user's question and decides which mode to use (web or direct).

//RunnableBranch: Like an if/else. It chooses which pipeline to execute.
//RunnableSequence: Executes multiple steps one after another.

//input: { q: string; mode: "web" | "direct" }, any: output
const branch = RunnableBranch.from<{ q: string; mode: "web" | "direct" }, any>([
  [(input) => input.mode === "web", webPath],
  directPath,// Default pipleline, if none of previous conditions match, LangChain executes directPath.
]);

//This connects the three steps into one pipeline.we have 3 steps, and each step passes its result to the next step.
export const searchChain = RunnableSequence.from([
  routerStep,
  branch,
  finalValidateAndPolish,
]);

export async function runSearch(input: SearchInput) {
  return await searchChain.invoke(input);
}
//1. routerStep
// Decides: Should we use web search or direct answer?
//           ↓
// 2. branch
// Executes webPath or directPath based on the router's decision.
//           ↓
// 3. finalValidateAndPolish
// Validates and improves the final answer.
//           ↓
// Final answer
