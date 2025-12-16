export enum AppStep {
  WAITING_FOR_SCRIPT = 'WAITING_FOR_SCRIPT',
  WAITING_FOR_TEMPLATE = 'WAITING_FOR_TEMPLATE',
  WAITING_FOR_THEME = 'WAITING_FOR_THEME',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED'
}

export interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  type: 'text' | 'result';
  resultData?: string; // For markdown content
}

export interface AppState {
  step: AppStep;
  scriptContent: string;
  templateContent: string;
  theme: string;
  contextCount: number;
  promptCount: number;
}
