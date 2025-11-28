import {ChatSidebar} from "../components/chat-sidebar";
import {useEffect, useState} from "react";
import {ChatInputBox} from "../components/chat-input-box";
import {AssistantLoadingIndicator, MessageContainer, MessageContent} from "../components/message";
import {
    useChatsQuery,
    useChatQuery,
    useCreateChatMutation,
    useSendMessageMutation
} from "../data/queries/chat";
import { Message } from "../data/types/chat";
import { ModelSelector } from "../components/model-selector";

export function HomePage () {
    const [chatId, setChatId] = useState<string | null>(null);
    const [optimisticMessage, setOptimisticMessage] = useState<Message | null>(null);
    const [selectedProvider, setSelectedProvider] = useState<'openai' | 'gemini'>('openai');
    const [selectedModel, setSelectedModel] = useState<string>('gpt-4o-mini');

    // Load saved chatId from localStorage on mount
    useEffect(() => {
        const savedChatId = localStorage.getItem('selectedChatId');
        if (savedChatId) {
            setChatId(savedChatId);
        }
    }, []);

    // Save chatId to localStorage whenever it changes
    useEffect(() => {
        if (chatId) {
            localStorage.setItem('selectedChatId', chatId);
        }
    }, [chatId]);

    const chatsQuery = useChatsQuery();
    const chatQuery = useChatQuery(chatId);
    const createChatMutation = useCreateChatMutation();
    const sendMessageMutation = useSendMessageMutation();

    const handleCreateChat = async () => {
        try {
            const newChat = await createChatMutation.mutateAsync({});
            setChatId(newChat.id);
        } catch (error) {
            console.error('Failed to create chat:', error);
        }
    };

    const handleSendMessage = async (content: string) => {
        if (!chatId) return;

        // Add optimistic user message (user messages don't have provider/model metadata)
        const tempMessage: Message = {
            id: 'temp-' + Date.now(),
            role: 'user',
            content,
            timestamp: new Date().toISOString()
        };
        setOptimisticMessage(tempMessage);

        try {
            await sendMessageMutation.mutateAsync({
                chatId,
                request: {
                    content,
                    provider: selectedProvider,
                    model: selectedModel
                }
            });
            // Clear optimistic message after successful send
            setOptimisticMessage(null);
        } catch (error) {
            console.error('Failed to send message:', error);
            // Clear optimistic message on error
            setOptimisticMessage(null);
        }
    };

    const handleModelSelect = (provider: 'openai' | 'gemini', modelId: string) => {
        setSelectedProvider(provider);
        setSelectedModel(modelId);
    };

    const chats = chatsQuery.data || [];
    const selectedChat = chatQuery.data;
    const baseMessages: Message[] = selectedChat?.messages || [];

    // Include optimistic message if it exists
    const messages: Message[] = optimisticMessage
        ? [...baseMessages, optimisticMessage]
        : baseMessages;

    const isLoading = sendMessageMutation.isPending;

    // If selected chat doesn't exist anymore (deleted), clear selection
    useEffect(() => {
        if (chatId && chats.length > 0 && !chats.find(c => c.id === chatId)) {
            setChatId(null);
            localStorage.removeItem('selectedChatId');
        }
    }, [chatId, chats]);

    // Handle 404 errors when chat doesn't exist (e.g., after server restart)
    useEffect(() => {
        if (chatQuery.error) {
            const error = chatQuery.error as any;
            if (error.response?.status === 404) {
                setChatId(null);
                localStorage.removeItem('selectedChatId');
            }
        }
    }, [chatQuery.error]);

    return <div className={"flex flex-col items-center relative"}>
        {/* Model Selector - Fixed Top Left of Chat Section */}
        <div className="fixed top-20 left-72 z-40">
            <ModelSelectorButton
                selectedProvider={selectedProvider}
                selectedModel={selectedModel}
                onModelSelect={handleModelSelect}
            />
        </div>

        <ChatSidebar
            chats={chats.map(chat => ({ id: chat.id, name: chat.name }))}
            selectedChatId={chatId}
            onSelectChat={setChatId}
            onCreateChat={handleCreateChat}
        />
        <div className={"flex flex-col pt-8 max-w-4xl ms-64 w-full px-4"}>
            {chatId ? (
                <ChatWindow
                    chatName={selectedChat?.name || 'Loading...'}
                    messages={messages}
                    onSend={handleSendMessage}
                    isLoading={isLoading}
                    chatId={chatId}
                    selectedProvider={selectedProvider}
                    selectedModel={selectedModel}
                />
            ) : (
                <EmptyState onCreateChat={handleCreateChat} />
            )}
        </div>
    </div>
}

function ChatWindow ({
    chatName,
    messages,
    onSend,
    isLoading,
    chatId,
    selectedProvider,
    selectedModel
}: {
    chatName: string;
    messages: Message[];
    onSend: (message: string) => void;
    isLoading: boolean;
    chatId: string;
    selectedProvider: 'openai' | 'gemini';
    selectedModel: string;
}) {
    return <div className={"flex flex-col gap-4"}>
        <h2 className="text-2xl font-semibold">{chatName}</h2>
        {messages.map((message, index) => (
            <MessageContainer
                role={message.role}
                provider={message.provider}
                model={message.model}
                key={message.id || index}
            >
                <MessageContent
                    content={message.content}
                    role={message.role}
                    chatId={chatId}
                    provider={selectedProvider}
                    model={selectedModel}
                />
            </MessageContainer>
        ))}
        {isLoading && <AssistantLoadingIndicator />}
        <ChatInputBox onSend={onSend} disabled={isLoading} />
    </div>
}

function EmptyState({ onCreateChat }: { onCreateChat: () => void }) {
    return (
        <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-semibold text-foreground">
                    Welcome to AI Chat
                </h2>
                <p className="text-muted-foreground">
                    Select a model in the top left corner and create a new chat to get started
                </p>
            </div>

            <button
                onClick={onCreateChat}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 font-medium"
            >
                Create New Chat
            </button>
        </div>
    );
}

function ModelSelectorButton({
    selectedProvider,
    selectedModel,
    onModelSelect
}: {
    selectedProvider: 'openai' | 'gemini';
    selectedModel: string;
    onModelSelect: (provider: 'openai' | 'gemini', modelId: string) => void;
}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-border bg-background text-foreground hover:bg-accent transition-colors shadow-lg"
            >
                <span className="text-lg">
                    {selectedProvider === 'openai' ? '🤖' : '✨'}
                </span>
                <div className="text-left">
                    <div className="text-xs text-muted-foreground">
                        {selectedProvider === 'openai' ? 'OpenAI' : 'Gemini'}
                    </div>
                    <div className="text-sm font-medium">{selectedModel}</div>
                </div>
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute top-full left-0 mt-2 w-80 max-h-[80vh] overflow-y-auto border-2 border-border rounded-lg p-4 bg-background shadow-xl z-20">
                        <ModelSelector
                            selectedProvider={selectedProvider}
                            selectedModel={selectedModel}
                            onSelectModel={(provider, modelId) => {
                                onModelSelect(provider, modelId);
                                setIsOpen(false);
                            }}
                        />
                    </div>
                </>
            )}
        </div>
    );
}
