import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePromptOutput = async (
  script: string,
  template: string,
  theme: string,
  startContextIndex: number,
  startPromptIndex: number
): Promise<string> => {
  try {
    const prompt = `
      You are a specialized AI assistant that processes scripts into visual prompts based on a specific template structure.

      **INPUT DATA:**

      1. **THEME:** ${theme}
      2. **SCRIPT CONTENT:**
      ${script}
      3. **VISUAL IMAGE PROMPT TEMPLATE:**
      ${template}

      **INSTRUCTIONS:**
      1. Analyze the "VISUAL IMAGE PROMPT TEMPLATE".
      2. In the template, conceptually find the placeholder "[Theme: YYYYYYYYYY]" (or similar) and replace it with the **THEME** provided above.
      3. In the template, conceptually find the placeholder "[Paste Script]" and use the **SCRIPT CONTENT** to fill/expand the logic defined in the template.
      4. Generate the output strictly following the format below.
      5. **NUMBERING RULE:** 
         - Start numbering "Source Context" items starting from ${startContextIndex + 1}.
         - Start numbering "Prompt" items starting from ${startPromptIndex + 1}.
      
      **OUTPUT FORMAT (STRICT):**
      
      Source Context:
      
      Source Context ${startContextIndex + 1}: ......
      Source Context ${startContextIndex + 2}: ......
      (and so on)
      
      Prompt:
      
      Prompt ${startPromptIndex + 1}: ...
      Prompt ${startPromptIndex + 2}: ...
      (and so on)

      **NOTES:**
      - List only the prompts and contexts. 
      - No commentary, no introductory text, no spacing between lines within a block.
      - Ensure the output is raw text suitable for copying.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });

    return response.text || "Error: No response text generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating content. Please check your API key and try again.";
  }
};
