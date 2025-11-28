# Implementation Guide

This document provides step-by-step guidance for implementing each feature of the challenge.

## Feature 1: LLM-Based Chat

### Step 1: Backend - LLM Provider Abstraction

**Goal**: Create a system that can work with multiple LLM providers

**Files to Create**:
- `server/src/services/llm-factory.ts`
- `server/src/services/openai-provider.ts`
- `server/src/services/gemini-provider.ts`

**Implementation Steps**:

1. Define the common interface:
```typescript
interface LLMProvider {
  sendMessage(messages: ChatMessage[], model?: string): Promise<string>;
  getSupportedModels(): { id: string; name: string }[];
  getDefaultModel(): string;
}
```

2. Implement OpenAI provider:
   - Install `openai` package
   - Set up API client with key from env
   - Implement `sendMessage` with proper message formatting
   - Define supported models

3. Implement Gemini provider:
   - Install `@google/generative-ai` package
   - Set up API client with key from env
   - Implement `sendMessage` with proper message formatting
   - Define supported models

4. Create factory:
   - Runtime provider selection
   - Default to OpenAI if not specified
   - Centralized model listing

**Key Decisions**:
- Use factory pattern for easy extensibility
- Each provider implements the same interface
- Configuration via environment variables

### Step 2: Backend - Storage Layer

**Goal**: Store chats and messages in memory

**Files to Create**:
- `server/src/storage/chat-storage.ts`

**Implementation Steps**:

1. Use Maps for storage:
```typescript
private chats = new Map<string, Chat>();
private messages = new Map<string, Message[]>();
```

2. Implement CRUD operations:
   - `createChat(userId, name?)`
   - `getChats(userId)`
   - `getChat(chatId)`
   - `addMessage(chatId, role, content, provider?, model?)`
   - `getMessages(chatId)`
   - `updateChatName(chatId, name)`
   - `deleteChat(chatId)`

3. Use singleton pattern:
```typescript
export const chatStorage = ChatStorage.getInstance();
```

**Key Decisions**:
- Singleton for global access
- Separate maps for chats and messages
- Message metadata only on assistant messages

### Step 3: Backend - API Endpoints

**Goal**: RESTful API for chat operations

**Files to Create**:
- `server/src/routes/chats/index.ts` (router registration)
- `server/src/routes/chats/create.ts`
- `server/src/routes/chats/list.ts`
- `server/src/routes/chats/get.ts`
- `server/src/routes/chats/send-message.ts`
- `server/src/routes/chats/update.ts`
- `server/src/routes/chats/delete.ts`
- `server/src/routes/llm-models.ts`

**Implementation Steps**:

1. Create route handlers with proper typing:
```typescript
export default async function createChatRoute(app: FastifyInstance) {
  app.post('/chats', async (request, reply) => {
    const userId = request.headers['x-user-id'] as string;
    // Implementation
  });
}
```

2. Add error handling:
   - 404 for not found
   - 403 for forbidden (wrong user)
   - 500 for internal errors

3. Register routes in main app

**Key Decisions**:
- User ID from headers (x-user-id)
- Proper HTTP status codes
- Type-safe request/response

### Step 4: Frontend - React Query Setup

**Goal**: Set up data fetching layer

**Files to Create**:
- `web/src/data/queries/chat.ts`
- `web/src/data/queries/models.ts`
- `web/src/data/types/chat.ts`
- `web/src/data/types/message.ts`

**Implementation Steps**:

1. Create query hooks:
```typescript
export function useChatsQuery() {
  return useQuery({
    queryKey: ['chats'],
    queryFn: async () => {
      const res = await fetch('http://localhost:8000/chats', {
        headers: { 'x-user-id': 'user-1' }
      });
      return res.json();
    }
  });
}
```

2. Create mutation hooks:
   - `useCreateChatMutation`
   - `useSendMessageMutation`
   - `useUpdateChatNameMutation`
   - `useDeleteChatMutation`

3. Set up cache invalidation:
```typescript
onSuccess: () => {
  queryClient.invalidateQueries(['chats']);
}
```

**Key Decisions**:
- React Query for caching and state management
- Automatic refetching on window focus
- Cache invalidation after mutations

### Step 5: Frontend - Components

**Goal**: Build UI components

**Files to Modify/Create**:
- `web/src/pages/home-page.tsx`
- `web/src/components/chat-sidebar.tsx`
- `web/src/components/chat-input-box.tsx`
- `web/src/components/message.tsx`

**Implementation Steps**:

1. HomePage state management:
```typescript
const [chatId, setChatId] = useState<string | null>(null);

// Load from localStorage
useEffect(() => {
  const saved = localStorage.getItem('selectedChatId');
  if (saved) setChatId(saved);
}, []);

// Save to localStorage
useEffect(() => {
  if (chatId) {
    localStorage.setItem('selectedChatId', chatId);
  }
}, [chatId]);
```

2. ChatSidebar:
   - List all chats
   - "New Chat" button
   - Highlight selected chat
   - Click to switch

3. ChatInputBox:
   - Text input
   - Send button
   - Disabled during loading
   - Optimistic UI update

4. Message component:
   - Different styling for user/assistant
   - Timestamp display
   - Avatar/icon

**Key Decisions**:
- Local state for UI (chatId selection)
- Server state via React Query
- localStorage for persistence

## Feature 2: Inline Project Plan Preview

### Step 1: System Prompt Design

**Goal**: Instruct LLM to use special markers

**File to Modify**:
- `server/src/routes/chats/send-message.ts`

**Implementation**:

Add system message to every chat:
```typescript
const systemPrompt = `When the user asks for a project plan, you must output it in this exact format:

<<<PROJECT_PLAN_START>>>
{
  "workstreams": [
    {
      "title": "Workstream 1",
      "description": "Description",
      "deliverables": [
        {
          "title": "Deliverable 1",
          "description": "Description"
        }
      ]
    }
  ]
}
<<<PROJECT_PLAN_END>>>

You can include text before and after the markers.`;
```

**Key Decisions**:
- Use unique markers that won't appear in normal text
- JSON format for structured data
- Allow text before/after plan

### Step 2: Parser Implementation

**Goal**: Extract and parse project plan from message content

**File to Create**:
- `web/src/lib/parse-project-plan.ts`

**Implementation**:

```typescript
export interface Deliverable {
  title: string;
  description: string;
}

export interface Workstream {
  title: string;
  description: string;
  deliverables: Deliverable[];
}

export interface ProjectPlan {
  workstreams: Workstream[];
}

export function parseProjectPlan(content: string) {
  const startMarker = '<<<PROJECT_PLAN_START>>>';
  const endMarker = '<<<PROJECT_PLAN_END>>>';

  const startIndex = content.indexOf(startMarker);
  const endIndex = content.indexOf(endMarker);

  if (startIndex === -1 || endIndex === -1) {
    return { beforePlan: content, plan: null, afterPlan: '' };
  }

  const beforePlan = content.substring(0, startIndex).trim();
  const jsonString = content.substring(startIndex + startMarker.length, endIndex).trim();
  const afterPlan = content.substring(endIndex + endMarker.length).trim();

  try {
    const plan = JSON.parse(jsonString) as ProjectPlan;
    return { beforePlan, plan, afterPlan };
  } catch (error) {
    return { beforePlan: content, plan: null, afterPlan: '' };
  }
}
```

**Key Decisions**:
- Return structured object with three parts
- Graceful error handling (return original content if parse fails)
- TypeScript interfaces for type safety

### Step 3: Project Plan Component

**Goal**: Collapsible UI for project plan

**File to Create**:
- `web/src/components/project-plan.tsx`

**shadcn/ui Component Needed**:
```bash
npx shadcn@latest add collapsible
```

**Implementation**:

```tsx
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export function ProjectPlan({ data }: { data: ProjectPlan }) {
  return (
    <div className="border border-border rounded-lg p-4 my-4 bg-background">
      <h3 className="text-lg font-semibold mb-4">Project Plan</h3>

      {data.workstreams.map((workstream, idx) => (
        <Collapsible key={idx}>
          <CollapsibleTrigger>
            {workstream.title}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <p>{workstream.description}</p>
            {workstream.deliverables.map((deliverable, didx) => (
              <div key={didx}>
                <h5>{deliverable.title}</h5>
                <p>{deliverable.description}</p>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      ))}
    </div>
  );
}
```

**Key Decisions**:
- Use shadcn/ui Collapsible component
- Semantic color tokens for dark mode
- Nested structure (workstreams → deliverables)

### Step 4: Integrate Parser with Message Component

**Goal**: Display project plan inline

**File to Modify**:
- `web/src/components/message.tsx` or create `message-content.tsx`

**Implementation**:

```tsx
export function MessageContent({ content }: { content: string }) {
  const { beforePlan, plan, afterPlan } = parseProjectPlan(content);

  return (
    <div>
      {beforePlan && <p>{beforePlan}</p>}
      {plan && <ProjectPlan data={plan} />}
      {afterPlan && <p>{afterPlan}</p>}
    </div>
  );
}
```

**Key Decisions**:
- Parse on render (no backend changes needed)
- Display all three parts (before, plan, after)
- Handles missing plan gracefully

## Bonus Feature: Visual Model Selector

### Implementation Steps

**File to Create**:
- `web/src/components/model-selector.tsx`

**shadcn/ui Component Needed**:
```bash
npx shadcn@latest add dropdown-menu
```

**Implementation**:

1. Fetch models from backend:
```typescript
const { data: modelsData } = useModelsQuery();
```

2. Create dropdown with grouped items:
```tsx
<DropdownMenu>
  <DropdownMenuTrigger>
    Current: {selectedModel}
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    {modelsData?.map((provider) => (
      <DropdownMenuGroup key={provider.provider}>
        <DropdownMenuLabel>{provider.provider}</DropdownMenuLabel>
        {provider.models.map((model) => (
          <DropdownMenuItem onClick={() => onSelectModel(provider.provider, model.id)}>
            {model.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuGroup>
    ))}
  </DropdownMenuContent>
</DropdownMenu>
```

3. Position in top-left of chat section:
```tsx
<div className="fixed top-4 left-72 z-10">
  <ModelSelector />
</div>
```

**Key Decisions**:
- Global model selector (not per-chat)
- Visual dropdown with grouping
- Fixed positioning for visibility

## Testing Your Implementation

### Manual Testing Checklist

**Chat Functionality**:
- [ ] Can create new chat
- [ ] New chat appears in sidebar
- [ ] Can switch between chats
- [ ] Can send messages
- [ ] LLM responds correctly
- [ ] Loading indicator shows during LLM response
- [ ] Can delete chat
- [ ] Chats persist on page reload
- [ ] Selected chat persists on page reload

**Project Plan**:
- [ ] Can request project plan from LLM
- [ ] Plan appears with collapsible sections
- [ ] Can expand/collapse workstreams
- [ ] Text before plan displays
- [ ] Text after plan displays
- [ ] Plan works in both light/dark mode

**Model Selector**:
- [ ] Selector shows current model
- [ ] Can see all available models
- [ ] Models grouped by provider
- [ ] Can switch models
- [ ] New model used for next message

**Error Handling**:
- [ ] Graceful handling when server restarts
- [ ] Error messages display properly
- [ ] Can recover from 404 errors

**UI/UX**:
- [ ] Works in dark mode
- [ ] Loading states show correctly
- [ ] Messages styled differently (user vs assistant)
- [ ] Auto-scroll to latest message

## Troubleshooting Common Issues

### LLM Not Responding
- Check API keys in `.env`
- Verify provider is initialized
- Check console for errors
- Verify message format

### Project Plan Not Parsing
- Check LLM is using correct markers
- Verify JSON is valid
- Check parser error handling
- Test with manual JSON input

### Chats Not Persisting
- Check localStorage in browser DevTools
- Verify `selectedChatId` is saved
- Check useEffect dependencies

### 404 Errors
- Verify server is running
- Check API endpoint URLs
- Verify user ID header
- Check storage has data

### Dark Mode Issues
- Use semantic color tokens only
- Check Tailwind config
- Verify shadcn/ui setup
