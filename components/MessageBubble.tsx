import React from 'react';
import ReactMarkdown from 'react-markdown';
import { User, Bot, ExternalLink, AlertCircle, Sparkles, Brain, Zap, ThumbsUp, ThumbsDown, Download, ImageIcon, Video, MapPin } from 'lucide-react';
import { Message, BotIcon } from '../types';

interface MessageBubbleProps {
  message: Message;
  botIcon: BotIcon;
  onFeedback?: (messageId: string, feedback: 'up' | 'down' | undefined) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, botIcon, onFeedback }) => {
  const isUser = message.role === 'user';
  const isError = message.isError;

  const renderBotIcon = () => {
    switch (botIcon) {
      case 'brain': return <Brain className="w-5 h-5 text-white" />;
      case 'sparkles': return <Sparkles className="w-5 h-5 text-white" />;
      case 'zap': return <Zap className="w-5 h-5 text-white" />;
      default: return <Bot className="w-5 h-5 text-white" />;
    }
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser 
            ? 'bg-indigo-600 dark:bg-indigo-500' 
            : isError 
              ? 'bg-red-500' 
              : 'bg-emerald-600 dark:bg-emerald-500'
        } shadow-lg transition-colors duration-300`}>
          {isUser ? (
            <User className="w-5 h-5 text-white" />
          ) : isError ? (
            <AlertCircle className="w-5 h-5 text-white" />
          ) : (
            renderBotIcon()
          )}
        </div>

        {/* Content Bubble */}
        <div className={`flex flex-col min-w-0 ${isUser ? 'items-end' : 'items-start'}`}>
          <div
            className={`px-5 py-3.5 rounded-2xl text-sm leading-relaxed shadow-sm transition-colors duration-300 ${
              isUser
                ? 'bg-indigo-600 text-white rounded-br-none dark:bg-indigo-600'
                : isError
                ? 'bg-red-50 text-red-800 border border-red-200 rounded-bl-none dark:bg-red-900/20 dark:text-red-300 dark:border-red-800'
                : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700'
            }`}
          >
            {isError ? (
              <div>{message.text}</div>
            ) : (
              <>
                {/* User Attachment Preview */}
                {message.attachment && (
                  <div className="mb-3 rounded-lg overflow-hidden border border-white/20">
                     <img 
                       src={`data:${message.attachment.mimeType};base64,${message.attachment.data}`} 
                       alt="User upload" 
                       className="max-h-48 object-cover w-auto"
                     />
                  </div>
                )}

                <div className={`markdown-body ${isUser ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>
                  <ReactMarkdown
                    components={{
                      a: ({ node, ...props }) => (
                        <a {...props} className="underline hover:text-indigo-300 transition-colors" target="_blank" rel="noopener noreferrer" />
                      ),
                      ul: ({ node, ...props }) => <ul {...props} className="list-disc ml-4 my-2" />,
                      ol: ({ node, ...props }) => <ol {...props} className="list-decimal ml-4 my-2" />,
                      code: ({ node, className, children, ...props }: any) => {
                          return (
                            <code className={`${className} ${isUser ? 'bg-indigo-700' : 'bg-slate-100 dark:bg-slate-900'} px-1 py-0.5 rounded text-xs font-mono`} {...props}>
                              {children}
                            </code>
                          );
                      },
                      pre: ({ node, ...props }) => (
                        <div className="overflow-x-auto my-2 p-2 bg-slate-900 rounded-lg text-slate-100 text-xs dark:bg-black/50">
                          <pre {...props} />
                        </div>
                      ),
                    }}
                  >
                    {message.text}
                  </ReactMarkdown>
                </div>
                
                {/* Generated Image Display */}
                {message.image && (
                  <div className="mt-4 relative group">
                    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 shadow-md">
                      <img 
                        src={message.image} 
                        alt="Generated content" 
                        className="w-full h-auto max-w-sm object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <a 
                        href={message.image} 
                        download={`nexus-generated-${Date.now()}.png`}
                        className="p-2 bg-white/90 dark:bg-black/70 backdrop-blur-sm rounded-full shadow-lg hover:scale-105 transition-transform flex items-center justify-center text-slate-700 dark:text-slate-200"
                        title="Download Image"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Generated Video Display */}
                {message.video && (
                  <div className="mt-4 relative group">
                    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 shadow-md bg-black">
                      <video 
                        src={message.video} 
                        controls 
                        className="w-full h-auto max-w-sm"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sources Section */}
          {!isUser && ((message.sources && message.sources.length > 0) || (message.mapSources && message.mapSources.length > 0)) && (
            <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-3 w-full max-w-full dark:bg-slate-800/50 dark:border-slate-700 transition-colors duration-300">
              
              {/* Web Sources */}
              {message.sources && message.sources.length > 0 && (
                <>
                  <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">
                    <ExternalLink className="w-3 h-3" />
                    <span>Verified Sources</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                    {message.sources.map((source, index) => (
                      <a
                        key={`web-${index}`}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all group dark:bg-slate-800 dark:border-slate-600 dark:hover:border-indigo-500"
                      >
                        <div className="flex-shrink-0 w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-[10px] group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-slate-700 dark:text-slate-300 dark:group-hover:bg-indigo-900/30 dark:group-hover:text-indigo-400">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-slate-700 truncate group-hover:text-indigo-700 dark:text-slate-200 dark:group-hover:text-indigo-300">
                            {source.title || new URL(source.uri).hostname}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate dark:text-slate-500">
                            {new URL(source.uri).hostname}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </>
              )}

              {/* Maps Sources */}
              {message.mapSources && message.mapSources.length > 0 && (
                <>
                  <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">
                    <MapPin className="w-3 h-3" />
                    <span>Locations</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {message.mapSources.map((source, index) => (
                      <a
                        key={`map-${index}`}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 bg-emerald-50 rounded-lg border border-emerald-100 hover:border-emerald-300 hover:shadow-sm transition-all group dark:bg-emerald-900/20 dark:border-emerald-800 dark:hover:border-emerald-500"
                      >
                        <div className="flex-shrink-0 w-6 h-6 rounded bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-[10px] dark:bg-emerald-800 dark:text-emerald-300">
                           <MapPin className="w-3 h-3" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-emerald-900 truncate dark:text-emerald-100">
                            {source.title}
                          </p>
                          <p className="text-[10px] text-emerald-600 truncate dark:text-emerald-400">
                            Google Maps
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </>
              )}

            </div>
          )}

          {/* Metadata Row: Feedback & Timestamp */}
          {!isUser && !isError ? (
             <div className="flex items-center justify-between mt-2 px-1 w-full">
               <div className="flex items-center gap-1">
                  <button 
                    onClick={() => onFeedback?.(message.id, message.feedback === 'up' ? undefined : 'up')}
                    className={`p-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${message.feedback === 'up' ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-300'}`}
                    title="Helpful"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>
                  <button 
                     onClick={() => onFeedback?.(message.id, message.feedback === 'down' ? undefined : 'down')}
                     className={`p-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${message.feedback === 'down' ? 'text-red-500 bg-red-50 dark:bg-red-900/20 dark:text-red-400' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-300'}`}
                     title="Not Helpful"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                  {message.image && (
                     <div className="flex items-center gap-1 ml-2 text-[10px] text-indigo-500 font-medium px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-full">
                       <ImageIcon className="w-3 h-3" />
                       <span>Generated Image</span>
                     </div>
                  )}
                  {message.video && (
                     <div className="flex items-center gap-1 ml-2 text-[10px] text-indigo-500 font-medium px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-full">
                       <Video className="w-3 h-3" />
                       <span>Generated Video</span>
                     </div>
                  )}
               </div>
               <div className="text-[10px] text-slate-400 font-medium dark:text-slate-500">
                  {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
               </div>
             </div>
          ) : (
            <div className="mt-1 text-[10px] text-slate-400 font-medium px-1 dark:text-slate-500">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
