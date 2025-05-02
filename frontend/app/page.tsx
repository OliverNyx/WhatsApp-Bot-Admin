"use client";

import Link from "next/link";
import { ArrowRight, Bot, MessageSquare, BarChart, Settings, Layers, Zap, Upload, Shield, PenTool, RefreshCw, Check, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#111]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-[#111] border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-screen-xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#25D366" className="h-5 w-5">
              <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.95 15.18C16.76 15.74 15.92 16.23 15.27 16.36C14.8 16.45 14.18 16.53 12.03 15.75C9.3 14.76 7.63 12.09 7.5 11.89C7.38 11.7 6.5 10.53 6.5 9.31C6.5 8.1 7.13 7.5 7.36 7.25C7.56 7.04 7.84 6.95 8.11 6.95C8.22 6.95 8.31 6.96 8.4 6.96C8.63 6.97 8.74 6.99 8.9 7.38C9.09 7.87 9.58 9.1 9.64 9.23C9.69 9.36 9.75 9.54 9.67 9.71C9.6 9.89 9.54 9.97 9.41 10.12C9.28 10.27 9.15 10.39 9.02 10.55C8.9 10.69 8.76 10.84 8.91 11.11C9.05 11.37 9.57 12.23 10.35 12.93C11.34 13.82 12.14 14.09 12.44 14.22C12.67 14.31 12.94 14.29 13.1 14.13C13.3 13.92 13.55 13.56 13.8 13.2C13.98 12.94 14.21 12.9 14.46 12.99C14.71 13.07 15.92 13.67 16.19 13.8C16.46 13.94 16.63 14 16.69 14.11C16.76 14.23 16.76 14.73 16.95 15.18Z"/>
            </svg>
            <span className="font-bold text-[#075E54] dark:text-[#25D366] text-lg">WhatsApp Bot</span>
            <span className="rounded-full bg-[#25D366] px-2 py-0.5 text-[10px] font-medium text-white">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex gap-6">
              <Link href="#features" className="text-sm text-gray-600 dark:text-gray-300 hover:text-[#25D366]">
                Features
              </Link>
              <Link href="#why-choose" className="text-sm text-gray-600 dark:text-gray-300 hover:text-[#25D366]">
                Why Choose Us
              </Link>
              <Link href="#how-it-works" className="text-sm text-gray-600 dark:text-gray-300 hover:text-[#25D366]">
                How It Works
              </Link>
            </nav>
            
            <ThemeToggle />
            
            <Link href="/dashboard">
              <Button className="hidden sm:flex bg-[#25D366] hover:bg-[#128C7E] text-white">
                Admin Panel
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-12 md:py-16 border-b border-gray-100 dark:border-gray-800">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <div className="inline-block rounded-full bg-[#25D366]/10 px-3 py-1 text-xs font-medium text-[#25D366] mb-2">
                Intelligent WhatsApp Bot Platform
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                <span className="text-[#25D366]">AI-Powered</span> WhatsApp<br />
                Bot for Your Business
              </h1>
              <p className="text-gray-600 dark:text-gray-300 max-w-xl mx-auto text-sm md:text-base">
                Automate customer interactions, provide 24/7 support, and boost engagement with our advanced WhatsApp automation platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2 sm:pt-4">
                <Link href="/dashboard">
                  <Button size="sm" className="w-full sm:w-auto bg-[#25D366] hover:bg-[#128C7E] text-white">
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/chat">
                  <Button size="sm" variant="outline" className="w-full sm:w-auto text-[#25D366] border-[#25D366] hover:bg-[#25D366]/5">
                    Try Demo
                    <MessageSquare className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
        
        {/* Key Features */}
        <section id="features" className="py-12">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Powerful Features</h2>
              <p className="text-gray-600 dark:text-gray-300 max-w-xl mx-auto text-sm">
                Everything you need to create, manage, and optimize your WhatsApp bot experience.
              </p>
            </div>
            
            <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
              <div className="flex flex-col items-center text-center p-5 border border-gray-100 dark:border-gray-800 rounded-lg hover:shadow-sm transition-shadow bg-white dark:bg-gray-900">
                <div className="mb-4 h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-[#25D366]" />
                </div>
                <h3 className="font-semibold mb-1 text-gray-900 dark:text-white">Bot Control</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">Start, stop, and monitor your bot's status with a simple interface.</p>
                <Link href="/dashboard" className="text-[#128C7E] text-sm font-medium mt-auto">
                  Learn more →
                </Link>
              </div>
              
              <div className="flex flex-col items-center text-center p-5 border border-gray-100 dark:border-gray-800 rounded-lg hover:shadow-sm transition-shadow bg-white dark:bg-gray-900">
                <div className="mb-4 h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-[#25D366]" />
                </div>
                <h3 className="font-semibold mb-1 text-gray-900 dark:text-white">Chat Management</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">View conversation history and manage user interactions.</p>
                <Link href="/dashboard/messages" className="text-[#128C7E] text-sm font-medium mt-auto">
                  Learn more →
                </Link>
              </div>
              
              <div className="flex flex-col items-center text-center p-5 border border-gray-100 dark:border-gray-800 rounded-lg hover:shadow-sm transition-shadow bg-white dark:bg-gray-900">
                <div className="mb-4 h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                  <Settings className="h-5 w-5 text-[#25D366]" />
                </div>
                <h3 className="font-semibold mb-1 text-gray-900 dark:text-white">Advanced Settings</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">Configure AI models, temperature, and bot behavior.</p>
                <Link href="/dashboard/settings" className="text-[#128C7E] text-sm font-medium mt-auto">
                  Learn more →
                </Link>
              </div>
              
              <div className="flex flex-col items-center text-center p-5 border border-gray-100 dark:border-gray-800 rounded-lg hover:shadow-sm transition-shadow bg-white dark:bg-gray-900">
                <div className="mb-4 h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                  <BarChart className="h-5 w-5 text-[#25D366]" />
                </div>
                <h3 className="font-semibold mb-1 text-gray-900 dark:text-white">Analytics</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">Track usage statistics, success rates, and performance metrics.</p>
                <Link href="/dashboard/analytics" className="text-[#128C7E] text-sm font-medium mt-auto">
                  Learn more →
                </Link>
              </div>
              
              <div className="flex flex-col items-center text-center p-5 border border-gray-100 dark:border-gray-800 rounded-lg hover:shadow-sm transition-shadow bg-white dark:bg-gray-900">
                <div className="mb-4 h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                  <PenTool className="h-5 w-5 text-[#25D366]" />
                </div>
                <h3 className="font-semibold mb-1 text-gray-900 dark:text-white">Branding</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">Customize colors, logo, and appearance for white-labeling.</p>
                <Link href="/dashboard/branding" className="text-[#128C7E] text-sm font-medium mt-auto">
                  Learn more →
                </Link>
              </div>
              
              <div className="flex flex-col items-center text-center p-5 border border-gray-100 dark:border-gray-800 rounded-lg hover:shadow-sm transition-shadow bg-white dark:bg-gray-900">
                <div className="mb-4 h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                  <Upload className="h-5 w-5 text-[#25D366]" />
                </div>
                <h3 className="font-semibold mb-1 text-gray-900 dark:text-white">Knowledge Base</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">Upload documents to train your bot with custom information.</p>
                <Link href="/dashboard/knowledge" className="text-[#128C7E] text-sm font-medium mt-auto">
                  Learn more →
                </Link>
              </div>
            </div>
          </div>
        </section>
        
        {/* Why Choose Our Bot */}
        <section id="why-choose" className="py-12 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Why Choose Our WhatsApp Bot</h2>
              <p className="text-gray-600 dark:text-gray-300 max-w-xl mx-auto text-sm">
                Designed to deliver exceptional customer experiences while saving you time and resources.
              </p>
            </div>
            
            <div className="grid gap-6 md:grid-cols-3">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg flex items-start gap-4 shadow-sm">
                <div className="h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-5 w-5 text-[#25D366]" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Instant Responses</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Provide immediate answers to customer queries 24/7, improving satisfaction.</p>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg flex items-start gap-4 shadow-sm">
                <div className="h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center flex-shrink-0">
                  <Layers className="h-5 w-5 text-[#25D366]" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Knowledge Integration</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Upload your own documents to create a custom knowledge base for your business.</p>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg flex items-start gap-4 shadow-sm">
                <div className="h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="h-5 w-5 text-[#25D366]" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Secure & Reliable</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">End-to-end encryption and high uptime guarantee your data remains secure.</p>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg flex items-start gap-4 shadow-sm">
                <div className="h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center flex-shrink-0">
                  <RefreshCw className="h-5 w-5 text-[#25D366]" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Continuous Learning</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">The bot improves over time, learning from interactions to provide better responses.</p>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg flex items-start gap-4 shadow-sm">
                <div className="h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center flex-shrink-0">
                  <BarChart className="h-5 w-5 text-[#25D366]" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Detailed Analytics</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Gain insights into customer interactions, popular queries, and bot performance.</p>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg flex items-start gap-4 shadow-sm">
                <div className="h-10 w-10 rounded-full bg-[#25D366]/10 flex items-center justify-center flex-shrink-0">
                  <Bot className="h-5 w-5 text-[#25D366]" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">GPT-4o Powered</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Leverages OpenAI's most advanced AI models for human-like conversation capabilities.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* How It Works */}
        <section id="how-it-works" className="py-12">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">How It Works</h2>
              <p className="text-gray-600 dark:text-gray-300 max-w-xl mx-auto text-sm">
                Getting started with our WhatsApp bot is quick and easy.
              </p>
            </div>
            
            <div className="grid gap-6 md:grid-cols-3">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-100 dark:border-gray-700">
                <div className="h-8 w-8 rounded-full bg-[#25D366] text-white flex items-center justify-center mb-4 font-bold text-sm">
                  1
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Setup Your Bot</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">Sign in to the dashboard, configure your settings, and start the WhatsApp bot service.</p>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-100 dark:border-gray-700">
                <div className="h-8 w-8 rounded-full bg-[#25D366] text-white flex items-center justify-center mb-4 font-bold text-sm">
                  2
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Upload Knowledge</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">Add documents to your knowledge base so the bot can answer questions about your business.</p>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-100 dark:border-gray-700">
                <div className="h-8 w-8 rounded-full bg-[#25D366] text-white flex items-center justify-center mb-4 font-bold text-sm">
                  3
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Connect & Deploy</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">Scan the QR code with WhatsApp and your bot is ready to interact with customers.</p>
              </div>
            </div>
          </div>
        </section>
        
        {/* Call to Action */}
        <section className="py-10 bg-[#25D366]/5 dark:bg-[#25D366]/10 border-y border-gray-100 dark:border-gray-800">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mx-auto text-center space-y-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Ready to Transform Your Customer Support?</h2>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Get started with our WhatsApp bot platform today and experience the benefits of automated, intelligent customer interactions.
              </p>
              <div className="pt-2">
                <Link href="/dashboard">
                  <Button className="bg-[#25D366] hover:bg-[#128C7E] text-white">
                    Go to Admin Panel
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="border-t border-gray-100 dark:border-gray-800 py-10 bg-white dark:bg-gray-900">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#25D366" className="h-5 w-5">
                  <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.95 15.18C16.76 15.74 15.92 16.23 15.27 16.36C14.8 16.45 14.18 16.53 12.03 15.75C9.3 14.76 7.63 12.09 7.5 11.89C7.38 11.7 6.5 10.53 6.5 9.31C6.5 8.1 7.13 7.5 7.36 7.25C7.56 7.04 7.84 6.95 8.11 6.95C8.22 6.95 8.31 6.96 8.4 6.96C8.63 6.97 8.74 6.99 8.9 7.38C9.09 7.87 9.58 9.1 9.64 9.23C9.69 9.36 9.75 9.54 9.67 9.71C9.6 9.89 9.54 9.97 9.41 10.12C9.28 10.27 9.15 10.39 9.02 10.55C8.9 10.69 8.76 10.84 8.91 11.11C9.05 11.37 9.57 12.23 10.35 12.93C11.34 13.82 12.14 14.09 12.44 14.22C12.67 14.31 12.94 14.29 13.1 14.13C13.3 13.92 13.55 13.56 13.8 13.2C13.98 12.94 14.21 12.9 14.46 12.99C14.71 13.07 15.92 13.67 16.19 13.8C16.46 13.94 16.63 14 16.69 14.11C16.76 14.23 16.76 14.73 16.95 15.18Z"/>
                </svg>
                <span className="font-bold text-[#075E54] dark:text-[#25D366]">WhatsApp Bot</span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                Intelligent customer communication solution for modern businesses.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Features</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/dashboard" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/chat" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                    Chat Tester
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/analytics" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/knowledge" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                    Knowledge Base
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Resources</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/dashboard/help" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                    Help & Documentation
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Legal</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/terms" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                &copy; {new Date().getFullYear()} WhatsApp Bot Admin. All rights reserved.
              </p>
              <div className="flex gap-4">
                <Link 
                  href="#" 
                  className="text-gray-400 hover:text-[#25D366]"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
                </Link>
                <Link 
                  href="#" 
                  className="text-gray-400 hover:text-[#25D366]"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect width="4" height="12" x="2" y="9"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                </Link>
                <Link 
                  href="#" 
                  className="text-gray-400 hover:text-[#25D366]"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
