import {Worker} from "bullmq";
import connection from "../lib/redis";
import {extract_document} from "@/lib/extraction";


const worker = new Worker(
    "document_processing",
    async (job)  => {
        console.log(`processing job ${job.id}`, job.data)
        await extract_document(job.data)
    },
    {connection}
)

worker.on("completed", (job) => console.log(`Job ${job.id} done`));
worker.on("failed", (job, err) => console.error(`Job ${job?.id} failed`, err));