import { FastifyPluginAsync } from 'fastify';

const geminiDebug: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get('/gemini-list-models', async function (request, reply) {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return reply.status(500).send({ error: 'GEMINI_API_KEY not configured' });
      }

      // Try to list available models
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
      );

      const data: any = await response.json();

      // Filter to show only models that support generateContent
      if (data.models) {
        const generateModels = data.models.filter((m: any) =>
          m.supportedGenerationMethods?.includes('generateContent')
        );
        return {
          availableModels: generateModels.map((m: any) => ({
            name: m.name,
            displayName: m.displayName,
            description: m.description
          }))
        };
      }

      return data;
    } catch (error: any) {
      fastify.log.error('Gemini debug error:', error);
      return reply.status(500).send({ error: error.message });
    }
  });
};

export default geminiDebug;
