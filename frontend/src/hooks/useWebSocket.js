import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_URL = process.env.REACT_APP_WS_URL || '/ws/notifications';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 5000;

/**
 * useWebSocket — connects to the DMERMS STOMP broker via SockJS.
 * Auto-reconnects up to MAX_RETRIES times on failure.
 * Cleans up subscription and client on unmount.
 *
 * @param {string} topic  - STOMP topic to subscribe to (e.g. '/topic/disasters')
 * @param {function} onMessage - callback invoked with the parsed JSON body
 * @returns {{ connected: boolean, lastMessage: any }}
 */
const useWebSocket = (topic, onMessage) => {
  const [connected, setConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const clientRef = useRef(null);
  const retryRef = useRef(0);
  const onMessageRef = useRef(onMessage);

  // Keep callback ref fresh without re-running effect
  useEffect(() => { onMessageRef.current = onMessage; }, [onMessage]);

  useEffect(() => {
    if (!topic) return;

    const connect = () => {
      const client = new Client({
        webSocketFactory: () => new SockJS(WS_URL),
        reconnectDelay: 0, // we manage retries manually
        onConnect: () => {
          setConnected(true);
          retryRef.current = 0;

          client.subscribe(topic, (msg) => {
            try {
              const parsed = JSON.parse(msg.body);
              setLastMessage(parsed);
              onMessageRef.current(parsed);
            } catch (e) {
              // non-JSON message — ignore
            }
          });
        },
        onDisconnect: () => {
          setConnected(false);
        },
        onStompError: () => {
          setConnected(false);
          if (retryRef.current < MAX_RETRIES) {
            retryRef.current += 1;
            setTimeout(connect, RETRY_DELAY_MS);
          }
        },
        onWebSocketError: () => {
          setConnected(false);
          if (retryRef.current < MAX_RETRIES) {
            retryRef.current += 1;
            setTimeout(connect, RETRY_DELAY_MS);
          }
        },
      });

      client.activate();
      clientRef.current = client;
    };

    connect();

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic]);

  return { connected, lastMessage };
};

export default useWebSocket;
