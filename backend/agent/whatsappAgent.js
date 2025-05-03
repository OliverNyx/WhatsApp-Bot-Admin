// Load environment variables from .env file
import "dotenv/config";
import { getSystemPrompt } from "../utils/system-prompt.js";
// Import required dependencies
import { TavilySearchResults } from "@langchain/community/tools/tavily_search";
import { ChatOpenAI } from "@langchain/openai";
import { MemorySaver } from "@langchain/langgraph";
import { HumanMessage } from "@langchain/core/messages";
import { createReactAgent } from "@langchain/langgraph/prebuilt";

import { retrievertool } from "../tools/retrival.js";

// Define the tools for the agent to use
const agentTools = [
  // Web search tool for real-time information
  new TavilySearchResults({ maxResults: 10 }),

  retrievertool, //Get the data from vectorstores
];
// Create a model for  agent
const Model = new ChatOpenAI({
  model: "gpt-4o",
  temperature: 0,
});
// Initialize memory to persist state between graph runs
const agentMemory = new MemorySaver();
/**
 * Run the  agent with a message and thread ID
 * @param options Options for running the agent
 * @returns The agent's response
 */
export async function runAgent(options = {}) {
  try {
    const { message = "Hello, how can you help me?", threadId = "default" } =
      options;
    console.log(
      `Running Agent with message: "${message}" (Thread ID: ${threadId})`
    );

    // Create a new agent instance with the system prompt from cache
    // This ensures we use the cached version for better performance
    console.log("Getting system prompt for agent...");
    const startTime = Date.now();
    const systemPrompt = await getSystemPrompt(); // Will use cache if available
    const endTime = Date.now();
    console.log(`System prompt loaded in ${endTime - startTime}ms`);

    const freshAgent = createReactAgent({
      llm: Model,
      tools: agentTools,
      checkpointSaver: agentMemory,
      prompt: systemPrompt, // Use the awaited system prompt
    });

    // Call the agent with the provided message and thread ID for memory persistence
    const response = await freshAgent.invoke(
      { messages: [new HumanMessage(message)] },
      { configurable: { thread_id: threadId } }
    );

    const agentResponse =
      response.messages[response.messages.length - 1].content;

    return {
      content: agentResponse,
      threadId: threadId,
    };
  } catch (error) {
    console.error("Error running WhatsApp Agent:", error);
    throw error;
  }
}
