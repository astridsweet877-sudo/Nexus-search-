import React, { useState, useRef, useEffect } from 'react';
import { Layout } from './components/Layout';
import { MessageBubble } from './components/MessageBubble';
import { AuthScreen } from './components/AuthScreen';
import { SettingsMenu } from './components/SettingsMenu';
import { Message, UserSettings, Theme } from './types';
import { sendMessageToAgent } from './services/gemini';
import { Send, Sparkles, StopCircle, ArrowDown } from 'lucide-react';

function App() {
  // --- State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'light',
    botIcon: 'bot',
    username: ''
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);

  // --- Refs ---
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // --- Effects ---

  // Handle Dark Mode Class on Body/HTML
  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  // Init welcome message after auth
  useEffect(() => {
    if (isAuthenticated && messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: `Greetings, ${settings.username}. I am Nexus, your enhanced research assistant created by the Nexus Team. I have verified your secure session. How can I assist you today?`,
          timestamp: Date.now(),
          sources: []
        }
      ]);
    }
  }, [isAuthenticated, settings.username]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isAuthenticated]);

  // Handle auto-resizing of textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px';
    }
  }, [inputText]);

  // Scroll visibility handler
  useEffect(() => {
    const handleScroll = () => {
      const isBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 100;
      setShowScrollButton(!isBottom);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);


  // --- Handlers ---

  const handleLogin = (username: string) => {
    setSettings(prev => ({ ...prev, username }));
    setIsAuthenticated(true);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        role: 'model',
        text: `Session reset. Ready for new instructions, ${settings.username}.`,
        timestamp: Date.now(),
        sources: []
      }
    ]);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    
    // Reset height of textarea
    if (inputRef.current) inputRef.current.style.height = 'auto';

    try {
      const response = await sendMessageToAgent(userMessage.text, messages, settings.username);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "I encountered an error while searching. Please try again or check your connection.",
        timestamp: Date.now(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // --- Render ---

  if (!isAuthenticated) {
    return (
      <>
         {/* Render theme context for Auth Screen if needed, but usually it's standard. 
             We apply the class to html so it should work automatically if we supported dark auth screen */}
         <AuthScreen onLogin={handleLogin} />
      </>
    );
  }

  return (
    <Layout 
      theme={settings.theme} 
      onOpenSettings={() => setIsSettingsOpen(true)}
      username={settings.username}
    >
      <SettingsMenu 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={settings.theme}
        setTheme={(t) => setSettings(prev => ({...prev, theme: t}))}
        botIcon={settings.botIcon}
        setBotIcon={(i) => setSettings(prev => ({...prev, botIcon: i}))}
        onClearChat={handleClearChat}
        username={settings.username}
      />

      <div className="flex-1 w-full max-w-5xl mx-auto flex flex-col">
        
        {/* Messages Container */}
        <div className="flex-1 px-4 sm:px-6 py-6 pb-32">
          {messages.map((msg) => (
             <MessageBubble 
               key={msg.id} 
               message={msg} 
               botIcon={settings.botIcon}
             />
          ))}
          
          {/* Loading Indicator */}
          {isLoading && (
             <div className="flex w-full mb-6 justify-start">
               <div className="flex max-w-[85%] md:max-w-[75%] gap-3 flex-row">
                 <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center shadow-lg animate-pulse dark:bg-emerald-500">
                   <Sparkles className="w-4 h-4 text-white" />
                 </div>
                 <div className="flex items-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-2xl rounded-bl-none shadow-sm dark:bg-slate-800 dark:border-slate-700">
                   <div className="flex gap-1">
                     <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                     <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                     <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
                   </div>
                   <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Searching web & analyzing...</span>
                 </div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area (Sticky Bottom) */}
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-slate-100 via-slate-100 to-transparent pt-10 pb-6 px-4 z-30 dark:from-slate-950 dark:via-slate-950">
           <div className="max-w-3xl mx-auto relative">
             
             {/* Scroll to bottom button */}
             {showScrollButton && (
                <button 
                  onClick={scrollToBottom}
                  className="absolute -top-12 left-1/2 -translate-x-1/2 p-2 bg-white rounded-full shadow-md border border-slate-200 text-slate-600 hover:text-indigo-600 transition-colors dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                >
                  <ArrowDown className="w-5 h-5" />
                </button>
             )}

             <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-2xl opacity-20 group-hover:opacity-30 transition duration-300 blur"></div>
                <div className="relative bg-white rounded-2xl shadow-xl flex items-end p-2 border border-slate-200 focus-within:border-indigo-300 transition-colors dark:bg-slate-900 dark:border-slate-700 dark:focus-within:border-indigo-500">
                  <textarea
                    ref={inputRef}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything (e.g., 'Latest tech news', 'Stock price of GOOGL')..."
                    className="flex-1 max-h-32 min-h-[48px] bg-transparent border-0 focus:ring-0 text-slate-800 placeholder:text-slate-400 resize-none py-3 px-3 text-sm sm:text-base scrollbar-hide dark:text-slate-100 dark:placeholder:text-slate-500"
                    rows={1}
                  />
                  <div className="pb-1 pr-1">
                    <button
                      onClick={handleSendMessage}
                      disabled={!inputText.trim() || isLoading}
                      className={`p-2.5 rounded-xl flex-shrink-0 transition-all duration-200 ${
                        inputText.trim() && !isLoading
                          ? 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700 hover:scale-105 dark:bg-indigo-500 dark:hover:bg-indigo-400'
                          : 'bg-slate-100 text-slate-300 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600'
                      }`}
                    >
                      {isLoading ? (
                        <StopCircle className="w-5 h-5 animate-spin" />
                      ) : (
                        <Send className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
             </div>
             <p className="text-center text-[10px] text-slate-400 mt-3 font-medium dark:text-slate-600">
               Nexus uses Google Search for grounding. Information may be third-party content.
             </p>
           </div>
        </div>

      </div>
    </Layout>
  );
}

export default App;
