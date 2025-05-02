import { embeddings } from "../utils/embeddings.js";
import { supabaseClient } from "../utils/supabase.js";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { splitDocument } from "../utils/splitter.js";
import { loadPDF } from "../loaders/pdf_loader.js";
import { loadDocx } from "../loaders/docx_loader.js";
import { loadDoc } from "../loaders/doc_loader.js";
import { loadText } from "../loaders/text_loader.js";
import { v4 as uuidv4 } from "uuid";
/**
 * Creates a vector store from a document file
 * @param path Path to the document file
 * @param fileType Type of the file (pdf, docx, doc, txt)
 * @param additionalMetadata Additional metadata to include with each document
 * @returns The created vector store
 */
export async function createVectorStore(
  path,
  fileType,
  additionalMetadata = {}
) {
  // If fileType is not provided, try to determine it from the file extension
  if (!fileType) {
    const extension = path.split(".").pop()?.toLowerCase();
    if (extension) {
      fileType = extension;
    } else {
      throw new Error(
        "Could not determine file type from path and no fileType provided"
      );
    }
  }
  console.log(`Loading document from ${path} with type ${fileType}...`);
  // Load documents based on file type
  let docs;
  switch (fileType.toLowerCase()) {
    case "pdf":
      console.log("Loading PDF document...");
      docs = await loadPDF(path);
      break;
    case "docx":
      console.log("Loading DOCX document...");
      docs = await loadDocx(path);
      break;
    case "doc":
      console.log("Loading DOC document...");
      docs = await loadDoc(path);
      break;
    case "txt":
      console.log("Loading TXT document...");
      docs = await loadText(path);
      break;
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
  console.log(`Loaded ${docs.length} pages/sections from document`);

  // Split the documents into smaller chunks
  const splitDocs = await splitDocument(docs);
  console.log(`Split docs into ${splitDocs.length} chunks`);

  // Enhance each document with additional metadata
  splitDocs.forEach((doc) => {
    // Preserve existing metadata and merge with additional metadata
    doc.metadata = {
      ...doc.metadata,
      ...additionalMetadata,
    };
  });

  const vectorStore = new SupabaseVectorStore(embeddings, {
    client: supabaseClient,
    tableName: "documents",
    queryName: "match_documents",
  });

  // Generate UUIDs for each document
  const ids = splitDocs.map(() => uuidv4());

  console.log(
    `Adding ${splitDocs.length} documents with UUIDs to vector store...`
  );
  await vectorStore.addDocuments(splitDocs, { ids });
  console.log("Documents successfully added to vector store");

  return { vectorStore, chunkCount: splitDocs.length };
}
