# Reflect Backend

This folder contains all backend services for the Reflect app.

## Structure

```
backend/
├── pocketbase/           # Database and auth
│   ├── pocketbase       # PocketBase binary
│   ├── pb_data/         # Database files
│   └── pb_migrations/   # Schema migrations
├── sidecar/             # AI service (Bun)
│   ├── server.ts        # Main server
│   └── package.json     # Dependencies
├── .env                 # Environment variables
└── start.sh            # Start all services
```

## Setup

1. **Install dependencies:**
```bash
cd sidecar
bun install  # or npm install
```

2. **Configure environment:**
Copy `.env.example` to `.env` and add your OpenAI API key:
```
OPENAI_PLATFORM_API_KEY=your_key_here
```

3. **Start services:**
```bash
./start.sh
```

## Services

- **PocketBase**: http://localhost:8090
- **AI Sidecar**: http://localhost:3001

## Development

- PocketBase Admin: http://localhost:8090/_/
- Health check: http://localhost:3001/health