//return answer, sources -> final polish
//This file is responsible for validating and polishing the final answer before returning it to the user.
import { RunnableLambda } from "@langchain/core/runnables";
import { candidate } from "./types";
import { SearchAnswerSchema } from "../utils/schemas";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getChatModel } from "../shared/models";

// 1. Checks whether the answer matches the required schema.
// 2. If valid → returns the answer.
// 3. If invalid → asks the LLM to repair the object.
// 4. Validates the repaired object again.
// 5. If valid → returns it.

export const finalValidateAndPolish = RunnableLambda.from(
  async (candidate: candidate) => {
    const finalDraft = {
      answer: candidate.answer,
      sources: candidate.sources ?? [],
    };

    //Check whether finalDraft matches the schema(SearchAnswerSchema), safeParse() returns a result instead of throwing an error.
    const parsed1 = SearchAnswerSchema.safeParse(finalDraft);
    if (parsed1.success) return parsed1.data;// return the validated data immediately.

    // If the object is invalid, call another function that asks the LLM to fix it.
    const repaired = await repairSearchAns(finalDraft);
    //Validate the repaired object again.
    const parsed2 = SearchAnswerSchema.safeParse(repaired);
    if (parsed2.success) return parsed2.data; //If the repaired object is valid, return it.
  }
);
//This function asks the LLM to fix invalid object.
async function repairSearchAns(
  obj: any
): Promise<{ answer: string; sources: string[] }> {
  const model = getChatModel({ temperature: 0.2 });

  //Sends messages to the LLM and waits for its response.
  const response = await model.invoke([
    // Give the model AI instructions.
    new SystemMessage(
      [
        "You fix json objects to match a given schema",
        "Respond only with valid json object",
        "Schema: {answer: string; sources: string[] (urls as strings) }",
      ].join("\n")
    ),
    //Send the actual input
    new HumanMessage(
      [
        "Make this exactly to the schema. Ensure sources is an array of URL strings",
        "Input JSON:",
        JSON.stringify(obj),
      ].join("\n\n")
    ),
  ]);
//Extract the response, Makes sure the LLM response is converted into a string.
  const text =
    typeof response.content === "string"
      ? response.content
      : String(response.content);
//Extracts the JSON object from the LLM response.
  const json = extractJson(text);

  return {
    answer: String(json?.answer ?? "").trim(),
    sources: Array.isArray(json?.sources) ? json?.sources?.map(String) : [],
  };
}
//extracts JSON from a text string and converts it into a JavaScript object.
function extractJson(input: string) {
  const start = input.indexOf("{");
  const end = input.indexOf("}");
  if (start === -1 || end === -1 || end <= start) return {};

  try {
    return JSON.parse(input.slice(start, end + 1));
  } catch {
    return {};
  }
}