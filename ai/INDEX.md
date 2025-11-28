# AI Folder Quick Reference Index

One-page reference for navigating the AI documentation.

## 📁 File Overview

| File | Purpose | When to Use |
|------|---------|-------------|
| **README.md** | Overview and guide to this folder | Start here to understand the structure |
| **context.md** | AI collaboration setup prompt | Beginning of every AI session |
| **challenge-requirements.md** | Original Tekkr challenge instructions | Understanding project requirements |
| **current-state.md** | What's been implemented | Before starting any new work |
| **llm-quick-start.md** | Quick reference for AI assistants | Quick lookups for file locations and patterns |
| **implementation-guide.md** | Step-by-step feature implementation | When implementing features |
| **architecture.md** | Architecture proposal template | When proposing new features or refactoring |
| **architecture-decisions.md** | ADR-style decision log | Understanding why things are structured this way |
| **development-log.md** | Chronological implementation history | Seeing the development journey |

## 🚀 Quick Start Workflows

### Starting a New AI Session

```markdown
1. Load ai/context.md into AI conversation
2. Reference ai/challenge-requirements.md for goals
3. Check ai/current-state.md for what exists
4. Use ai/llm-quick-start.md for file locations
```

### Implementing a New Feature

```markdown
1. Read ai/implementation-guide.md for approach
2. Use ai/architecture.md to propose architecture
3. Follow patterns from ai/architecture-decisions.md
4. Update ai/current-state.md when complete
```

### Understanding the Project

```markdown
1. ai/challenge-requirements.md - What needs to be built
2. ai/current-state.md - What's already built
3. ai/architecture-decisions.md - Why it's built this way
4. ai/development-log.md - How it was built
```

### Debugging Issues

```markdown
1. Check ai/llm-quick-start.md for common issues
2. Review ai/current-state.md for known limitations
3. Check ai/architecture-decisions.md for context
```

## 🎯 Files by Audience

### For AI Assistants
- **context.md** - Your role and principles
- **challenge-requirements.md** - Project goals
- **current-state.md** - What exists
- **llm-quick-start.md** - Quick reference
- **implementation-guide.md** - How to implement

### For Developers
- **README.md** - Overview
- **challenge-requirements.md** - Requirements
- **current-state.md** - Current implementation
- **architecture-decisions.md** - Design rationale
- **llm-quick-start.md** - File locations

### For Reviewers (Tekkr)
- **README.md** - Demonstrates AI-first workflow
- **context.md** - Shows structured AI collaboration
- **architecture-decisions.md** - Shows architectural thinking
- **development-log.md** - Shows development process
- **current-state.md** - Shows accomplishments

## 📊 Documentation Types

### Process Documents
- context.md
- architecture.md
- README.md

### Reference Documents
- llm-quick-start.md
- implementation-guide.md
- challenge-requirements.md

### Historical Documents
- development-log.md
- architecture-decisions.md
- current-state.md

## 🔑 Key Concepts

### AI-First vs AI-Assisted

**AI-First** (this project):
- Structured workflow
- Clear collaboration model
- Comprehensive context
- Documented decisions

**AI-Assisted** (common):
- Ad-hoc AI usage
- Reactive problem-solving
- No documentation
- No process

### Core Principles

1. **Architecture First**: Propose before implementing
2. **Document Decisions**: ADRs for major choices
3. **Provide Context**: Comprehensive background for AI
4. **Track Progress**: Development log of implementation
5. **Think Systems**: How pieces fit together

## 💡 Pro Tips

### For AI Conversations

1. **Always start with context**: Load `context.md` first
2. **Reference existing code**: Read before modifying
3. **Follow patterns**: Check `architecture-decisions.md`
4. **Update docs**: Keep `current-state.md` current

### For Code Quality

1. **TypeScript strict mode**: No compromises
2. **Follow existing patterns**: Factory, Repository
3. **Handle errors gracefully**: User-friendly messages
4. **Think extensibility**: Easy to add providers

### For Tekkr Review

1. **context.md** proves structured AI workflow
2. **architecture-decisions.md** proves thoughtful design
3. **development-log.md** proves productivity gains
4. **current-state.md** proves completeness

## 📝 Quick Command Reference

### Reading Documentation
```bash
# Start here
cat ai/README.md

# For AI sessions
cat ai/context.md

# For implementation
cat ai/llm-quick-start.md

# For understanding decisions
cat ai/architecture-decisions.md
```

### File Locations (from llm-quick-start.md)

**Backend:**
- LLM Factory: `server/src/services/llm-factory.ts`
- Storage: `server/src/storage/chat-storage.ts`
- Routes: `server/src/routes/chats/*.ts`

**Frontend:**
- Main Page: `web/src/pages/home-page.tsx`
- Components: `web/src/components/*.tsx`
- Queries: `web/src/data/queries/chat.ts`

## ✅ Checklist: Am I Using This Folder Correctly?

### As an AI Assistant
- [ ] Read `context.md` at session start
- [ ] Checked `current-state.md` before proposing changes
- [ ] Following patterns from `architecture-decisions.md`
- [ ] Referencing `llm-quick-start.md` for file locations

### As a Developer
- [ ] Read `challenge-requirements.md` to understand goals
- [ ] Checked `current-state.md` to see what exists
- [ ] Read `architecture-decisions.md` to understand why
- [ ] Using `implementation-guide.md` as reference

### As a Reviewer
- [ ] Read `README.md` to understand AI-first approach
- [ ] Reviewed `context.md` to see workflow structure
- [ ] Checked `architecture-decisions.md` for design thinking
- [ ] Scanned `development-log.md` for development process

---

**This index serves as a map to the comprehensive AI documentation structure.**
