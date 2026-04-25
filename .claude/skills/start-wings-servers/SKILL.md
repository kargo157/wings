---
name: start-wings-servers
description: Start both WINGS development servers (API backend on port 3000 and UI frontend on port 5173) with automatic error detection, retry logic, and health monitoring. Use this skill whenever the user asks to "run the servers", "start development", "start both servers", "start wings", or similar. The skill will launch both servers concurrently, detect failures, retry failed servers with error checking, and display status with log viewing options.
compatibility: Requires nodejs, npm, and both wings-api and wings repositories with .claude/launch.json configurations
---

# Start WINGS Servers

## Overview

This skill automatically starts both WINGS development servers:
- **WINGS API (Backend)**: Express.js server on port 3000
- **WINGS UI (Frontend)**: Vite dev server on port 5173

The skill handles failures gracefully, attempts fixes, retries failed servers, and provides status summaries with optional log access.

## What This Skill Does

1. **Launches both servers concurrently** using the .claude/launch.json configurations in each repo
2. **Monitors startup success** by checking server ports and looking for startup errors
3. **Detects and retries failures** with up to 2 retry attempts per failed server
4. **Checks logs for common errors** (port conflicts, missing dependencies, env issues) and suggests fixes
5. **Displays a status summary** showing both servers with URLs and health status
6. **Provides log viewing options** so you can inspect detailed output if needed
7. **Includes graceful shutdown** via `/stop-wings-servers` command

## When to Use This Skill

Trigger this skill when you want to:
- Start local development environment
- Spin up both API and UI servers together
- Test the full WINGS application locally
- Resume work after stopping servers

**Sample trigger phrases:**
- "start the development servers"
- "run wings servers"
- "start both servers"
- "start wings api and ui"
- "spin up the dev environment"

## Servers and Ports

| Server | Directory | Command | Port | Health Check |
|--------|-----------|---------|------|--------------|
| WINGS API | `wings-api/` | `npm run dev` | 3000 | GET http://localhost:3000/health |
| WINGS UI | `wings/` | `npm run dev` | 5173 | Check page loads without errors |

## Workflow

### Starting Servers

1. **Verify prerequisites:**
   - Both `wings-api` and `wings` directories exist
   - Both have `.env` files configured (copy from .env.example if needed)
   - Node.js v18+ and npm are installed
   - Required dependencies available (run `npm install` in each directory if needed)

2. **Launch both servers concurrently with explicit directory handling:**
   - **For WINGS API (Backend):**
     - Navigate explicitly to the `wings-api` directory
     - Run `npm run dev` which executes `nodemon server.js`
     - This starts an Express.js/Node.js server on port 3000
     - Run in background to avoid blocking
   - **For WINGS UI (Frontend):**
     - Navigate explicitly to the `wings` directory
     - Run `npm run dev` which executes `vite`
     - This starts a Vite dev server on port 5173
     - Run in background to avoid blocking
   - **Critical**: Do NOT rely on preview_start to determine which directory to run from—explicitly specify working directories for each command

3. **Verify correct servers are running (wait 5-8 seconds):**
   - Check port 3000: Should respond with Express/Node error (e.g., 404 JSON response), NOT Vite output
   - Check port 5173: Should respond with HTML from Vite, containing `<script type="module">`
   - Read initial logs to detect startup errors
   - Confirm both processes are running in correct directories

4. **Handle failures with retry logic:**
   - If API port 3000 is running Vite instead of Express: Kill the process and restart from wings-api directory
   - If WINGS API fails: Check logs for port conflict, missing env vars, DB connection issues
   - If WINGS UI fails: Check logs for missing dependencies, Vite issues, build errors
   - Attempt common fixes:
     - Port conflict: Kill process on port with `lsof -ti :3000 | xargs kill -9`
     - Missing .env: Create .env from .env.example
     - Dependencies: Run `npm install` in the failing directory and retry
   - Retry failed server up to 2 times with exponential backoff (3s wait, then 5s)
   - If both retries fail, show detailed error message and suggest manual troubleshooting

5. **Display status summary:**
   ```
   ✅ WINGS Servers Running
   
   📌 API Backend
   • Status: Running ✓
   • URL: http://localhost:3000
   • Database: Connected to AWS Aurora PostgreSQL
   
   📌 UI Frontend  
   • Status: Running ✓
   • URL: http://localhost:5173
   • Dev Server: Vite with HMR enabled
   
   🔗 Next Steps:
   • Open http://localhost:5173 in your browser
   • API requests will proxy to http://localhost:3000
   • View logs: Use /logs-wings-api or /logs-wings-ui
   • Stop servers: Use /stop-wings-servers
   ```

6. **Provide log options:**
   - Show "View Logs" buttons for each server
   - Allow user to see full startup output if debugging needed
   - Display tailing logs in real-time if user requests it

### Stopping Servers

When user types `/stop-wings-servers`:

1. **Confirm intention:**
   ```
   Stop WINGS servers?
   • WINGS API (port 3000)
   • WINGS UI (port 5173)
   
   This will terminate both development servers.
   ```

2. **Gracefully terminate both servers:**
   - Send SIGTERM signal to both server processes
   - Wait max 3 seconds for graceful shutdown
   - Force kill with SIGKILL if needed
   - Confirm both stopped

3. **Display confirmation:**
   ```
   ✓ WINGS Servers Stopped
   
   • WINGS API: Stopped
   • WINGS UI: Stopped
   
   You can restart anytime with: /start-wings-servers
   ```

## Common Issues and Fixes

### Port Already in Use (Port 3000 or 5173)

**Error:** `EADDRINUSE: address already in use :::3000`

**Fix:**
1. Find process using the port: `lsof -i :3000`
2. Kill the process: `kill -9 <PID>`
3. Restart the server

**Alternative:** Change port in `.claude/launch.json` if needed

### Missing .env File

**Error:** `Error: VITE_API_URL is not defined` or `DATABASE_URL is required`

**Fix:**
1. Copy env template: `cp .env.example .env`
2. For wings-api: Ensure `DATABASE_URL` points to AWS Aurora
3. For wings: Ensure `VITE_API_URL=http://localhost:3000`
4. Retry server startup

### Missing Dependencies

**Error:** `Module not found` or `npm: command not found`

**Fix:**
1. Run `npm install` in the failing repo
2. Ensure Node.js v18+ installed: `node --version`
3. Retry server startup

### Database Connection Failed (wings-api only)

**Error:** `Error: connect ECONNREFUSED` or `PostgreSQL connection timeout`

**Fix:**
1. Verify AWS Aurora PostgreSQL is accessible
2. Check `DATABASE_URL` in .env is correct
3. For local dev: Ensure PostgreSQL is running on localhost:5432
4. Try: `npm run rds:test` to verify RDS connection

### Vite Build Errors (wings UI)

**Error:** `SyntaxError` or `TypeError` during build

**Fix:**
1. Check for TypeScript errors: `npm run build`
2. Ensure all TypeScript is strictly typed (strict mode enabled)
3. Run linter: `npm run lint`
4. Fix any violations and retry

### API Running Vite Instead of Express (Port 3000 Serving Vite)

**Error:** Port 3000 responds with `vite v7.x ready in XXXms` instead of Express error handler

**Root Cause:** Both servers were started from the `wings` directory instead of their respective directories. The API startup command was running Vite instead of `nodemon server.js`.

**Fix (Automatic):**
- The skill now explicitly handles directory navigation before starting each server
- API (Backend): Starts from `wings-api` directory with `npm run dev` (which runs `nodemon server.js`)
- UI (Frontend): Starts from `wings` directory with `npm run dev` (which runs `vite`)
- Verification step checks which server is running and automatically kills/restarts if wrong

**Fix (Manual, if needed):**
1. Kill the process on port 3000: `lsof -ti :3000 | xargs kill -9`
2. Navigate to wings-api directory: `cd path/to/wings-api`
3. Start API server: `npm run dev`
4. Verify port 3000 now responds with Express error: `curl http://localhost:3000/api`

## Implementation Notes

- **Explicit directory handling (CRITICAL)**: Use `cd <directory> && npm run dev` with proper working directory specification. Do NOT rely on preview_start or launch.json alone to determine the working directory. This is the root cause of the API-running-Vite bug.
- **Directory-specific servers**:
  - `wings-api` → Should run `nodemon server.js` (Express backend on :3000)
  - `wings` → Should run `vite` (Vite frontend on :5173)
- **Server verification**: After startup, verify correct servers are running:
  - API (port 3000): Test with `curl http://localhost:3000/api` — should return JSON error, NOT Vite output
  - UI (port 5173): Test with `curl http://localhost:5173` — should contain `<script type="module">` from Vite
- **Concurrent startup**: Both servers MUST start in parallel, not sequentially
- **No blocking**: Don't wait for one server before starting the other
- **Timeout handling**: Set max 10-second wait for startup before assuming failure
- **Error detection**: Watch stdout/stderr for key error patterns (EADDRINUSE, MODULE_NOT_FOUND, Vite startup messages, Express startup messages)
- **Wrong-server detection**: If port 3000 is running Vite (check logs for "vite" keyword), kill the process and restart from wings-api directory
- **Retry backoff**: Use exponential backoff (3s → 5s) between retries
- **Status display**: Always show both servers in status, even if one failed
- **Log persistence**: Keep server output accessible for debugging during session

## Success Criteria

✅ Both servers start successfully on first attempt (happy path)
✅ **API starts from wings-api directory** (running `nodemon server.js`, NOT Vite)
✅ **UI starts from wings directory** (running Vite dev server)
✅ **Verification**: Port 3000 responds with Express/Node output, NOT Vite
✅ **Verification**: Port 5173 responds with Vite-generated HTML
✅ Failed server detected and retried with error checking
✅ Status summary displayed with URLs and health status
✅ User can view logs on demand
✅ Stop command gracefully terminates both servers
✅ Clear error messages if servers fail after retries
✅ If wrong server detected (Vite on port 3000), automatically kill and restart from correct directory

## Related Skills

- `/logs-wings-api` — View real-time logs from backend server
- `/logs-wings-ui` — View real-time logs from frontend server
- `/stop-wings-servers` — Gracefully stop both servers
