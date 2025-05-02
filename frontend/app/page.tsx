"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, MessageSquare, BarChart, Settings, Layers, Zap, Upload, Shield, PenTool, RefreshCw, Check, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { motion } from "framer-motion";

// Define the props type for the social icons
interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export default function Home() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Animated gradient background */}
      <div className="fixed inset-0 -z-10 bg-background">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--primary-light)_0%,transparent_50%)] opacity-20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--accent)_0%,transparent_60%)] opacity-10"></div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md border-b border-border/40 glass-morphism">
        <div className="max-w-screen-xl mx-auto flex h-18 items-center justify-between px-6 sm:px-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3"
          >
            <div className="relative flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 overflow-hidden primary-glow">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6 text-primary animate-pulse-slow">
              <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.95 15.18C16.76 15.74 15.92 16.23 15.27 16.36C14.8 16.45 14.18 16.53 12.03 15.75C9.3 14.76 7.63 12.09 7.5 11.89C7.38 11.7 6.5 10.53 6.5 9.31C6.5 8.1 7.13 7.5 7.36 7.25C7.56 7.04 7.84 6.95 8.11 6.95C8.22 6.95 8.31 6.96 8.4 6.96C8.63 6.97 8.74 6.99 8.9 7.38C9.09 7.87 9.58 9.1 9.64 9.23C9.69 9.36 9.75 9.54 9.67 9.71C9.6 9.89 9.54 9.97 9.41 10.12C9.28 10.27 9.15 10.39 9.02 10.55C8.9 10.69 8.76 10.84 8.91 11.11C9.05 11.37 9.57 12.23 10.35 12.93C11.34 13.82 12.14 14.09 12.44 14.22C12.67 14.31 12.94 14.29 13.1 14.13C13.3 13.92 13.55 13.56 13.8 13.2C13.98 12.94 14.21 12.9 14.46 12.99C14.71 13.07 15.92 13.67 16.19 13.8C16.46 13.94 16.63 14 16.69 14.11C16.76 14.23 16.76 14.73 16.95 15.18Z"/>
            </svg>
              <div className="absolute inset-0 bg-primary/5 animate-pulse-slow"></div>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl tracking-tight text-gradient">WhatsApp Bot</span>
              <span className="text-[10px] uppercase tracking-widest font-medium text-foreground/60">AI Conversation Suite</span>
          </div>
          </motion.div>
          
          <div className="flex items-center gap-6">
            <motion.nav 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.5, delay: 0.1 }}
              className="hidden md:flex gap-8"
            >
              {["Features", "Why Choose Us", "How It Works"].map((item, i) => (
                <Link 
                  key={item} 
                  href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                  className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors relative group"
                >
                  {item}
                  <span className="absolute left-0 bottom-0 h-0.5 w-0 bg-primary transition-all duration-300 group-hover:w-full"></span>
              </Link>
              ))}
            </motion.nav>
            
            <ThemeToggle />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              transition={{ duration: 0.3, delay: 0.3 }}
            >
            <Link href="/dashboard">
                <Button size="sm" className="hidden sm:flex bg-primary hover:bg-primary-dark text-primary-foreground shadow-md hover:shadow-lg transition-all duration-300">
                Admin Panel
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            </motion.div>
          </div>
        </div>
      </header>
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 md:py-28 border-b border-border/40 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--primary-light)_0%,transparent_70%)] opacity-10 -z-10"></div>
          
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ duration: 1 }}
            className="max-w-screen-xl mx-auto px-6 sm:px-8 relative"
          >
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5, delay: 0.2 }}
                className="inline-block rounded-full bg-primary/10 backdrop-blur-sm px-4 py-1.5 text-xs font-medium text-primary mb-2 border border-primary/20 shadow-sm"
              >
                Intelligent WhatsApp Bot Platform
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5, delay: 0.3 }}
                className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight"
              >
                <span className="text-gradient">AI-Powered</span> WhatsApp<br />
                Bot for Your Business
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5, delay: 0.4 }}
                className="text-foreground/70 max-w-2xl mx-auto text-lg"
              >
                Automate customer interactions, provide 24/7 support, and boost engagement with our advanced WhatsApp automation platform.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5, delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-4 justify-center pt-6 sm:pt-8"
              >
                <Link href="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary-dark text-primary-foreground shadow-md hover:shadow-lg transition-all duration-300 primary-glow">
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/chat">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto text-primary border-primary/30 bg-primary/5 hover:bg-primary/10 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300">
                    Try Demo
                    <MessageSquare className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </motion.div>
            </div>
            
            {/* Floating illustration or preview */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.8, delay: 0.7 }}
              className="mt-16 flex justify-center"
            >
              <div className="relative w-full max-w-3xl aspect-[16/9] overflow-hidden rounded-2xl shadow-2xl border border-white/20 bg-gradient-to-br from-black/30 to-black/10 backdrop-blur-md">
                <div className="absolute inset-0 bg-grid-white/[0.02] bg-[length:20px_20px]"></div>
                <div className="absolute top-0 left-0 right-0 h-14 bg-black/20 border-b border-white/10 backdrop-blur-md flex items-center px-4">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/70"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/70"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/70"></div>
                  </div>
                  <div className="mx-auto text-xs font-medium text-white/70">WhatsApp Bot Dashboard</div>
                </div>
                <div className="absolute inset-0 mt-14">
                  <img 
                    src="/dashboard.png" 
                    alt="WhatsApp Bot Dashboard" 
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>
        
        {/* Key Features */}
        <section id="features" className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--accent)_0%,transparent_70%)] opacity-10 -z-10"></div>
          
          <div className="max-w-screen-xl mx-auto px-6 sm:px-8 relative z-10">
            <div className="text-center mb-16">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="text-3xl font-bold mb-4 text-gradient inline-block"
              >
                Powerful Features
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5, delay: 0.1 }}
                viewport={{ once: true }}
                className="text-foreground/70 max-w-xl mx-auto text-lg"
              >
                Everything you need to create, manage, and optimize your WhatsApp bot experience.
              </motion.p>
            </div>
            
            <div className="grid gap-8 grid-cols-1 md:grid-cols-3">
              {[
                { icon: Bot, title: "Bot Control", description: "Start, stop, and monitor your bot's status with a simple interface.", link: "/dashboard" },
                { icon: MessageSquare, title: "Chat Management", description: "View conversation history and manage user interactions.", link: "/dashboard/messages" },
                { icon: Settings, title: "Advanced Settings", description: "Configure AI models, temperature, and bot behavior.", link: "/dashboard/settings" },
                { icon: BarChart, title: "Analytics", description: "Track usage statistics, success rates, and performance metrics.", link: "/dashboard/analytics" },
                { icon: PenTool, title: "Branding", description: "Customize colors, logo, and appearance for white-labeling.", link: "/dashboard/branding" },
                { icon: Upload, title: "Knowledge Base", description: "Upload documents to train your bot with custom information.", link: "/dashboard/knowledge" }
              ].map((feature, i) => (
                <motion.div 
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="group"
                >
                  <div className="glass-card hover-float h-full flex flex-col items-center text-center p-8 rounded-xl">
                    <div className="mb-5 h-14 w-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center primary-glow transition-all duration-300 group-hover:bg-primary/20">
                      <feature.icon className="h-6 w-6 text-primary transition-all duration-300" />
                </div>
                    <h3 className="font-semibold text-xl mb-3 text-foreground group-hover:text-primary transition-colors duration-300">{feature.title}</h3>
                    <p className="text-foreground/70 text-sm mb-6 transition-colors duration-300">{feature.description}</p>
                    <Link href={feature.link} className="mt-auto text-primary font-medium text-sm group-hover:underline transition-all duration-300">
                  Learn more →
                </Link>
              </div>
                </motion.div>
              ))}
            </div>
            
            {/* Analytics Feature Showcase */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
              className="mt-20"
            >
              <div className="text-center mb-12">
                <h3 className="text-2xl font-bold text-gradient inline-block mb-2">Powerful Analytics Dashboard</h3>
                <p className="text-foreground/70 max-w-2xl mx-auto">Track key metrics, monitor performance, and gain valuable insights into your bot's interactions.</p>
              </div>
              
              <div className="relative w-full max-w-4xl mx-auto aspect-[16/9] overflow-hidden rounded-2xl shadow-2xl border border-white/20 bg-gradient-to-br from-black/30 to-black/10 backdrop-blur-md">
                <div className="absolute inset-0 bg-grid-white/[0.02] bg-[length:20px_20px]"></div>
                <div className="absolute top-0 left-0 right-0 h-14 bg-black/20 border-b border-white/10 backdrop-blur-md flex items-center px-4">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/70"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/70"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/70"></div>
                  </div>
                  <div className="mx-auto text-xs font-medium text-white/70">Analytics Dashboard</div>
                </div>
                <div className="absolute inset-0 mt-14">
                  <img 
                    src="/analytics.png" 
                    alt="WhatsApp Bot Analytics Dashboard" 
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>
                </div>
                
                {/* Floating annotations */}
                <div className="absolute top-1/4 right-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-3 shadow-xl max-w-xs transform hover:scale-105 transition-transform duration-300">
                  <h4 className="text-sm font-semibold text-white mb-1">Real-time Metrics</h4>
                  <p className="text-xs text-white/80">Monitor message volume, response times, and success rates with live updates.</p>
                </div>
                
                <div className="absolute bottom-1/4 left-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg p-3 shadow-xl max-w-xs transform hover:scale-105 transition-transform duration-300">
                  <h4 className="text-sm font-semibold text-white mb-1">User Behavior Insights</h4>
                  <p className="text-xs text-white/80">Understand when your users are most active and what they're asking about.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
        
        {/* Why Choose Our Bot */}
        <section id="why-choose-us" className="py-20 relative overflow-hidden bg-secondary/30 backdrop-blur-md">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--primary-light)_0%,transparent_70%)] opacity-10 -z-10"></div>
          
          <div className="max-w-screen-xl mx-auto px-6 sm:px-8 relative z-10">
            <div className="text-center mb-16">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="text-3xl font-bold mb-4 text-gradient inline-block"
              >
                Why Choose Our WhatsApp Bot
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5, delay: 0.1 }}
                viewport={{ once: true }}
                className="text-foreground/70 max-w-xl mx-auto text-lg"
              >
                Designed to deliver exceptional customer experiences while saving you time and resources.
              </motion.p>
            </div>
            
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { icon: Zap, title: "Instant Responses", description: "Provide immediate answers to customer queries 24/7, improving satisfaction." },
                { icon: Layers, title: "Knowledge Integration", description: "Upload your own documents to create a custom knowledge base for your business." },
                { icon: Shield, title: "Secure & Reliable", description: "End-to-end encryption and high uptime guarantee your data remains secure." },
                { icon: RefreshCw, title: "Continuous Learning", description: "The bot improves over time, learning from interactions to provide better responses." },
                { icon: BarChart, title: "Detailed Analytics", description: "Gain insights into customer interactions, popular queries, and bot performance." },
                { icon: Bot, title: "GPT-4o Powered", description: "Leverages OpenAI's most advanced AI models for human-like conversation capabilities." }
              ].map((feature, i) => (
                <motion.div 
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="glass-card h-full p-6 rounded-xl flex items-start gap-5">
                    <div className="h-12 w-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 primary-glow">
                      <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                      <h3 className="font-semibold text-lg text-foreground mb-2">{feature.title}</h3>
                      <p className="text-sm text-foreground/70">{feature.description}</p>
                </div>
              </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        
        {/* How It Works */}
        <section id="how-it-works" className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--accent)_0%,transparent_70%)] opacity-10 -z-10"></div>
          
          <div className="max-w-screen-xl mx-auto px-6 sm:px-8 relative z-10">
            <div className="text-center mb-16">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="text-3xl font-bold mb-4 text-gradient inline-block"
              >
                How It Works
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5, delay: 0.1 }}
                viewport={{ once: true }}
                className="text-foreground/70 max-w-xl mx-auto text-lg"
              >
                Getting started with our WhatsApp bot is quick and easy.
              </motion.p>
            </div>
            
            <div className="grid gap-10 md:grid-cols-3">
              {[
                { step: 1, title: "Setup Your Bot", description: "Sign in to the dashboard, configure your settings, and start the WhatsApp bot service." },
                { step: 2, title: "Upload Knowledge", description: "Add documents to your knowledge base so the bot can answer questions about your business." },
                { step: 3, title: "Connect & Deploy", description: "Scan the QR code with WhatsApp and your bot is ready to interact with customers." }
              ].map((item, i) => (
                <motion.div 
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: i * 0.2 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  {i < 2 && (
                    <div className="absolute top-16 right-0 w-24 h-24 hidden md:block">
                      <svg className="w-full h-full text-primary/20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                </div>
                  )}
                  <div className="glass-card hover-float h-full p-8 rounded-xl flex flex-col">
                    <div className="relative mb-6">
                      <div className="gradient-bg h-16 w-16 rounded-full flex items-center justify-center text-lg font-bold text-primary-foreground">
                        {item.step}
              </div>
                      <div className="absolute -right-2 -bottom-2 h-8 w-8 rounded-full bg-background border border-primary/20 flex items-center justify-center">
                        <Check className="h-4 w-4 text-primary" />
                </div>
              </div>
                    <h3 className="font-semibold text-xl mb-3 text-foreground">{item.title}</h3>
                    <p className="text-foreground/70 text-sm">{item.description}</p>
                </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Call to Action */}
        <section className="py-20 relative overflow-hidden border-t border-border/40">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 -z-10"></div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--primary)_0%,transparent_70%)] opacity-5 -z-10"></div>
          
          <div className="max-w-screen-xl mx-auto px-6 sm:px-8 relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="max-w-2xl mx-auto text-center space-y-6"
            >
              <h2 className="text-3xl font-bold text-foreground">Ready to Transform Your Customer Support?</h2>
              <p className="text-foreground/70 text-lg">
                Get started with our WhatsApp bot platform today and experience the benefits of automated, intelligent customer interactions.
              </p>
              <div className="pt-4">
                <Link href="/dashboard">
                  <Button size="lg" className="bg-primary hover:bg-primary-dark text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 primary-glow">
                    Go to Admin Panel
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      
      <footer className="border-t border-border/40 py-12 backdrop-blur-md relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--primary-light)_0%,transparent_70%)] opacity-5 -z-10"></div>
        
        <div className="max-w-screen-xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="grid gap-10 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center primary-glow">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-primary">
                  <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.95 15.18C16.76 15.74 15.92 16.23 15.27 16.36C14.8 16.45 14.18 16.53 12.03 15.75C9.3 14.76 7.63 12.09 7.5 11.89C7.38 11.7 6.5 10.53 6.5 9.31C6.5 8.1 7.13 7.5 7.36 7.25C7.56 7.04 7.84 6.95 8.11 6.95C8.22 6.95 8.31 6.96 8.4 6.96C8.63 6.97 8.74 6.99 8.9 7.38C9.09 7.87 9.58 9.1 9.64 9.23C9.69 9.36 9.75 9.54 9.67 9.71C9.6 9.89 9.54 9.97 9.41 10.12C9.28 10.27 9.15 10.39 9.02 10.55C8.9 10.69 8.76 10.84 8.91 11.11C9.05 11.37 9.57 12.23 10.35 12.93C11.34 13.82 12.14 14.09 12.44 14.22C12.67 14.31 12.94 14.29 13.1 14.13C13.3 13.92 13.55 13.56 13.8 13.2C13.98 12.94 14.21 12.9 14.46 12.99C14.71 13.07 15.92 13.67 16.19 13.8C16.46 13.94 16.63 14 16.69 14.11C16.76 14.23 16.76 14.73 16.95 15.18Z"/>
                </svg>
                </div>
                <span className="font-bold text-gradient text-lg">WhatsApp Bot</span>
              </div>
              <p className="text-sm text-foreground/60 mb-4 max-w-xs">
                Intelligent customer communication solution for modern businesses.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Features</h3>
              <ul className="space-y-3">
                {[
                  { title: "Dashboard", link: "/dashboard" },
                  { title: "Chat Tester", link: "/dashboard/chat" },
                  { title: "Analytics", link: "/dashboard/analytics" },
                  { title: "Knowledge Base", link: "/dashboard/knowledge" },
                ].map((item) => (
                  <li key={item.title}>
                    <Link href={item.link} className="text-sm text-foreground/60 hover:text-primary transition-colors duration-200">
                      {item.title}
                  </Link>
                </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Resources</h3>
              <ul className="space-y-3">
                {[
                  { title: "Help & Documentation", link: "/dashboard/help" },
                  { title: "FAQs", link: "#" },
                ].map((item) => (
                  <li key={item.title}>
                    <Link href={item.link} className="text-sm text-foreground/60 hover:text-primary transition-colors duration-200">
                      {item.title}
                  </Link>
                </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 text-foreground">Legal</h3>
              <ul className="space-y-3">
                {[
                  { title: "Terms of Service", link: "/terms" },
                  { title: "Privacy Policy", link: "/privacy" },
                ].map((item) => (
                  <li key={item.title}>
                    <Link href={item.link} className="text-sm text-foreground/60 hover:text-primary transition-colors duration-200">
                      {item.title}
                  </Link>
                </li>
                ))}
              </ul>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-border/40">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
              <p className="text-xs text-foreground/50">
                &copy; {new Date().getFullYear()} WhatsApp Bot Admin. All rights reserved.
              </p>
              <div className="flex gap-6">
                {[
                  { icon: (props: IconProps) => (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
                  ), link: "#" },
                  { icon: (props: IconProps) => (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect width="4" height="12" x="2" y="9"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                  ), link: "#" },
                  { icon: (props: IconProps) => (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                  ), link: "#" },
                ].map((social, i) => (
                <Link 
                    key={i} 
                    href={social.link} 
                    className="text-foreground/50 hover:text-primary transition-colors duration-200"
                >
                    {social.icon({ className: "h-4 w-4" })}
                </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
