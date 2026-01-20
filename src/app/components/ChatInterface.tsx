"use client";

import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Message = {
  role: 'assistant' | 'user';
  content: string;
};

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I'm Ustoz AI. I'm here to help you master the future of technology. What would you like to learn today?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsTyping(true);

    // Simulate network delay and AI response
    // In a real app, this would be your API call to Anthropic
    setTimeout(() => {
      const responses = [
        "That's a great question about AI!",
        "Machine learning is fascinating. Let me explain...",
        "I can definitely help you understand that concept.",
        "To master the future, we must first understand the present technology."
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      setMessages(prev => [...prev, { role: 'assistant', content: randomResponse }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="w-full max-w-4xl mx-auto h-[600px] flex flex-col bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-blue-500/20 shadow-2xl overflow-hidden relative z-10">
      {/* Header */}
      <div className="p-4 border-b border-blue-500/20 bg-slate-900/80 flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-blue-600/20 flex items-center justify-center border border-blue-400/30">
            <Bot className="w-6 h-6 text-blue-400" />
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-900"></div>
        </div>
        <div>
          <h3 className="font-bold text-white flex items-center gap-2">
            USTOZ AI
            <Sparkles className="w-3 h-3 text-blue-400" />
          </h3>
          <p className="text-xs text-blue-200/60">Your AI Learning Assistant</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'assistant' ? 'bg-blue-600/20 border border-blue-400/30' : 'bg-purple-600/20 border border-purple-400/30'
            }`}>
              {msg.role === 'assistant' ? <Bot className="w-5 h-5 text-blue-400" /> : <User className="w-5 h-5 text-purple-400" />}
            </div>
            
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === 'assistant' 
                ? 'bg-blue-500/10 text-blue-50 border border-blue-500/10 rounded-tl-none' 
                : 'bg-indigo-600/20 text-white border border-indigo-500/20 rounded-tr-none'
            }`}>
              <p className="leading-relaxed">{msg.content}</p>
            </div>
          </motion.div>
        ))}
        
        {isTyping && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-4"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center flex-shrink-0 border border-blue-400/30">
              <Bot className="w-5 h-5 text-blue-400" />
            </div>
            <div className="bg-blue-500/10 border border-blue-500/10 rounded-2xl rounded-tl-none p-4 flex items-center gap-1">
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-75"></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-150"></span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-slate-900/80 border-t border-blue-500/20">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask Ustoz anything..."
            className="w-full bg-slate-800/50 text-white placeholder-blue-200/30 rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 border border-white/5 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
