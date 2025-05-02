import { supabaseClient } from "../utils/supabase.js";
async function setupSupabaseVectorStore() {
    console.log("Setting up Supabase vector store...");
    try {
        // Enable pgvector extension
        console.log("Enabling pgvector extension...");
        const { error: extensionError } = await supabaseClient.from('_extensions').select('*').limit(1);
        if (extensionError) {
            console.error("Error checking extensions:", extensionError);
        }
        // Create documents table if it doesn't exist
        console.log("Creating documents table if it doesn't exist...");
        const { error: tableError } = await supabaseClient
            .from('documents')
            .select('id')
            .limit(1);
        if (tableError && tableError.code === 'PGRST116') {
            console.log("Table doesn't exist, need to create it");
            // We can't create tables directly through the JS client, this would need to be done through the Supabase dashboard
            console.log("Please create the documents table through the Supabase dashboard with the following SQL:");
            console.log(`
        -- Enable the pgvector extension to work with embedding vectors
        create extension if not exists vector;

        -- Create a table to store your documents
        create table if not exists documents (
          id uuid primary key,
          content text, -- corresponds to Document.pageContent
          metadata jsonb, -- corresponds to Document.metadata
          embedding vector(1536) -- 1536 works for OpenAI embeddings, change if needed
        );

        -- Create a function to search for documents
        create or replace function match_documents (
          query_embedding vector(1536),
          match_count int DEFAULT null,
          filter jsonb DEFAULT '{}'
        ) returns table (
          id uuid,
          content text,
          metadata jsonb,
          embedding jsonb,
          similarity float
        )
        language plpgsql
        as $$
        #variable_conflict use_column
        begin
          return query
          select
            id,
            content,
            metadata,
            (embedding::text)::jsonb as embedding,
            1 - (documents.embedding <=> query_embedding) as similarity
          from documents
          where metadata @> filter
          order by documents.embedding <=> query_embedding
          limit match_count;
        end;
        $$;
      `);
        }
        else {
            console.log("Documents table exists");
        }
        // Check if the match_documents function exists
        console.log("Checking if match_documents function exists...");
        const { error: functionError } = await supabaseClient.rpc('match_documents', {
            query_embedding: Array(1536).fill(0),
            match_count: 1,
            filter: {}
        });
        if (functionError && functionError.message.includes('Could not find the function')) {
            console.log("Function doesn't exist, need to create it");
            console.log("Please create the match_documents function through the Supabase dashboard with the SQL provided above");
        }
        else if (functionError) {
            console.log("Function exists but returned an error:", functionError);
        }
        else {
            console.log("Match_documents function exists and works correctly");
        }
        console.log("Setup check completed");
    }
    catch (error) {
        console.error("Error setting up Supabase vector store:", error);
        throw error;
    }
}
setupSupabaseVectorStore()
    .then(() => console.log("Setup completed"))
    .catch(error => console.error("Setup failed:", error));
