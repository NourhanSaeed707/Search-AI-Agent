// fetch each and every page. The LLM itself can't be browse the web. our code -> Act as browser tool, decide exactly what content is safe and what we want the model.
//we fetch the url, strip all the unnecessary informations, keep exact article like content that we need.

export async function openUrl(url: string) {
  const normalized = validateUrl(url);
}

function validateUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) {
      throw new Error("Only http/https are supported");
    }
  } catch (error) {
    throw new Error("Invalid Url");
  }
}
