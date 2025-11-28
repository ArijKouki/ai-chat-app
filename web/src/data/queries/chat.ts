import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import {
  Chat,
  ChatWithMessages,
  CreateChatRequest,
  SendMessageRequest,
  SendMessageResponse,
} from "../types/chat";

// Query Keys
export const chatKeys = {
  all: ['chats'] as const,
  lists: () => [...chatKeys.all, 'list'] as const,
  list: () => [...chatKeys.lists()] as const,
  details: () => [...chatKeys.all, 'detail'] as const,
  detail: (id: string) => [...chatKeys.details(), id] as const,
};

// Get all chats
export function useChatsQuery() {
  return useQuery({
    queryKey: chatKeys.list(),
    queryFn: async () => {
      const response = await apiClient.get<{ chats: Chat[] }>("/chats");
      return response.data.chats;
    },
  });
}

// Get a specific chat with messages
export function useChatQuery(chatId: string | null) {
  return useQuery({
    queryKey: chatKeys.detail(chatId || ''),
    queryFn: async () => {
      if (!chatId) return null;
      const response = await apiClient.get<ChatWithMessages>(`/chats/${chatId}`);
      return response.data;
    },
    enabled: !!chatId,
  });
}

// Create a new chat
export function useCreateChatMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateChatRequest) => {
      const response = await apiClient.post<Chat>("/chats", request);
      return response.data;
    },
    onSuccess: (newChat) => {
      // Optimistically add the new chat to the cache
      queryClient.setQueryData<Chat[]>(chatKeys.list(), (oldChats = []) => {
        return [newChat, ...oldChats];  // Add new chat at the beginning
      });
      // Still invalidate to ensure data is fresh
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
}

// Send a message to a chat
export function useSendMessageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      chatId,
      request,
    }: {
      chatId: string;
      request: SendMessageRequest;
    }) => {
      const response = await apiClient.post<SendMessageResponse>(
        `/chats/${chatId}/messages`,
        request
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate the specific chat query to refetch messages
      queryClient.invalidateQueries({ queryKey: chatKeys.detail(variables.chatId) });
      // Also invalidate the chat list to update the updatedAt timestamp
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
}

// Update chat (rename)
export function useUpdateChatMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ chatId, name }: { chatId: string; name: string }) => {
      const response = await apiClient.patch<Chat>(`/chats/${chatId}`, { name });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
      queryClient.invalidateQueries({ queryKey: chatKeys.detail(variables.chatId) });
    },
  });
}

// Delete a chat
export function useDeleteChatMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (chatId: string) => {
      const response = await apiClient.delete<{ success: boolean }>(
        `/chats/${chatId}`
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
}

// Add timeline to project plan
export function useAddTimelineMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      chatId,
      provider,
      model,
    }: {
      chatId: string;
      provider?: 'openai' | 'gemini';
      model?: string;
    }) => {
      const response = await apiClient.post<{ message: any }>(
        `/chats/${chatId}/actions/add-timeline`,
        { provider, model }
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate the specific chat query to refetch messages
      queryClient.invalidateQueries({ queryKey: chatKeys.detail(variables.chatId) });
      // Also invalidate the chat list to update the updatedAt timestamp
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
}
