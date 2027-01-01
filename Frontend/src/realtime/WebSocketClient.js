const WS_URL = import.meta.env.VITE_WS_URL;

export default class WebSocketClient {
    constructor(endpoint) {
        this.url = `${WS_URL}${endpoint}`;
        this.socket = null;
        this.onMessage = null;

        // Reconnection
        this.reconnectTimer = null;
        this.reconnectDelay = 3000;
        this.shouldReconnect = true;

        // Exponential Backoff
        this.reconnectAttempts = 0;
        this.maxReconnectDelay = 30000;
    }

    connect() {
        this.shouldReconnect = true;

        if (
            this.socket?.readyState === WebSocket.OPEN ||
            this.socket?.readyState === WebSocket.CONNECTING
        ) {
            return;
        }

        this.socket = new WebSocket(this.url);

        this.socket.onopen = () => {
            this.reconnectAttempts = 0;
            console.log("Connected:", this.url);
        };

        this.socket.onmessage = (event) => {
            const data = JSON.parse(event.data);

            this.onMessage?.(data);
        };

        this.socket.onerror = (error) => {
            console.error("WebSocket Error:", error);
        };

        this.socket.onclose = (event) => {
            console.log("Disconnected:", this.url);

            if ([1000, 4401, 4403].includes(event.code)) {
                return;
            }
            this.reconnect();
        };
    }

    send(data) {
        if (!this.isConnected()) {
            return false;
        }

        this.socket.send(JSON.stringify(data));

        return true;
    }

    disconnect() {
        this.shouldReconnect = false;
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
        
        if (this.socket) {
            this.socket.onmessage = null;
            this.socket.onclose = null;
            this.socket.close();
            this.socket = null;
        }
    }

    isConnected() {
        return this.socket?.readyState === WebSocket.OPEN;
    }

    reconnect() {
        if (!this.shouldReconnect || this.reconnectTimer !== null) {
            return;
        }

        const delay = Math.min(
            this.reconnectDelay * 2 ** this.reconnectAttempts,
            this.maxReconnectDelay
        );
        const jitter = Math.random() * 1000;
        const finalDelay = delay + jitter;

        this.reconnectAttempts++;

        console.log(`Reconnecting in ${(finalDelay / 1000).toFixed(2)}s`);

        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;

            if (this.shouldReconnect) {
                this.connect();
            }
        }, finalDelay);
    }
}