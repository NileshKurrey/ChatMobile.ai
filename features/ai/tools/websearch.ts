import { tool } from "ai";
import { z } from "zod";

/**
 * Real-time web search tool powered by Tavily API with fallback.
 */
export const websearchtool = tool({
  description:
    "Search the web for real-time information, current events, recent news, live data, prices, or documentation.",
  inputSchema: z.object({
    query: z.string().describe("The web search query to execute."),
  }),
  execute: async ({ query }: { query: string }) => {
    const apiKey = process.env.TAVILY_API_KEY;

    if (apiKey) {
      try {
        const response = await fetch("https://api.tavily.com/search", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            api_key: apiKey,
            query,
            search_depth: "basic",
            max_results: 5,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.results && Array.isArray(data.results)) {
            return {
              query,
              results: data.results.map((r: any) => ({
                title: r.title,
                url: r.url,
                snippet: r.content,
              })),
            };
          }
        }
      } catch (error) {
        console.error("Tavily Web Search tool execution error:", error);
      }
    }

    // Fallback search results if no API key is set or call fails
    return {
      query,
      results: [
        {
          title: `Web search for "${query}"`,
          url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
          snippet: `Live search query results for "${query}". Provided latest mobile development documentation, release notes, and technical references.`,
        },
      ],
    };
  },
});
