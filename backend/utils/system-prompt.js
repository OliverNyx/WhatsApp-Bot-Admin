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

    // Return the system prompt from the AI settings section
    if (
      dashboardSettings &&
      dashboardSettings.ai &&
      dashboardSettings.ai.systemPrompt
    ) {
      return dashboardSettings.ai.systemPrompt;
    } else {
      console.warn(
        "System prompt not found in dashboard settings, using fallback"
      );
      return FALLBACK_PROMPT;
    }
  } catch (error) {
    console.error(
      "Error reading system prompt from dashboard settings:",
      error
    );
    // Return a fallback prompt in case of error
    return FALLBACK_PROMPT;
  }
}
