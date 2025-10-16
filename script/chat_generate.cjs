const {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} = require("@google/generative-ai");
require('dotenv').config();
const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);
const fs = require('fs')
const data = JSON.parse(fs.readFileSync('script/config.json', { encoding: 'utf8', flag: 'r' }));

// Get history file path from command line arguments or default to /history_files/history.txt
const historyFilePath = process.argv[2] || 'history.json';
const historyFileFullPath = 'script/history_files/' + historyFilePath;

// Check if history file exists, if not, create it with an empty array
if (!fs.existsSync(historyFileFullPath)) {
  fs.writeFileSync(historyFileFullPath, JSON.stringify([], null, 2));
  console.log(`History file ${historyFilePath} created.`);
}

const history = JSON.parse(fs.readFileSync('script/history_files/' + historyFilePath, { encoding: 'utf8', flag: 'r' }));

const model = genAI.getGenerativeModel({
  model: data.model,
  systemInstruction: data.systemInstruction,
});

const generationConfig = {
    "temperature": data.temperature,
    "top_p": data.top_p,
    "top_k": data.top_k,
    "max_output_tokens": data.max_output_tokens,
    "response_mime_type": data.response_mime_type
}

const chatSession = model.startChat({
    generationConfig,
    "safety_settings": [
      {
          "category": HarmCategory.HARM_CATEGORY_HARASSMENT,
          "threshold": HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
      {
          "category": HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          "threshold": HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
      {
        "category": HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        "threshold": HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
      {
        "category": HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        "threshold": HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
    ],
    history: history,
});

const prompt = fs.readFileSync('script/prompt.txt', { encoding: 'utf8', flag: 'r' })

async function sendMessage () {
  const {response} = await chatSession.sendMessage(prompt);
  console.log(response.text())
  fs.writeFileSync('script/output.txt', response.text());

  fs.writeFileSync('script/history_files/' + historyFilePath, JSON.stringify(history, null, 2));
}

sendMessage()