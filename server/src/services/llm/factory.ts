import { LLMProvider, LLMProviderType } from './types';
import { OpenAIProvider } from './openai-provider';
import { GeminiProvider } from './gemini-provider';

export class LLMFactory {
  private static providers = new Map<LLMProviderType, LLMProvider>();

  static initialize() {
    // Initialize OpenAI if key exists
    if (process.env.OPENAI_API_KEY) {
      this.providers.set('openai', new OpenAIProvider(process.env.OPENAI_API_KEY));
    }

    // Initialize Gemini if key exists
    if (process.env.GEMINI_API_KEY) {
      this.providers.set('gemini', new GeminiProvider(process.env.GEMINI_API_KEY));
    }

    if (this.providers.size === 0) {
      throw new Error('No LLM API keys found in environment variables');
    }
  }

  static getProvider(type?: LLMProviderType): LLMProvider {
    // If no type specified, return the first available provider
    if (!type) {
      const firstProvider = this.providers.values().next().value;
      if (!firstProvider) {
        throw new Error('No LLM providers initialized');
      }
      return firstProvider;
    }

    const provider = this.providers.get(type);
    if (!provider) {
      throw new Error(`LLM provider '${type}' not initialized. Check your API keys.`);
    }
    return provider;
  }

  static getAvailableProviders(): LLMProviderType[] {
    return Array.from(this.providers.keys());
  }

  static getAllModels(): { provider: LLMProviderType; models: { id: string; name: string }[] }[] {
    return Array.from(this.providers.entries()).map(([type, provider]) => ({
      provider: type,
      models: provider.getSupportedModels()
    }));
  }
}
