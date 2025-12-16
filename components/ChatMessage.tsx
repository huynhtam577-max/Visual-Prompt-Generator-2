import React from 'react';
import { Message } from '../types';
import ReactMarkdown from 'react-markdown';
import { Bot, User, Copy, Check } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isBot = message.sender === 'bot';
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    const contentToCopy = message.resultData || message.text;
    navigator.clipboard.writeText(contentToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex w-full mb-6 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isBot ? 'flex-row' : 'flex-row-reverse'} gap-3`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isBot ? 'bg-indigo-600' : 'bg-gray-700'}`}>
          {isBot ? <Bot size={18} className="text-white" /> : <User size={18} className="text-white" />}
        </div>

        {/* Message Bubble */}
        <div className={`relative px-4 py-3 rounded-2xl shadow-sm ${
          isBot 
            ? 'bg-white border border-gray-200 text-gray-800 rounded-tl-none' 
            : 'bg-indigo-600 text-white rounded-tr-none'
        }`}>
          {message.type === 'result' ? (
             <div className="prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2 dark:prose-invert">
                <div className="flex justify-between items-center mb-2 border-b pb-2 border-gray-200">
                    <span className="font-semibold text-indigo-700 text-xs uppercase tracking-wider">Generated Output</span>
                    <button 
                        onClick={handleCopy} 
                        className="text-gray-500 hover:text-indigo-600 transition-colors"
                        title="Copy to clipboard"
                    >
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                </div>
                <div className="whitespace-pre-wrap font-mono text-sm bg-gray-50 p-2 rounded border border-gray-100 text-gray-800">
                    {message.resultData}
                </div>
             </div>
          ) : (
            <div className="whitespace-pre-wrap text-sm leading-relaxed">
              {message.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
