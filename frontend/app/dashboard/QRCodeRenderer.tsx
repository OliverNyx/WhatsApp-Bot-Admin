"use client";

import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

// Define QRCode in the global window object
declare global {
  interface Window {
    QRCode: any;
  }
}

interface QRCodeRendererProps {
  qrCodeText: string;
  size?: number;
  onLoad?: () => void;
  colorDark?: string;
  colorLight?: string;
}

const QRCodeRenderer: React.FC<QRCodeRendererProps> = ({
  qrCodeText,
  size = 240,
  onLoad,
  colorDark = "#10b981", // Green color to match WhatsApp theme
  colorLight = "#ffffff"
}) => {
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const [scriptLoaded, setScriptLoaded] = useState<boolean>(false);
  const renderedQr = useRef<string | null>(null);
  const [scriptLoadAttempted, setScriptLoadAttempted] = useState<boolean>(false);
  const [useFallbackQR, setUseFallbackQR] = useState<boolean>(false);

  // Force direct script injection
  useEffect(() => {
    // Skip if we've already tried to load the script
    if (scriptLoadAttempted) {
      return;
    }
    
    setScriptLoadAttempted(true);
    
    // Check if script tag already exists
    const existingScript = document.getElementById('qrcode-script');
    if (existingScript) {
      console.log("QRCode script tag already exists");
      setScriptLoaded(true);
      return;
    }

    // Create script element
    const script = document.createElement('script');
    script.id = 'qrcode-script';
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    script.async = false; // Load synchronously
    
    script.onload = () => {
      console.log("QRCode script loaded successfully!");
      setScriptLoaded(true);
    };
    
    script.onerror = (e) => {
      console.error("Error loading QRCode script:", e);
      setUseFallbackQR(true);
    };
    
    // Add timeout to detect failure
    setTimeout(() => {
      if (!window.QRCode) {
        console.log("QRCode script load timed out, using fallback");
        setUseFallbackQR(true);
      }
    }, 5000);
    
    // Add to head
    document.head.appendChild(script);
  }, [scriptLoadAttempted]);

  // Create a fallback QR code display using an online service
  const fallbackQRUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(qrCodeText)}&color=${colorDark.replace('#', '')}&bgcolor=${colorLight.replace('#', '')}`;

  // Render QR code when text changes or script loads
  useEffect(() => {
    if (!qrCodeText || !qrContainerRef.current) {
      return;
    }

    // If we're using the fallback, skip the rest
    if (useFallbackQR) {
      return;
    }

    if (!scriptLoaded || !window.QRCode) {
      console.log("QRCode library not available yet");
      // After 5 seconds, if script still not loaded, switch to fallback
      const timer = setTimeout(() => {
        if (!window.QRCode) {
          setUseFallbackQR(true);
        }
      }, 5000);
      
      return () => clearTimeout(timer);
    }

    console.log("Rendering QR code with text:", qrCodeText.substring(0, 20) + "...");
    
    // Skip if already rendered this exact QR code
    if (renderedQr.current === qrCodeText) {
      console.log("Same QR code already rendered, skipping");
      return;
    }

    // Clear the container first
    if (qrContainerRef.current) {
      qrContainerRef.current.innerHTML = '';
    }

    try {
      // Create new QR code
      new window.QRCode(qrContainerRef.current, {
        text: qrCodeText,
        width: size,
        height: size,
        colorDark: colorDark,
        colorLight: colorLight,
        correctLevel: window.QRCode.CorrectLevel.H
      });
      
      renderedQr.current = qrCodeText;
      console.log("QR code rendered successfully");
      
      if (onLoad) {
        onLoad();
      }
      
      // Apply custom styling to QR code elements
      if (qrContainerRef.current) {
        const imgElement = qrContainerRef.current.querySelector('img');
        if (imgElement) {
          imgElement.classList.add('qr-img');
          imgElement.style.transition = 'transform 0.3s ease-in-out';
        }
      }
      
    } catch (error) {
      console.error("Error generating QR code:", error);
      setUseFallbackQR(true);
    }
  }, [qrCodeText, size, colorDark, colorLight, onLoad, scriptLoaded, useFallbackQR]);

  // If we're using the fallback QR code, show the image
  if (useFallbackQR) {
    return (
      <motion.div 
        className="flex flex-col items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="relative">
          {/* Subtle glow effect */}
          <div className="absolute inset-0 bg-primary/20 rounded-xl blur-xl"></div>
          
          {/* Container with decorative corners */}
          <div className="relative bg-white p-4 rounded-xl shadow-lg backdrop-blur-sm border border-white">
            {/* Decorative corners */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary rounded-tl-lg -translate-x-1 -translate-y-1"></div>
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary rounded-tr-lg translate-x-1 -translate-y-1"></div>
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary rounded-bl-lg -translate-x-1 translate-y-1"></div>
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary rounded-br-lg translate-x-1 translate-y-1"></div>
            
            {/* QR Code image */}
        <img 
          src={fallbackQRUrl} 
          alt="QR Code" 
          width={size} 
          height={size} 
              className="rounded-lg shadow-inner ring-1 ring-black/5"
          onLoad={() => {
            console.log("Fallback QR code loaded");
            if (onLoad) onLoad();
          }}
        />
            
            {/* WhatsApp Logo Overlay */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 bg-white rounded-full opacity-80"></div>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="relative z-20 w-10 h-10 text-primary">
                <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.95 15.18C16.76 15.74 15.92 16.23 15.27 16.36C14.8 16.45 14.18 16.53 12.03 15.75C9.3 14.76 7.63 12.09 7.5 11.89C7.38 11.7 6.5 10.53 6.5 9.31C6.5 8.1 7.13 7.5 7.36 7.25C7.56 7.04 7.84 6.95 8.11 6.95C8.22 6.95 8.31 6.96 8.4 6.96C8.63 6.97 8.74 6.99 8.9 7.38C9.09 7.87 9.58 9.1 9.64 9.23C9.69 9.36 9.75 9.54 9.67 9.71C9.6 9.89 9.54 9.97 9.41 10.12C9.28 10.27 9.15 10.39 9.02 10.55C8.9 10.69 8.76 10.84 8.91 11.11C9.05 11.37 9.57 12.23 10.35 12.93C11.34 13.82 12.14 14.09 12.44 14.22C12.67 14.31 12.94 14.29 13.1 14.13C13.3 13.92 13.55 13.56 13.8 13.2C13.98 12.94 14.21 12.9 14.46 12.99C14.71 13.07 15.92 13.67 16.19 13.8C16.46 13.94 16.63 14 16.69 14.11C16.76 14.23 16.76 14.73 16.95 15.18Z"/>
              </svg>
            </div>
          </div>
        </div>
        
        <div className="text-xs text-primary mt-4 font-medium flex items-center bg-primary/10 px-3 py-1.5 rounded-full">
          <span className="relative flex h-2 w-2 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          Using alternative QR code provider
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center"
    >
      <div className="relative">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-primary/20 rounded-xl blur-xl"></div>
        
        {/* QR Code Container */}
        <div className="relative">
          {/* QR Code with decorative elements */}
          <div 
            className="relative bg-white p-5 rounded-xl shadow-lg border border-white/50 overflow-hidden"
            style={{ width: `${size + 40}px`, height: `${size + 40}px` }}
          >
            {/* Decorative corners */}
            <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-primary rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-primary rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-primary rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-primary rounded-br-lg"></div>
            
            {/* Scanning animation */}
            <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
              <div className="absolute inset-x-0 h-1.5 bg-primary/30 blur-sm top-0 animate-qr-scan" 
                   style={{ animationDuration: '3s' }}></div>
            </div>
            
            {/* QR Code */}
      <div
        ref={qrContainerRef}
              className="flex items-center justify-center h-full w-full"
            />
            
            {/* WhatsApp Logo Overlay */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 bg-white rounded-full opacity-90 shadow-md"></div>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="relative z-20 w-10 h-10 text-primary">
                <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.95 15.18C16.76 15.74 15.92 16.23 15.27 16.36C14.8 16.45 14.18 16.53 12.03 15.75C9.3 14.76 7.63 12.09 7.5 11.89C7.38 11.7 6.5 10.53 6.5 9.31C6.5 8.1 7.13 7.5 7.36 7.25C7.56 7.04 7.84 6.95 8.11 6.95C8.22 6.95 8.31 6.96 8.4 6.96C8.63 6.97 8.74 6.99 8.9 7.38C9.09 7.87 9.58 9.1 9.64 9.23C9.69 9.36 9.75 9.54 9.67 9.71C9.6 9.89 9.54 9.97 9.41 10.12C9.28 10.27 9.15 10.39 9.02 10.55C8.9 10.69 8.76 10.84 8.91 11.11C9.05 11.37 9.57 12.23 10.35 12.93C11.34 13.82 12.14 14.09 12.44 14.22C12.67 14.31 12.94 14.29 13.1 14.13C13.3 13.92 13.55 13.56 13.8 13.2C13.98 12.94 14.21 12.9 14.46 12.99C14.71 13.07 15.92 13.67 16.19 13.8C16.46 13.94 16.63 14 16.69 14.11C16.76 14.23 16.76 14.73 16.95 15.18Z"/>
              </svg>
            </div>
          </div>
        </div>
        
        {!scriptLoaded ? (
          <div className="mt-4 flex items-center justify-center space-x-2 bg-amber-500/10 text-amber-600 px-3 py-1.5 rounded-full">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span className="text-xs font-medium">Loading QR code...</span>
          </div>
        ) : (
          <div className="mt-4 text-xs text-center text-muted-foreground opacity-80 max-w-xs">
            <p>The WhatsApp bot will start once you scan this code with your phone</p>
        </div>
      )}
      </div>
    </motion.div>
  );
};

// Add the animation keyframes for the scanning effect
if (typeof document !== 'undefined') {
  const existingStyle = document.getElementById('qr-code-style');
  if (!existingStyle) {
    const styleSheet = document.createElement("style");
    styleSheet.id = 'qr-code-style';
    styleSheet.textContent = `
      @keyframes qr-scan {
        0% { transform: translateY(-10%); opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { transform: translateY(110%); opacity: 0; }
      }
      .animate-qr-scan {
        animation: qr-scan 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      .qr-img {
        border-radius: 4px;
        transition: transform 0.3s ease;
      }
      .qr-img:hover {
        transform: scale(1.02);
      }
    `;
    document.head.appendChild(styleSheet);
  }
}

export default QRCodeRenderer;