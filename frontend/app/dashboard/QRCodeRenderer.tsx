"use client";

import React, { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';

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
    } catch (error) {
      console.error("Error generating QR code:", error);
      setUseFallbackQR(true);
    }
  }, [qrCodeText, size, colorDark, colorLight, onLoad, scriptLoaded, useFallbackQR]);

  // If we're using the fallback QR code, show the image
  if (useFallbackQR) {
    return (
      <div className="flex flex-col items-center">
        <img 
          src={fallbackQRUrl} 
          alt="QR Code" 
          width={size} 
          height={size} 
          className="rounded-md"
          onLoad={() => {
            console.log("Fallback QR code loaded");
            if (onLoad) onLoad();
          }}
        />
        <div className="text-xs text-green-600 mt-2">
          Using alternative QR code provider
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        ref={qrContainerRef}
        className="flex items-center justify-center bg-white p-4 rounded-md"
        style={{ minWidth: `${size}px`, minHeight: `${size}px` }}
      />
      {!scriptLoaded && (
        <div className="text-xs text-amber-600 mt-2">
          Loading QR code script...
        </div>
      )}
    </>
  );
};

export default QRCodeRenderer;