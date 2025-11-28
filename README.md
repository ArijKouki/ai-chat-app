# AI Chat Application

A production-quality, full-stack TypeScript application featuring multi-provider LLM integration with intelligent project plan parsing and dynamic model selection.

![Project Status](https://img.shields.io/badge/status-complete-success)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![React](https://img.shields.io/badge/React-18.3-blue)
![Fastify](https://img.shields.io/badge/Fastify-5.0-black)

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- API key for OpenAI and/or Google Gemini

### Installation & Setup

**1. Install dependencies**
```bash
# Backend
cd server && npm install

# Frontend
cd ../web && npm install
```

**2. Configure API keys**

**Get API Keys:**
- OpenAI: https://platform.openai.com/api-keys
- Google Gemini: https://aistudio.google.com/app/apikey

```bash
cd server
cp .env.example .env

# Edit .env and add at least one API key:
# OPENAI_API_KEY=sk-proj-...
# GEMINI_API_KEY=AIza...

```

**3. Start both servers**

Terminal 1 (Backend):
```bash
cd server
npm start
```

Terminal 2 (Frontend):
```bash
cd web
npm start
```

**4. Open your browser**
- Frontend: http://localhost:3000
- Backend: http://localhost:8000

### First Steps

1. **Select a Model**: Click the model selector in top-left corner
2. **Create a Chat**: Click "New Chat" in sidebar
3. **Send Messages**: Type and press Enter
4. **Try Project Plans**: Ask "Create a project plan for building a mobile app"
5. **Switch Between Chats**: Click any chat in sidebar

---
## 🔧 Tech Stack

### Backend
- **Runtime**: Node.js v16+
- **Framework**: Fastify 5.x - High-performance web framework
- **Language**: TypeScript 5.8 with strict mode
- **LLM SDKs**:
  - `openai` - Official OpenAI SDK
  - `@google/generative-ai` - Official Gemini SDK
- **Environment**: `dotenv` for configuration

### Frontend
- **Framework**: React 18.3
- **Language**: TypeScript 5.8 with strict mode
- **Data Fetching**: TanStack Query (React Query) v5
- **HTTP Client**: Axios
- **UI Components**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS v3
- **Icons**: Lucide React
- **Build Tool**: Vite

---
## ✨ Features

### Core Functionality
- 🤖 **Multi-Provider LLM Support** - OpenAI (GPT-4o, GPT-4o Mini) & Google Gemini (2.5 Flash, 2.0 Flash)
- 💬 **Real-time Chat Interface** - Create, switch, and manage multiple conversations
- 📋 **Inline Project Plan Preview** - Structured workstreams with expandable deliverables
- 🎯 **Dynamic Model Selection** - Switch between AI models on-the-fly via visual selector
- 💾 **Persistent Chats** - Chat history preserved across page reloads (localStorage + in-memory)
- ⚡ **Optimistic UI Updates** - User messages appear instantly for better UX

### Technical Excellence
- 🏗️ **Factory Pattern** - Easy to add new LLM providers (Anthropic, Cohere, etc.)
- 🔒 **Type Safety** - Full TypeScript coverage with strict mode
- 🎨 **Modern UI** - shadcn/ui components with Tailwind CSS
- 🌙 **Dark Mode** - Complete dark mode support with system preference detection
- 🛡️ **Error Recovery** - Graceful handling of 404s after server restarts
- 📱 **Responsive State** - React Query for intelligent caching and updates

---

## 📁 Project Structure

```
hiring-test-full-stack/
│
├── ai/                         # AI-First Development Workflow Documentation
│   ├── README.md               # Overview of AI workflow
│   ├── context.md              # AI collaboration setup prompt
│   ├── challenge-requirements.md  # Original challenge instructions
│   ├── current-state.md        # Implementation status
│   ├── architecture-decisions.md  # ADR-style decision log
│   └── ...                     # Additional workflow docs
│
├── server/                     # Backend (Fastify + TypeScript)
│   ├── src/
│   │   ├── routes/
│   │   │   ├── chats/
│   │   │   │   ├── index.ts       # Chat CRUD routes
│   │   │   │   ├── create.ts      # POST /chats
│   │   │   │   ├── list.ts        # GET /chats
│   │   │   │   ├── get.ts         # GET /chats/:chatId
│   │   │   │   ├── send-message.ts # POST /chats/:chatId/messages
│   │   │   │   ├── update.ts      # PATCH /chats/:chatId
│   │   │   │   └── delete.ts      # DELETE /chats/:chatId
│   │   │   └── llm-models.ts      # GET /llm-models
│   │   │
│   │   ├── services/
│   │   │   ├── llm-factory.ts        # Factory pattern for providers
│   │   │   ├── openai-provider.ts    # OpenAI implementation
│   │   │   └── gemini-provider.ts    # Gemini implementation
│   │   │
│   │   ├── storage/
│   │   │   └── chat-storage.ts       # In-memory repository
│   │   │
│   │   ├── plugins/
│   │   │   ├── cors.ts               # CORS configuration
│   │   │   └── llm-init.ts           # Initialize providers
│   │   │
│   │   └── app.ts                    # Main Fastify app
│   │
│   └── .env.example                  # Environment template
│
└── web/                        # Frontend (React + TypeScript)
    ├── src/
    │   ├── components/
    │   │   ├── chat-sidebar.tsx         # Chat list & navigation
    │   │   ├── chat-input-box.tsx       # Message input
    │   │   ├── message.tsx              # Message display
    │   │   ├── project-plan.tsx         # Collapsible project plan UI
    │   │   ├── model-selector.tsx       # AI model dropdown
    │   │   └── ui/                      # shadcn/ui components
    │   │
    │   ├── data/
    │   │   ├── queries/
    │   │   │   ├── chat.ts              # Chat React Query hooks
    │   │   │   └── models.ts            # Model listing hooks
    │   │   └── types/
    │   │       ├── chat.ts              # Chat type definitions
    │   │       └── message.ts           # Message type definitions
    │   │
    │   ├── lib/
    │   │   ├── parse-project-plan.ts    # Project plan parser
    │   │   └── utils.ts                 # Utilities
    │   │
    │   └── pages/
    │       └── home-page.tsx            # Main chat interface
    │
    └── package.json
```

---

## 🔌 API Overview

### Base URL
```
http://localhost:8000
```

### Authentication
All endpoints require an `Authorization` header with a valid user identifier.

**Valid users:** `richard`, `gilfoyle`, `dinesh`

**Example:**
```http
Authorization: richard
```

### Endpoints

- **POST /chats** - Create a new chat
- **GET /chats** - List all user chats
- **GET /chats/:chatId** - Get chat with message history
- **POST /chats/:chatId/messages** - Send message and get AI response
- **PATCH /chats/:chatId** - Update chat name
- **DELETE /chats/:chatId** - Delete chat
- **GET /llm-models** - List available AI models

**Key Notes:**
- Chats store conversation history but not model selection (global selector)
- User messages have no metadata; assistant messages track provider/model
- Messages include `provider` and `model` parameters for dynamic model switching




---

## 🤖 AI-First Development Workflow

This project was built using an AI-first approach.
Most components, architecture scaffolding, and service templates were co-generated using AI tools (Cursor, Claude, Gemini).
The `/ai` folder contains:

- system prompts
- architecture exploration
- code-generation sessions
- critiques and improvements

I focused on the 20% of work requiring human judgment:
integration, stability, UX decisions, and clean architecture.

---

## 🎯 Key Design Decisions

### 1. Factory Pattern for LLM Providers
**Decision:** Use Factory Pattern with common interface

**Why:** Makes it trivial to add new providers (Anthropic, Cohere, local models, etc.). A developer can add a new provider in ~30 minutes by implementing the `LLMProvider` interface.

### 2. In-Memory Storage with Repository Pattern
**Decision:** In-memory Maps with repository abstraction

**Why:**
- Per challenge requirements (no database needed)
- Repository pattern makes database migration trivial
- Can swap to PostgreSQL/MongoDB by implementing same interface

### 3. React Query for State Management
**Decision:** TanStack Query for server state, useState for UI state

**Why:**
- Automatic caching and refetching
- Built-in optimistic updates
- Less code than Redux
- Perfect separation of server state vs UI state

### 4. Metadata on Assistant Messages Only
**Decision:** Store provider/model only on assistant responses

**Why:**
- Semantically correct (user messages don't have a "model")
- Enables global model selector (not tied to chat)
- Tracks which model generated each response (analytics)
- Cleaner data model

### 5. Optimistic UI Updates
**Decision:** Show user messages immediately, clear on success/error

**Why:**
- Instant feedback (no 2-5 second wait for LLM)
- Better perceived performance
- Simple implementation (no complex rollback)

### 6. Dark Mode with Semantic Tokens
**Decision:** Use shadcn/ui semantic color tokens (`bg-background`, `text-foreground`)

**Why:**
- Automatic theme switching
- Consistent with design system
- Maintainable (no manual dark: classes everywhere)

---

## 🚧 Out of Scope (Per Challenge Requirements)

The following were explicitly **not required** by the challenge:

- ❌ Database integration (in-memory storage is sufficient)
- ❌ Mobile responsiveness (desktop-only)
- ❌ Authentication/multi-user support (single user assumed)
- ❌ Automated tests (not required)
- ❌ Deployment configuration
- ❌ CI/CD pipeline

---



