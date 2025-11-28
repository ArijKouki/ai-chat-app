# Challenge Requirements

This document contains the original challenge instructions provided by Tekkr.

## Project Setup

The web directory contains all code for the frontend React application. The server directory contains all code for the backend application based on Fastify.

### Getting Started

1. Clone this repository
2. Run `npm install` in both directories to install dependencies
3. Run `npm start` in both directories to start the backend and the frontend (they will auto-refresh as you change the code)
   - Frontend runs on port 3000
   - Backend runs on port 8000

### Development Guidelines

- You can add as many files and endpoints as you want
- Try to avoid changing existing code unless necessary
- You can also add dependencies as needed

## Features to Implement

### 1. LLM-Based Chat Window

**Requirements:**
- Implement the existing chat window and turn it into an LLM-based chat
- Typed messages should be sent to the backend and handled by an LLM of your choice (out of Gemini, OpenAI, and Anthropic)
- The user must be able to start a new chat by using the "New Chat" button
- New chats should show up in the sidebar (the names of the chats don't matter)
- The user must be able to switch between chats
- When sending a message, there should be a loading indicator
- The response from the LLM should be displayed in the chat window
- When reloading the page, all chats should still be available

### 2. Inline Preview for Project Plans

**Requirements:**
- When the user requests a "project plan" from the LLM, there should be an inline preview of the plan in the chat window
- The preview should look like the one in the reference image (icons can be ignored, but sections should be expandable/collapsible)
- It must be possible for the plan to appear in the middle of a message (not just at the end or beginning)

**Project Plan Structure:**
- Variable number of "workstreams" (each with a title and description)
- Each workstream contains a variable number of "deliverables" (also each with a title and description)

## Additional Requirements

### Technical Requirements

1. **Persistence**: When reloading the page, the chat history must be preserved and the same chat must be selected as before the reload
2. **Error Handling**: Errors should be handled gracefully
3. **UI Components**: Use shadcn/ui frontend components (https://ui.shadcn.com/docs) - some have already been added
4. **Data Fetching**: Use React Query for interactions with the backend (https://tanstack.com/query/latest)
5. **Extensibility**: It should be very easy for another developer to replace the LLM you used with another one (e.g. from OpenAI to Anthropic)

### Out of Scope

- ❌ No need to run a database (in-memory storage is fine)
- ❌ Responsiveness or any other optimization for mobile devices is not required
- ❌ It is fine to assume there is only one user (no need for authentication or any sort of user context handling)
- ❌ No need to write tests

## Bonus Task

**AI Model Selector**
- Add a visual AI Model selector in the chat homepage
- Allow switching between different models (e.g., Gemini 2.5 Flash, GPT-4o mini) for the chat

## Submission

Once you are done, please push your code to a public GitHub repository and send us the link.

## Key Success Criteria

1. ✅ Multi-provider LLM support (easy to swap providers)
2. ✅ Full chat management (create, list, switch, persist)
3. ✅ Inline project plan preview with collapsible sections
4. ✅ Project plan can appear anywhere in a message
5. ✅ Chat persistence across page reloads
6. ✅ Loading states and error handling
7. ✅ Clean, maintainable code
8. ✅ (Bonus) Visual model selector

## What Tekkr Is Looking For

Based on this being a hiring challenge, they're evaluating:

1. **Code Quality**: Clean, readable, maintainable code
2. **Architecture**: Proper separation of concerns, design patterns
3. **Problem Solving**: How you handle the inline preview challenge
4. **TypeScript**: Proper typing throughout
5. **Modern Practices**: React Query, proper state management
6. **Extensibility**: Easy to add new LLM providers
7. **UX**: Loading states, error handling, persistence
8. **AI-First Thinking**: (Bonus) Using AI effectively in your development process
