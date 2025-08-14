#!/bin/bash

# Start script for Backend Services (PocketBase + AI Sidecar)

echo "🚀 Starting Reflect Backend Services..."
echo "=================================="

# Check if we're in the right directory
if [ ! -f "pocketbase/pocketbase" ]; then
  echo "❌ Error: PocketBase binary not found!"
  echo "   Please copy PocketBase binary to backend/pocketbase/"
  echo "   Run: cp ../app/pocketbase/pocketbase ./pocketbase/"
  exit 1
fi

# Load environment variables
if [ -f .env ]; then
  export $(cat .env | grep -v '^#' | xargs)
  echo "✅ Environment variables loaded"
else
  echo "⚠️  Warning: .env file not found!"
  echo "   Copy .env.example to .env and add your OpenAI API key"
  exit 1
fi

# Start PocketBase
echo ""
echo "📦 Starting PocketBase..."
cd pocketbase && ./pocketbase serve &
POCKETBASE_PID=$!
cd ..
echo "   ✓ PocketBase running (PID: $POCKETBASE_PID)"
echo "   → Admin UI: http://localhost:8090/_/"

# Install sidecar dependencies if needed
if [ ! -d "sidecar/node_modules" ]; then
  echo ""
  echo "📦 Installing sidecar dependencies..."
  cd sidecar
  if command -v bun &> /dev/null; then
    bun install
  else
    npm install
  fi
  cd ..
fi

# Start AI Sidecar
echo ""
echo "🤖 Starting AI Sidecar..."
cd sidecar
if command -v bun &> /dev/null; then
  bun run start &
else
  npm run start:node &
fi
SIDECAR_PID=$!
cd ..
echo "   ✓ AI Sidecar running (PID: $SIDECAR_PID)"
echo "   → API: http://localhost:3001"

echo ""
echo "=================================="
echo "✨ All services are running!"
echo ""
echo "   PocketBase: http://localhost:8090"
echo "   Admin UI:   http://localhost:8090/_/"
echo "   AI API:     http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all services"
echo "=================================="

# Cleanup function
cleanup() {
  echo ""
  echo "🛑 Stopping services..."
  kill $POCKETBASE_PID 2>/dev/null
  kill $SIDECAR_PID 2>/dev/null
  echo "✅ All services stopped"
  exit 0
}

# Set up trap for Ctrl+C
trap cleanup INT

# Wait for processes
wait