import {Worker} from "bullmq";
import connection from "../lib/redis";
import {extract_document} from "@/lib/extraction";
import {uploadFile} from "@/lib/supabase/uploadFile";
import {generate_chunk} from "@/lib/chunk";
import {generate_embeddings} from "@/lib/embeddings";
import {upsert_embeddings} from "@/lib/pinecone";
import {prisma} from "@/lib/db";



const worker = new Worker(
    "document_processing",
    async (job)  => {
        console.log(`processing job ${job.id}`, job.data)
        const fileId = job.data["fileId"] || job.data["id"];
        const userId = job.data["userId"];
        const fileName = job.data["fileName"];
        const fileType = job.data["fileType"];
        const filePath = job.data["filePath"];
        const fileHash = job.data["fileHash"];

        if (!fileId) {
            console.error("Skipping job: fileId is missing from job data");
            return;
        }

        const extracted_text = await extract_document({
            fileId,
            userId,
            fileName,
            fileType,
            filePath,
            fileHash
        })

        const buffer = Buffer.from(extracted_text ?? "");
        await uploadFile(buffer, fileId + "/" + fileName + ".md", "application/markdown")

        if (!extracted_text) {
            console.error("No text extracted from document")
            return
        }
        // generate chunks
        const chunks = generate_chunk(extracted_text)
        const embeddings = await generate_embeddings(chunks, userId, fileName, fileHash)
        await upsert_embeddings(embeddings, userId, fileHash)
        await prisma.file.update({
            where: {
                id: fileId
            }, data: {
                file_status: "processed"
            }
        })
    },
    {connection}
)

worker.on("completed", (job) => console.log(`Job ${job.id} done`));
worker.on("failed", (job, err) => console.error(`Job ${job?.id} failed`, err));