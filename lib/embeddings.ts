import {embed} from "ai";
import {google} from "@ai-sdk/google"
import {TextNode, Metadata} from "llamaindex";


type PineconeVector = {
    id: string;
    values: number[];
    metadata: {
        user_id: string;
        file_name: string;
        chunk_text: string;
    };
};


export async function embeddings(text: string) {
    const {embedding} = await embed({
        model: google.embeddingModel("gemini-embedding-2-preview"),
        value: text
    })
    return embedding
}

export async  function generate_embeddings(chunks: TextNode<Metadata>[], user_id: string, file_name: string, file_hash: string) {
    const embed: PineconeVector[] = []
    for (let chunk of chunks) {
        const embedding = await embeddings(chunk.text)
        const data = {
            id: `chunk_${Date.now()}`, // Pinecone requires a unique string ID for every vector
            values: embedding,         // Your numerical array coordinates
            metadata: {
                user_id: user_id,
                file_name: file_name,  // Fixed: changed comma to colon
                chunk_text: chunk.text, // Pinecone requires text to live in metadata to read it back
                file_hash: file_hash
            }
        };
        embed.push(data)
    }
    console.log(embed)
    return embed
}

