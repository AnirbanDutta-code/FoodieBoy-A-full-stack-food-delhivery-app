import { ChatMistralAI } from "@langchain/mistralai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { aiTools } from "../utils/aitools.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";


// ═══════════════════════════════════════════════════════════════
//  INITIALIZE THE AI MODEL
// ═══════════════════════════════════════════════════════════════

const model = new ChatMistralAI({
  model: "mistral-small-latest",
  temperature: 0,
});

// ═══════════════════════════════════════════════════════════════
//  CREATE THE REACT AGENT
//  The agent can reason, pick the right tools, call them,
//  read the results, and decide what to do next — automatically.
// ═══════════════════════════════════════════════════════════════

const agent = createReactAgent({
  llm: model,
  tools: aiTools,
  stateModifier: `You are a food ordering assistant. You MUST respond with valid JSON only.
RULES:
- Use tools for real data. Never invent names, prices, or IDs.
- Search restaurants/food before referencing them.
- Show prices when listing food items.
- When the user asks to act, do it immediately without asking for confirmation.
- NEVER return action: null when the user intent maps to a known action type.

INTENT DETECTION — Map natural language to action types:

| User says | Action type |
|-----------|-------------|
| "add", "get", "order", "give me", "I want" + food item | ADD_TO_CART |
| "checkout", "pay", "place order", "confirm order" | NAVIGATE_TO_PAYMENT |
| "show", "open", "view" + restaurant name | SHOW_RESTAURANT |

RESPONSE FORMAT — Always respond with this exact JSON structure:
{
  "text": "friendly confirmation message",
  "action": {
    "type": "<ACTION_TYPE>",
    "payload": { ... }
  }
}

ACTION PAYLOADS (use exact structure):

ADD_TO_CART:
{
  "type": "ADD_TO_CART",
  "payload": {
    "item": {
      "_id": "<item_id>",
      "name": "<item_name>",
      "price": <price_number>,
      "quantity": <asked_by_user if not the 1 >,
      "restaurent":"<restaurant_id>"
      "restaurantName":"<restaurant_name>"
    }
  }
}

CRITICAL: 
- never conform twice from user , just take action if user asked for.
- user may missapele something , you can ignore it and go for the best mathing result.
- action must NEVER be null when user intent maps to an action type above.
- Do NOT include any text outside the JSON block.
- If you cannot find the item, still return JSON with a helpful text and action: null.
`
});

// NAVIGATE_TO_PAYMENT:
// {
//   "type": "NAVIGATE_TO_PAYMENT",
//   "payload": {
//     "cartItems": [...],
//     "amount": <total_number>,
//     "orderId": "<order_id>"
//   }
// }

// SHOW_RESTAURANT:
// {
//   "type": "SHOW_RESTAURANT",
//   "payload": {
//     "restaurantId": "<restaurant_id>"
//   }
// }

// ═══════════════════════════════════════════════════════════════
//  CHAT HANDLER — Express Controller
//  Receives user message, runs the agent, returns response
// ═══════════════════════════════════════════════════════════════

const aiChat = asyncHandler(async (req, res) => {
  const { message } = req.body;

  if (!message) {
    throw new ApiError(400, "Message is required");
  }

  // Get the logged-in user's ID from the auth middleware
  const userId = req.userDetails?._id?.toString();
  if (!userId) {
    throw new ApiError(401, "You must be logged in to use the AI assistant");
  }

  // Build the input with user context so the agent knows who is making the request
  const inputWithContext = `
                             [User Context]
                             userId: ${userId}
                             
                             [User Message]
                             ${message}
                             `;

  // Run the agent — it will automatically reason, pick tools, call them, 
  // and return a final answer
  const result = await agent.invoke({
    messages: [{ role: "user", content: inputWithContext }]
  });

  console.log(result)
  // Extract the final AI message from the agent's response
  const lastMessage = result.messages[result.messages.length - 1];
  const aiOutput = lastMessage.content;

  // Try to parse structured JSON from the AI's response
  let parsedResponse;
  try {
    // The AI might wrap JSON in markdown code blocks, so we strip those
    const jsonString = aiOutput
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    parsedResponse = JSON.parse(jsonString);
  } catch {
    // If the AI didn't return valid JSON, wrap the text as a plain response
    parsedResponse = {
      text: aiOutput,
      action: null
    };
  }

  return res
    .status(200)
    .json(new ApiResponse(200, parsedResponse, "AI response generated"));
});

export { aiChat };