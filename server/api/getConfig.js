import fs from 'fs';
import { defineEventHandler } from 'h3';

export default defineEventHandler(async () => {
    const filePath = './data/list/chat-list.json';

    try {
        const data = await fs.readFileSync(filePath, { encoding: 'utf8', flag: 'r' });
        return JSON.parse(data);
    } catch (error) {
        // If the file doesn't exist or there's an error reading it, create an empty array
        if (error.code === 'ENOENT') { 
            // Ensure the directory exists before writing the file
            const directory = './data/list';
            if (!fs.existsSync(directory)) {
                fs.mkdirSync(directory, { recursive: true });
            }

            // Write an empty array to the file
            await fs.writeFileSync(filePath, JSON.stringify([])); 
            return []; 
        } else {
            console.error('Error reading chat list:', error);
            // Handle other errors (e.g., invalid JSON) as needed
            return []; // Or return an error response
        }
    }
});