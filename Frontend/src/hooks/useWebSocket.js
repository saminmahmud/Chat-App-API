import { useEffect, useRef } from "react";
import WebSocketClient from "../realtime/WebSocketClient";

export default function useWebSocket(endpoint, onMessage) {
    const clientRef = useRef(null);
    const onMessageRef = useRef(onMessage);

    useEffect(() => {
        onMessageRef.current = onMessage;
    }, [onMessage]);

    useEffect(() => {
        if (!endpoint) return;

        const client = new WebSocketClient(endpoint);

        client.onMessage = (data) => {
            onMessageRef.current?.(data);
        };

        clientRef.current = client;

        client.connect();

        return () => {
            client.disconnect();
            clientRef.current = null;
        };

    }, [endpoint]);

    function send(data) {
        return clientRef.current?.send(data) ?? false;
    }

    return { send };
}