
import fs from 'fs'
export default defineEventHandler(async (event) => {
    try {
        const body = await readBody(event);
        const data = body.data;
        const filename = body.filename;

        const directory = './data/history';

        // Construct the full file path
        const filePath = `${directory}/${filename}.json`;

        // Write the JSON data to the file
        await fs.writeFileSync(filePath, JSON.stringify(data));

        return { message: 'Data saved successfully!' };
    } catch (error) {
        console.error('Error saving data:', error);
        return createError({
            statusCode: 500,
            statusMessage: 'Error saving data.',
        });
    }
});