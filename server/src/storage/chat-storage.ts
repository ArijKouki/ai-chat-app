import { Chat, Message } from './types';
import { randomUUID } from 'crypto';

class ChatStorage {
  private chats = new Map<string, Chat>();
  private messages = new Map<string, Message[]>();

  // Chat operations
  createChat(userId: string, name?: string): Chat {
    const chat: Chat = {
      id: randomUUID(),
      userId,
      name: name || 'New Chat',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.chats.set(chat.id, chat);
    this.messages.set(chat.id, []);

    // Add system message with instructions for project plans
    const systemMessage: Message = {
      id: randomUUID(),
      chatId: chat.id,
      role: 'system',
      content: `You are a helpful AI assistant. When the user asks you to create a project plan, you should format your response to include the plan using special markers.

To create a project plan, use this exact format:

<<<PROJECT_PLAN_START>>>
{
  "workstreams": [
    {
      "title": "Workstream Title",
      "description": "Description of this workstream",
      "deliverables": [
        {
          "title": "Deliverable Title",
          "description": "Description of this deliverable"
        }
      ]
    }
  ]
}
<<<PROJECT_PLAN_END>>>

The project plan can appear anywhere in your message - at the beginning, middle, or end. You can add explanatory text before or after the plan.

Each workstream should have:
- A clear, concise title
- A descriptive explanation of the workstream
- An array of deliverables

Each deliverable should have:
- A clear, concise title
- A description of what needs to be delivered

IMPORTANT: Make sure to use the exact markers <<<PROJECT_PLAN_START>>> and <<<PROJECT_PLAN_END>>> around the JSON, and ensure the JSON is valid.`,
      timestamp: new Date()
    };

    this.messages.get(chat.id)?.push(systemMessage);

    return chat;
  }

  getChat(chatId: string): Chat | undefined {
    return this.chats.get(chatId);
  }

  getChatsByUserId(userId: string): Chat[] {
    return Array.from(this.chats.values())
      .filter(chat => chat.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  updateChat(chatId: string, updates: Partial<Omit<Chat, 'id' | 'userId' | 'createdAt'>>): Chat | undefined {
    const chat = this.chats.get(chatId);
    if (!chat) return undefined;

    const updatedChat = {
      ...chat,
      ...updates,
      updatedAt: new Date()
    };

    this.chats.set(chatId, updatedChat);
    return updatedChat;
  }

  deleteChat(chatId: string): boolean {
    const deleted = this.chats.delete(chatId);
    if (deleted) {
      this.messages.delete(chatId);
    }
    return deleted;
  }

  // Message operations
  addMessage(
    chatId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
    provider?: 'openai' | 'gemini',
    model?: string
  ): Message | undefined {
    const chat = this.chats.get(chatId);
    if (!chat) return undefined;

    const message: Message = {
      id: randomUUID(),
      chatId,
      role,
      content,
      timestamp: new Date()
    };

    // Only add metadata for assistant messages
    if (role === 'assistant' && provider && model) {
      message.metadata = {
        provider,
        model
      };
    }

    const chatMessages = this.messages.get(chatId) || [];
    chatMessages.push(message);
    this.messages.set(chatId, chatMessages);

    // Update chat's updatedAt timestamp
    this.updateChat(chatId, {});

    return message;
  }

  getMessages(chatId: string, excludeSystem: boolean = true): Message[] {
    const messages = this.messages.get(chatId) || [];
    if (excludeSystem) {
      return messages.filter(msg => msg.role !== 'system');
    }
    return messages;
  }

  // Get all messages for LLM context (including system messages)
  getMessagesForLLM(chatId: string): { role: 'user' | 'assistant' | 'system'; content: string }[] {
    const messages = this.getMessages(chatId, false); // Include system messages
    return messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
  }

  // Stats
  getStats(): { totalChats: number; totalMessages: number } {
    let totalMessages = 0;
    this.messages.forEach(msgs => {
      totalMessages += msgs.length;
    });

    return {
      totalChats: this.chats.size,
      totalMessages
    };
  }
}

// Singleton instance
export const chatStorage = new ChatStorage();
