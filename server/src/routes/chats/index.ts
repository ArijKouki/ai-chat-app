import { FastifyPluginAsync } from 'fastify';
import { chatStorage } from '../../storage';
import { LLMFactory } from '../../services/llm';
import addTimelineAction from './add-timeline';

const chats: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  // Register action routes
  fastify.register(addTimelineAction, { prefix: '' });
  // Create a new chat
  fastify.post('/', async function (request, reply) {
    try {
      const { name } = request.body as {
        name?: string;
      };

      const userId = request.userId;
      const chat = chatStorage.createChat(userId, name);

      return {
        id: chat.id,
        name: chat.name,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt
      };
    } catch (error: any) {
      fastify.log.error('Create chat error:', error);
      return reply.status(500).send({ error: error.message });
    }
  });

  // Get all chats for current user
  fastify.get('/', async function (request, reply) {
    try {
      const userId = request.userId;
      const userChats = chatStorage.getChatsByUserId(userId);

      return {
        chats: userChats.map(chat => ({
          id: chat.id,
          name: chat.name,
          createdAt: chat.createdAt,
          updatedAt: chat.updatedAt
        }))
      };
    } catch (error: any) {
      fastify.log.error('Get chats error:', error);
      return reply.status(500).send({ error: error.message });
    }
  });

  // Get a specific chat with its messages
  fastify.get('/:chatId', async function (request, reply) {
    try {
      const { chatId } = request.params as { chatId: string };
      const userId = request.userId;

      const chat = chatStorage.getChat(chatId);
      if (!chat) {
        return reply.status(404).send({ error: 'Chat not found' });
      }

      if (chat.userId !== userId) {
        return reply.status(403).send({ error: 'Forbidden' });
      }

      const messages = chatStorage.getMessages(chatId);

      return {
        id: chat.id,
        name: chat.name,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
        messages: messages.map(msg => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp,
          ...(msg.metadata && {
            provider: msg.metadata.provider,
            model: msg.metadata.model
          })
        }))
      };
    } catch (error: any) {
      fastify.log.error('Get chat error:', error);
      return reply.status(500).send({ error: error.message });
    }
  });

  // Send a message to a chat and get LLM response
  fastify.post('/:chatId/messages', async function (request, reply) {
    try {
      const { chatId } = request.params as { chatId: string };
      const { content, provider, model } = request.body as {
        content: string;
        provider?: 'openai' | 'gemini';
        model?: string;
      };

      const userId = request.userId;

      if (!content || !content.trim()) {
        return reply.status(400).send({ error: 'Message content is required' });
      }

      const chat = chatStorage.getChat(chatId);
      if (!chat) {
        return reply.status(404).send({ error: 'Chat not found' });
      }

      if (chat.userId !== userId) {
        return reply.status(403).send({ error: 'Forbidden' });
      }

      // Use the model from request, default to openai/gpt-4o-mini if not provided
      const llmProvider = provider || 'openai';
      const llmModel = model || 'gpt-4o-mini';

      // Add user message (without metadata - user messages don't have provider/model)
      const userMessage = chatStorage.addMessage(chatId, 'user', content);
      if (!userMessage) {
        return reply.status(500).send({ error: 'Failed to add message' });
      }

      // Update chat name if it's the first message and still "New Chat"
      if (chat.name === 'New Chat') {
        const truncatedContent = content.substring(0, 50);
        chatStorage.updateChat(chatId, { name: truncatedContent });
      }

      const llm = LLMFactory.getProvider(llmProvider);

      // Get conversation history
      const conversationHistory = chatStorage.getMessagesForLLM(chatId);

      // Get LLM response
      const assistantResponse = await llm.sendMessage(conversationHistory, llmModel);

      // Add assistant message (with provider/model metadata)
      const assistantMessage = chatStorage.addMessage(chatId, 'assistant', assistantResponse, llmProvider, llmModel);
      if (!assistantMessage) {
        return reply.status(500).send({ error: 'Failed to add assistant message' });
      }

      return {
        userMessage: {
          id: userMessage.id,
          role: userMessage.role,
          content: userMessage.content,
          timestamp: userMessage.timestamp
        },
        assistantMessage: {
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
      fastify.log.error('Send message error:', error);
      return reply.status(500).send({ error: error.message });
    }
  });

  // Update chat (rename)
  fastify.patch('/:chatId', async function (request, reply) {
    try {
      const { chatId } = request.params as { chatId: string };
      const { name } = request.body as { name?: string };
      const userId = request.userId;

      const chat = chatStorage.getChat(chatId);
      if (!chat) {
        return reply.status(404).send({ error: 'Chat not found' });
      }

      if (chat.userId !== userId) {
        return reply.status(403).send({ error: 'Forbidden' });
      }

      if (!name || !name.trim()) {
        return reply.status(400).send({ error: 'Chat name is required' });
      }

      const updatedChat = chatStorage.updateChat(chatId, { name: name.trim() });
      if (!updatedChat) {
        return reply.status(500).send({ error: 'Failed to update chat' });
      }

      return {
        id: updatedChat.id,
        name: updatedChat.name,
        createdAt: updatedChat.createdAt,
        updatedAt: updatedChat.updatedAt
      };
    } catch (error: any) {
      fastify.log.error('Update chat error:', error);
      return reply.status(500).send({ error: error.message });
    }
  });

  // Delete a chat
  fastify.delete('/:chatId', async function (request, reply) {
    try {
      const { chatId } = request.params as { chatId: string };
      const userId = request.userId;

      const chat = chatStorage.getChat(chatId);
      if (!chat) {
        return reply.status(404).send({ error: 'Chat not found' });
      }

      if (chat.userId !== userId) {
        return reply.status(403).send({ error: 'Forbidden' });
      }

      const deleted = chatStorage.deleteChat(chatId);
      return { success: deleted };
    } catch (error: any) {
      fastify.log.error('Delete chat error:', error);
      return reply.status(500).send({ error: error.message });
    }
  });
};

export default chats;
