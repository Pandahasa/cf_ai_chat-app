/**
 * AI Chat Application - Main Worker
 * Handles routing between API endpoints and static assets
 */

import { ChatHistory } from './durable';

export { ChatHistory };

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);
		
		// Handle API routes
		if (url.pathname === '/api/chat') {
			return handleChatRequest(request, env);
		}
		
		// Static assets are automatically served by Cloudflare Workers
		// when using the 'assets' configuration in wrangler.jsonc
		// Just return a 404 for any unhandled API routes
		if (url.pathname.startsWith('/api/')) {
			return new Response('Not Found', { status: 404 });
		}
		
		// Let Cloudflare Workers handle static asset serving
		return new Response('Not Found', { status: 404 });
	},
} satisfies ExportedHandler<Env>;

/**
 * Handle chat API requests
 */
async function handleChatRequest(request: Request, env: Env): Promise<Response> {
	try {
		// Get or create a Durable Object instance with a fixed ID
		const id = env.CHAT_HISTORY.idFromName('chat-session-1');
		const stub = env.CHAT_HISTORY.get(id);
		
		// Handle GET requests - retrieve chat history
		if (request.method === 'GET') {
			return await stub.fetch(request);
		}
		
		// Handle POST requests - add new message
		if (request.method === 'POST') {
			const body = await request.json() as { message: string };
			
			if (!body.message) {
				return new Response(JSON.stringify({ error: 'Message is required' }), {
					status: 400,
					headers: { 'Content-Type': 'application/json' },
				});
			}
			
			// Save user message to Durable Object
			const userMessageRequest = new Request(request.url, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					role: 'user',
					content: body.message,
				}),
			});
			
			await stub.fetch(userMessageRequest);
			
			// Retrieve full chat history from Durable Object
			const historyResponse = await stub.fetch(new Request(request.url, { method: 'GET' }));
			const historyData = await historyResponse.json() as { history: Array<{ role: string; content: string }> };
			
			// Format history for the LLM (converting 'assistant' role to match LLM expectations)
			const messages = historyData.history.map(msg => ({
				role: msg.role === 'assistant' ? 'assistant' : 'user',
				content: msg.content,
			}));
			
			// Call Workers AI LLM to get a response
			const aiResponse = await env.AI.run('@cf/meta/llama-3-8b-instruct', {
				messages: messages,
			}) as { response: string };
			
			// Extract the AI's response text
			const aiMessage = aiResponse.response || 'Sorry, I could not generate a response.';
			
			// Save AI response to Durable Object
			const aiMessageRequest = new Request(request.url, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					role: 'assistant',
					content: aiMessage,
				}),
			});
			
			await stub.fetch(aiMessageRequest);
			
			// Return the AI's response to the client
			return new Response(JSON.stringify({ 
				response: aiMessage 
			}), {
				headers: { 'Content-Type': 'application/json' },
			});
		}
		
		// Handle DELETE requests - clear history
		if (request.method === 'DELETE') {
			return await stub.fetch(request);
		}
		
		return new Response('Method not allowed', { status: 405 });
		
	} catch (error) {
		console.error('Error handling chat request:', error);
		return new Response(JSON.stringify({ 
			error: 'Internal server error' 
		}), {
			status: 500,
			headers: { 'Content-Type': 'application/json' },
		});
	}
}
