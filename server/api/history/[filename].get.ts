import { defineEventHandler } from 'h3'
import { promises as fs } from 'fs'

export default defineEventHandler(async (event) => {
  const filename = event.context.params.filename as string

  try {
    const fileContent = JSON.parse(await fs.readFile('./data/history/'+ filename+'.json', 'utf-8'))
    return fileContent

  } catch (error) {
    console.error(`Error reading file ${filename}:`, error)
    event.res.statusCode = 404
    return {
      error: 'File not found'
    }
  }
})