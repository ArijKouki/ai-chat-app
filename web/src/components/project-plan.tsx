import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "../lib/utils";

export interface Deliverable {
  title: string;
  description: string;
}

export interface Workstream {
  title: string;
  description: string;
  deliverables: Deliverable[];
}

export interface ProjectPlanData {
  workstreams: Workstream[];
}

interface ProjectPlanProps {
  data: ProjectPlanData;
}

export function ProjectPlan({ data }: ProjectPlanProps) {
  return (
    <div className="border border-border rounded-lg p-6 bg-background text-foreground">
      <h2 className="text-2xl font-bold mb-6">Project Workstreams</h2>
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
          <h3 className="font-semibold text-lg text-foreground">{workstream.title}</h3>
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
