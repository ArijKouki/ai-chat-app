import OpenAI from 'openai';
import { ChatMessage, LLMProvider } from './types';

export class OpenAIProvider implements LLMProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async sendMessage(messages: ChatMessage[], model?: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: model || this.getDefaultModel(),
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }))
    });

    return response.choices[0]?.message?.content || '';
  }

  getSupportedModels() {
    return [
      { id: 'gpt-4o', name: 'GPT-4o' },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini' },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' }
    ];
  }

  getDefaultModel(): string {
    return 'gpt-4o-mini';
  }
}
