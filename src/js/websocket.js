import { add_goal_from_server } from './script.js';
// WebSocket connection manager
class WebSocketManager {
    constructor() {
        this.ws = null;
        this.userId = null;
        this.messageHandler = null;
    }

    // Initialize WebSocket connection
    connect(userId) {
        this.userId = userId;
        this._establishConnection();
    }

    // Set message handler
    on(type, handler) {
        this.messageHandler = (data) => {
            if (data.type === type) {
                handler(data);
            }
        };
    }




    // Send message to server
    send(data) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        } else {
            console.error('WebSocket is not connected');
        }
    }

    // Private method to establish WebSocket connection
    _establishConnection() {
        // Close existing connection if any
        if (this.ws) {
            this.ws.close();
        }

        // Create new WebSocket connection
        this.ws = new WebSocket(`ws://localhost:8000/ws`);

        // Connection opened
        this.ws.addEventListener('open', (event) => {
            console.log('WebSocket connected');

            // Get the Google ID token from localStorage
            const token = localStorage.getItem('stepwise_auth_token');
            if (token) {
                // Send authentication message
                this.send({
                    type: "auth",
                    token: token
                });
                console.log('Authentication token sent');
            } else {
                console.error('No authentication token found');
            }
        });

        // Listen for messages
        this.ws.addEventListener('message', (event) => {
            try {
                const data = JSON.parse(event.data);
                console.log('Received message:', data);

                if (data.type === "add_goal_response") {
                    console.log("add_goal_response called");
                    add_goal_from_server(data.data);
                }

                // Call message handler if set
                if (this.messageHandler) {
                    this.messageHandler(data);
                }
            } catch (error) {
                console.error('Error processing WebSocket message:', error);
            }
        });

        // Connection closed
        this.ws.addEventListener('close', (event) => {
            console.log('WebSocket disconnected');
            // Try to reconnect after 5 seconds
            setTimeout(() => this._establishConnection(), 5000);
        });

        // Connection error
        this.ws.addEventListener('error', (event) => {
            console.error('WebSocket error:', event);
        });
    }
}



// Create and export a singleton instance
const wsManager = new WebSocketManager();
export default wsManager; 