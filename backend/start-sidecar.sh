#!/bin/bash

# Load environment variables
export SIDECAR_PORT=3001
export POCKETBASE_URL=http://localhost:8090

# Navigate to sidecar directory
cd "$(dirname "$0")/sidecar"

# Start the server
echo "🚀 Starting AI Sidecar Server..."
~/.bun/bin/bun run server.ts