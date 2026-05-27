import {Queue} from "bullmq";
import connection from "@/lib/redis";


export const documentQueue = new Queue(
    "document_processing", {
        connection
    }
)