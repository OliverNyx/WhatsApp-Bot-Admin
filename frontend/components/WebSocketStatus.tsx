'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export default function WebSocketStatus() {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [events, setEvents] = useState<{type: string, time: string, data?: string}[]>([]);
  const [lastQrCode, setLastQrCode] = useState<string | null>(null);
  const [scriptStatus, setScriptStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  // Check QR code script status
  useEffect(() => {
    // Initial check
    if (window.QRCode) {
      setScriptStatus('loaded');
      console.log("WebSocketStatus found QRCode script is loaded");
      return;
    }
    
    // Only log once when component mounts
    console.log("WebSocketStatus found QRCode script is NOT loaded");
    
    // Do one check every 3 seconds instead of constant polling
    const checkQrScript = () => {
      if (window.QRCode) {
        setScriptStatus('loaded');
        console.log("WebSocketStatus found QRCode script is loaded");
      }
    };
    
    const interval = setInterval(checkQrScript, 3000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let socket: Socket;
    
    try {
      // Create socket connection
      socket = io('http://localhost:8000', {
        path: '/api/socket_io',
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        transports: ['websocket', 'polling'] // Try WebSocket first, fallback to polling
      });

      // Add event listeners
      socket.on('connect', () => {
        console.log('Socket connected with ID:', socket.id);
        setStatus('connected');
        addEvent('connect');
      });

      socket.on('disconnect', () => {
        console.log('Socket disconnected');
        setStatus('disconnected');
        addEvent('disconnect');
      });

      socket.on('connect_error', (err) => {
        console.error('Connection error:', err);
        setStatus('disconnected');
        addEvent(`connect_error: ${err.message}`);
      });

      // Handle QR code specifically
      socket.on('qrCode', (qrCode) => {
        if (typeof qrCode === 'string') {
          setLastQrCode(qrCode);
          const truncated = qrCode.substring(0, 15) + '...';
          addEvent('qrCode', truncated);
        } else {
          addEvent('qrCode', 'Invalid format');
        }
      });

      // Log all events for debugging
      socket.onAny((event, ...args) => {
        if (event !== 'qrCode') { // Already handled above
          console.log(`Event "${event}" received:`, args);
          
          let dataString = '';
          try {
            // Try to summarize the data for display
            if (args && args.length > 0) {
              if (typeof args[0] === 'object') {
                dataString = JSON.stringify(args[0]).substring(0, 20) + '...';
              } else if (typeof args[0] === 'string') {
                dataString = args[0].substring(0, 20) + '...';
              }
            }
          } catch (e) {
            dataString = 'Error parsing data';
          }
          
          addEvent(event, dataString);
        }
      });
    } catch (error) {
      console.error('Error creating socket:', error);
      setStatus('disconnected');
    }

    // Cleanup on unmount
    return () => {
      if (socket) {
        console.log('Closing socket connection');
        socket.disconnect();
      }
    };
  }, []);

  // Helper to add events to the list
  const addEvent = (type: string, data?: string) => {
    const time = new Date().toLocaleTimeString();
    setEvents(prev => [...prev.slice(-9), { type, time, data }]); // Keep last 10 events
  };

  return (
    <div className="p-4 border rounded-md bg-gray-50 dark:bg-gray-900">
      <h3 className="font-medium mb-2">WebSocket Status</h3>
      <div className="flex items-center mb-4">
        <span className={`h-3 w-3 rounded-full mr-2 ${
          status === 'connected' ? 'bg-green-500' : 
          status === 'connecting' ? 'bg-yellow-500 animate-pulse' : 
          'bg-red-500'
        }`}></span>
        <span>{status}</span>
      </div>
      
      <div className="flex flex-wrap gap-4 mb-4">
        <div>
          <h4 className="text-sm font-medium">Socket Status</h4>
          <p className="text-xs text-gray-600">{status}</p>
        </div>
        
        <div>
          <h4 className="text-sm font-medium">QR Script Status</h4>
          <p className={`text-xs ${
            scriptStatus === 'loaded' ? 'text-green-600' : 
            scriptStatus === 'loading' ? 'text-amber-600' : 
            'text-red-600'
          }`}>
            {scriptStatus === 'loaded' ? 'Loaded ✓' : 
             scriptStatus === 'loading' ? 'Loading...' : 
             'Error loading script'}
          </p>
        </div>
      </div>
      
      {lastQrCode && (
        <div className="mb-4">
          <p className="text-sm font-medium mb-1">Last QR Code Received:</p>
          <p className="text-xs text-gray-600">
            Length: {lastQrCode.length} chars
            <br />
            Format: {lastQrCode.startsWith('2@') ? 'Valid WhatsApp format' : 'Unknown format'}
          </p>
        </div>
      )}
      
      <h4 className="text-sm font-medium mb-1">Recent Events:</h4>
      <div className="text-xs">
        {events.length === 0 ? (
          <p className="text-muted-foreground">No events yet</p>
        ) : (
          <ul className="space-y-1">
            {events.map((event, i) => (
              <li key={i} className="flex flex-col">
                <div className="flex justify-between">
                  <span>{event.type}</span>
                  <span className="text-muted-foreground">{event.time}</span>
                </div>
                {event.data && <span className="text-xs text-gray-500">{event.data}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
} 