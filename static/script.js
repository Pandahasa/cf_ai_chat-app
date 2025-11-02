// Chat application JavaScript
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const sendButton = document.getElementById('send-button');

// Function to add a message to the chat
function addMessage(message, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
    messageDiv.textContent = message;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Function to send a message
async function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;

    // Display user message
    addMessage(message, true);
    chatInput.value = '';
    sendButton.disabled = true;

    try {
        // Send message to the API
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message }),
        });

        const data = await response.json();
        
        // Display AI response
        if (data.response) {
            addMessage(data.response, false);
        }
    } catch (error) {
        console.error('Error sending message:', error);
        addMessage('Error: Could not get response from AI', false);
    } finally {
        sendButton.disabled = false;
        chatInput.focus();
    }
}

// Event listeners
sendButton.addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Load chat history on page load
async function loadChatHistory() {
    try {
        const response = await fetch('/api/chat');
        const data = await response.json();
        
        if (data.history && Array.isArray(data.history)) {
            data.history.forEach(msg => {
                addMessage(msg.content, msg.role === 'user');
            });
        }
    } catch (error) {
        console.error('Error loading chat history:', error);
    }
}

// Load history when page loads
window.addEventListener('DOMContentLoaded', loadChatHistory);
