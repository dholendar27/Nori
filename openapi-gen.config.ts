
const config = {
    schemaType: 'zod', // or 'ts' depending on your schema strategy
    apiDir: 'app',     // Points to your root app folder instead of src/app/api
    docsConfig: {
        provider: 'swagger',
        title: 'Nori API Documentation',
        version: '1.0.0',
    },
};

export default config;
