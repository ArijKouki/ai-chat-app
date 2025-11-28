import fp from 'fastify-plugin';
import { config } from 'dotenv';
import { LLMFactory } from '../services/llm';
import { FastifyPluginAsync } from 'fastify';

const llmInit: FastifyPluginAsync = async (fastify) => {
  // Load environment variables
  config();

  // Initialize LLM providers
  try {
    LLMFactory.initialize();
    const availableProviders = LLMFactory.getAvailableProviders();
    fastify.log.info(`LLM providers initialized: ${availableProviders.join(', ')}`);
  } catch (error: any) {
    fastify.log.error(`Failed to initialize LLM providers: ${error.message}`);
    throw error;
  }
};

export default fp(llmInit);
