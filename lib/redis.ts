import Redis from "ioredis";

const connection = new Redis({
    name: process.env.REDIS_NAME,
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD,
    maxRetriesPerRequest: null
})

export default connection