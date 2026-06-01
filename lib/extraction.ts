import {GoogleGenAI} from "@google/genai";
import {EXTRACTIONPROMPT} from "@/prompts/extraction";
import {downloadFile} from "@/lib/supabase/downloadFile";

const GEMINI_API_KEY = process.env.GOOGLE_API_KEY;
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

interface fileDetails {
    fileName: string
    fileType: string
    filePath: string
    userId: string
    fileId: string
    fileHash: string
}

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

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{
                role: "user",
                parts: [
                    { inlineData: { mimeType: details.fileType, data: base64 } },
                ]
            }],
            config: {
                systemInstruction: EXTRACTIONPROMPT,
                temperature: 0,
            }
        });

        console.log("Received response from Gemini");

        if (!response?.text) {
            console.warn("Empty response text received from model");
        } else {
            console.log("Extracted text length:", response.text.length);
        }

        console.log("Extracted Output:");
        console.log(response.text);

        return response.text;

    } catch (error: any) {
        console.error("Error in extract_document:", error);
        console.error("Stack:", error?.stack);
        throw error;
    }
};