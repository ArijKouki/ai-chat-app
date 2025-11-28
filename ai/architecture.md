# Architecture Generation Prompt

Use this prompt when starting new features or refactoring.

---

I want you to generate a clean architecture for the challenge.

## What to Create

1. **Folder structure** for frontend and backend
   - Logical grouping of components
   - Separation of concerns
   - Scalability considerations

2. **Key files with explanations**
   - Purpose of each file
   - Dependencies and relationships
   - Data flow

3. **Where the LLM factory lives**
   - Provider abstraction design
   - How to add new providers
   - Configuration management

4. **How to detect and parse project plan markers**
   - Parser location and structure
   - Marker format and validation
   - JSON schema definition
   - Error handling

5. **How to design the Timeline generation as a second AI workflow (agentic)**
   - Workflow architecture
   - Prompt engineering strategy
   - State management
   - Integration points

## Please Propose the Architecture Before Generating Any Code

Focus on:
- **AI-native workflows**: How AI features are structured and orchestrated
- **Extensibility**: Easy to add providers, features, and enhancements
- **Clear separation**: UI, business logic, and API interactions are distinct layers

## Expected Output

1. Folder tree with explanations
2. Data flow diagram (text/mermaid)
3. Key design patterns used
4. Integration points
5. Tradeoffs and decisions

## Architecture Principles

- **Modularity**: Components should be loosely coupled
- **Testability**: Easy to mock and test
- **Type Safety**: TypeScript throughout
- **Error Handling**: Graceful degradation
- **Performance**: Caching, optimistic updates
- **Developer Experience**: Clear code, good documentation

---

After you propose the architecture, wait for my feedback before implementing.
