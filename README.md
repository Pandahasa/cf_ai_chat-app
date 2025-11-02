# CF AI Chat App

An AI-powered chat application built on Cloudflare's infrastructure stack.

## Overview

This application demonstrates the power of Cloudflare's serverless platform by combining:

- **Cloudflare Workers**: Serverless compute for handling API requests
- **Durable Objects**: Stateful storage for managing chat history with SQLite backend
- **Workers AI**: LLM integration using Llama 3 8B model for intelligent responses
- **Static Assets**: Frontend hosting via Cloudflare's global CDN

## Live Demo

🚀 **Deployed Application**: [https://cf-ai-chat-app.sidpanda65.workers.dev](https://cf-ai-chat-app.sidpanda65.workers.dev)

## Architecture

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────┐
│ Cloudflare Workers      │
│ (src/index.ts)          │
│ - Routes API requests   │
│ - Serves static assets  │
└────┬────────────────┬───┘
     │                │
     │                ▼
     │   ┌────────────────────────┐
     │   │ Workers AI             │
     │   │ (@cf/meta/llama-3-8b)  │
     │   │ - Generates responses  │
     │   │ - Context-aware chat   │
     │   └────────────────────────┘
     │
     ▼
┌──────────────────────────┐
│ Durable Objects          │
│ (SQLite-backed storage)  │
│ - Persistent history     │
│ - Message storage        │
└──────────────────────────┘
```

## Features

- 💬 **Real-time chat interface** with clean, modern UI
- 🤖 **AI-powered responses** using Cloudflare's Llama 3 8B model
- 💾 **Persistent chat history** that survives page refreshes
- 🧠 **Context-aware conversations** - AI remembers previous messages
- 🚀 **Globally distributed** on Cloudflare's edge network
- 📱 **Responsive design** works on desktop and mobile
- ⚡ **Fast and scalable** serverless architecture

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Cloudflare account (for deployment)
- Wrangler CLI (installed via npm)

### Local Development

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start the development server:**

   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:8787`

4. **Test the chat:**
   - Type a message and press Enter or click Send
   - Watch the AI respond in real-time
   - Refresh the page to see your history persist

### Deployment

Deploy to Cloudflare:

```bash
npm run deploy
```

The deployment will:

- Build and upload your Worker code
- Set up Durable Objects with SQLite storage
- Configure Workers AI binding
- Deploy static assets to Cloudflare's CDN
- Provide you with a live URL

## Project Structure

```
cf-ai-chat-app/
├── src/
│   ├── index.ts        # Main worker logic
│   └── durable.ts      # Durable Object implementation
├── static/
│   ├── index.html      # Chat interface
│   ├── style.css       # Styling
│   └── script.js       # Frontend logic
├── wrangler.jsonc      # Cloudflare configuration
├── package.json
├── PROMPTS.md         # Development prompts
└── README.md          # This file
```

## API Endpoints

### `POST /api/chat`

Send a message and get an AI response.

**Request:**

```json
{
	"message": "Hello, how are you?"
}
```

**Response:**

```json
{
	"response": "I'm doing well, thank you! How can I help you today?"
}
```

### `GET /api/chat`

Retrieve chat history.

**Response:**

```json
{
	"history": [
		{
			"role": "user",
			"content": "Hello",
			"timestamp": 1699000000000
		},
		{
			"role": "assistant",
			"content": "Hi there!",
			"timestamp": 1699000001000
		}
	]
}
```

### `DELETE /api/chat`

Clear chat history.

**Response:**

```json
{
	"success": true,
	"message": "Chat history cleared"
}
```

## Tech Stack

- **Runtime**: Cloudflare Workers (V8 Isolates)
- **AI Model**: Llama 3 8B Instruct (`@cf/meta/llama-3-8b-instruct`)
- **Storage**: Durable Objects with SQLite backend
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Language**: TypeScript
- **Package Manager**: npm

## How It Works

1. **User sends a message** via the frontend interface
2. **Worker receives the request** at `/api/chat`
3. **Message is stored** in Durable Object (persistent storage)
4. **Chat history is retrieved** from Durable Object
5. **History is sent to Workers AI** (Llama 3 8B model)
6. **AI generates a response** based on conversation context
7. **Response is stored** in Durable Object
8. **Response is returned** to the user and displayed

## Learn More

- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [Durable Objects](https://developers.cloudflare.com/workers/runtime-apis/durable-objects/)
- [Workers AI](https://developers.cloudflare.com/workers-ai/)
- [Cloudflare Assets](https://developers.cloudflare.com/workers/static-assets/)

## License

MIT
