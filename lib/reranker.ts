import { createCohere } from '@ai-sdk/cohere';
import { rerank } from "ai";

const cohere = createCohere({
    apiKey: process.env.COHERE_API_KEY
});

export async function reranker(query: string, matches: string[]) {
    const reRanked: string[] = []
    const { ranking } = await rerank({
        model: cohere.reranking("rerank-v3.5"),
        documents: matches,
        query: query,
    });

    for (const rerank of ranking) {
        reRanked.push(rerank?.document)
    }
    return reRanked;
}