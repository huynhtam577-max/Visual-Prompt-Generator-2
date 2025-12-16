import React, { useRef, useState } from 'react';
import { Send, Paperclip, FileText, X } from 'lucide-react';
import { AppStep } from '../types';

interface InputAreaProps {
  onSend: (text: string) => void;
  currentStep: AppStep;
  disabled: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSend, currentStep, disabled }) => {
  const [inputText, setInputText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSend(inputText);
    setInputText('');
    setFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    
    // Read file content and put it in the text area
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setInputText(content);
    };
    reader.readAsText(file);
  };

  const clearFile = () => {
    setFileName(null);
    setInputText('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Determine placeholder based on step
  let placeholder = "Type a message...";
  if (currentStep === AppStep.WAITING_FOR_SCRIPT) placeholder = "Paste Script Content here or upload a text file...";
  else if (currentStep === AppStep.WAITING_FOR_TEMPLATE) placeholder = "Paste Prompt Visual Image template here or upload...";
  else if (currentStep === AppStep.WAITING_FOR_THEME) placeholder = "Enter the Theme (YYYYYYYYYY)...";
  else if (currentStep === AppStep.COMPLETED) placeholder = "Paste the next Script Content to continue...";

  const showFileButton = currentStep === AppStep.WAITING_FOR_SCRIPT || currentStep === AppStep.WAITING_FOR_TEMPLATE || currentStep === AppStep.COMPLETED;

  return (
    <div className="p-4 bg-white border-t border-gray-200">
      <div className="max-w-3xl mx-auto">
        {fileName && (
          <div className="flex items-center gap-2 mb-2 bg-indigo-50 px-3 py-1.5 rounded-lg text-sm text-indigo-700 w-fit">
            <FileText size={14} />
            <span className="truncate max-w-[200px]">{fileName}</span>
            <button onClick={clearFile} className="hover:text-indigo-900 ml-1">
              <X size={14} />
            </button>
          </div>
        )}
        
        <div className="relative flex items-end gap-2 p-2 bg-gray-50 border border-gray-300 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all">
          {showFileButton && (
            <>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".txt,.md,.json"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                title="Upload text file"
                disabled={disabled}
              >
                <Paperclip size={20} />
              </button>
            </>
          )}

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full max-h-32 py-2 bg-transparent border-none focus:ring-0 resize-none text-gray-800 placeholder-gray-400"
            rows={1}
            style={{ minHeight: '44px' }}
            disabled={disabled}
          />

          <button
            onClick={handleSend}
            disabled={!inputText.trim() || disabled}
            className={`p-2 rounded-lg transition-all ${
              !inputText.trim() || disabled
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          Powered by Gemini 2.5 Flash. AI can make mistakes, please check the output.
        </p>
      </div>
    </div>
  );
};
