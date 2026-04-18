# Local Development Setup

## Prerequisites

### System Requirements

- **Node.js:** 18.0.0 or higher (check with `node --version`)
- **npm:** 9.0.0 or higher (check with `npm --version`)
- **Browser:** Modern browser (Chrome, Firefox, Safari, Edge)
- **Text Editor:** VS Code recommended

### Backend Requirement

The frontend requires the **wings-api** backend running on port 3000:

```bash
# In a separate terminal, from wings-api directory
npm run dev
# Server should be running on http://localhost:3000
```

## Clone the Repository

```bash
git clone https://github.com/your-org/wings.git
cd wings
```

## Install Dependencies

```bash
npm install
```

This will install all packages listed in `package.json`.

## Configure Environment

```bash
# Copy environment template
cp .env.example .env
```

### Edit .env File

The `.env` file should point to your backend API:

```bash
# API Configuration
VITE_API_URL=http://localhost:3000

# Optional: for development
VITE_DEBUG=true
```

The `VITE_API_URL` is used by the Axios client to make API requests.

## Start the Development Server

```bash
npm run dev
```

You should see output like:

```
VITE v7.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

### Access the Application

Open in your browser: **http://localhost:5173**

You should see the WINGS application with a list of shops/orders.

## Verify Installation

### 1. Check Backend Connection

Open browser DevTools (F12) and check the Network tab:

- Requests to `http://localhost:3000/api/...` should succeed
- If you see 404 or connection refused, backend isn't running

### 2. Check Console for Errors

DevTools Console should be clean (no red errors):

- TypeScript errors would appear here
- API errors would show in Network tab

### 3. Test a Page

Click through the navigation to load different pages. Pages should render with data (or loading spinner if slow).

## Common Issues

| Issue | Solution |
|-------|----------|
| `Cannot find module '@/...'` | Run `npm install` again |
| `API requests failing` | Ensure backend running on :3000 (see Backend Requirement) |
| `http://localhost:5173 shows blank page` | Check browser console for errors |
| `Styling looks broken` | Try clearing browser cache or hard refresh (Ctrl+Shift+R) |
| `TypeScript errors in IDE` | Run `npm run build` to see all errors |

## Development Commands

```bash
# Start dev server with hot reload
npm run dev

# Type check only (no build)
npm run build    # This includes TypeScript compilation

# Lint code
npm run lint

# Regenerate API client from OpenAPI spec
npm run generate:api

# Generate documentation graphs
npm run generate:graphs

# Preview production build
npm run preview
```

## Next Steps

- Review [System Architecture](../03-Architecture/System-Design.md)
- Read [Component Guidelines](../04-Frontend-Development/Component-Guidelines.md)
- Learn [API Integration](../02-API-Integration/Generated-Hooks.md)

---

**Need help?** See [[Troubleshooting]] or contact the team.
