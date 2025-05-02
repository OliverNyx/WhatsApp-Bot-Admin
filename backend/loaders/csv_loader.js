import { CSVLoader } from "@langchain/community/document_loaders/fs/csv";
export async function loadCSV(path) {
    const loader = new CSVLoader(path);
    const docs = await loader.load();
    return docs;
}
