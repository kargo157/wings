# 🚀 WINGS Skills Cheat Sheet

**Quick Reference Guide for All Installed Claude Code Skills**

---

## 📋 TABLE OF CONTENTS

- [Shared Skills (Both Repos)](#shared-skills-both-repos)
- [WINGS-API Backend Skills](#wings-api-backend-skills)
- [WINGS Frontend Skills](#wings-frontend-skills)
- [React Loading & Performance Skills (NEW)](#react-loading--performance-skills-new)
- [Quick Start Examples](#quick-start-examples)

---

## 🔄 SHARED SKILLS (Both Repos)

### 1. **git-branch** 
**Status:** ✅ Custom skill | **When:** Every morning, before starting work

| Usage | Command |
|-------|---------|
| View current branches | `git branch` |
| See which branch in both repos | `what branch am I on?` |
| Quick status check | `git branch` |

**Quick Tip:** Run this before `git-commit-push` to verify you're on the right branch!

---

### 2. **git-commit-push** 
**Status:** ✅ Custom skill | **When:** After completing a feature/fix

| Usage | Command |
|-------|---------|
| Stage, commit, push all | `git commit and push` |
| Save work to GitHub | `commit changes` |
| Quick sync | `git add commit push` |

**Workflow:**
```
1. Make changes in wings-api/ or wings/
2. Type: "git commit and push"
3. Review commit message
4. Approve to push
```

**Important:** API changes first, then UI!

---

### 3. **start-wings-servers**
**Status:** ✅ Custom skill | **When:** Starting your dev day

| Usage | Command |
|-------|---------|
| Launch both servers | `start servers` |
| Run dev environment | `start both servers` |
| Spin up dev env | `run dev` |

**Quick Tip:** Servers run on:
- API: `http://localhost:3000`
- UI: `http://localhost:5173`

---

### 4. **graphify**
**Status:** ✅ Installed | **When:** Understanding code relationships

| Usage | Command |
|-------|---------|
| Find related code | `graphify query: "how are collections fetched?"` |
| See relationships | `graphify path: "CollectionForm" to "API"` |
| Explain concepts | `graphify explain: "order creation flow"` |

**Quick Tips:**
- Wings: Query React components, hooks
- Wings-API: Query Express routes, models
- Much faster than grep for relationships!

---

### 5. **frontend-design**
**Status:** ✅ Installed | **When:** Design reviews, UX feedback

| Usage | Command |
|-------|---------|
| Review UI design | `/frontend-design review this form` |
| Check accessibility | `is this accessible?` |
| Design guidance | `design feedback for shop list` |

---

---

## 🔧 WINGS-API BACKEND SKILLS

### 1. **sequelize**
**Status:** ✅ Installed | **Stack:** Express + Sequelize ORM | **When:** Writing models/queries

| Usage | Command |
|-------|---------|
| ORM best practices | `/sequelize how to optimize this query?` |
| Model patterns | `sequelize patterns for associations` |
| Query optimization | `sequelize efficiency tips` |

**Common Uses:**
- Model associations (`hasMany`, `belongsTo`)
- Query optimization
- Raw vs ORM queries
- Indexes & performance

**Example:**
```javascript
// ❌ Bad (N+1 problem)
const orders = await Order.findAll();
orders.forEach(async (o) => {
  const items = await OrderItem.findAll({ where: { orderId: o.id } });
});

// ✅ Better (ask sequelize skill!)
```

---

### 2. **joi**
**Status:** ✅ Installed | **Stack:** Request validation | **When:** Writing validation schemas

| Usage | Command |
|-------|---------|
| Schema validation | `/joi how to validate shop data?` |
| Error messages | `joi custom error messages` |
| Complex validation | `joi conditional validation` |

**Quick Reference:**
```javascript
// Validate shop creation
const schema = Joi.object({
  code: Joi.string().required(),
  name: Joi.string().required(),
  owner: Joi.string().optional(),
  city: Joi.string().required()
});
```

---

### 3. **database-migration**
**Status:** ✅ Installed | **Stack:** Sequelize migrations | **When:** Schema changes

| Usage | Command |
|-------|---------|
| Migration best practices | `/database-migration how to add a column?` |
| Rollback strategy | `migration rollback best practices` |
| Data backfill | `safely backfill existing data` |

**Common Commands:**
```bash
npm run migration:create -- --name add-shop-discount
npm run db:migrate
npm run db:migrate:status
npm run db:migrate:undo
```

---

### 4. **nodejs-backend-patterns**
**Status:** ✅ Installed (via wshobson/agents) | **When:** Architecture decisions

| Usage | Command |
|-------|---------|
| Backend architecture | `/nodejs-backend-patterns how to structure this endpoint?` |
| Error handling | `error handling patterns in express` |
| Async patterns | `async/await best practices` |

---

---

## ⚛️ WINGS FRONTEND SKILLS

### 1. **playwright-e2e-testing**
**Status:** ✅ Installed | **Stack:** React + Playwright | **When:** Writing E2E tests

| Usage | Command |
|-------|---------|
| E2E test creation | `/playwright-e2e-testing write a test for shop creation` |
| Test best practices | `playwright test patterns` |
| Debugging tests | `how to debug failing tests?` |

**Example Test (what skill helps with):**
```typescript
test('should create a new shop', async ({ page }) => {
  await page.goto('http://localhost:5173/shops');
  await page.click('button:has-text("Add Shop")');
  await page.fill('input[placeholder="Code"]', 'TestShop');
  // ... skill helps you write the rest!
});
```

---

### 2. **rest-api-design**
**Status:** ✅ Installed | **When:** Integrating with API

| Usage | Command |
|-------|---------|
| API contract review | `/rest-api-design is our API contract solid?` |
| OpenAPI validation | `rest api design patterns` |
| Endpoint design | `how to properly design this endpoint?` |

---

### 3. **vercel-react-best-practices**
**Status:** ✅ Installed | **Stack:** React 19 + TypeScript | **When:** Code review, optimization

| Usage | Command |
|-------|---------|
| React patterns | `/vercel-react-best-practices optimize this component` |
| Performance tips | `how to avoid re-renders?` |
| Hooks guidance | `useCallback vs useMemo best practices` |

**Common Questions:**
- When to use `memo()`?
- How to handle derived state?
- Suspense boundaries?
- Server vs client components?

---

### 4. **playwright-cli**
**Status:** ✅ Installed | **When:** Browser automation, testing

| Usage | Command |
|-------|---------|
| Record tests | `playwright-cli record` |
| Run tests | `npm test` (uses playwright) |
| Debug mode | `playwright-cli debug` |

---

## 🚀 REACT LOADING & PERFORMANCE SKILLS (NEW)

### 1. **react-query** (TanStack Query v5)
**Status:** ✅ Installed | **Stack:** React + TanStack Query | **When:** Data fetching optimization

| Usage | Command |
|-------|---------|
| Query caching patterns | `/react-query optimize query caching for collections` |
| Request deduplication | `react-query parallel query patterns` |
| Pagination optimization | `react-query cursor-based pagination` |

**Quick Tips:**
- We use TanStack Query v5 for all API calls
- Optimize stale time settings for faster loads
- Use `useQueries` for parallel requests
- Enable Request Deduplication by default

---

### 2. **performance-optimization**
**Status:** ✅ Installed | **When:** Fixing slow page loads

| Usage | Command |
|-------|---------|
| Core Web Vitals | `/performance-optimization how to improve LCP?` |
| Bundle analysis | `analyze my bundle size` |
| Loading performance | `why is this page slow?` |

**Quick Tips:**
- Focus on: LCP (Largest Contentful Paint), FID (First Input Delay), CLS (Cumulative Layout Shift)
- Use Vite dev server for fast iteration
- Profile with React DevTools Profiler

---

### 3. **vercel-optimize**
**Status:** ✅ Installed | **When:** Production build optimization

| Usage | Command |
|-------|---------|
| Vite optimization | `/vercel-optimize how to reduce bundle?` |
| Code splitting | `vercel optimize code splitting for routes` |
| Image & asset loading | `optimize image loading strategy` |

**Quick Tips:**
- React.lazy() + Suspense for route-level code splitting
- Vite's automatic chunk splitting for deps
- Consider Image optimization for large tables

---

---

## 💡 QUICK START EXAMPLES

### Scenario 1: Creating a New Shop (E2E)
```
1. Start servers: "start servers"
2. Check what to build: "graphify query: shop creation flow"
3. Write test: "/playwright-e2e-testing help me test this"
4. Build feature, review design: "/frontend-design"
5. Commit: "git commit and push"
```

### Scenario 2: Optimizing a Database Query
```
1. Find slow query: Check network tab
2. Ask sequelize: "/sequelize optimize this query"
3. Create migration if needed: "/database-migration"
4. Test performance: Run test suite
5. Commit: "git commit and push"
```

### Scenario 3: React Performance Issue
```
1. Identify bottleneck: React DevTools profiler
2. Ask React skill: "/vercel-react-best-practices fix this re-render"
3. Apply suggestion
4. Test with playwright: "/playwright-e2e-testing"
5. Commit changes
```

### Scenario 4: Understanding Codebase
```
1. Ask graphify: "/graphify query: how does authentication work?"
2. Get visual relationships
3. Dive into specific files
4. Ask relevant skill for patterns
5. Implement with confidence
```

---

## 📚 SKILL MATRIX

| Skill | Backend | Frontend | DevOps | Testing | Design | Perf |
|-------|---------|----------|--------|---------|--------|------|
| git-branch | ✅ | ✅ | ✅ | ✅ | ✅ | - |
| git-commit-push | ✅ | ✅ | ✅ | ✅ | ✅ | - |
| start-wings-servers | ✅ | ✅ | ✅ | ✅ | ✅ | - |
| graphify | ✅ | ✅ | ✓ | ✓ | ✓ | - |
| sequelize | ✅ | - | - | ✓ | - | - |
| joi | ✅ | - | - | ✓ | - | - |
| database-migration | ✅ | - | ✅ | ✓ | - | - |
| nodejs-backend-patterns | ✅ | - | ✓ | ✓ | - | - |
| playwright-e2e-testing | ✓ | ✅ | - | ✅ | - | - |
| playwright-cli | ✓ | ✅ | - | ✅ | - | - |
| rest-api-design | ✅ | ✅ | - | ✓ | ✓ | - |
| vercel-react-best-practices | - | ✅ | - | ✓ | ✓ | ✓ |
| frontend-design | ✓ | ✅ | - | ✓ | ✅ | - |
| **react-query** | - | ✅ | - | - | - | ✅ |
| **performance-optimization** | - | ✅ | ✓ | ✓ | - | ✅ |
| **vercel-optimize** | - | ✅ | ✓ | - | - | ✅ |

---

## 🎯 DAILY WORKFLOW TEMPLATE

```
Morning:
1. git branch          (Check which branch)
2. start servers       (Launch dev env)

Development:
3. graphify            (Understand related code)
4. [skill-specific]    (Sequelize, React, Playwright, etc.)
5. frontend-design     (Code review)

Before Commit:
6. git branch          (Double-check)
7. git commit and push (Save work)

```

---

## ⚡ POWER TIPS

1. **Always start with graphify** when entering unfamiliar code
2. **Use sequelize skill before writing raw SQL** - ORM patterns are safer
3. **Ask joi skill for complex validations** - save hours of debugging
4. **playwright-e2e-testing > manual testing** - automate your QA
5. **vercel-react-best-practices prevents re-render bugs** - ask it BEFORE optimizing
6. **frontend-design catches UX issues early** - review before PR
7. **For slow page loads, ask react-query first** - Often the API calls are the bottleneck
8. **performance-optimization helps with Core Web Vitals** - LCP, FID, CLS metrics
9. **Use vercel-optimize for production bundle analysis** - Reduce chunk sizes with code splitting

---

## 📞 WHEN TO USE WHICH SKILL

| Problem | Use This |
|---------|----------|
| "What does this function do?" | `graphify explain` |
| "How are these modules connected?" | `graphify path` |
| "Query is slow (API)" | `sequelize` OR `react-query` |
| "Page loads slowly" | `performance-optimization` |
| "TanStack Query needs optimization" | `react-query` |
| "Bundle is too large" | `vercel-optimize` |
| "Need a new schema field" | `database-migration` |
| "How to validate this?" | `joi` |
| "Component re-renders too much" | `vercel-react-best-practices` |
| "How to test this UI flow?" | `playwright-e2e-testing` |
| "Is the API contract good?" | `rest-api-design` |
| "Does this UI look good?" | `frontend-design` |
| "Which branch am I on?" | `git-branch` |
| "Ready to save code" | `git-commit-push` |

---

## 🔗 RELATED DOCUMENTATION

- **WINGS-API Guide:** `wings-api/CLAUDE.md`
- **WINGS UI Guide:** `wings/CLAUDE.md`
- **Database Schemas:** `wings-api/migrations/`
- **API Spec:** `wings-api/openapi.yaml`
- **GraphQL Graph:** `wings/graphify-out/graph.html` or `wings-api/graphify-out/graph.html`

---

**Last Updated:** 2026-07-13  
**Skills Count:** 21 total (13 in wings + 8 in wings-api)  
**Status:** All operational ✅
**New This Session:** react-query, performance-optimization, vercel-optimize (React loading optimization)
