import React from "react";
import {cn} from "../lib/utils";
import Spinner from "./ui/spinner";
import {BotIcon, UserIcon} from "lucide-react";
import { parseProjectPlan } from "../lib/parse-project-plan";
import { ProjectPlan } from "./project-plan";

export type Message = {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: string;
};

export function MessageContainer({
    role,
    provider,
    model,
    children
}: React.PropsWithChildren<{
    role: Message["role"];
    provider?: 'openai' | 'gemini';
    model?: string;
}>) {
    return (
        <div className={cn("flex flex-col gap-2", role === "user" ? "items-end" : "items-start")}>
            <div className="flex flex-row items-center gap-2">
                <div
                    className={
                        "flex flex-row items-center gap-1 rounded-full bg-accent py-1.5 pe-3 ps-1.5 text-xs font-semibold"
                    }
                >
                    {role === "assistant" && <BotIcon className={"me-1 inline-block h-4 w-4"} />}
                    {role === "user" && <UserIcon className={"me-1 inline-block h-4 w-4"} />}
                    {role === "user" ? "You" : "Assistant"}
                </div>
            </div>
            <div className={cn(role === "user" ? "pe-2 ps-16" : "flex w-full flex-col items-start gap-4 pe-16 ps-2")}>
                {children}
            </div>
        </div>
    );
}

export function MessageContent({
    content,
    role,
    chatId,
    provider,
    model
}: {
    content: string;
    role: Message["role"];
    chatId?: string;
    provider?: 'openai' | 'gemini';
    model?: string;
}) {
    // Only parse project plans for assistant messages
    if (role === "assistant") {
        const parsed = parseProjectPlan(content);

        return (
            <>
                {parsed.beforePlan && (
                    <div className="whitespace-pre-wrap">{parsed.beforePlan}</div>
                )}
                {parsed.plan && (
                    <ProjectPlan
                        data={parsed.plan}
                        chatId={chatId}
                        provider={provider}
                        model={model}
                    />
                )}
                {parsed.afterPlan && (
                    <div className="whitespace-pre-wrap">{parsed.afterPlan}</div>
                )}
            </>
        );
    }

    // For user messages, just show the content
    return <div className="whitespace-pre-wrap">{content}</div>;
}

export function AssistantLoadingIndicator() {
    return (
        <MessageContainer role={"assistant"}>
            <div
                className={
                    "flex flex-row items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-muted-foreground"
                }
            >
                <Spinner />
                Working on it...
            </div>
        </MessageContainer>
    );
}
