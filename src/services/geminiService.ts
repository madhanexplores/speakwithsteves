import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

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

export async function chatWithSteve(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  const model = "gemini-3-flash-preview";
  
  try {
    const chat = ai.chats.create({
      model,
      config: {
        systemInstruction: STEVE_SYSTEM_PROMPT,
      },
      history: history,
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Error chatting with Steve:", error);
    return "I'm having a hard time thinking right now. Let's try again in a second! [THINKING]";
  }
}
