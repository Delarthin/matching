#!/usr/bin/env node

// Script to automatically create the conversations collection in PocketBase
// Usage: node setup-pocketbase.js <admin-email> <admin-password>

const POCKETBASE_URL = 'http://localhost:8090';

async function setupPocketBase(email, password) {
  try {
    // 1. Login as admin
    console.log('🔐 Logging in as admin...');
    const authResponse = await fetch(`${POCKETBASE_URL}/api/admins/auth-with-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        identity: email,
        password: password,
      }),
    });

    if (!authResponse.ok) {
      const error = await authResponse.json();
      throw new Error(`Failed to login: ${error.message}`);
    }

    const authData = await authResponse.json();
    const token = authData.token;
    console.log('✅ Logged in successfully!');

    // 2. Check if conversations collection already exists
    console.log('🔍 Checking existing collections...');
    const collectionsResponse = await fetch(`${POCKETBASE_URL}/api/collections`, {
      headers: {
        'Authorization': token,
      },
    });

    const collections = await collectionsResponse.json();
    const conversationsExists = collections.items?.some(c => c.name === 'conversations');

    if (conversationsExists) {
      console.log('⚠️  Conversations collection already exists!');
      return;
    }

    // 3. Create conversations collection
    console.log('📦 Creating conversations collection...');
    const createResponse = await fetch(`${POCKETBASE_URL}/api/collections`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'conversations',
        type: 'base',
        schema: [
          {
            name: 'user_id',
            type: 'text',
            required: true,
            options: {
              min: null,
              max: null,
              pattern: ''
            }
          },
          {
            name: 'message',
            type: 'text',
            required: true,
            options: {
              min: null,
              max: 5000,
              pattern: ''
            }
          },
          {
            name: 'type',
            type: 'text',
            required: false,
            options: {
              min: null,
              max: 50,
              pattern: ''
            }
          },
          {
            name: 'is_ai',
            type: 'bool',
            required: false,
            options: {}
          },
          {
            name: 'timestamp',
            type: 'date',
            required: true,
            options: {
              min: '',
              max: ''
            }
          }
        ],
        listRule: '@request.auth.id != "" && user_id = @request.auth.id',
        viewRule: '@request.auth.id != "" && user_id = @request.auth.id',
        createRule: '@request.auth.id != ""',
        updateRule: '@request.auth.id != "" && user_id = @request.auth.id',
        deleteRule: '@request.auth.id != "" && user_id = @request.auth.id',
      }),
    });

    if (!createResponse.ok) {
      const error = await createResponse.json();
      throw new Error(`Failed to create collection: ${JSON.stringify(error)}`);
    }

    console.log('✅ Conversations collection created successfully!');
    console.log('🎉 PocketBase setup complete!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Check command line arguments
if (process.argv.length !== 4) {
  console.log('Usage: node setup-pocketbase.js <admin-email> <admin-password>');
  console.log('Example: node setup-pocketbase.js admin@example.com mypassword');
  process.exit(1);
}

const [,, email, password] = process.argv;
setupPocketBase(email, password);