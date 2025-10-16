# API KEY CONFIGURATION

Place your gemini api key inside 

.env
GEMINI_API_KEY=your_key

# Script usage

1. Write your prompt inside the script/prompt.txt file
2. run node .\script\chat_generate.cjs
3. you can point to a different history file by passing it as the second argument node, like so: .\script\chat_generate.cjs history_1.json 
4. your output will be logged and written to script/output.txt, and your history will be saved to the path .\history_files\history.json
5. you can configure the generation settings inside .\script\config.json

# Nuxt 3 Minimal Starter

Look at the [Nuxt 3 documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install the dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm run dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm run build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm run preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
