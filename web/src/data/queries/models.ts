import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../client";

export interface Model {
  id: string;
  name: string;
}

export interface ProviderModels {
  provider: 'openai' | 'gemini';
  models: Model[];
}

export interface ModelsResponse {
  models: ProviderModels[];
}

// Query Keys
export const modelKeys = {
  all: ['models'] as const,
  list: () => [...modelKeys.all, 'list'] as const,
};

// Get all available models
export function useModelsQuery() {
  return useQuery({
    queryKey: modelKeys.list(),
    queryFn: async () => {
      const response = await apiClient.get<ModelsResponse>("/llm-models");
      return response.data.models;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes - models don't change often
  });
}
