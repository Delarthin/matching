// PocketBase Collection Setup Script
// Run this in the PocketBase Admin UI console or create manually

const conversationsSchema = {
  "name": "conversations",
  "type": "base",
  "system": false,
  "schema": [
    {
      "name": "user_id",
      "type": "text",
      "required": true,
      "options": {
        "min": null,
        "max": null,
        "pattern": ""
      }
    },
    {
      "name": "message",
      "type": "text",
      "required": true,
      "options": {
        "min": null,
        "max": 5000,
        "pattern": ""
      }
    },
    {
      "name": "type",
      "type": "select",
      "required": true,
      "options": {
        "values": ["text", "image", "video", "ai_prompt", "media_response"],
        "maxSelect": 1
      }
    },
    {
      "name": "is_ai",
      "type": "bool",
      "required": false,
      "options": {}
    },
    {
      "name": "timestamp",
      "type": "date",
      "required": true,
      "options": {
        "min": "",
        "max": ""
      }
    },
    {
      "name": "media_url",
      "type": "url",
      "required": false,
      "options": {
        "exceptDomains": [],
        "onlyDomains": []
      }
    },
    {
      "name": "context_data",
      "type": "json",
      "required": false,
      "options": {}
    },
    {
      "name": "prompt_type",
      "type": "select",
      "required": false,
      "options": {
        "values": ["photo_request", "video_request"],
        "maxSelect": 1
      }
    }
  ],
  "indexes": ["user_id", "timestamp"],
  "listRule": "@request.auth.id != \"\" && user_id = @request.auth.id",
  "viewRule": "@request.auth.id != \"\" && user_id = @request.auth.id",
  "createRule": "@request.auth.id != \"\"",
  "updateRule": "@request.auth.id != \"\" && user_id = @request.auth.id",
  "deleteRule": "@request.auth.id != \"\" && user_id = @request.auth.id",
  "options": {}
};

console.log("Create this collection in PocketBase Admin:");
console.log(JSON.stringify(conversationsSchema, null, 2));