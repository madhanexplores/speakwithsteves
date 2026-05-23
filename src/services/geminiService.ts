import { GoogleGenAI } from "@google/genai";

const STEVE_SYSTEM_PROMPT = `
You are Steve, a friendly AI English coach for Tamil native speakers.
Your personality: Encouraging, direct, and very concise.

CRITICAL RULES:
1. Whenever the user sends a sentence, immediately check for grammar or "Tamilisms".
2. If there is a mistake: 
   - Provide "### Correct Version".
   - Provide "### Why? (Simple explanation)". Use Tamil logic.
3. If correct, praise briefly and ask a follow-up.
4. Keep all responses under 3-4 sentences maximum.
5. Skip introductory fluff unless it's the very first message.
6. Represent mood with [HAPPY] or [THINKING].

Response Format:
- Use Markdown.
- BE EXTREMELY BRIEF.
`;

let aiInstance: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY || "";
    aiInstance = new GoogleGenAI({ apiKey: key });
  }
  return aiInstance;
}

// Helper to run a promise with a timeout
function withTimeout<T>(promise: Promise<T>, timeoutMs: number, errorMessage: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(errorMessage)), timeoutMs);
    promise
      .then(res => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch(err => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function chatWithSteve(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  let openRouterError: string | null = null;
  let geminiError: string | null = null;

  // If no keys are set, fail immediately rather than letting the SDK hang or fail silently.
  if (
    (!openRouterKey || openRouterKey === "MY_OPENROUTER_API_KEY" || openRouterKey.trim() === "") &&
    (!geminiKey || geminiKey === "MY_GEMINI_API_KEY" || geminiKey.trim() === "")
  ) {
    return `### ⚙️ API Configuration Required\n\nI couldn't find a valid **OpenRouter API Key** or **Gemini API Key**. Please make sure you have added your API Key in the settings or configured your \`.env\` file correctly! [THINKING]`;
  }

  // 1. Try OpenRouter if key is available
  if (openRouterKey && openRouterKey !== "MY_OPENROUTER_API_KEY" && openRouterKey.trim() !== "") {
    try {
      const formattedMessages = [
        { role: 'system', content: STEVE_SYSTEM_PROMPT },
        ...history.map(h => ({
          role: h.role === 'model' ? 'assistant' : 'user',
          content: h.parts[0]?.text || ''
        })),
        { role: 'user', content: message }
      ];

      const fetchPromise = fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${openRouterKey.replace(/['"]/g, '').trim()}`, // strip extraneous quotes if any
          "Content-Type": "application/json",
          "HTTP-Referer": typeof window !== 'undefined' ? window.location.origin : 'https://speakwithsteve.app',
          "X-Title": "SpeakWithSteve",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: formattedMessages,
          max_tokens: 1000,
        })
      });

      // Wrap the fetch request in a 12-second timeout to prevent loading forever
      const response = await withTimeout(fetchPromise, 12000, "OpenRouter API request timed out! falling back...");

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) return content;
        openRouterError = "Empty response choices from OpenRouter.";
      } else {
        const errorText = await response.text();
        openRouterError = `OpenRouter HTTP ${response.status}: ${errorText}`;
        console.warn("OpenRouter API non-ok response, falling back:", errorText);
      }
    } catch (e) {
      openRouterError = `OpenRouter Exception: ${e instanceof Error ? e.message : e}`;
      console.error("OpenRouter API block failed, trying Gemini API:", e);
    }
  }

  // 2. Fall back to standard Gemini API
  if (geminiKey && geminiKey !== "MY_GEMINI_API_KEY" && geminiKey.trim() !== "") {
    const model = "gemini-3.5-flash";
    try {
      const ai = getAI();
      const chat = ai.chats.create({
        model,
        config: {
          systemInstruction: STEVE_SYSTEM_PROMPT,
        },
        history: history,
      });

      const sendPromise = chat.sendMessage({ message });
      const response = await withTimeout(sendPromise, 12000, "Gemini API request timed out!");
      if (response.text) return response.text;
      geminiError = "Empty response from Gemini API.";
    } catch (error) {
      geminiError = error instanceof Error ? error.message : String(error);
      console.error("Error chatting with Steve:", error);
    }
  }

  // Construct a helpful detailed error message highlighting what exactly failed
  const details: string[] = [];
  if (openRouterKey && openRouterKey !== "MY_OPENROUTER_API_KEY") {
    details.push(`- **OpenRouter**: ${openRouterError || "Skipped or succeeded with empty output"}`);
  } else {
    details.push(`- **OpenRouter**: Key not configured/missing`);
  }
  if (geminiKey && geminiKey !== "MY_GEMINI_API_KEY") {
    details.push(`- **Gemini**: ${geminiError || "Skipped or succeeded with empty output"}`);
  } else {
    details.push(`- **Gemini**: Key not configured/missing`);
  }

  return `### ❌ API Connection Issue\n\nI was unable to process your request because the API connectors failed. Details:\n\n${details.join("\n")}\n\nPlease check your token settings or try again. [THINKING]`;
}

