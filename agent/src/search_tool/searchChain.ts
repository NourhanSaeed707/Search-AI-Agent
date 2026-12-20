//This file is the main controller of your search pipeline.
// Its job is to:
// 1. Receive the user's question.
// 2. Decide whether to use the Web Pipeline or Direct Pipeline.
// 3. Execute the selected pipeline.
// 4. Validate and polish the final answer.
// 5. Return the result to the user.
import { RunnableBranch, RunnableSequence } from "@langchain/core/runnables";
import { finalValidateAndPolish } from "./finalValidate";
import { SearchInput } from "../utils/schemas";
import { directPath } from "./directPipline";
import { webPath } from "./webPipleline";
import { routerStep } from "./routesStrategy";

//RunnableBranch: Like an if/else. It chooses which pipeline to execute.
//RunnableSequence: Executes multiple steps one after another.

const branch = RunnableBranch.from<{ q: string; mode: "web" | "direct" }, any>([
  [(input) => input.mode === "web", webPath],
  directPath,
]);

export const searchChain = RunnableSequence.from([
  routerStep,
  branch,
  finalValidateAndPolish,
]);

export async function runSearch(input: SearchInput) {
  return await searchChain.invoke(input);
}
