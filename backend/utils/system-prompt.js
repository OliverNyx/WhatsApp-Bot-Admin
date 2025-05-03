// Import the system prompt from the dashboard settings JSON file
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

// Get the directory name in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Default fallback prompt in case of error
const FALLBACK_PROMPT =
  "You are a helpful WhatsApp assistant. Always be polite, concise, and helpful in your responses. If you don't know something, say so rather than making up information.";

// Function to read the system prompt from the dashboard settings JSON file
export function getSystemPrompt() {
  try {
    // Read from dashboard_settings.json
    const filePath = path.resolve(
      __dirname,
      "../config/dashboard_settings.json"
    );
    const fileContents = fs.readFileSync(filePath, "utf8");
    const dashboardSettings = JSON.parse(fileContents);

    // Extract settings
    const botName = dashboardSettings?.general?.botName || "WhatsApp Assistant";
    const language = dashboardSettings?.general?.language || "English";
    const baseSystemPrompt = dashboardSettings?.ai?.systemPrompt;

    // Check if base system prompt exists
    if (!baseSystemPrompt) {
      console.warn(
        "Base system prompt not found in dashboard settings, using fallback"
      );
      return FALLBACK_PROMPT;
    }

    // Construct the final system prompt
    // Ensure the base prompt doesn't already contain instructions about name or language
    // A more robust approach might involve checking if the base prompt already includes similar phrases.
    const finalSystemPrompt = `You are ${botName}. Respond in ${language}. ${baseSystemPrompt}`;

    return finalSystemPrompt;
  } catch (error) {
    console.error(
      "Error reading system prompt from dashboard settings:",
      error
    );
    // Return a fallback prompt in case of error
    return FALLBACK_PROMPT;
  }
}
