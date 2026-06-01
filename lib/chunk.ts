import { MarkdownNodeParser, Document, SentenceSplitter} from "llamaindex";
import type { TextNode} from "llamaindex"
import { getEncoding } from "js-tiktoken";
import {Metadata} from "next";

export function generate_chunk(markdownText: string): TextNode<Metadata>[] {
    const encoder = getEncoding("cl100k_base");
    const markdownNodeParser = new MarkdownNodeParser();
    const doc = new Document({text: markdownText});

    const parsedNodes: TextNode<Metadata>[] = markdownNodeParser.parseNodes([doc]);
    const chunks:TextNode[] = []
    parsedNodes.forEach((node: TextNode<Metadata>) => {
        const tokenSize = encoder.encode(node.text).length;
        if (tokenSize > 512) {
            const sentenceSplitter = new SentenceSplitter({
                chunkSize: 512,
                chunkOverlap: 100,
            });

            const smartChunks = sentenceSplitter.splitTexts([node.text]);
            let tempNode = node
            for (let smartChunk of smartChunks){
                const values: string[] = Object.values(node.metadata);
                const headers: string = values.join(" -> ")
                tempNode.text = headers  +"\n"+ smartChunk
            }
            chunks.push(tempNode)
        }
        else {
            const values: string[] = Object.values(node.metadata);
            const headers: string = values.join(" -> ")
            const tempNodeText = node.text
            node.text = headers +"\n"+ tempNodeText
            chunks.push(node)
        }

    });

    return chunks
}