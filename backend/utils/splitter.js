import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
export async function splitDocument(docs) {
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 100,
    });
    const docOutput = await splitter.splitDocuments(docs);
    console.log(`splitted docs into ${docOutput.length} chunks`);
    return docOutput;
}
