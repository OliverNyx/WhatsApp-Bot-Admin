import { TextLoader } from "langchain/document_loaders/fs/text";
export async function loadText(path) {
    const loader = new TextLoader(path);
    const docs = await loader.load();
    return docs;
}
