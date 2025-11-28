import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Loader2, Bot, MapPin } from 'lucide-react';
import { generateLogisticsInsight, AssistantResponse } from '../services/geminiService';
import { Order, Client, Carrier } from '../types';

interface GeminiAssistantProps {
  orders: Order[];
  clients: Client[];
  carriers: Carrier[];
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  groundingChunks?: any[];
}

const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ orders, clients, carriers }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Здравей! Аз съм твоят AI асистент в ProTMS. Попитай ме за разстояния, маршрути или анализ на текущите заявки.' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMessage = inputValue;
    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    const response: AssistantResponse = await generateLogisticsInsight(orders, clients, carriers, userMessage);

    setMessages(prev => [...prev, { 
      role: 'assistant', 
      text: response.text,
      groundingChunks: response.groundingChunks
    }]);
    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-8 right-8 p-4 rounded-full shadow-2xl z-50 transition-all duration-300 hover:scale-110 flex items-center gap-2 ${
            isOpen ? 'bg-slate-800 text-white rotate-90' : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
        }`}
      >
        {isOpen ? <X size={24} /> : <Sparkles size={24} className="animate-pulse" />}
        {!isOpen && <span className="font-bold text-sm pr-1">AI Assistant</span>}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-28 right-8 w-96 h-[600px] bg-white rounded-3xl shadow-2xl border border-slate-100 z-50 flex flex-col overflow-hidden animate-fade-in-up origin-bottom-right ring-1 ring-slate-900/5">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white flex items-center gap-4 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <Bot size={64} />
             </div>
             <div className="bg-white/20 backdrop-blur-sm p-3 rounded-2xl shadow-inner">
               <Bot size={24} />
             </div>
             <div>
               <h3 className="font-bold text-lg">ProTMS AI</h3>
               <p className="text-xs text-blue-100 font-medium">Logistics Intelligence</p>
             </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-slate-50/50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white text-slate-700 border border-slate-200/60 rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
                
                {/* Google Maps Grounding Chips */}
                {msg.groundingChunks && msg.groundingChunks.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2 max-w-[85%]">
                    {msg.groundingChunks.map((chunk, i) => {
                      if (chunk.maps?.uri) {
                        return (
                           <a 
                             key={i} 
                             href={chunk.maps.uri} 
                             target="_blank" 
                             rel="noopener noreferrer" 
                             className="flex items-center gap-1.5 text-xs bg-white text-blue-600 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-50 hover:border-blue-200 shadow-sm transition-all"
                           >
                              <MapPin size={12} className="text-red-500" /> 
                              <span className="font-medium truncate max-w-[150px]">{chunk.maps.title || 'Google Maps'}</span>
                           </a>
                        );
                      }
                      return null;
                    })}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                 <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-none shadow-sm border border-slate-200/60 flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin text-blue-600" />
                    <span className="text-xs text-slate-400 font-medium">Генериране...</span>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-slate-100">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-full px-2 py-2 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all shadow-sm">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Попитайте AI..."
                className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none px-4"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading || !inputValue.trim()}
                className="bg-blue-600 text-white p-2.5 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors shadow-md shadow-blue-600/20"
              >
                <Send size={16} className={isLoading ? 'opacity-0' : 'ml-0.5'} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GeminiAssistant;