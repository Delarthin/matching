# Backend Setup Instructions

## Step 1: Move PocketBase Binary

Since PocketBase is already running in `app/pocketbase`, you need to move it here:

```bash
# Copy PocketBase binary and database
cp -r ../app/pocketbase/pocketbase ./pocketbase/
cp -r ../app/pocketbase/pb_data ./pocketbase/

# Or move everything (this will stop the current PocketBase)
mv ../app/pocketbase/* ./pocketbase/
```

## Step 2: Set up Environment

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` and add your OpenAI API key:
```
OPENAI_PLATFORM_API_KEY=sk-your-actual-key-here
```

## Step 3: Install Dependencies

If you have Bun:
```bash
cd sidecar && bun install
```

Or with npm:
```bash
cd sidecar && npm install
```

## Step 4: Start Everything

```bash
chmod +x start.sh
./start.sh
```

## Services

Once running, you'll have:
- **PocketBase**: http://localhost:8090
- **Admin UI**: http://localhost:8090/_/
- **AI Sidecar**: http://localhost:3001

## Verify Everything Works

1. Check PocketBase: http://localhost:8090/_/
2. Check AI health: http://localhost:3001/health
3. Open the app and try chatting!

## Troubleshooting

- **Port already in use**: Kill existing processes or change ports in `.env`
- **OpenAI errors**: Check your API key is valid and has credits
- **Can't connect**: Ensure firewall allows ports 8090 and 3001