import { convert } from "html-to-text";
import { OpenUrlOutputSchema } from "./schemas";
// fetch each and every page. The LLM itself can't be browse the web. our code -> Act as browser tool, decide exactly what content is safe and what we want the model.
//we fetch the url, strip all the unnecessary informations, keep exact article like content that we need.

export async function openUrl(url: string) {
  const normalized = validateUrl(url);
  // fetch the page by ourself LLM can't browse it.
  const res = await fetch(normalized, {
    headers: {
      "User-Agent": "agent-core/1.0 (+course-demo)",
    },
  });
  if (!res.ok) {
    const body = await safeText(res);
    throw new Error(`OpenURL failed ${res.status} - ${body.slice(0, 200)}`);
  }
  const contentType = res.headers.get("content-type") ?? "";
  const raw = await res.text();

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
  const capped = cleaned.slice(0, 8000);
  return OpenUrlOutputSchema.parse({
    url: normalized,
    content: capped,
  });
}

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

function collapseWhitespace(s: string) {
  return s.replace(/\s+/g, "").trim();
}
