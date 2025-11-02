/**
 * ChatHistory Durable Object
 * Manages persistent chat history for the AI chat application
 */

interface ChatMessage {
	role: 'user' | 'assistant';
	content: string;
	timestamp: number;
}

export class ChatHistory implements DurableObject {
	private state: DurableObjectState;
	private env: Env;

	constructor(state: DurableObjectState, env: Env) {
		this.state = state;
		this.env = env;
	}

	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url);
		const method = request.method;

		try {
			switch (method) {
				case 'GET':
					return await this.getHistory();
				
				case 'POST':
					return await this.addMessage(request);
				
				case 'DELETE':
					return await this.clearHistory();
				
				default:
					return new Response('Method not allowed', { status: 405 });
			}
		} catch (error) {
			console.error('Error in ChatHistory Durable Object:', error);
			return new Response('Internal server error', { status: 500 });
		}
	}

	/**
	 * Retrieve the chat history
	 */
	private async getHistory(): Promise<Response> {
		const history = await this.state.storage.get<ChatMessage[]>('messages') || [];
		
		return new Response(JSON.stringify({ history }), {
			headers: { 'Content-Type': 'application/json' },
		});
	}

	/**
	 * Add a new message to the chat history
	 */
	private async addMessage(request: Request): Promise<Response> {
		const body = await request.json() as { role: 'user' | 'assistant'; content: string };
		
		if (!body.role || !body.content) {
			return new Response('Invalid message format', { status: 400 });
		}

		// Get existing history
		const history = await this.state.storage.get<ChatMessage[]>('messages') || [];
		
		// Add new message with timestamp
		const newMessage: ChatMessage = {
			role: body.role,
			content: body.content,
			timestamp: Date.now(),
		};
		
		history.push(newMessage);
		
		// Save updated history
		await this.state.storage.put('messages', history);
		
		return new Response(JSON.stringify({ 
			success: true,
			message: newMessage 
		}), {
			headers: { 'Content-Type': 'application/json' },
		});
	}

	/**
	 * Clear all chat history
	 */
	private async clearHistory(): Promise<Response> {
		await this.state.storage.delete('messages');
		
		return new Response(JSON.stringify({ 
			success: true,
			message: 'Chat history cleared' 
		}), {
			headers: { 'Content-Type': 'application/json' },
		});
	}
}
