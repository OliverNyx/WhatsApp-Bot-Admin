// Import the system prompt from Supabase settings
import { supabaseClient } from "./supabase.js";

// Default fallback prompt in case of error
const FALLBACK_PROMPT =
  "You are a helpful WhatsApp assistant. Always be polite, concise, and helpful in your responses. If you don't know something, say so rather than making up information.";

/**
 * Function to read the system prompt from Supabase settings
 * @returns {Promise<string>} Promise resolving to the system prompt
 */
export async function getSystemPrompt() {
  try {
    console.log("Fetching system prompt from Supabase database");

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
        return aiSettings.settings_data.systemPrompt;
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

    return finalSystemPrompt;
  } catch (error) {
    console.error("Error reading system prompt from Supabase settings:", error);

    // Return a fallback prompt in case of error
    return FALLBACK_PROMPT;
  }
}
