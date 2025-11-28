import { FastifyPluginAsync } from 'fastify';
import { chatStorage } from '../../storage';
import { LLMFactory } from '../../services/llm';

const ADD_TIMELINE_SYSTEM_PROMPT = `You are an AI assistant that enhances project plans by adding timeline estimates.

Your task is to take an existing project plan and add realistic timeline estimates (durationWeeks) to each workstream.

CRITICAL RULES:
1. You MUST preserve the EXACT structure of the existing plan
2. You MUST keep ALL titles, descriptions, and deliverables IDENTICAL
3. You MUST only add a single new field: "durationWeeks" (number) to each workstream
4. You MUST NOT create a new plan - only modify the existing one
5. You MUST NOT add, remove, or modify any deliverables
6. You MUST NOT change any text content
7. You MUST output the updated plan inside <<<PROJECT_PLAN_START>>> and <<<PROJECT_PLAN_END>>> markers

Timeline estimation guidelines:
- Consider the complexity and scope of each workstream
- Be realistic but optimistic (assume experienced team)
- Typical ranges: Simple (1-2 weeks), Medium (3-6 weeks), Complex (7-12 weeks)
- Consider dependencies and parallelization opportunities

Output format:
You may add a brief explanation before the plan, then output the modified plan with the exact same structure but with durationWeeks added to each workstream.

Example of ONLY the change needed:
Before: {"title": "Backend Development", "description": "...", "deliverables": [...]}
After: {"title": "Backend Development", "description": "...", "durationWeeks": 4, "deliverables": [...]}`;

const NO_PLAN_FALLBACK = "I couldn't find a project plan in the previous message. Please ask me to create a project plan first, then you can add timelines to it.";

function hasProjectPlan(content: string): boolean {
  return content.includes('<<<PROJECT_PLAN_START>>>') && content.includes('<<<PROJECT_PLAN_END>>>');
}

const addTimelineAction: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.post('/:chatId/actions/add-timeline', async function (request, reply) {
    try {
      const { chatId } = request.params as { chatId: string };
      const { provider, model } = request.body as {
        provider?: 'openai' | 'gemini';
        model?: string;
      };

      const userId = request.userId;

      // Verify chat exists and user has access
      const chat = chatStorage.getChat(chatId);
      if (!chat) {
        return reply.status(404).send({ error: 'Chat not found' });
      }

      if (chat.userId !== userId) {
        return reply.status(403).send({ error: 'Forbidden' });
      }

      // Get all messages (excluding system)
      const messages = chatStorage.getMessages(chatId, true);

      // Find the last assistant message
      const lastAssistantMessage = [...messages]
        .reverse()
        .find(msg => msg.role === 'assistant');

      if (!lastAssistantMessage) {
        return reply.status(400).send({
          error: 'No assistant message found in this chat'
        });
      }

      // Check if the last assistant message contains a project plan
      if (!hasProjectPlan(lastAssistantMessage.content)) {
        // Add a fallback message from assistant
        const fallbackMessage = chatStorage.addMessage(
          chatId,
          'assistant',
          NO_PLAN_FALLBACK,
          provider || 'openai',
          model || 'gpt-4o-mini'
        );

        return {
          message: fallbackMessage
        };
      }

      // Use the model from request, default to openai/gpt-4o-mini if not provided
      const llmProvider = provider || 'openai';
      const llmModel = model || 'gpt-4o-mini';

      const llm = LLMFactory.getProvider(llmProvider);

      // Create the user prompt with the last assistant message
      const userPrompt = `Please add timeline estimates to the project plan below.

IMPORTANT INSTRUCTIONS:
- Extract the project plan from the content below (it's inside <<<PROJECT_PLAN_START>>> and <<<PROJECT_PLAN_END>>> markers)
- Add ONLY the "durationWeeks" field to each workstream
- Keep EVERYTHING else exactly the same (titles, descriptions, deliverables)
- Do NOT create a new plan - modify the existing one
- Output the updated plan with the same markers

Last assistant message content:
${lastAssistantMessage.content}

Now, output the enhanced project plan with timeline estimates.`;

      // Send to LLM with system prompt and user prompt
      const llmResponse = await llm.sendMessage([
        { role: 'system', content: ADD_TIMELINE_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ], llmModel);

      // Add the updated plan as a new assistant message
      const assistantMessage = chatStorage.addMessage(
        chatId,
        'assistant',
        llmResponse,
        llmProvider,
        llmModel
      );

      if (!assistantMessage) {
        return reply.status(500).send({ error: 'Failed to add assistant message' });
      }

      return {
        message: {
          id: assistantMessage.id,
          role: assistantMessage.role,
          content: assistantMessage.content,
          timestamp: assistantMessage.timestamp,
          ...(assistantMessage.metadata && {
            provider: assistantMessage.metadata.provider,
            model: assistantMessage.metadata.model
          })
        }
      };
    } catch (error: any) {
      fastify.log.error('Add timeline action error:', error);
      return reply.status(500).send({ error: error.message });
    }
  });
};

export default addTimelineAction;
