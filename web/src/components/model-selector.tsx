import React, { useState } from "react";
import { useModelsQuery } from "../data/queries/models";
import { cn } from "../lib/utils";
import { Check } from "lucide-react";

interface ModelSelectorProps {
  selectedProvider?: 'openai' | 'gemini';
  selectedModel?: string;
  onSelectModel: (provider: 'openai' | 'gemini', modelId: string) => void;
}

export function ModelSelector({ selectedProvider, selectedModel, onSelectModel }: ModelSelectorProps) {
  const { data: providerModels, isLoading } = useModelsQuery();

  if (isLoading) {
    return (
      <div className="text-sm text-muted-foreground">
        Loading models...
      </div>
    );
  }

  if (!providerModels || providerModels.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-base font-semibold text-foreground">Select AI Model</h3>

      {providerModels.map((providerData) => (
        <div key={providerData.provider} className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {providerData.provider === 'openai' ? 'OpenAI' : 'Google Gemini'}
          </h4>
          <div className="grid grid-cols-1 gap-2">
            {providerData.models.map((model) => {
              const isSelected = selectedProvider === providerData.provider && selectedModel === model.id;

              return (
                <button
                  key={model.id}
                  onClick={() => onSelectModel(providerData.provider, model.id)}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-md border-2 transition-all text-left",
                    isSelected
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-background hover:border-primary/50 hover:bg-accent text-foreground"
                  )}
                >
                  <div className="flex-1">
                    <div className="font-medium text-sm">{model.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {providerData.provider === 'openai' ? 'OpenAI' : 'Google'}
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-5 h-5 text-primary flex-shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
