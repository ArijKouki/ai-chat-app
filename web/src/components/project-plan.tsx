import React, { useState } from "react";
import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import { cn } from "../lib/utils";
import { useAddTimelineMutation } from "../data/queries/chat";
import { Button } from "./ui/button";
import Spinner from "./ui/spinner";

export interface Deliverable {
  title: string;
  description: string;
}

export interface Workstream {
  title: string;
  description: string;
  durationWeeks?: number;
  deliverables: Deliverable[];
}

export interface ProjectPlanData {
  workstreams: Workstream[];
}

interface ProjectPlanProps {
  data: ProjectPlanData;
  chatId?: string;
  provider?: 'openai' | 'gemini';
  model?: string;
}

export function ProjectPlan({ data, chatId, provider, model }: ProjectPlanProps) {
  const addTimelineMutation = useAddTimelineMutation();

  // Check if any workstream has durationWeeks
  const hasTimeline = data.workstreams.some(ws => ws.durationWeeks !== undefined);

  const handleAddTimeline = async () => {
    if (!chatId) return;

    try {
      await addTimelineMutation.mutateAsync({
        chatId,
        provider,
        model
      });
    } catch (error) {
      console.error('Failed to add timeline:', error);
    }
  };

  return (
    <div className="border border-border rounded-lg p-6 bg-background text-foreground">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Project Workstreams</h2>
        {!hasTimeline && chatId && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleAddTimeline}
            disabled={addTimelineMutation.isPending}
            className="flex items-center gap-2"
          >
            {addTimelineMutation.isPending ? (
              <>
                <Spinner />
                Adding Timeline...
              </>
            ) : (
              <>
                <Clock className="w-4 h-4" />
                Add Timeline
              </>
            )}
          </Button>
        )}
      </div>
      <div className="space-y-4">
        {data.workstreams.map((workstream, index) => (
          <WorkstreamItem
            key={index}
            workstream={workstream}
            letter={String.fromCharCode(65 + index)} // A, B, C, etc.
          />
        ))}
      </div>
    </div>
  );
}

interface WorkstreamItemProps {
  workstream: Workstream;
  letter: string;
}

function WorkstreamItem({ workstream, letter }: WorkstreamItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border border-border rounded-lg overflow-hidden bg-background">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-start gap-4 hover:bg-accent transition-colors text-left"
      >
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-muted text-muted-foreground flex items-center justify-center font-semibold text-lg">
          {letter}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-lg text-foreground">{workstream.title}</h3>
            {workstream.durationWeeks !== undefined && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
                <Clock className="w-3 h-3" />
                {workstream.durationWeeks} {workstream.durationWeeks === 1 ? 'week' : 'weeks'}
              </span>
            )}
          </div>
          {!isExpanded && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {workstream.description}
            </p>
          )}
        </div>
        <div className="flex-shrink-0 mt-1 text-foreground">
          {isExpanded ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="p-4 pt-0 space-y-4">
          <p className="text-sm text-muted-foreground pl-14">
            {workstream.description}
          </p>

          <div className="pl-14">
            <h4 className="font-semibold text-base mb-3 text-foreground">Deliverables</h4>
            <div className="space-y-3">
              {workstream.deliverables.map((deliverable, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded bg-muted flex items-center justify-center text-sm">
                    📄
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="font-medium text-sm text-foreground">{deliverable.title}</h5>
                    <p className="text-sm text-muted-foreground mt-1">
                      {deliverable.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
