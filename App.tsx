import React, { useState, useRef, useEffect } from 'react';
import { Layout } from './components/Layout';
import { MessageBubble } from './components/MessageBubble';
import { AuthScreen } from './components/AuthScreen';
import { SettingsMenu } from './components/SettingsMenu';
import { Message, UserSettings, Attachment } from './types';
import { sendMessageToAgent } from './services/gemini';
import { Send, Sparkles, StopCircle, ArrowDown, Paperclip, X } from 'lucide-react';

function App() {
  // --- State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'light',
    botIcon: 'bot',
    username: '',
    fastMode: false
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  
  // File Upload State
  const [attachment, setAttachment] = useState<Attachment | null>(null);

  // --- Refs ---
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleFeedback = (messageId: string, feedback: 'up' | 'down' | undefined) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, feedback } : msg
    ));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // remove data url prefix
        const base64Data = base64String.split(',')[1];
        setAttachment({
          mimeType: file.type,
          data: base64Data
        });
      };
      reader.readAsDataURL(file);
    }
    // reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const clearAttachment = () => {
    setAttachment(null);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() && !attachment) return;
    if (isLoading) return;

    const currentAttachment = attachment;
    
    // Optimistic User Message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText.trim(),
      attachment: currentAttachment ? currentAttachment : undefined,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    
    // Reset inputs
    setInputText('');
    setAttachment(null);
    setIsLoading(true);
    
    // Reset height of textarea
    if (inputRef.current) inputRef.current.style.height = 'auto';

    try {
      const response = await sendMessageToAgent(
        userMessage.text, 
        messages, 
        settings.username, 
        currentAttachment, 
        settings.fastMode
      );
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources,
        mapSources: response.mapSources,
        image: response.image,
        video: response.video,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "I encountered an error. Please try again. If generating video, ensure you have selected a valid API key.",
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
        fastMode={settings.fastMode}
        setFastMode={(enabled) => setSettings(prev => ({...prev, fastMode: enabled}))}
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
               onFeedback={handleFeedback}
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
                   <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Processing...</span>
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

             {/* Attachment Preview (if any) */}
             {attachment && (
                <div className="absolute -top-24 left-0 p-2">
                   <div className="relative group">
                     <img 
                       src={`data:${attachment.mimeType};base64,${attachment.data}`}
                       alt="Upload preview"
                       className="h-20 w-auto rounded-lg shadow-lg border-2 border-white dark:border-slate-700"
                     />
                     <button 
                       onClick={clearAttachment}
                       className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600 transition-colors"
                     >
                       <X className="w-3 h-3" />
                     </button>
                   </div>
                </div>
             )}

             <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-2xl opacity-20 group-hover:opacity-30 transition duration-300 blur"></div>
                <div className="relative bg-white rounded-2xl shadow-xl flex items-end p-2 border border-slate-200 focus-within:border-indigo-300 transition-colors dark:bg-slate-900 dark:border-slate-700 dark:focus-within:border-indigo-500">
                  
                  {/* Attachment Button */}
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 mr-1 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-indigo-500 dark:hover:bg-slate-800 transition-colors"
                    title="Upload image for editing or video generation"
                  >
                    <Paperclip className="w-5 h-5" />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleFileSelect}
                  />

                  <textarea
                    ref={inputRef}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={settings.fastMode ? "Ask fast..." : "Ask anything, 'Generate image', 'Animate this'..."}
                    className="flex-1 max-h-32 min-h-[48px] bg-transparent border-0 focus:ring-0 text-slate-800 placeholder:text-slate-400 resize-none py-3 px-1 text-sm sm:text-base scrollbar-hide dark:text-slate-100 dark:placeholder:text-slate-500"
                    rows={1}
                  />
                  <div className="pb-1 pr-1">
                    <button
                      onClick={handleSendMessage}
                      disabled={(!inputText.trim() && !attachment) || isLoading}
                      className={`p-2.5 rounded-xl flex-shrink-0 transition-all duration-200 ${
                        (inputText.trim() || attachment) && !isLoading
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
               Nexus uses Google Search & Maps for grounding. Information may be third-party content.
             </p>
           </div>
        </div>

      </div>
    </Layout>
  );
}

export default App;
