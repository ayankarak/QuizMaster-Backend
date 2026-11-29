import { GoogleGenAI } from "@google/genai";
import AppError from "../utils/error/AppError.js";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new AppError(
    "GEMINI_API_KEY is missing from environment variables",
    500
  );
}

const ai = new GoogleGenAI({
  apiKey,
});

const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-2.5-flash";

export { ai, GEMINI_MODEL };

export default ai;
