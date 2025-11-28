export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface LLMProvider {
  sendMessage(messages: ChatMessage[], model?: string): Promise<string>;
  getSupportedModels(): { id: string; name: string }[];
  getDefaultModel(): string;
}

export type LLMProviderType = 'openai' | 'gemini';
