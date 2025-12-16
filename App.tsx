import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { AppState, AppStep, Message } from './types';
import { ChatMessage } from './components/ChatMessage';
import { InputArea } from './components/InputArea';
import { generatePromptOutput } from './services/geminiService';
import { Sparkles } from 'lucide-react';

const INITIAL_MESSAGE: Message = {
  id: 'init',
  sender: 'bot',
  text: 'Úp hoặc dán cho tôi file "Script Nội Dung" (Không chứa tiêu đề) của bạn.',
  type: 'text'
};

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [appState, setAppState] = useState<AppState>({
    step: AppStep.WAITING_FOR_SCRIPT,
    scriptContent: '',
    templateContent: '',
    theme: '',
    contextCount: 0,
    promptCount: 0,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMessage = (text: string, sender: 'user' | 'bot', type: 'text' | 'result' = 'text', resultData?: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      sender,
      text,
      type,
      resultData
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleUserInput = async (input: string) => {
    // 1. Display User Message
    addMessage(input, 'user');

    // 2. State Machine Logic
    switch (appState.step) {
      case AppStep.WAITING_FOR_SCRIPT:
        setAppState(prev => ({ ...prev, scriptContent: input, step: AppStep.WAITING_FOR_TEMPLATE }));
        setTimeout(() => {
          addMessage('Ok. Tôi đã nhận được "Script Nội Dung". Tiếp theo hãy úp hoặc dán file "Prompt Visual Image" cho tôi.', 'bot');
        }, 500);
        break;

      case AppStep.WAITING_FOR_TEMPLATE:
        setAppState(prev => ({ ...prev, templateContent: input, step: AppStep.WAITING_FOR_THEME }));
        setTimeout(() => {
          addMessage('Ok. Tôi đã nhận được "Script Nội Dung" và "Prompt Visual Image". Tiếp theo hãy cho tôi biết tiêu đề "YYYYYYYYYY" để tôi điền vào phần [Theme: YYYYYYYYYY ] section trong "Prompt Visual Image".', 'bot');
        }, 500);
        break;

      case AppStep.WAITING_FOR_THEME:
        // Set theme and trigger processing
        const newTheme = input;
        setAppState(prev => ({ ...prev, theme: newTheme, step: AppStep.PROCESSING }));
        
        setTimeout(async () => {
            addMessage(`Ok, cảm ơn bạn, tôi đã nhận đủ thông tin. Tiêu đề: "${newTheme}". Bây giờ tôi sẽ tiến hành tạo PROMPT ẢNH & SOURCE CONTEXT...`, 'bot');
            await processGeneration(appState.scriptContent, appState.templateContent, newTheme, 0, 0);
        }, 500);
        break;

      case AppStep.COMPLETED:
        // CONTINUATION LOGIC: Use new input as NEW script content, keep old template and theme.
        const newScript = input;
        const currentContextCount = appState.contextCount;
        const currentPromptCount = appState.promptCount;
        
        setAppState(prev => ({ ...prev, step: AppStep.PROCESSING }));
        
        setTimeout(async () => {
            addMessage(`Đã nhận thêm script mới. Đang xử lý tiếp nối từ Source Context ${currentContextCount} và Prompt ${currentPromptCount}...`, 'bot');
            await processGeneration(newScript, appState.templateContent, appState.theme, currentContextCount, currentPromptCount);
        }, 500);
        break;
        
      default:
        break;
    }
  };

  const processGeneration = async (script: string, template: string, theme: string, startContextIdx: number, startPromptIdx: number) => {
    setIsProcessing(true);
    
    const result = await generatePromptOutput(script, template, theme, startContextIdx, startPromptIdx);
    
    // Parse the result to count how many items were generated to update the index for next time
    // This is a naive heuristic counting occurrences of "Source Context X:" and "Prompt Y:"
    // A robust regex is safer.
    const contextMatches = result.match(/Source Context \d+:/g);
    const promptMatches = result.match(/Prompt \d+:/g);
    
    const addedContexts = contextMatches ? contextMatches.length : 0;
    const addedPrompts = promptMatches ? promptMatches.length : 0;

    setIsProcessing(false);
    
    addMessage(
      "Dưới đây là kết quả:", 
      'bot', 
      'result', 
      result
    );

    setAppState(prev => ({
      ...prev,
      step: AppStep.COMPLETED,
      contextCount: prev.contextCount + addedContexts,
      promptCount: prev.promptCount + addedPrompts
    }));

    setTimeout(() => {
      addMessage('Nếu bạn có thêm "Script Nội Dung" nối tiếp, hãy dán vào bên dưới. Tôi sẽ tiếp tục đánh số nối tiếp.', 'bot');
    }, 1000);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 text-gray-900 font-sans">
      {/* Header */}
      <header className="flex-none bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3 shadow-sm z-10">
        <div className="bg-indigo-600 p-2 rounded-lg text-white">
          <Sparkles size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Script to Prompt Wizard</h1>
          <p className="text-xs text-gray-500">Auto-formatted Gemini generation</p>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
        <div className="max-w-3xl mx-auto flex flex-col">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          
          {isProcessing && (
            <div className="flex justify-start mb-6 w-full">
               <div className="flex flex-row gap-3 max-w-[75%]">
                 <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
                    <Sparkles size={16} className="text-white animate-pulse" />
                 </div>
                 <div className="bg-white border border-gray-200 text-gray-500 px-4 py-3 rounded-2xl rounded-tl-none italic text-sm">
                   Đang suy nghĩ và tạo nội dung...
                 </div>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-none">
        <InputArea 
          onSend={handleUserInput} 
          currentStep={appState.step}
          disabled={isProcessing || appState.step === AppStep.PROCESSING} 
        />
      </footer>
    </div>
  );
};

export default App;
