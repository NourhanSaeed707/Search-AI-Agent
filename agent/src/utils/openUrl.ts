// Fetches the webpage, cleans its content, and return it
import { convert } from "html-to-text"; // Converts HTML to readable text.
import { OpenUrlOutputSchema } from "./schemas";
// fetch each and every page. The LLM itself can't be browse the web. our code -> Act as browser tool, decide exactly what content is safe and what we want the model.
//we fetch the url, strip all the unnecessary informations, keep exact article like content that we need.

export async function openUrl(url: string) {
  const normalized = validateUrl(url);
// fetch the page by ourself LLM can't browse it. we send request to website(articale) we want by fetch to get content from this website
  const res = await fetch(normalized, {
    headers: {
      "User-Agent": "agent-core/1.0 (+course-demo)", //This line tells the website who is sending the request this is just a name of our app
    },
  });
  if (!res.ok) {
    const body = await safeText(res);
    throw new Error(`OpenURL failed ${res.status} - ${body.slice(0, 200)}`);
  }
  const contentType = res.headers.get("content-type") ?? ""; // This line to get type of content(text/html, application/json, text/plain).
  const raw = await res.text(); // Reads the response body as text

  // Convert HTML inot clean text without nav, header, footer, style(css), script. Because we don't want to give the LLM unnecessary content.
 // This condition if means if content is HTML -> convert it into readable text, Otherwise -> keep the original text.
  const text = contentType.includes("text/html")
    ? convert(raw, {
        wordwrap: false,
        selectors: [
          {
            selector: "nav",
            format: "skip",
          },
          {
            selector: "header",
            format: "skip",
          },
          {
            selector: "footer",
            format: "skip",
          },
          {
            selector: "script",
            format: "skip",
          },
          {
            selector: "style",
            format: "skip",
          },
        ],
      })
    : raw;
  const cleaned = collapseWhitespace(text);
//Limit the content, keeps only the first 8,000 characters.Because webpages can be extremely long,We don't want to send unlimited content to the LLM because it consumes tokens and increases cost.
  const capped = cleaned.slice(0, 8000);
//This creates the final object and validates it against OpenUrlOutputSchema. If the output doesn't match the schema, Zod throws an error.
  return OpenUrlOutputSchema.parse({
    url: normalized,
    content: capped,
  });
}

// it checks whether the URL is valid and uses HTTP or HTTPS
function validateUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) {
      throw new Error("Only http/https are supported");
    }
    return parsed.toString();
  } catch (error) {
    throw new Error("Invalid Url");
  }
}

async function safeText(res: Response) {
  try {
    return await res.json();
  } catch (error) {
    return "<no body>";
  }
}
//This function removes unnecessary whitespace from text.
function collapseWhitespace(s: string) {
  return s.replace(/\s+/g, "").trim();
}
