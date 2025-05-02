import { createRetrieverTool } from "langchain/tools/retriever";
import { embeddings } from "../utils/embeddings.js";
import { supabaseClient } from "../utils/supabase.js";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
/**
 * Initialize the Supabase vector store for commercial real estate data
 */
const vectorStore = new SupabaseVectorStore(embeddings, {
  client: supabaseClient,
  tableName: "documents",
  queryName: "match_documents",
});
/**
 * Create a retriever with configuration
 * - k: number of documents to retrieve (4 is a good default)
 * - metadata filter can be applied if needed for specific document types
 */
const retriever = vectorStore.asRetriever({
  k: 4,
});
/**
 * Export the retriever tool for use in the agent
 */
export const retrievertool = createRetrieverTool(retriever, {
  name: "retrieve_data_from_knowledgebase",
  description:
    "ALWAYS USE THIS TOOL FIRST to search the knowledge base before answering questions. This is the primary source of truth for  data.",
});
