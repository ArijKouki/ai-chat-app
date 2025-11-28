# Architecture Decisions - AI-Guided Design

This document captures key architectural decisions made during development with AI assistance.

## Decision Log Format

Each decision includes:
- **Context**: The problem or requirement
- **AI Collaboration**: How AI assisted in the decision
- **Options Considered**: Alternatives discussed
- **Decision**: What was chosen and why
- **Consequences**: Trade-offs and implications

---

## ADR-001: LLM Provider Abstraction Pattern

### Context
Need to support multiple LLM providers (OpenAI, Gemini) with potential for more in the future. Each provider has different SDKs and APIs.

### AI Collaboration
**Prompt**: "Design a system to support multiple LLM providers (OpenAI, Gemini) that's easy to extend"

**AI Recommendation**: Factory Pattern with abstract interface

### Options Considered

1. **Direct API Calls**
   - Pros: Simple, no abstraction overhead
   - Cons: Tight coupling, hard to extend, duplicate code

2. **Strategy Pattern**
   - Pros: Runtime selection, encapsulated algorithms
   - Cons: More complex than needed for this use case

3. **Factory Pattern** ✅
   - Pros: Centralized creation, easy to add providers, consistent interface
   - Cons: Slight overhead for simple cases

### Decision
Implemented **Factory Pattern** with abstract `LLMProvider` interface:

```typescript
interface LLMProvider {
  sendMessage(messages: ChatMessage[], model?: string): Promise<string>;
  getSupportedModels(): { id: string; name: string }[];
  getDefaultModel(): string;
}

class LLMFactory {
  static getProvider(type?: 'openai' | 'gemini'): LLMProvider;
  static getAllModels(): ProviderModels[];
}
```

### Consequences

**Positive**:
- Adding new providers requires only implementing the interface
- Consistent API across all providers
- Easy testing with mock providers
- Centralized provider configuration

**Negative**:
- Small abstraction overhead
- Need to maintain interface compatibility

**Future Extensibility**:
- Can easily add Anthropic, Cohere, local models, etc.
- Provider-specific features need careful interface design

---

## ADR-002: In-Memory vs Database Storage

### Context
Need to persist chat data. Decision between in-memory storage vs database integration.

### AI Collaboration
**Prompt**: "Should I use a database or in-memory storage for this chat application?"

**AI Analysis**:
- In-memory: Fast, simple, good for prototypes
- Database: Persistent, scalable, production-ready

### Options Considered

1. **PostgreSQL with TypeORM**
   - Pros: Production-ready, persistent, relational
   - Cons: Complex setup, overkill for demo, requires infrastructure

2. **MongoDB**
   - Pros: Flexible schema, easy document storage
   - Cons: Extra dependency, requires running MongoDB

3. **In-Memory with Repository Pattern** ✅
   - Pros: Simple, fast, no infrastructure needed, easy to migrate later
   - Cons: Data lost on restart, not production-ready

### Decision
Implemented **In-Memory Storage with Repository Pattern**:

```typescript
class ChatStorage {
  private chats = new Map<string, Chat>();
  private messages = new Map<string, Message[]>();

  createChat(userId: string, name?: string): Chat;
  getChat(chatId: string): Chat | undefined;
  // ... more methods
}
```

### Consequences

**Positive**:
- Zero setup time
- Blazing fast operations
- Easy to migrate to database (just swap implementation)
- Perfect for demonstration/hiring challenge

**Negative**:
- Data lost on server restart
- Not suitable for production
- No concurrent user support

**Migration Path**:
```typescript
// Easy to swap to database
interface ChatRepository {
  createChat(...): Promise<Chat>;
  getChat(...): Promise<Chat | undefined>;
}

class PostgresChatRepository implements ChatRepository { ... }
class InMemoryChatRepository implements ChatRepository { ... }
```

---

## ADR-003: React Query vs Redux for State Management

### Context
Need state management solution for frontend. Data fetching, caching, and UI state.

### AI Collaboration
**Prompt**: "What's the best state management approach for a React chat app with API calls?"

**AI Recommendation**: Separate server state (React Query) from UI state (useState)

### Options Considered

1. **Redux + Redux Toolkit**
   - Pros: Comprehensive, well-known, DevTools
   - Cons: Boilerplate, overkill for this size, manual cache management

2. **Context API + useState**
   - Pros: Built-in, simple
   - Cons: No caching, manual loading states, prop drilling

3. **React Query + useState** ✅
   - Pros: Automatic caching, background refetching, optimistic updates, less code
   - Cons: Another dependency, learning curve

### Decision
Used **TanStack Query (React Query) for server state** + **useState for UI state**:

```typescript
// Server state - automatic caching, refetching
const { data: chats } = useChatsQuery();
const { mutateAsync: sendMessage } = useSendMessageMutation();

// UI state - local only
const [selectedProvider, setSelectedProvider] = useState('openai');
const [optimisticMessage, setOptimisticMessage] = useState<Message | null>(null);
```

### Consequences

**Positive**:
- Automatic request deduplication
- Built-in caching and invalidation
- Optimistic updates out of the box
- Loading and error states handled
- Less code than Redux

**Negative**:
- Different mental model than Redux
- Less control over cache behavior

---

## ADR-004: Metadata Storage Architecture

### Context
Initially stored provider/model on Chat objects. User feedback indicated this was incorrect - metadata should only be on assistant messages.

### AI Collaboration
**User Feedback**: "chat object should not have provider nor model, provider and model are optional in message and are only set when role is assistant"

**AI Analysis**: Identified that:
- Chats don't need provider/model (global selector handles this)
- Only assistant responses need metadata (shows which model generated the response)
- User messages don't need metadata (user doesn't have a "provider")

### Options Considered

1. **Store on Chat** ❌
   - Pros: Simple, one place to look
   - Cons: Misleading (chat doesn't have a model, messages do), breaks with global selector

2. **Store on Every Message** ❌
   - Pros: Complete tracking
   - Cons: Redundant for user messages, conceptually incorrect

3. **Store Only on Assistant Messages** ✅
   - Pros: Accurate, efficient, clear semantics
   - Cons: Requires conditional logic

### Decision
Implemented **Metadata only on assistant messages**:

```typescript
interface MessageMetadata {
  provider: 'openai' | 'gemini';
  model: string;
}

interface Message {
  id: string;
  chatId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: MessageMetadata;  // Only present when role === 'assistant'
}

// In storage layer
addMessage(chatId, role, content, provider?, model?) {
  const message: Message = { id, chatId, role, content, timestamp };

  // Only add metadata for assistant messages
  if (role === 'assistant' && provider && model) {
    message.metadata = { provider, model };
  }

  return message;
}
```

### Consequences

**Positive**:
- Semantically correct (assistant messages have metadata)
- Efficient (no redundant data)
- Supports global model selector
- Enables tracking which model generated each response

**Negative**:
- Conditional logic in storage layer
- Frontend must handle optional metadata

**Migration Impact**:
- Updated all API responses to remove provider/model from Chat
- Updated frontend types
- Added 404 error handling for stale localStorage

---

## ADR-005: Optimistic UI Updates

### Context
User messages appeared only after LLM response completed, causing poor UX.

### AI Collaboration
**User Requirement**: "when I send a message I want to see it immediately"

**AI Solution**: Optimistic UI pattern with temporary message state

### Options Considered

1. **Wait for Server Response** ❌
   - Pros: Simple, no state management
   - Cons: Poor UX, 2-5 second delay

2. **Optimistic Updates with React Query**
   - Pros: Built-in support, automatic rollback
   - Cons: Complex for this use case

3. **Temporary State + Clear on Success** ✅
   - Pros: Simple, clear, works perfectly for this flow
   - Cons: Manual state management

### Decision
Implemented **temporary optimistic message state**:

```typescript
const [optimisticMessage, setOptimisticMessage] = useState<Message | null>(null);

const handleSendMessage = async (content: string) => {
  // Show immediately
  const tempMessage: Message = {
    id: 'temp-' + Date.now(),
    role: 'user',
    content,
    timestamp: new Date().toISOString()
  };
  setOptimisticMessage(tempMessage);

  try {
    await sendMessageMutation.mutateAsync({ chatId, request: { content, provider, model } });
    setOptimisticMessage(null); // Clear on success
  } catch (error) {
    setOptimisticMessage(null); // Clear on error
  }
};

// Combine real + optimistic messages
const messages = optimisticMessage
  ? [...baseMessages, optimisticMessage]
  : baseMessages;
```

### Consequences

**Positive**:
- Instant user feedback
- Perceived performance improvement
- Simple implementation
- No complex rollback logic needed

**Negative**:
- Temporary message visible during loading
- Error handling clears optimistic message

---

## ADR-006: Dark Mode Implementation Strategy

### Context
Application needs to support dark mode with semantic color tokens.

### AI Collaboration
**Problem**: "Project plan component stays white in dark mode"

**AI Solution**: Use Tailwind's semantic color tokens instead of fixed colors

### Options Considered

1. **Fixed Color Classes** ❌
   - Example: `bg-white`, `text-black`
   - Cons: Doesn't respect theme

2. **Manual Dark Mode Classes** ❌
   - Example: `bg-white dark:bg-gray-900`
   - Cons: Verbose, error-prone, hard to maintain

3. **Semantic Color Tokens** ✅
   - Example: `bg-background`, `text-foreground`, `border-border`
   - Pros: Automatic theme switching, consistent, maintained by design system

### Decision
Used **shadcn/ui semantic color tokens** throughout:

```typescript
// ❌ Before (fixed colors)
<div className="bg-white text-black border-gray-200">

// ✅ After (semantic tokens)
<div className="bg-background text-foreground border-border">
```

### Consequences

**Positive**:
- Automatic dark mode support
- Consistent with design system
- Easy to maintain
- Works with system preferences

**Negative**:
- Must use specific token names
- Can't use arbitrary colors

---

## ADR-007: Global vs Per-Chat Model Selection

### Context
Initially implemented per-chat model storage. User preferred global selector.

### AI Collaboration
**User Feedback**: "I actually want a global one"

**AI Analysis**:
- Global selector: Model chosen for each new message
- Per-chat: Each chat remembers its model
- Global is simpler and matches user mental model

### Options Considered

1. **Per-Chat Model Storage**
   - Pros: Remembers model for each chat
   - Cons: Confusing when switching chats, requires sync logic

2. **Global Model Selector** ✅
   - Pros: Simple, clear what model you're using, one source of truth
   - Cons: Can't have different models per chat

### Decision
Implemented **global model selector**:

```typescript
// Global state (not tied to chat)
const [selectedProvider, setSelectedProvider] = useState<'openai' | 'gemini'>('openai');
const [selectedModel, setSelectedModel] = useState<string>('gpt-4o-mini');

// Used for all new messages
const handleSendMessage = async (content: string) => {
  await sendMessageMutation.mutateAsync({
    chatId,
    request: {
      content,
      provider: selectedProvider,  // From global selector
      model: selectedModel          // From global selector
    }
  });
};
```

### Consequences

**Positive**:
- Clear which model is being used
- Simpler state management
- No sync issues
- User can easily switch models

**Negative**:
- Can't have different models for different chats
- Model choice not preserved per chat

---

## ADR-008: Error Recovery for In-Memory Storage

### Context
With in-memory storage, server restarts lose all data. localStorage persists chat IDs, causing 404 errors.

### AI Collaboration
**Problem**: "Getting 404 errors non stop, can't even send a message"

**AI Solution**: Automatically detect 404 errors and clear stale state

### Decision
Implemented **automatic 404 error recovery**:

```typescript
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
```

### Consequences

**Positive**:
- Graceful degradation after server restart
- No infinite error loops
- Clear to empty state
- User can create new chat

**Negative**:
- Silent failure (could add toast notification)
- Loses context when server restarts

**Future Enhancement**:
- Add toast notification: "Chat no longer exists (server restarted)"
- Option to restore from backup/export

---

## Summary of AI's Role in Architecture

### Pattern Recognition
AI excelled at suggesting appropriate design patterns:
- Factory Pattern for provider abstraction
- Repository Pattern for data access
- Container/Presentational for React components

### Best Practices
AI enforced modern best practices:
- TypeScript strict mode
- Type-safe API communication
- Proper error handling
- Semantic versioning

### Trade-off Analysis
AI helped evaluate trade-offs:
- In-memory vs database
- Redux vs React Query
- Global vs per-chat state

### Refactoring Guidance
AI assisted in major refactoring:
- Metadata architecture redesign
- Error handling improvements
- Code organization

---

**Conclusion**: AI collaboration resulted in cleaner architecture, faster decisions, and better understanding of trade-offs. The AI acted as a knowledgeable pair programmer, suggesting patterns and catching potential issues early.
