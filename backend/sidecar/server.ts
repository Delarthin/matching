import { serve } from "bun";
import OpenAI from "openai";

// Load environment variables from .env file
await import("dotenv").then(m => m.config()).catch(() => {
  // If dotenv not available, continue with env vars
});

// Load environment variables
const OPENAI_API_KEY = process.env.OPENAI_PLATFORM_API_KEY || process.env.OPENAI_API_KEY;
const POCKETBASE_URL = process.env.POCKETBASE_URL || "http://localhost:8090";
const PORT = process.env.SIDECAR_PORT || 3001;

if (!OPENAI_API_KEY) {
  console.error("Missing OPENAI_PLATFORM_API_KEY or OPENAI_API_KEY in environment variables");
  process.exit(1);
}

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

// CORS headers for development
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// Store conversation history per user (in production, use Redis or DB)
const conversationHistory = new Map<string, any[]>();

// Main server
const server = serve({
  port: PORT,
  async fetch(req) {
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(req.url);
    
    // Health check endpoint
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Chat endpoint
    if (url.pathname === "/api/chat" && req.method === "POST") {
      try {
        const body = await req.json();
        const { message, userId, conversationId } = body;

        if (!message || !userId) {
          return new Response(
            JSON.stringify({ error: "Missing message or userId" }),
            { 
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }

        // Get or create conversation history for user
        const historyKey = `${userId}-${conversationId || 'default'}`;
        if (!conversationHistory.has(historyKey)) {
          conversationHistory.set(historyKey, [
            {
              role: "system",
              content: `You are Reflect, a thoughtful and empathetic AI companion. You help users reflect on their day, understand their emotions, and provide supportive conversation. Be warm, understanding, and occasionally ask thoughtful questions to help users explore their thoughts and feelings. Keep responses concise but meaningful.`
            }
          ]);
        }

        const history = conversationHistory.get(historyKey)!;
        
        // Add user message to history
        history.push({ role: "user", content: message });

        // Log incoming message
        console.log(`📨 Received message from ${userId}: "${message}"`);

        // Call OpenAI API
        console.log("🤖 Calling OpenAI API...");
        const completion = await openai.chat.completions.create({
          model: "gpt-4-turbo-preview",
          messages: history,
          temperature: 0.8,
          max_tokens: 300,
        });

        const aiResponse = completion.choices[0].message.content;
        console.log(`✅ AI Response: "${aiResponse}"`);
        
        // Add AI response to history
        history.push({ role: "assistant", content: aiResponse });

        // Keep history size manageable (last 20 messages + system prompt)
        if (history.length > 21) {
          const systemPrompt = history[0];
          conversationHistory.set(historyKey, [systemPrompt, ...history.slice(-20)]);
        }

        console.log(`📤 Sending response back to client for ${userId}`);
        return new Response(
          JSON.stringify({ 
            message: aiResponse,
            conversationId: historyKey,
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      } catch (error: any) {
        console.error("Chat error:", error);
        return new Response(
          JSON.stringify({ error: error.message || "Failed to process chat" }),
          { 
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    // Clear conversation endpoint
    if (url.pathname === "/api/chat/clear" && req.method === "POST") {
      try {
        const body = await req.json();
        const { userId, conversationId } = body;
        
        const historyKey = `${userId}-${conversationId || 'default'}`;
        conversationHistory.delete(historyKey);
        
        return new Response(
          JSON.stringify({ message: "Conversation cleared" }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      } catch (error) {
        return new Response(
          JSON.stringify({ error: "Failed to clear conversation" }),
          { 
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    // 404 for other routes
    return new Response("Not Found", { 
      status: 404,
      headers: corsHeaders,
    });
  },
});

console.log(`🚀 Sidecar server running on http://localhost:${PORT}`);
console.log(`📝 Endpoints:`);
console.log(`   - POST /api/chat - Send chat messages`);
console.log(`   - POST /api/chat/clear - Clear conversation`);
console.log(`   - GET /health - Health check`);