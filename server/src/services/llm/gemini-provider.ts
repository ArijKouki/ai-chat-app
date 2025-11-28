import { GoogleGenerativeAI } from '@google/generative-ai';
import { ChatMessage, LLMProvider } from './types';

export class GeminiProvider implements LLMProvider {
  private client: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async sendMessage(messages: ChatMessage[], model?: string): Promise<string> {
    const modelName = this.ensureModelPrefix(model || this.getDefaultModel());
    const genAI = this.client.getGenerativeModel({
      model: modelName
    });

    // Gemini doesn't have a system role, so we prepend system messages to the first user message
    const systemMessages = messages.filter(m => m.role === 'system');
    const chatMessages = messages.filter(m => m.role !== 'system');

    // Convert to Gemini format
    const geminiMessages = chatMessages.map((msg, index) => {
      let content = msg.content;

      // Prepend system messages to first user message
      if (index === 0 && msg.role === 'user' && systemMessages.length > 0) {
        const systemContext = systemMessages.map(s => s.content).join('\n\n');
        content = `${systemContext}\n\n${content}`;
      }

      return {
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: content }]
      };
    });

    const chat = genAI.startChat({
      history: geminiMessages.slice(0, -1)
    });

    const lastMessage = geminiMessages[geminiMessages.length - 1];
    const result = await chat.sendMessage(lastMessage.parts[0].text);

    return result.response.text();
  }

  getSupportedModels() {
    return [
      { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash' },
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
      { id: 'gemini-flash-latest', name: 'Gemini Flash (Latest)' }
    ];
  }

  getDefaultModel(): string {
    return 'gemini-2.5-flash';
  }

  // Helper to ensure model name has the 'models/' prefix for API calls
  private ensureModelPrefix(model: string): string {
    return model.startsWith('models/') ? model : `models/${model}`;
  }
}
