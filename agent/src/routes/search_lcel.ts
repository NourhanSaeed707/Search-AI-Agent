//This file creates an Express API endpoint that receives the user's search request, validates the input, runs the search pipeline, and returns the result.
import { Router } from "express";
import { SearchInputSchema } from "../utils/schemas";
import { runSearch } from "../search_tool/searchChain";
// Create the router.
export const searchRouter = Router();
//Define the POST method
searchRouter.post("/", async (req, res) => {
  try {
    const input = SearchInputSchema.parse(req.body);
    const result = await runSearch(input);
    res.status(200).json(result);
  } catch (e) {
    const errorMessage = (e as Error)?.message ?? "unknown error occured";
    res.status(400).json({ error: errorMessage });
  }
});
