import { DocxLoader } from "@langchain/community/document_loaders/fs/docx";
export async function loadDocx(path) {
    const loader = new DocxLoader(path);
    const docs = await loader.load();
    return docs;
}
