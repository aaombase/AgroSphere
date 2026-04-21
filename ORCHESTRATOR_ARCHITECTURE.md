# 🏗️ Orchestrator Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                       │
│                         USER COMMANDS                                 │
│                                                                       │
│  npm run dev  │  npm run health  │  npm run setup:venv  │  CTRL+C   │
│                                                                       │
└───────────────────────────────┬───────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                                                                       │
│                    ORCHESTRATOR-ADVANCED.JS                           │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Configuration Loader (services.config.js)                   │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Port Manager                                                │   │
│  │  - Check port availability                                   │   │
│  │  - Kill process on port (Windows/Unix)                       │   │
│  │  - Find alternative port                                     │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Process Manager                                             │   │
│  │  - Spawn processes (child_process.spawn)                     │   │
│  │  - Activate Python venvs                                     │   │
│  │  - Handle stdout/stderr                                      │   │
│  │  - Monitor process exit                                      │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Health Monitor                                              │   │
│  │  - Wait for service ready                                    │   │
│  │  - Check port listening                                      │   │
│  │  - Track uptime                                              │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Auto-Restart Manager                                        │   │
│  │  - Detect crashes                                            │   │
│  │  - Track restart count                                       │   │
│  │  - Restart with delay                                        │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Shutdown Manager                                            │   │
│  │  - Catch SIGINT/SIGTERM                                      │   │
│  │  - Stop services gracefully                                  │   │
│  │  - Force kill after timeout                                  │   │
│  │  - Show statistics                                           │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                       │
└───────────────────────────────┬───────────────────────────────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
                ▼               ▼               ▼
        ┌───────────┐   ┌───────────┐   ┌───────────┐
        │  SYSTEM   │   │   NODE    │   │  PYTHON   │
        │ SERVICES  │   │ SERVICES  │   │ SERVICES  │
        └─────┬─────┘   └─────┬─────┘   └─────┬─────┘
              │               │               │
              ▼               ▼               ▼
        ┌─────────┐     ┌─────────┐     ┌─────────┐
        │ MongoDB │     │ Backend │     │ Gateway │
        │ (27017) │     │ (5000)  │     │ (9000)  │
        └─────────┘     └─────────┘     └─────────┘
                                              │
                                    ┌─────────┼─────────┐
                                    ▼         ▼         ▼
                              ┌─────────┬─────────┬─────────┐
                              │  Yield  │ Climate │  Plant  │
                              │ (8003)  │ (8001)  │ (8002)  │
                              └─────────┴─────────┴─────────┘
```

## Component Details

### 1. Configuration Loader

```javascript
services.config.js
├── system: [MongoDB]
├── node: [Backend]
├── python: [Gateway, Yield, Climate, Plant, Demand]
└── orchestrator: {
    ├── startupDelay
    ├── autoRestart
    ├── maxRestarts
    └── portConflictStrategy
}
```

**Responsibilities**:

- Load service definitions
- Filter enabled services
- Provide configuration to orchestrator

### 2. Port Manager

```
┌─────────────────────────────────────┐
│         Port Manager                │
├─────────────────────────────────────┤
│                                     │
│  checkPort(port)                    │
│    ├─ Create TCP server             │
│    ├─ Try to listen on port         │
│    └─ Return available/busy         │
│                                     │
│  killProcessOnPort(port)            │
│    ├─ Windows: netstat + taskkill   │
│    ├─ Unix: lsof + kill             │
│    └─ Return success/failure        │
│                                     │
│  findAvailablePort(startPort)       │
│    ├─ Scan ports from startPort     │
│    ├─ Check each port               │
│    └─ Return first available        │
│                                     │
│  handlePortConflict(service, port)  │
│    ├─ Strategy: kill                │
│    │   └─ Kill process on port      │
│    ├─ Strategy: find-next           │
│    │   └─ Find alternative port     │
│    └─ Strategy: fail                │
│        └─ Throw error               │
│                                     │
└─────────────────────────────────────┘
```

### 3. Process Manager

```
┌─────────────────────────────────────┐
│       Process Manager               │
├─────────────────────────────────────┤
│                                     │
│  startService(config)               │
│    ├─ Check port availability       │
│    ├─ Resolve port conflicts        │
│    ├─ Prepare command                │
│    │   ├─ Node: node server.js      │
│    │   └─ Python: venv/python app.py│
│    ├─ Spawn process                 │
│    │   └─ child_process.spawn()     │
│    ├─ Handle stdout/stderr          │
│    │   └─ Log with service prefix   │
│    ├─ Handle process exit           │
│    │   └─ Trigger auto-restart      │
│    └─ Wait for service ready        │
│                                     │
│  stopService(name)                  │
│    ├─ Send SIGTERM                  │
│    ├─ Wait for graceful exit        │
│    └─ Force SIGKILL after timeout   │
│                                     │
└─────────────────────────────────────┘
```

### 4. Python Virtual Environment Handler

```
┌─────────────────────────────────────┐
│    Python Venv Handler              │
├─────────────────────────────────────┤
│                                     │
│  getPythonPath(venvPath)            │
│    ├─ Windows: venv\Scripts\python  │
│    ├─ Unix: venv/bin/python         │
│    └─ Return absolute path          │
│                                     │
│  checkVenv(venvPath)                │
│    ├─ Check if Python exists        │
│    └─ Return true/false             │
│                                     │
│  Usage:                             │
│    ├─ No manual activation needed   │
│    ├─ Direct Python execution       │
│    └─ Automatic venv isolation      │
│                                     │
└─────────────────────────────────────┘
```

### 5. Health Monitor

```
┌─────────────────────────────────────┐
│        Health Monitor               │
├─────────────────────────────────────┤
│                                     │
│  waitForService(name, port)         │
│    ├─ Loop: max 30 attempts         │
│    ├─ Check port every 1s           │
│    ├─ Show progress every 5s        │
│    └─ Return ready/timeout          │
│                                     │
│  checkPort(port)                    │
│    ├─ Try to connect to port        │
│    └─ Return listening/not          │
│                                     │
│  trackUptime(service)               │
│    ├─ Record start time             │
│    ├─ Calculate elapsed time        │
│    └─ Display in status             │
│                                     │
└─────────────────────────────────────┘
```

### 6. Auto-Restart Manager

```
┌─────────────────────────────────────┐
│      Auto-Restart Manager           │
├─────────────────────────────────────┤
│                                     │
│  handleServiceCrash(config)         │
│    ├─ Check if auto-restart enabled │
│    ├─ Check restart count           │
│    │   └─ Max: 3 attempts           │
│    ├─ Wait restart delay            │
│    │   └─ Default: 3s               │
│    ├─ Increment restart count       │
│    └─ Call startService()           │
│                                     │
│  State:                             │
│    └─ restartCounts: Map<name, int> │
│                                     │
└─────────────────────────────────────┘
```

### 7. Shutdown Manager

```
┌─────────────────────────────────────┐
│       Shutdown Manager              │
├─────────────────────────────────────┤
│                                     │
│  stopAllServices()                  │
│    ├─ Set shutdown flag             │
│    ├─ Get service list              │
│    ├─ Reverse order (if configured) │
│    ├─ For each service:             │
│    │   ├─ Send SIGTERM              │
│    │   ├─ Wait for exit             │
│    │   └─ Force kill after timeout  │
│    ├─ Calculate uptime              │
│    ├─ Show statistics               │
│    └─ Exit process                  │
│                                     │
│  Signal Handlers:                   │
│    ├─ SIGINT (CTRL+C)               │
│    ├─ SIGTERM                       │
│    ├─ uncaughtException             │
│    └─ unhandledRejection            │
│                                     │
└─────────────────────────────────────┘
```

## Data Flow

### Startup Flow

```
User runs: npm run dev
    │
    ▼
Load services.config.js
    │
    ▼
Filter enabled services
    │
    ▼
For each service:
    │
    ├─► Check port available?
    │   ├─ Yes ──────────────┐
    │   └─ No                │
    │       ├─► Kill process? │
    │       │   ├─ Yes ───────┤
    │       │   └─ No         │
    │       └─► Find next port│
    │                         │
    ├─◄─────────────────────┘
    │
    ├─► Prepare command
    │   ├─ Node: node server.js
    │   └─ Python: venv/python app.py
    │
    ├─► Spawn process
    │   └─ child_process.spawn()
    │
    ├─► Wait for ready
    │   └─ Check port listening
    │
    └─► Log success
        │
        ▼
    Delay 2s
        │
        ▼
Next service...
    │
    ▼
All services started
    │
    ▼
Display status
```

### Crash & Restart Flow

```
Service crashes
    │
    ▼
Process exit event
    │
    ▼
Check shutdown flag?
    ├─ Yes ──► Ignore
    └─ No
        │
        ▼
    Check auto-restart enabled?
        ├─ No ──► Log error
        └─ Yes
            │
            ▼
        Check restart count < max?
            ├─ No ──► Log max reached
            └─ Yes
                │
                ▼
            Increment restart count
                │
                ▼
            Wait restart delay (3s)
                │
                ▼
            Call startService()
                │
                ▼
            Service restarted
```

### Shutdown Flow

```
User presses CTRL+C
    │
    ▼
Catch SIGINT signal
    │
    ▼
Set shutdown flag
    │
    ▼
Get all running services
    │
    ▼
Reverse order?
    ├─ Yes ──► Reverse list
    └─ No ───► Keep order
        │
        ▼
For each service:
    │
    ├─► Send SIGTERM
    │
    ├─► Start timeout timer (5s)
    │
    ├─► Wait for exit
    │   ├─ Exits ──────────┐
    │   └─ Timeout         │
    │       └─► Send SIGKILL│
    │                       │
    └─◄───────────────────┘
        │
        ▼
    Log stopped
        │
        ▼
Next service...
    │
    ▼
All services stopped
    │
    ▼
Calculate uptime
    │
    ▼
Show statistics
    │
    ▼
Exit process
```

## State Management

```javascript
state = {
  // Running processes
  processes: Map<name, {
    proc: ChildProcess,
    config: ServiceConfig,
    startTime: number
  }>,

  // Restart tracking
  restartCounts: Map<name, number>,

  // Health checks
  healthChecks: Map<name, {
    lastCheck: number,
    status: 'ok' | 'error'
  }>,

  // Flags
  isShuttingDown: boolean,

  // Timing
  startTime: number,

  // Statistics
  stats: {
    started: number,
    failed: number,
    restarted: number
  }
}
```

## Configuration Schema

```javascript
ServiceConfig = {
  // Identity
  name: string,
  description: string,

  // Execution
  command: string,
  args: string[],
  cwd: string,

  // Environment
  env: Record<string, string>,
  venv: string,  // Python only

  // Network
  port: number,

  // Behavior
  enabled: boolean,
  optional: boolean,

  // Health
  healthCheck: 'port' | 'http' | 'tcp',

  // UI
  color: string
}
```

## Error Handling

```
┌─────────────────────────────────────┐
│        Error Scenarios              │
├─────────────────────────────────────┤
│                                     │
│  Port Conflict                      │
│    ├─ Detect: checkPort()           │
│    ├─ Resolve: killProcessOnPort()  │
│    └─ Fallback: findAvailablePort() │
│                                     │
│  Missing Venv                       │
│    ├─ Detect: checkVenv()           │
│    ├─ Optional: Skip service        │
│    └─ Required: Fail startup        │
│                                     │
│  Service Crash                      │
│    ├─ Detect: process.on('exit')    │
│    ├─ Log: Error message            │
│    └─ Action: Auto-restart          │
│                                     │
│  Startup Timeout                    │
│    ├─ Detect: waitForService()      │
│    ├─ Optional: Continue            │
│    └─ Required: Fail startup        │
│                                     │
│  Shutdown Timeout                   │
│    ├─ Detect: Timer                 │
│    └─ Action: Force kill (SIGKILL)  │
│                                     │
└─────────────────────────────────────┘
```

## Performance Considerations

### Startup Time

```
Sequential startup with delays:
- MongoDB: 0s + 2s delay = 2s
- Backend: 2s + 2s delay = 4s
- Gateway: 4s + 2s delay = 6s
- Yield: 6s + 2s delay = 8s
- Climate: 8s + 2s delay = 10s

Total: ~10-15 seconds for full stack
```

### Memory Usage

```
Orchestrator: ~50MB
Each service: Variable
- Node.js: ~100-200MB
- Python: ~200-500MB
- MongoDB: ~100MB

Total: ~1-2GB for full stack
```

### CPU Usage

```
Orchestrator: Minimal (<1%)
Services: Variable
- Idle: 1-5%
- Active: 10-50%
```

## Security Considerations

1. **Process Isolation**: Each service runs in separate process
2. **Environment Variables**: Isolated per service
3. **Port Management**: Validates port availability
4. **Graceful Shutdown**: Prevents data corruption
5. **Error Handling**: Prevents cascading failures

## Extensibility

### Adding New Services

```javascript
// 1. Add to services.config.js
python: [
  {
    name: "My-Service",
    enabled: true,
    command: "python",
    args: ["main.py"],
    cwd: "my-service",
    venv: "my-service/venv",
    port: 8010,
    description: "My Custom Service",
  },
]

// 2. Add to setup-venvs.js (if Python)
const PYTHON_SERVICES = [
  {
    name: "My Service",
    venvPath: "my-service/venv",
    requirements: "my-service/requirements.txt",
  },
]

// 3. Run
npm run setup:venv
npm run dev
```

### Custom Health Checks

```javascript
// Future enhancement
healthCheck: {
  type: 'http',
  url: 'http://localhost:8000/health',
  interval: 5000,
  timeout: 3000,
}
```

### Custom Restart Strategies

```javascript
// Future enhancement
restartStrategy: {
  type: 'exponential-backoff',
  initialDelay: 1000,
  maxDelay: 30000,
  multiplier: 2,
}
```

---

**Architecture Complete! 🏗️**
