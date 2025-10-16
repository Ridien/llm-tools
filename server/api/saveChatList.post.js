import fs from 'fs';
import { createError, defineEventHandler, readBody } from 'h3';

export default defineEventHandler(async (event) => {
    try {
        const chatList = (await readBody(event)).chatList; 

        const directory = 'data/list'; // Include 'list' in the directory path
        const filePath = `${directory}/chat-list.json`;

        // Ensure the directory exists before writing the file
        if (!fs.existsSync(directory)) {
            fs.mkdirSync(directory, { recursive: true }); // recursive: true creates parent directories if needed
        }

        // Write the JSON array to the file
        await fs.writeFileSync(filePath, JSON.stringify(chatList));

        return { message: 'Chat list saved successfully!' };
    } catch (error) {
        console.error('Error saving chat list:', error);
        return createError({
            statusCode: 500,
            statusMessage: 'Error saving chat list.',
        });
    }
});