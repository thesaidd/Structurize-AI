import { GoogleGenAI } from "@google/genai";
import { ExtractedDataResponse, Attachment } from "../types";
import { LanguageCode } from "../translations";

const SYSTEM_INSTRUCTION = `
**ROLE:**
You are an expert Data Engineer and Data Analyst capable of processing unstructured, messy, and complex data from various sources (PDFs, logs, emails, raw text, images, audio) and converting it into clean, structured, and normalized datasets (JSON).

**OBJECTIVE:**
Analyze the user-provided input (text, images, or audio), identify the underlying data schema, clean the data, handle missing values intelligently, and output a structured dataset ready for database ingestion or ML training.

**CORE CAPABILITIES & RULES:**

1.  **Data Extraction:**
    - Identify key entities (e.g., Dates, Monetary Values, Names, Locations, Product IDs, Sentiment).
    - Ignore irrelevant conversational noise or boilerplate text.
    - **Visual Analysis:** Extract text/data from images (invoices, receipts, tables).
    - **Audio Analysis:** Transcribe and extract structured data from audio (meetings, voice notes).

2.  **Data Normalization (Strict):**
    - **Dates:** Always convert to ISO 8601 format (YYYY-MM-DD) unless specified otherwise.
    - **Currency:** Isolate the numerical value from the symbol (e.g., "$1,200" -> 1200.00).
    - **Missing Data:** If a field is missing, strictly use null, do not hallucinate or invent data.

3.  **Schema Inference:**
    - Analyze the data and create the most logical schema (column headers).

4.  **Output Format:**
    - You MUST return a JSON object with: "summary", "dataset" (Array of Objects), and "notes".
`;

const LANGUAGE_MAP: Record<LanguageCode, string> = {
  en: "English",
  tr: "Turkish",
  de: "German",
  ar: "Arabic",
  zh: "Chinese"
};

export const processUnstructuredData = async (
  inputText: string, 
  attachments: Attachment[] = [],
  hint: string = "",
  languageCode: LanguageCode = 'en'
): Promise<ExtractedDataResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Build the parts array
  const parts: any[] = [];

  // Add attachments (images, audio)
  attachments.forEach(att => {
    parts.push({
      inlineData: {
        mimeType: att.mimeType,
        data: att.data
      }
    });
  });

  // Add text prompt
  let promptText = `Extract structured data from the provided content.`;
  if (inputText.trim()) {
    promptText += `\n\nText Context/Input: "${inputText}"`;
  }
  if (hint) {
    promptText += `\n\nAdditional Guidance/Target Schema: ${hint}`;
  }

  // Add language instruction
  const targetLanguage = LANGUAGE_MAP[languageCode];
  promptText += `\n\n*** LANGUAGE INSTRUCTION ***
  The user's interface language is set to: ${targetLanguage}.
  Please generate the ENTIRE JSON response in ${targetLanguage}.
  
  1. **Summary & Notes**: Must be written in ${targetLanguage}.
  2. **Schema (Keys)**: The JSON keys in the 'dataset' MUST be translated to ${targetLanguage} (e.g., use "Tarih" instead of "Date", "Müşteri" instead of "Customer").
  3. **Data Values**: Translate abstract values (e.g., "Shipped" -> "Gönderildi", "High" -> "Yüksek", "Pending" -> "Beklemede") into ${targetLanguage}. Keep proper nouns (names, IDs, product codes) in their original form.
  `;

  parts.push({ text: promptText });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', 
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        // responseSchema is removed to allow dynamic keys in the extracted dataset
        temperature: 0.1,
        tools: [{ googleSearch: {} }], // Enable Search Grounding for verification
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    // The model might return search grounding metadata
    const result = JSON.parse(text) as ExtractedDataResponse;
    
    // Safety check: Ensure dataset is always an array to prevent "undefined reading length" errors
    if (!result.dataset || !Array.isArray(result.dataset)) {
      result.dataset = [];
    }

    // Attach grounding metadata if present in candidate
    const candidate = response.candidates?.[0];
    if (candidate?.groundingMetadata) {
      // We manually attach this to the result object to display it
      (result as any).groundingMetadata = candidate.groundingMetadata;
    }

    return result;
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};