// Import the system prompt from Supabase settings
import { supabaseClient } from "./supabase.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Get the directory name in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to the cached system prompt file
const CACHE_FILE_PATH = path.join(
  __dirname,
  "../cache/system-prompt-cache.json"
);

// Default fallback prompt in case of error
const FALLBACK_PROMPT =
  "You are a helpful WhatsApp assistant. Always be polite, concise, and helpful in your responses. If you don't know something, say so rather than making up information.";

// Ensure cache directory exists
function ensureCacheDirectory() {
  const cacheDir = path.join(__dirname, "../cache");
  if (!fs.existsSync(cacheDir)) {
    try {
      fs.mkdirSync(cacheDir, { recursive: true });
      console.log("Cache directory created:", cacheDir);
    } catch (error) {
      console.error("Error creating cache directory:", error);
    }
  }
}

// Save system prompt to cache file
export function saveSystemPromptToCache(prompt) {
  try {
    ensureCacheDirectory();

    const cacheData = {
      prompt,
      timestamp: new Date().toISOString(),
    };

    fs.writeFileSync(CACHE_FILE_PATH, JSON.stringify(cacheData, null, 2));
    console.log("System prompt saved to cache");
    return true;
  } catch (error) {
    console.error("Error saving system prompt to cache:", error);
    return false;
  }
}

// Read system prompt from cache file
function readSystemPromptFromCache() {
  try {
    if (fs.existsSync(CACHE_FILE_PATH)) {
      const cacheData = JSON.parse(fs.readFileSync(CACHE_FILE_PATH, "utf8"));
      console.log(
        "System prompt loaded from cache (saved at:",
        cacheData.timestamp,
        ")"
      );
      return cacheData.prompt;
    }
    return null;
  } catch (error) {
    console.error("Error reading system prompt from cache:", error);
    return null;
  }
}

/**
 * Function to read the system prompt from cache or Supabase settings
 * @param {boolean} forceRefresh - Force refresh from database instead of using cache
 * @returns {Promise<string>} Promise resolving to the system prompt
 */
export async function getSystemPrompt(forceRefresh = false) {
  try {
    // Try to get the system prompt from cache first (if not forcing refresh)
    if (!forceRefresh) {
      const cachedPrompt = readSystemPromptFromCache();
      if (cachedPrompt) {
        console.log("Using cached system prompt");
        return cachedPrompt;
      }
      console.log("No cached system prompt found, fetching from database");
    } else {
      console.log("Force refreshing system prompt from database");
    }

    // Get settings from Supabase
    const { data: settingsData, error } = await supabaseClient
      .from("settings")
      .select("settings_data")
      .eq("category", "general")
      .single();

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    // If no settings found, try to get AI settings
    if (!settingsData) {
      const { data: aiSettings, error: aiError } = await supabaseClient
        .from("settings")
        .select("settings_data")
        .eq("category", "ai")
        .single();

      if (aiError && aiError.code !== "PGRST116") {
        throw aiError;
      }

      // If AI settings exist, use the system prompt
      if (
        aiSettings &&
        aiSettings.settings_data &&
        aiSettings.settings_data.systemPrompt
      ) {
        const prompt = aiSettings.settings_data.systemPrompt;
        // Save to cache
        saveSystemPromptToCache(prompt);
        return prompt;
      }

      // If no settings found, return fallback prompt
      console.warn("No settings found in Supabase, using fallback prompt");
      return FALLBACK_PROMPT;
    }

    // Extract settings
    const generalSettings = settingsData.settings_data;
    const botName = generalSettings?.botName || "WhatsApp Assistant";
    const language = generalSettings?.language || "English";

    // Get AI settings for system prompt
    const { data: aiSettings, error: aiError } = await supabaseClient
      .from("settings")
      .select("settings_data")
      .eq("category", "ai")
      .single();

    if (aiError && aiError.code !== "PGRST116") {
      throw aiError;
    }

    // Get base system prompt
    const baseSystemPrompt = aiSettings?.settings_data?.systemPrompt;

    // Check if base system prompt exists
    if (!baseSystemPrompt) {
      console.warn("Base system prompt not found in settings, using fallback");
      return FALLBACK_PROMPT;
    }

    // Construct the final system prompt
    const finalSystemPrompt = `You are ${botName}. Respond in ${language}. ${baseSystemPrompt}`;

    // Save to cache
    saveSystemPromptToCache(finalSystemPrompt);

    return finalSystemPrompt;
  } catch (error) {
    console.error("Error reading system prompt from Supabase settings:", error);

    // Try to get from cache as a fallback if there's a database error
    const cachedPrompt = readSystemPromptFromCache();
    if (cachedPrompt) {
      console.log(
        "Using cached system prompt as fallback after database error"
      );
      return cachedPrompt;
    }

    // Return a fallback prompt in case of error
    return FALLBACK_PROMPT;
  }
}
