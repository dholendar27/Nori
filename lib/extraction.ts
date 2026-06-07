import {EXTRACTIONPROMPT} from "@/prompts/extraction";
import {downloadFile} from "@/lib/supabase/downloadFile";
import {createVertex} from "@ai-sdk/google-vertex";
import {generateText} from "ai";

interface fileDetails {
    fileName: string
    fileType: string
    filePath: string
    userId: string
    fileId: string
    fileHash: string
}

const vertex = createVertex({
    apiKey: process.env.GOOGLE_VERTEX_API_KEY,
});


export const extract_document = async (details: fileDetails) => {
    console.log("Starting document extraction");
    console.log("File details:", {
        fileName: details.fileName,
        fileType: details.fileType,
        filePath: details.filePath,
        userId: details.userId,
        fileId: details.fileId,
        fileHash: details.fileHash
    });

    try {
        console.log("Downloading file from storage...");
        const base64: string = await downloadFile(details.filePath);
        console.log("File downloaded successfully");
        console.log("Base64 size:", base64?.length);

        console.log("Sending request to Gemini model...");
        console.log("Model: gemini-2.5-flash");
        console.log("MimeType:", details.fileType);


        const {text} = await generateText({
            model: vertex("gemini-2.5-flash"),
            messages: [
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: EXTRACTIONPROMPT,
                        },
                        {
                            type: 'file',
                            data: base64,
                            mediaType: details.fileType,
                        },
                    ],
                },
            ],
        })
        console.log("Received response from Gemini");

        if (!text) {
            console.warn("Empty response text received from model");
        } else {
            console.log("Extracted text length:", text.length);
        }

        console.log("Extracted Output:");
        console.log(text);

        return text;

    } catch (error: any) {
        console.error("Error in extract_document:", error);
        console.error("Stack:", error?.stack);
        throw error;
    }
};