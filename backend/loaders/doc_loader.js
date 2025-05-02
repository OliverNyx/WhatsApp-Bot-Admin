import { DocxLoader } from "@langchain/community/document_loaders/fs/docx";
export async function loadDoc(path) {
    const loader = new DocxLoader(path);
    const docs = await loader.load();
    return docs;
}
