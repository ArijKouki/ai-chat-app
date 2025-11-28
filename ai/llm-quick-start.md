# LLM Quick Start Guide

This is a comprehensive reference for AI assistants working on this project.

## 🎯 Project Overview

**What**: Full-stack AI chat application with multi-provider LLM support
**Stack**: React + Vite + Fastify + OpenAI + Gemini
**Goal**: Hiring challenge for Tekkr - demonstrate full-stack and AI-first development skills

## 📋 Quick Context Checklist

When starting work on this project, understand:

- ✅ This is a hiring challenge with specific requirements
- ✅ Backend uses in-memory storage (no database needed)
- ✅ Must support multiple LLM providers (OpenAI, Gemini)
- ✅ Must parse and display project plans inline
- ✅ Must persist chats across page reloads
- ✅ Bonus: Visual model selector implemented
- ✅ Using shadcn/ui components and React Query

## 🗂️ File Locations Reference

### Backend

| Purpose | File Path |
|---------|-----------|
| LLM Factory | `server/src/services/llm-factory.ts` |
| OpenAI Provider | `server/src/services/openai-provider.ts` |
| Gemini Provider | `server/src/services/gemini-provider.ts` |
| Chat Storage | `server/src/storage/chat-storage.ts` |
| Chat Routes | `server/src/routes/chats/*.ts` |
| Models Endpoint | `server/src/routes/llm-models.ts` |
| Environment Config | `server/.env` |

### Frontend

| Purpose | File Path |
|---------|-----------|
| Main Page | `web/src/pages/home-page.tsx` |
| Chat Sidebar | `web/src/components/chat-sidebar.tsx` |
| Message Input | `web/src/components/chat-input-box.tsx` |
| Message Display | `web/src/components/message.tsx` |
| Project Plan Preview | `web/src/components/project-plan.tsx` |
| Model Selector | `web/src/components/model-selector.tsx` |
| React Query Hooks | `web/src/data/queries/chat.ts` |
| Type Definitions | `web/src/data/types/*.ts` |
| Project Plan Parser | `web/src/lib/parse-project-plan.ts` |

## 🔧 Common Tasks

### Adding a New LLM Provider

1. Create provider class in `server/src/services/`
2. Implement `LLMProvider` interface:
   ```typescript
   interface LLMProvider {
     sendMessage(messages: ChatMessage[], model?: string): Promise<string>;
     getSupportedModels(): { id: string; name: string }[];
     getDefaultModel(): string;
   }
   ```
3. Add to `LLMFactory.getProvider()` switch statement
4. Add to `LLMFactory.getAllModels()` array
5. Update TypeScript types for provider names

### Modifying Message Flow

1. **Frontend**: `ChatInputBox` handles user input
2. **Query**: `useSendMessageMutation` sends to backend
3. **Backend**: `POST /chats/:chatId/messages` receives request
4. **Provider**: `LLMFactory.getProvider()` routes to correct LLM
5. **Storage**: `ChatStorage.addMessage()` saves messages
6. **Response**: Returns user message + assistant response
7. **Frontend**: React Query updates cache, component re-renders

### Updating Project Plan Format

1. **System Prompt**: Modify in `server/src/routes/chats/send-message.ts`
2. **Parser**: Update `web/src/lib/parse-project-plan.ts`
3. **Types**: Update interfaces in parser file
4. **UI**: Modify `web/src/components/project-plan.tsx`

### Adding shadcn/ui Components

```bash
cd web
npx shadcn@latest add <component-name>
```

Components available: https://ui.shadcn.com/docs/components

## 🎨 UI/UX Patterns

### Dark Mode
Always use semantic color tokens:
```tsx
// ✅ Correct
<div className="bg-background text-foreground border-border">

// ❌ Wrong
<div className="bg-white text-black border-gray-200">
```

### Loading States
```tsx
const { data, isLoading, error } = useQuery(...);

if (isLoading) return <Spinner />;
if (error) return <ErrorMessage />;
return <Content data={data} />;
```

### Optimistic Updates
```tsx
const [optimisticMessage, setOptimisticMessage] = useState<Message | null>(null);

const handleSend = async () => {
  const temp = { id: 'temp-' + Date.now(), ...messageData };
  setOptimisticMessage(temp);

  await mutation.mutateAsync(...);
  setOptimisticMessage(null);
};
```

## 🏗️ Architecture Principles

### 1. Separation of Concerns
- **Services**: Business logic (LLM providers)
- **Storage**: Data persistence
- **Routes**: HTTP handling
- **Components**: UI presentation
- **Queries**: Data fetching

### 2. Type Safety
- TypeScript strict mode enabled
- No `any` types
- Shared types between frontend/backend
- Full IntelliSense support

### 3. Extensibility
- Easy to add new LLM providers
- Easy to swap storage backend
- Easy to add new UI components

### 4. Error Handling
- Graceful degradation
- User-friendly error messages
- Proper HTTP status codes
- Recovery from stale state

## 🔍 Debugging Tips

### Backend Issues

```bash
# Check server logs
cd server
npm start

# Check environment variables
cat .env

# Test endpoint directly
curl http://localhost:8000/chats
```

### Frontend Issues

```bash
# Check React Query DevTools (browser)
# Open browser console
# Check Network tab for API calls

# Check localStorage
localStorage.getItem('selectedChatId')
```

### LLM Issues

- Check API keys in `.env`
- Verify model names in provider code
- Check request/response in logs
- Verify message format

## 📝 Code Style

### TypeScript
```typescript
// ✅ Use interfaces for data structures
interface Chat {
  id: string;
  name: string;
}

// ✅ Use explicit return types
function getChat(id: string): Chat | undefined {
  return chats.get(id);
}

// ✅ Use optional chaining
const model = message.metadata?.model;
```

### React
```tsx
// ✅ Functional components with hooks
export function MyComponent() {
  const [state, setState] = useState();
  return <div>{state}</div>;
}

// ✅ Props interface
interface MyComponentProps {
  title: string;
  onSubmit: (data: string) => void;
}
```

### Naming Conventions
- Components: `PascalCase`
- Functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Files: `kebab-case.tsx`

## 🚀 Quick Commands

```bash
# Install dependencies
cd server && npm install
cd web && npm install

# Start development
cd server && npm start  # Port 8000
cd web && npm start     # Port 3000

# Add shadcn component
cd web && npx shadcn@latest add button
```

## 💡 AI Development Tips

### When proposing changes:
1. Analyze the existing code first
2. Identify the exact files to modify
3. Propose architecture before implementing
4. Consider edge cases and error handling
5. Maintain type safety throughout
6. Follow existing patterns

### When implementing:
1. Make minimal changes to existing code
2. Add new files for new features
3. Update types when data structures change
4. Test error cases
5. Update documentation

### When debugging:
1. Check file paths (Windows vs Unix)
2. Verify API endpoints
3. Check TypeScript errors
4. Review React Query cache
5. Inspect network requests

## 📚 Key Documentation

- [Challenge Requirements](./challenge-requirements.md) - Original instructions
- [Current State](./current-state.md) - What's implemented
- [Architecture Decisions](./architecture-decisions.md) - Design choices
- [Development Log](./development-log.md) - Implementation history

## ⚠️ Common Pitfalls

1. **Don't** change existing Chat interface unnecessarily
2. **Don't** store provider/model on Chat object (only on assistant messages)
3. **Don't** use fixed colors (use semantic tokens for dark mode)
4. **Don't** forget to handle 404 errors (in-memory storage)
5. **Don't** add provider/model metadata to user messages
6. **Do** use React Query for all API calls
7. **Do** maintain TypeScript strict mode
8. **Do** follow existing file structure

## 🎯 Success Checklist

Before considering a feature complete:

- [ ] TypeScript compiles without errors
- [ ] Works in both light and dark mode
- [ ] Loading states shown during async operations
- [ ] Errors handled gracefully
- [ ] Types updated if data structures changed
- [ ] Follows existing code patterns
- [ ] No console errors in browser
- [ ] Feature persists across page reload (if applicable)
