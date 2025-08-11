// Chatbot functionality with WebSocket integration
import wsManager from './websocket.js';

class Chatbot {
    constructor() {
        this.chatModal = document.getElementById('chatModal');
        this.chatMessages = document.getElementById('chatMessages');
        this.chatInput = document.getElementById('chatInput');
        this.sendMessageBtn = document.getElementById('sendMessage');
        this.floatingChatBtn = document.getElementById('floatingChatBtn');
        this.closeChatBtn = this.chatModal.querySelector('.close-modal');

        this.isConnected = false;
        this.messageQueue = [];

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupWebSocketListeners();
        this.addWelcomeMessage();
    }

    setupEventListeners() {
        // Open chat modal
        this.floatingChatBtn.addEventListener('click', () => {
            this.openChat();
        });

        // Close chat modal
        this.closeChatBtn.addEventListener('click', () => {
            this.closeChat();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === this.chatModal) {
                this.closeChat();
            }
        });

        // Send message on button click
        this.sendMessageBtn.addEventListener('click', () => {
            this.sendMessage();
        });

        // Send message on Enter key
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }

    setupWebSocketListeners() {
        // Check initial connection status
        this.isConnected = wsManager.ws && wsManager.ws.readyState === WebSocket.OPEN;

        // Listen for chat messages from backend
        wsManager.on('chat_response', (data) => {
            console.log('Chatbot received chat_response:', data);
            this.handleBackendResponse(data);
        });

        wsManager.on('chat', (data) => {
            console.log('Chatbot received chat:', data);
            this.handleBackendResponse(data);
        });

        console.log('Chatbot handlers registered');

        // Monitor connection status
        this.checkConnectionStatus();
    }

    checkConnectionStatus() {
        // Check connection status periodically
        setInterval(() => {
            const wasConnected = this.isConnected;
            this.isConnected = wsManager.ws && wsManager.ws.readyState === WebSocket.OPEN;

            if (!wasConnected && this.isConnected) {
                console.log('WebSocket connected');
                this.processMessageQueue();
            } else if (wasConnected && !this.isConnected) {
                console.log('WebSocket disconnected');
            }
        }, 1000);
    }

    openChat() {
        this.chatModal.style.display = 'flex';
        this.chatInput.focus();
    }

    closeChat() {
        this.chatModal.style.display = 'none';
        this.chatInput.value = '';
    }

    sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message) return;

        // Add user message to chat
        this.addMessageToChat('user', message);
        this.chatInput.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Send message to backend
        this.sendToBackend(message);
    }

    sendToBackend(message) {
        const messageData = {
            type: 'chat',
            args: {
                user: this.getUserId(),
                message: message
            }
        };

        if (this.isConnected) {
            console.log(messageData);
            wsManager.send(messageData);
        } else {
            // Queue message if not connected
            this.messageQueue.push(messageData);
            // Fallback to local response
            setTimeout(() => {
                this.handleLocalResponse(message);
            }, 1000 + Math.random() * 2000);
        }
    }

    handleBackendResponse(data) {
        this.hideTypingIndicator();

        // Handle the specific response format from backend
        if (data.type === 'chat_response' && data.data) {
            console.log("here:", data);
            const responseData = data.data;

            // Display messages from the response
            if (responseData.result) {
                console.log('Messages array:', responseData.result);
                this.addMessageToChat('ai', responseData.result);
            } else if (responseData.result && typeof responseData.result === 'string') {
                // If messages is a single string
                console.log('Single message:', responseData.messages);
                this.addMessageToChat('ai', responseData.messages);
            }

            // Handle goals data if provided
            if (responseData.goals && Array.isArray(responseData.goals)) {
                console.log('Received goals from chat:', responseData.goals);
                // You can add logic here to update UI with goals
            }

            // Handle routines data if provided
            if (responseData.routines && typeof responseData.routines === 'object') {
                console.log('Received routines from chat:', responseData.routines);
                // You can add logic here to update UI with routines
            }
        } else {
            // Fallback for other response formats
            let responseText = '';

            if (data.response) {
                responseText = data.response;
            } else if (data.args && data.args.response) {
                responseText = data.args.response;
            } else if (data.message) {
                responseText = data.message;
            } else {
                responseText = 'Sorry, I encountered an error. Please try again.';
            }

            this.addMessageToChat('ai', responseText.content);
        }
    }

    handleLocalResponse(userMessage) {
        this.hideTypingIndicator();
        const response = this.generateLocalResponse(userMessage);
        this.addMessageToChat('ai', response);
    }

    processMessageQueue() {
        while (this.messageQueue.length > 0) {
            const message = this.messageQueue.shift();
            wsManager.send(message);
        }
    }

    addMessageToChat(sender, message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;

        // Ensure message is a string
        let messageText = '';
        if (typeof message === 'string') {
            messageText = message;
        } else if (typeof message === 'object' && message !== null) {
            messageText = JSON.stringify(message);
        } else {
            messageText = String(message);
        }

        // Handle multiline messages
        const formattedMessage = messageText.replace(/\n/g, '<br>');
        messageDiv.innerHTML = `<p>${formattedMessage}</p>`;

        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        `;

        this.chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    addWelcomeMessage() {
        const welcomeMessage = "Hello! I'm your AI assistant. How can I help you with your goals today?";
        this.addMessageToChat('ai', welcomeMessage);
    }

    getUserId() {
        const userData = JSON.parse(localStorage.getItem('stepwise_user'));
        return userData ? userData.id : 'anonymous';
    }

    generateLocalResponse(userMessage) {
        const responses = {
            'hello': 'Hello! How can I help you with your goals today?',
            'help': 'I can help you with:\n• Creating new goals\n• Tracking progress\n• Setting milestones\n• Getting motivation\n• Answering questions about your goals\n\nWhat would you like to know?',
            'goal': 'I can help you create and manage goals! Would you like to:\n• Create a new goal with AI assistance\n• Review your current goals\n• Get tips for achieving your goals\n• Set up milestones for existing goals',
            'progress': 'I can help you track your progress! You can:\n• View your current progress\n• Get detailed analytics\n• Set up progress reminders\n• Celebrate milestones\n\nWhat specific progress would you like to check?',
            'motivation': 'Here are some motivational tips:\n• Break big goals into smaller steps\n• Celebrate small wins\n• Track your progress visually\n• Share goals with friends for accountability\n• Remember why you started\n\nWhat goal are you working on?',
            'default': 'I\'m here to help you achieve your goals! I can assist with:\n• Goal creation and planning\n• Progress tracking\n• Motivation and tips\n• Milestone setting\n• Answering questions about your journey\n\nWhat would you like to work on today?'
        };

        const lowerMessage = userMessage.toLowerCase();

        if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            return responses.hello;
        } else if (lowerMessage.includes('help')) {
            return responses.help;
        } else if (lowerMessage.includes('goal')) {
            return responses.goal;
        } else if (lowerMessage.includes('progress')) {
            return responses.progress;
        } else if (lowerMessage.includes('motivation') || lowerMessage.includes('motivate')) {
            return responses.motivation;
        } else {
            return responses.default;
        }
    }

    // Public methods for external use
    sendSystemMessage(message) {
        this.addMessageToChat('ai', message);
    }

    clearChat() {
        this.chatMessages.innerHTML = '';
        this.addWelcomeMessage();
    }

    getChatHistory() {
        const messages = [];
        this.chatMessages.querySelectorAll('.message').forEach(msg => {
            const sender = msg.classList.contains('user') ? 'user' : 'ai';
            const content = msg.querySelector('p').textContent;
            messages.push({ sender, content });
        });
        return messages;
    }
}

// Export for use in other modules
export default Chatbot;

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new Chatbot();
}); 