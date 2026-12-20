const WS_URL = import.meta.env.VITE_WS_URL;

export default class WebSocketClient {
    constructor(endpoint) {
        this.url = `${WS_URL}${endpoint}`;
        this.socket = null;
        this.onMessage = null;
    }

    connect() {
        if (
            this.socket?.readyState === WebSocket.OPEN ||
            this.socket?.readyState === WebSocket.CONNECTING
        ) {
            return;
        }

        this.socket = new WebSocket(this.url);

        this.socket.onopen = () => {
            console.log("Connected:", this.url);
        };

        this.socket.onmessage = (event) => {
            const data = JSON.parse(event.data);

            this.onMessage?.(data);
        };

        this.socket.onerror = (error) => {
            console.error("WebSocket Error:", error);
        };

        this.socket.onclose = () => {
            console.log("Disconnected:", this.url);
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
        if (this.socket) {
            this.socket.onmessage = null;
            this.socket.close();
            this.socket = null;
        }
    }

    isConnected() {
        return this.socket?.readyState === WebSocket.OPEN;
    }
}