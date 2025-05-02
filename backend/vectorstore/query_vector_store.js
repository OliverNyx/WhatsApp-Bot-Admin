import { embeddings } from "../utils/embeddings.js";
import { supabaseClient } from "../utils/supabase.js";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
/**
 * Query the vector store for similar documents
 * @param query The query text to search for
 * @param k Number of results to return (default: 3)
 * @param filter Optional metadata filter
 * @returns Array of documents with their similarity scores
 */
export async function queryVectorStore(query, k = 3, filter = {}) {
    console.log(`Querying vector store with: "${query}"`);
    // Initialize the vector store
    const vectorStore = new SupabaseVectorStore(embeddings, {
        client: supabaseClient,
        tableName: "documents",
        queryName: "match_documents",
    });
    try {
        // Perform similarity search with scores
        const results = await vectorStore.similaritySearchWithScore(query, k, filter);
        console.log(`Found ${results.length} results for query: "${query}"`);
        // Return the results
        return results;
    }
    catch (error) {
        console.error("Error querying vector store:", error);
        throw error;
    }
}
/**
 * Create a retriever from the vector store
 * @param filter Optional metadata filter
 * @param k Number of results to return (default: 4)
 * @returns A retriever that can be used in LangChain
 */
export function createVectorStoreRetriever(filter = {}, k = 4) {
    // Initialize the vector store
    const vectorStore = new SupabaseVectorStore(embeddings, {
        client: supabaseClient,
        tableName: "documents",
        queryName: "match_documents",
    });
    // Return a retriever with the specified configuration
    return vectorStore.asRetriever();
}
