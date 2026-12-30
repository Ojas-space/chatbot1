# Local Chat

A private, local-first chat interface for language models served by [Ollama](https://ollama.com). Built with React and Vite.

## Features

- Stream responses from a locally running Ollama instance.
- Switch between installed local models.
- Keep conversation history in browser local storage.
- Create, switch between, and delete conversations.
- Edit and resend prompts, regenerate responses, and stop generation.
- Copy assistant messages and view conversation statistics.
- Render Markdown, tables, lists, and code blocks.
- Responsive dark interface with keyboard-friendly controls.

## Requirements

- Node.js 20.19+ or 22.12+ (Vite 8 requirement).
- Ollama installed and running locally.
- At least one model pulled in Ollama, for example `ollama pull qwen2.5-coder:7b`.

## Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The app expects Ollama at `http://localhost:11434`.

If the browser cannot connect to Ollama, check that the Ollama service is running and configure `OLLAMA_ORIGINS` to allow the Vite development origin. Restart Ollama after changing its environment.

## Production build

```bash
npm run lint
npm run build
npm run preview
```

## Privacy and storage

Inference requests are sent to the local Ollama service. Conversation history is stored in this browser's local storage; it is not synced to a server. Clearing browser site data will remove saved chats. Avoid entering secrets into prompts if other people can access the same browser profile.

## Notes

This project does not include a hosted inference backend or online account system. Model availability depends on the models installed in your local Ollama instance.
