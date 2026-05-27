import  {z} from "zod";

export const fileUploadSchema = z.instanceof(File).refine((file) => {
    const allowedExtensions:string[] = ['pdf', 'docx', "txt"];
    const extensions: string | undefined= file.name.split(".").pop();
    return allowedExtensions.includes(extensions ?? "");
}, "File type is restricted.")