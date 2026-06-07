import {Pinecone} from "@pinecone-database/pinecone";
import {embeddings} from "@/lib/embeddings";

export async function upsert_embeddings(embeddings: any, user_id: string, file_hash: string) {
    const pinecone_api_key = process.env.PINECONE_API_KEY;
    const pinecone_index_name = process.env.PINECONE_INDEX_NAME;
    const pinecone_index_host = process.env.PINECONE_INDEX_HOST;

    if (!pinecone_api_key) {
        throw new Error("Missing environment variable: PINECONE_API_KEY");
    }

    if (!pinecone_index_name) {
        throw new Error("Missing environment variable: PINECONE_INDEX_NAME");
    }

    if (!pinecone_index_host) {
        throw new Error("Missing environment variable: PINECONE_INDEX_HOST");
    }

    const pc = new Pinecone({apiKey:pinecone_api_key})
    const index = pc.index(pinecone_index_name, pinecone_index_host);

    // check if the embeddings are present
    const results = await index.fetchByMetadata({
        filter: {file_hash: {$eq: file_hash}}, namespace: user_id
    })

    if (
        results?.records &&
        Object.keys(results.records).length === embeddings.length
    ) {
        throw new Error("All embeddings already exist. Nothing to upsert.");
    }

    if (!embeddings || !Array.isArray(embeddings) || embeddings.length === 0) {
        throw new Error("No embeddings to upsert");
    }

    await index.namespace(user_id).upsert({ records: embeddings });
}


export async function delete_embeddings(user_id: string, file_hash: string) {
    const pinecone_api_key = process.env.PINECONE_API_KEY;
    const pinecone_index_name = process.env.PINECONE_INDEX_NAME;
    const pinecone_index_host = process.env.PINECONE_INDEX_HOST;

    if (!pinecone_api_key) {
        throw new Error("Missing environment variable: PINECONE_API_KEY");
    }

    if (!pinecone_index_name) {
        throw new Error("Missing environment variable: PINECONE_INDEX_NAME");
    }

    if (!pinecone_index_host) {
        throw new Error("Missing environment variable: PINECONE_INDEX_HOST");
    }

    const pc = new Pinecone({apiKey:pinecone_api_key})
    const index = pc.index(pinecone_index_name, pinecone_index_host);

    const ns = index.namespace(user_id)


    await ns.deleteMany({
        filter: {file_hash: {$eq: file_hash}, user_id: {$eq: user_id}},
    });
}

export async function semantic_search(message: string, user_id: string) {
    const embeds = await embeddings(message)
    let topK: string[] = []
    const pinecone_api_key = process.env.PINECONE_API_KEY;
    const pinecone_index_name = process.env.PINECONE_INDEX_NAME;
    const pinecone_index_host = process.env.PINECONE_INDEX_HOST;

    if (!pinecone_api_key) {
        throw new Error("Missing environment variable: PINECONE_API_KEY");
    }

    if (!pinecone_index_name) {
        throw new Error("Missing environment variable: PINECONE_INDEX_NAME");
    }

    if (!pinecone_index_host) {
        throw new Error("Missing environment variable: PINECONE_INDEX_HOST");
    }

    const pc = new Pinecone({apiKey:pinecone_api_key})
    const index = pc.index(pinecone_index_name, pinecone_index_host);

    const chunks = await index.query({
        namespace: user_id,
        vector: embeds, // float array from Google embedding
        topK: 5,
        includeValues: true,
        includeMetadata: true
    });

    for (const chunk of chunks.matches ?? []) {
        topK.push(String(chunk.metadata?.chunk_text ?? ""));
    }

    return topK

}