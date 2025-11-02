1. Create a new Cloudflare Workers project named `cf-ai-chat-app` using wrangler. The project should be initialized with a 'hello-world' template, be a module-based worker, and have a `wrangler.toml` file.

2. Inside the `cf-ai-chat-app` directory, create the following directory and file structure: A `src` directory. Move the generated worker script into `src/index.ts`. A `static` directory for our frontend files. Inside `static`, create `index.html`, `style.css`, and `script.js`. Create `PROMPTS.md` and `README.md` in the root directory.

3. I need to manage chat history. Let's use Durable Objects for this. Please modify `wrangler.toml` to: Add a new Durable Object binding named `CHAT_HISTORY`. The class name for this Durable Object should be `ChatHistory`. The script name should point to `src/index.ts`.

4. Create a new file `src/durable.ts`. In this file, define and export the `ChatHistory` Durable Object class. This class should have: A constructor that takes `state` and `env`. A `fetch` method to handle requests. Inside the `fetch` method, implement logic to: Handle `POST` requests to add a new message (user or AI) to the chat history stored in `this.state.storage`. Handle `GET` requests to retrieve the current chat history. Handle `DELETE` requests to clear the history.

5. Now, let's update the main worker in `src/index.ts`. The worker should: Import the `ChatHistory` Durable Object class from `./durable.ts`. The `fetch` handler should route requests based on the URL path: Requests to `/api/chat` should be handled by the main worker logic. All other requests should be served from the `static` directory using `env.__STATIC_CONTENT.fetch(request)`. For `/api/chat` requests: It should expect a `POST` request with a JSON body containing the user's message. It should get a unique ID for the Durable Object (we can use a fixed ID for simplicity for now, like `chat-session-1`). It should get a stub for our `CHAT_HISTORY` Durable Object. It should forward the request to the Durable Object to save the user's message.

6. In `src/index.ts`, after saving the user's message, let's call the Workers AI LLM to get a response. Bind the AI service in `wrangler.toml` by adding `bindings = { AI = { binding = "AI" } }`. In the worker's `/api/chat` handler: After storing the user message, retrieve the full chat history from the Durable Object. Format the history into the message structure required by the LLM. Call the `@cf/meta/llama-3-8b-instruct` model via `env.AI.run()`. Store the AI's response in the Durable Object. Return the AI's response to the client as a JSON object.

7. Populate `static/index.html` with the basic HTML structure for our chat application. It should include: A `div` to display the chat messages. An `input` field for the user to type their message. A `button` to send the message.

8. Add some basic styling in `static/style.css` to make the chat interface look clean and user-friendly. Style the chat container, messages (with different styles for user and AI), input box, and send button.

9. In `static/script.js`, write the client-side logic to: Add an event listener to the send button (and the enter key on the input field). When a message is sent, display the user's message in the chat window. Make a `POST` request to the `/api/chat` endpoint of our worker with the user's message. When the response from the worker is received, display the AI's message in the chat window. Implement a function to fetch and display the existing chat history on page load by making a `GET` request to the Durable Object (we'll need to add a route for this in the worker).

10. Let's refine the worker in `src/index.ts` and the Durable Object in `src/durable.ts`. In `src/index.ts`, add a `GET` handler for `/api/chat` that gets the Durable Object stub and forwards the request to get the history. In `script.js`, call this endpoint on page load to populate the chat.

11. Now it's time to deploy. Run the wrangler command to deploy the application. This will deploy the worker, the static assets, and set up the Durable Object binding.

12. Fill out the `README.md` file with: A description of the project. Clear instructions on how to run the project locally. A link to the deployed application. An explanation of the architecture (Worker, Durable Object, Pages, Workers AI).

13. Finally, update `PROMPTS.md` with all the prompts you have used to instruct me during this development process.
