import { FastifyPluginAsync } from 'fastify';
import { LLMFactory } from '../services/llm';

const llmTest: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.post('/llm-test', async function (request, reply) {
    try {
      const { message, provider, model } = request.body as {
        message: string;
        provider?: 'openai' | 'gemini';
        model?: string;
      };

      if (!message) {
        return reply.status(400).send({ error: 'Message is required' });
      }

      const llm = LLMFactory.getProvider(provider);
      const response = await llm.sendMessage([
        {
          role: 'user',
          content: message
        }
      ], model);

      return {
        provider: provider || 'default',
        model: model || llm.getDefaultModel(),
        response
      };
    } catch (error: any) {
      fastify.log.error('LLM test error:', error);
      return reply.status(500).send({ error: error.message });
    }
  });

  fastify.get('/llm-models', async function (request, reply) {
    const models = LLMFactory.getAllModels();
    return { models };
  });
};

export default llmTest;
