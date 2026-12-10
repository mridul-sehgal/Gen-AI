# Phase 2 – Day 6: Conversation History in Generative AI

## 1. Introduction

In this module, we learn how to maintain conversation history in an LLM-powered application.

When we make an API request to an LLM, the model processes the information provided in that request. It does not automatically remember previous independent API requests.

To build a chatbot that can understand follow-up questions and maintain context across multiple interactions, we need to implement conversation management.

### Learning Objectives

By the end of this module, we should understand:

- Stateless API calls.
- Multi-turn conversations.
- System instructions and user messages.
- Passing previous messages or response identifiers.
- Context window limitations.
- Implementing conversation memory within a session.
- Managing multiple conversations independently using JavaScript `Map`.
- Using conditional object spreading in JavaScript.

### Primary Learning Resources

1. [OpenAI Responses API Overview](https://developers.openai.com/api/reference/responses/overview)
2. [OpenAI Conversation State Guide](https://developers.openai.com/api/docs/guides/conversation-state)

---

# 2. Understanding Stateless API Calls

## 2.1 What does stateless mean?

A stateless API interaction means that each request is processed independently unless the application explicitly provides the previous context.

Consider the following interaction.

**First API request:**

```text
User: My name is Alex. I am a frontend developer.
```

The model responds:

```text
Assistant: Nice to meet you, Alex!
```

**Second API request:**

```text
User: What is my profession?
```

Will the model automatically know that the user is a frontend developer?

No, not if the second request is independent and does not include the previous conversation context.

The model does not automatically retain information from unrelated API calls.

## 2.2 How stateless API calls work

```text
        FIRST REQUEST
              |
              v
       Backend receives
         user message
              |
              v
        Calls OpenAI API
              |
              v
       Model generates
          response
              |
              v
       Backend receives
          response
              |
              v
       Returns response
        to the frontend

       REQUEST COMPLETED


        SECOND REQUEST
              |
              v
       Backend receives
         user message
              |
              v
        Calls OpenAI API
              |
              v
       Model processes
       current request
```

The second request does not automatically contain the first request's information.

## 2.3 Stateless API vs Stateful Application

These two concepts should not be confused.

| Stateless API | Stateful Application |
|---|---|
| Each request is independent unless context is supplied. | Application maintains conversation information. |
| Does not automatically remember previous requests. | Retrieves previous conversation information when required. |
| Processes the information provided in the current request. | Can provide previous context to the LLM. |

**Important:** We can build a stateful chatbot using stateless HTTP request-response interactions.

The application maintains the state and provides the required context to the LLM.

---

# 3. Understanding Multi-Turn Conversations

## 3.1 What is a conversation turn?

A turn generally represents one interaction consisting of a user message and the assistant's response.

A multi-turn conversation contains multiple interactions where each new message can depend on previous interactions.

Example:

```text
TURN 1

User:
I am learning React.js. What is a component?

Assistant:
A component is a reusable piece of UI in React.


TURN 2

User:
Can you show me an example?

Assistant:
Sure! Here is a simple React component.


TURN 3

User:
How can I pass data to it?

Assistant:
You can pass data using props.
```

Notice that the second and third user messages do not contain complete standalone questions.

The assistant needs the previous conversation to understand what the user is referring to.

This is why conversation history is important.

## 3.2 How do we maintain multi-turn conversations?

There are three approaches available through the OpenAI Responses API:

1. Manual conversation history.
2. Using `previous_response_id`.
3. Using the Conversations API.

---

# 4. Method 1: Manual Conversation History Management

## 4.1 Concept

In manual conversation history management, our backend maintains the complete conversation history.

Every time the user sends a message:

1. Retrieve the previous conversation history.
2. Add the new user message.
3. Send the complete conversation history to OpenAI.
4. Receive the assistant's response.
5. Add the assistant's response to the conversation history.
6. Save the updated conversation history.

The next API request will contain all the messages we have retained.

## 4.2 Understanding the conversation structure

We can represent conversation history using an array of objects.

```javascript
const conversationHistory = [
  {
    role: "user",
    content: "My name is Alex."
  },
  {
    role: "assistant",
    content: "Nice to meet you, Alex!"
  },
  {
    role: "user",
    content: "I am learning React."
  },
  {
    role: "assistant",
    content: "That's great!"
  }
];
```

Each object represents a message.

| Property | Purpose |
|---|---|
| `role` | Identifies who sent the message. |
| `content` | Contains the actual message. |

Common roles include:

- `user`: Message provided by the user.
- `assistant`: Message generated by the model.
- `developer`: Instructions provided by the application developer.

## 4.3 Sending manual conversation history

Using the Responses API:

```javascript
const response = await client.responses.create({
  model: process.env.OPENAI_MODEL,

  input: conversationHistory
});

console.log(response.output_text);
```

The complete conversation history is provided through the `input` parameter.

The model receives the previous messages along with the latest interaction.

## 4.4 Complete manual history implementation

```javascript
const conversations = new Map();

app.post("/api/chat", async (req, res) => {
  try {
    const { conversationId, message } = req.body;

    // Retrieve existing conversation history
    const history = conversations.get(conversationId) || [];

    // Add new user message
    history.push({
      role: "user",
      content: message
    });

    // Send complete history to OpenAI
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL,
      input: history
    });

    // Add assistant response to history
    history.push({
      role: "assistant",
      content: response.output_text
    });

    // Save updated history
    conversations.set(conversationId, history);

    res.json({
      conversationId,
      response: response.output_text
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Something went wrong"
    });
  }
});
```

**Important:** This is a simplified implementation. Production applications should also handle failed API requests, input validation, concurrency, and history limits.

## 4.5 How does manual history evolve?

After the first interaction:

```javascript
[
  { role: "user", content: "My name is Alex." },
  { role: "assistant", content: "Nice to meet you, Alex!" }
]
```

After the second interaction:

```javascript
[
  { role: "user", content: "My name is Alex." },
  { role: "assistant", content: "Nice to meet you, Alex!" },

  { role: "user", content: "I am learning React." },
  { role: "assistant", content: "That's great!" }
]
```

After the third interaction:

```javascript
[
  { role: "user", content: "My name is Alex." },
  { role: "assistant", content: "Nice to meet you, Alex!" },

  { role: "user", content: "I am learning React." },
  { role: "assistant", content: "That's great!" },

  { role: "user", content: "What technology am I learning?" },
  { role: "assistant", content: "You're learning React!" }
]
```

The array keeps growing as new messages are added.

**Key takeaway:** In manual history management, our backend stores and sends the actual conversation messages.

---

# 5. Method 2: Using `previous_response_id`

## 5.1 Concept

The Responses API provides another way to maintain conversation context.

Instead of manually passing the entire conversation history, we can reference a previous response using:

```javascript
previous_response_id
```

Every successful Responses API call returns a response object containing an ID.

For example:

```javascript
const response = await client.responses.create({
  model: process.env.OPENAI_MODEL,
  input: "My name is Alex."
});

console.log(response.id);
```

Example response ID:

```text
resp_101
```

We can use this ID in the next API request to continue the response chain.

## 5.2 First API request

```javascript
const firstResponse = await client.responses.create({
  model: process.env.OPENAI_MODEL,
  input: "My name is Alex."
});

console.log(firstResponse.output_text);
console.log(firstResponse.id);
```

Assume the response is:

```javascript
{
  id: "resp_101",
  output_text: "Nice to meet you, Alex!"
}
```

## 5.3 Second API request

```javascript
const secondResponse = await client.responses.create({
  model: process.env.OPENAI_MODEL,

  previous_response_id: firstResponse.id,

  input: "What is my name?"
});

console.log(secondResponse.output_text);
```

The important part:

```javascript
previous_response_id: firstResponse.id
```

This tells OpenAI to continue from the previous response.

The previous interaction is made available as context.

The assistant can now answer:

```text
Your name is Alex.
```

## 5.4 How the response chain works

Conceptually:

```text
FIRST API REQUEST

User:
My name is Alex.

        |
        v

OpenAI generates response

        |
        v

Response ID: resp_101


SECOND API REQUEST

User:
What is my name?

previous_response_id:
resp_101

        |
        v

OpenAI continues the previous
response chain

        |
        v

Assistant:
Your name is Alex!

        |
        v

New Response ID: resp_102
```

The next request can reference `resp_102`.

## 5.5 Important: Response IDs change after every request

Each successful response generates a new response ID.

For example:

| Request | Previous response ID | New response ID |
|---|---|---|
| 1 | None | `resp_101` |
| 2 | `resp_101` | `resp_102` |
| 3 | `resp_102` | `resp_103` |
| 4 | `resp_103` | `resp_104` |

We should always store the latest response ID for the conversation.

**Important:** The old response IDs are not deleted simply because we replace them in our own Map. We are only updating our application's reference.

---

# 6. Method 3: OpenAI Conversations API

The Conversations API provides another approach for maintaining conversation state.

Instead of manually storing response IDs and passing them through `previous_response_id`, we can create a conversation object.

## 6.1 Create a conversation

```javascript
const conversation = await client.conversations.create();

console.log(conversation.id);
```

This returns a conversation ID.

## 6.2 Use the conversation ID in a Responses API call

```javascript
const response = await client.responses.create({
  model: process.env.OPENAI_MODEL,

  conversation: conversation.id,

  input: "My name is Alex."
});
```

## 6.3 Continue the conversation

```javascript
const secondResponse = await client.responses.create({
  model: process.env.OPENAI_MODEL,

  conversation: conversation.id,

  input: "What is my name?"
});
```

The same conversation ID is used for subsequent requests.

The Conversations API maintains conversation items across responses.

## 6.4 Comparison of all three methods

| Feature | Manual history | `previous_response_id` | Conversations API |
|---|---|---|---|
| Stores actual messages in our backend | Yes | Not necessarily | Not necessarily |
| Backend maintains a reference | Conversation ID | Latest response ID | Conversation ID |
| Sends previous messages manually | Yes | No | No |
| Uses OpenAI-managed conversation state | No, we manage history | Uses response chain | Uses conversation object |
| Control over message selection | High | Less manual control | Conversation-level management |

### Which approach should we learn first?

Recommended learning order:

1. Manual conversation history.
2. `previous_response_id`.
3. Conversations API.

Understanding manual history first helps us understand what the other approaches simplify.

---

# 7. System Instructions and User Messages

## 7.1 What are system/developer instructions?

Instructions define how we want the model to behave.

For example, imagine we are building a frontend coding assistant.

We want the assistant to:

- Behave like a senior frontend developer.
- Explain concepts in beginner-friendly language.
- Provide JavaScript examples.
- Avoid unnecessary technical complexity.

These are application-level instructions rather than individual user questions.

With the Responses API, we can provide these through the `instructions` parameter.

```javascript
const response = await client.responses.create({
  model: process.env.OPENAI_MODEL,

  instructions: `
    You are a senior frontend developer.
    Explain concepts in beginner-friendly language.
    Provide JavaScript examples wherever appropriate.
  `,

  input: "What are React components?"
});
```

## 7.2 Difference between instructions and input

| Parameter | Purpose |
|---|---|
| `instructions` | Defines the model's intended behaviour. |
| `input` | Contains the user's question or message. |

Think of it this way:

**Instructions:**

How should the assistant behave?

**Input:**

What does the user want?

## 7.3 Instructions in multi-turn conversations

An important detail when using `previous_response_id`:

Top-level `instructions` from a previous Responses API call are not automatically carried forward into the next request.

Therefore, if we use the `instructions` parameter, we should provide it again on subsequent requests.

Example:

```javascript
const SYSTEM_INSTRUCTIONS = `
  You are a senior frontend developer.
  Explain concepts in beginner-friendly language.
`;
```

First request:

```javascript
const firstResponse = await client.responses.create({
  model: process.env.OPENAI_MODEL,

  instructions: SYSTEM_INSTRUCTIONS,

  input: "What are React components?"
});
```

Second request:

```javascript
const secondResponse = await client.responses.create({
  model: process.env.OPENAI_MODEL,

  previous_response_id: firstResponse.id,

  instructions: SYSTEM_INSTRUCTIONS,

  input: "Can you give me an example?"
});
```

This ensures that our application consistently applies its intended instructions.

**Additional detail:** Developer messages included in the initial input have different persistence behaviour from the top-level `instructions` parameter. They can remain part of the chained input history.

---

# 8. Comparing Manual History and `previous_response_id`

This was an important concept discussed during the lesson.

Both approaches can use a JavaScript `Map`, but the information stored inside that Map is different.

## 8.1 Manual history

The Map stores the entire conversation.

```javascript
const conversations = new Map();

conversations.set("chat_001", [
  {
    role: "user",
    content: "My name is Alex."
  },
  {
    role: "assistant",
    content: "Nice to meet you, Alex!"
  },
  {
    role: "user",
    content: "I am learning React."
  },
  {
    role: "assistant",
    content: "That's great!"
  }
]);
```

Here:

- Key: `chat_001`
- Value: Complete conversation history.

## 8.2 Previous response ID

The Map stores only the latest response ID.

```javascript
const conversations = new Map();

conversations.set("chat_001", "resp_102");
```

Here:

- Key: `chat_001`
- Value: Latest OpenAI response ID.

We use this ID to continue the previous response chain.

## 8.3 Main difference

| Aspect | Manual history | Previous response ID |
|---|---|---|
| Map stores | Entire message history | Latest response ID |
| Backend manages | Actual messages | Response ID reference |
| OpenAI receives | Previous messages + new message | Previous response ID + new message |
| Backend complexity | More history-management logic | Less manual history-management logic |

**Important takeaway:**

The difference is not whether we use a Map.

The difference is what the Map stores and how we provide conversation context to OpenAI.

---



# 9. Practical Implementation: Building a Stateful Chat API

Now we combine everything learned and implement a chatbot using:

- Node.js
- Express.js
- OpenAI SDK
- Responses API
- JavaScript Map
- `previous_response_id`

## 9.1 Application architecture

```text
             FRONTEND
                 |
                 |
       Sends conversationId
          + user message
                 |
                 v
           EXPRESS API
                 |
                 |
       Receives conversationId
             and message
                 |
                 v
       Retrieves previous ID
            from Map
                 |
                 v
         OPENAI RESPONSES API
                 |
                 |
        Sends previous_response_id
             + new message
                 |
                 v
          OpenAI generates
             new response
                 |
                 v
        Receives response.id
                 |
                 v
        Updates conversation Map
                 |
                 v
        Returns assistant answer
            to frontend
```

## 9.2 Complete implementation

Create a file named `server.mjs`.

```javascript
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Stores conversationId -> latest response ID
const conversations = new Map();

// Instructions for our chatbot
const SYSTEM_INSTRUCTIONS = `
  You are a helpful learning assistant.
  Remember the context of the ongoing conversation.
  Explain technical concepts in beginner-friendly language.
`;

app.post("/api/chat", async (req, res) => {
  try {

    const { conversationId, message } = req.body;

    if (!conversationId || !message) {
      return res.status(400).json({
        error: "conversationId and message are required"
      });
    }

    // Retrieve previous response ID
    const previousResponseId = conversations.get(conversationId);

    // Create OpenAI response
    const response = await client.responses.create({

      model: process.env.OPENAI_MODEL,

      instructions: SYSTEM_INSTRUCTIONS,

      input: message,

      ...(previousResponseId && {
        previous_response_id: previousResponseId
      })

    });

    // Save latest response ID
    conversations.set(conversationId, response.id);

    // Return assistant response
    res.json({
      conversationId,
      response: response.output_text
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Something went wrong"
    });

  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
```

## 9.3 Understanding the implementation

### A. Creating the Map

```javascript
const conversations = new Map();
```

JavaScript Map stores information in key-value pairs.

Our structure:

```text
Key              Value

chat_001    ->   resp_101
chat_002    ->   resp_201
chat_003    ->   resp_301
```

The key identifies the user's conversation.

The value stores the latest OpenAI response ID for that conversation.

### B. Retrieving the previous response ID

```javascript
const previousResponseId = conversations.get(conversationId);
```

This retrieves the value associated with the supplied conversation ID.

There are two possible scenarios:

**First request:**

The conversation does not exist in the Map.

```javascript
previousResponseId = undefined;
```

**Subsequent request:**

The conversation already exists.

```javascript
previousResponseId = "resp_101";
```

### C. Creating the response

```javascript
const response = await client.responses.create({
  model: process.env.OPENAI_MODEL,

  instructions: SYSTEM_INSTRUCTIONS,

  input: message,

  ...(previousResponseId && {
    previous_response_id: previousResponseId
  })
});
```

If a previous response ID exists, we include it.

Otherwise, we create a new independent response without that property.

### D. Updating the Map

```javascript
conversations.set(conversationId, response.id);
```

Every successful response generates a new response ID.

We save that latest ID against the conversation ID.

If the key already exists, its value gets updated.

This is how we maintain the latest response reference for each conversation.

---

# 10. Understanding the Conversation Map After Multiple Requests

This is one of the most important implementation concepts from this module.

We need to understand exactly what happens to the Map after every API request.

## 10.1 Initial state

Initially:

```javascript
const conversations = new Map();
```

The Map is empty.

```text
Map(0) {}
```

## 10.2 First request

Frontend sends:

```json
{
  "conversationId": "chat_001",
  "message": "My name is Alex."
}
```

Our code executes:

```javascript
const previousResponseId = conversations.get("chat_001");
```

Since the Map is empty:

```javascript
previousResponseId = undefined;
```

The API request becomes:

```javascript
{
  model: "...",
  instructions: "...",
  input: "My name is Alex."
}
```

Assume OpenAI returns:

```javascript
{
  id: "resp_101",
  output_text: "Nice to meet you, Alex!"
}
```

We save:

```javascript
conversations.set("chat_001", response.id);
```

Map after the first request:

```javascript
Map(1) {
  "chat_001" => "resp_101"
}
```

## 10.3 Second request

Frontend sends:

```json
{
  "conversationId": "chat_001",
  "message": "I am learning React."
}
```

Now:

```javascript
const previousResponseId = conversations.get("chat_001");
```

Returns:

```javascript
previousResponseId = "resp_101";
```

The API request becomes:

```javascript
{
  model: "...",
  instructions: "...",
  input: "I am learning React.",
  previous_response_id: "resp_101"
}
```

Assume OpenAI returns:

```javascript
{
  id: "resp_102",
  output_text: "That's great, Alex!"
}
```

We save:

```javascript
conversations.set("chat_001", response.id);
```

The Map becomes:

```javascript
Map(1) {
  "chat_001" => "resp_102"
}
```

**Important:** We do not create another entry for `chat_001`. The existing value is replaced.

## 10.4 Third request

Frontend sends:

```json
{
  "conversationId": "chat_001",
  "message": "What technology am I learning?"
}
```

The retrieval statement returns:

```javascript
previousResponseId = "resp_102";
```

OpenAI receives:

```javascript
{
  model: "...",
  instructions: "...",
  input: "What technology am I learning?",
  previous_response_id: "resp_102"
}
```

Assume the new response is:

```javascript
{
  id: "resp_103",
  output_text: "You're learning React!"
}
```

We update:

```javascript
conversations.set("chat_001", response.id);
```

The Map now contains:

```javascript
Map(1) {
  "chat_001" => "resp_103"
}
```

## 10.5 What happens when another user starts a conversation?

Suppose another user starts a new chat.

Frontend sends:

```json
{
  "conversationId": "chat_002",
  "message": "What is JavaScript?"
}
```

We execute:

```javascript
const previousResponseId = conversations.get("chat_002");
```

Since `chat_002` does not exist:

```javascript
previousResponseId = undefined;
```

A new conversation begins.

Assume OpenAI returns:

```javascript
{
  id: "resp_201",
  output_text: "JavaScript is a programming language."
}
```

We save:

```javascript
conversations.set("chat_002", response.id);
```

Now the Map contains:

```javascript
Map(2) {
  "chat_001" => "resp_103",
  "chat_002" => "resp_201"
}
```

Each conversation has its own independent response chain.

## 10.6 Complete iteration table

| Request | Conversation ID | Retrieved previous ID | New response ID | Map value after request |
|---|---|---|---|---|
| 1 | chat_001 | undefined | resp_101 | resp_101 |
| 2 | chat_001 | resp_101 | resp_102 | resp_102 |
| 3 | chat_001 | resp_102 | resp_103 | resp_103 |
| 4 | chat_002 | undefined | resp_201 | resp_201 |
| 5 | chat_001 | resp_103 | resp_104 | resp_104 |
| 6 | chat_002 | resp_201 | resp_202 | resp_202 |

Final Map:

```javascript
Map(2) {
  "chat_001" => "resp_104",
  "chat_002" => "resp_202"
}
```

## 10.7 Understanding the complete lifecycle

For every incoming request:

```text
1. Receive conversationId and message
                 |
                 v
2. Retrieve previous response ID
                 |
                 v
3. Check whether previous ID exists
                 |
           +-----+-----+
           |           |
          YES          NO
           |           |
           v           v
   Include previous   Start new
      response ID     response
           |           |
           +-----+-----+
                 |
                 v
4. Call OpenAI Responses API
                 |
                 v
5. Receive new response and response ID
                 |
                 v
6. Update Map with the new response ID
                 |
                 v
7. Return assistant response
```

### Most Important Takeaway

```javascript
const previousResponseId = conversations.get(conversationId);
```

This retrieves only the latest response ID associated with that conversation.

It does not retrieve the complete conversation history.

The lifecycle is:

**Retrieve old ID → Call OpenAI → Receive new ID → Update Map.**

---

# 11. Context Window Limitations

## 11.1 What is a context window?

A context window is the maximum amount of information a model can process in a single request.

It is measured in tokens.

A token can represent a word, part of a word, punctuation, or another text unit.

For example, consider a conversation:

```text
Turn 1: User asks about React.
Turn 1: Assistant explains React.

Turn 2: User asks about components.
Turn 2: Assistant explains components.

Turn 3: User asks about props.
Turn 3: Assistant explains props.

...

Turn 100: User asks another question.
```

As the conversation grows, the amount of information being carried forward can also grow.

Eventually, the application can approach the model's context window limit.

## 11.2 What contributes to context usage?

- Previous user messages.
- Previous assistant responses.
- System/developer instructions.
- Additional information supplied by the application.
- Model output and applicable reasoning tokens.

## 11.3 What happens when the context becomes too large?

A request can exceed the model's context window, potentially resulting in an error or truncated content.

This is why developers need to manage conversation history.

## 11.4 How do developers manage large conversations?

Common approaches include:

**1. Limit conversation history**

Keep only the most recent relevant messages.

**2. Summarization**

Summarize older conversation messages and retain the summary as context.

Example:

Instead of retaining 100 individual messages, maintain a summary:

```text
The user is learning React.js.

Topics already covered:
- Components
- Props
- State

The user prefers beginner-friendly explanations
with JavaScript examples.
```

**3. Compaction**

Compress conversation context while preserving useful information.

**4. Retrieval**

Retrieve only the information relevant to the current user query.

This concept will become particularly useful when learning Retrieval-Augmented Generation (RAG).

### Important

Using `previous_response_id` does not eliminate context window limitations.

Previous conversation context still consumes tokens, and chained input tokens are billed as input tokens.

More conversation history does not always mean better responses.

The objective is to provide relevant context rather than blindly providing everything.

---

# 12. Practical Testing Using Postman

After implementing the Express endpoint, test it using Postman.

Endpoint:

```text
POST http://localhost:3000/api/chat
```

## Request 1 – First interaction

```json
{
  "conversationId": "chat_001",
  "message": "My name is Alex."
}
```

Expected result: Assistant acknowledges Alex.

## Request 2 – Second interaction

```json
{
  "conversationId": "chat_001",
  "message": "I am learning React."
}
```

Expected result: Assistant acknowledges that Alex is learning React.

## Request 3 – Context verification

```json
{
  "conversationId": "chat_001",
  "message": "What technology am I learning?"
}
```

Expected result:

```text
You're learning React!
```

## Request 4 – Test conversation isolation

```json
{
  "conversationId": "chat_002",
  "message": "What is my name?"
}
```

Expected result: The assistant should not know Alex's name because `chat_002` is a separate conversation.

This verifies that different conversation IDs maintain independent contexts.

---

# 13. Important Production Considerations

Our implementation uses a JavaScript Map, which is suitable for learning and local development.

However, there are some limitations.

## 14.1 Map is stored in server memory

```javascript
const conversations = new Map();
```

The Map exists only while the Node.js process is running.

If the server restarts, the Map is cleared.

## 13.2 Use persistent storage in production

For a real application, we can store conversation IDs and their corresponding response IDs in a database or persistent session store.

Example conceptual structure:

| Conversation ID | User ID | Latest Response ID |
|---|---|---|
| chat_001 | user_001 | resp_104 |
| chat_002 | user_002 | resp_202 |

## 13.3 Conversation ownership

A conversation ID should be associated with an authenticated user.

We should verify that the requesting user is authorized to access that conversation.

Otherwise, one user might attempt to access another user's conversation.

## 13.4 Handle API errors

Only update the stored response ID after receiving a successful response.

```javascript
const response = await client.responses.create({
  model: process.env.OPENAI_MODEL,
  input: message
});

conversations.set(conversationId, response.id);
```

If the API request fails, the previous stored response ID should remain unchanged.

## 13.5 Handle concurrent requests

If multiple messages from the same conversation are processed simultaneously, they might both retrieve the same previous response ID.

This can create ordering and consistency problems.

Production applications should manage conversation-level request ordering or locking.

## 13.6 Response storage

Responses API response objects are stored by default for 30 days unless storage is disabled.

This is separate from how long we retain the response ID in our own application.

Review OpenAI's data controls and retention documentation before designing applications with specific privacy requirements.

---

# 14. Key Concepts – Quick Revision

| Concept | Explanation |
|---|---|
| Stateless API | Each independent request does not automatically contain previous conversation context. |
| Stateful application | Application maintains information across requests. |
| Multi-turn conversation | Multiple user-assistant interactions within a conversation. |
| Manual history | Backend stores and sends previous messages. |
| `previous_response_id` | References a previous response to continue its response chain. |
| Conversations API | Maintains conversation items through a persistent conversation object. |
| `instructions` | Defines how the model should behave. |
| `input` | Contains the current user input or supplied messages. |
| Context window | Maximum amount of information a model can process in a request. |
| Token | Unit used to measure text and other model input/output. |
| JavaScript Map | Stores key-value pairs. |
| Object spread | Copies an object's properties into another object. |
| Conditional spread | Includes object properties only when a condition is satisfied. |

---

# 15. Common Mistakes and Misconceptions

### 1. Thinking that the LLM automatically remembers previous API calls

Incorrect.

We must provide previous context through manual history or an API-supported conversation mechanism.

### 2. Thinking that `previous_response_id` stores the entire conversation in our backend

Incorrect.

Our Map stores only the latest response ID. OpenAI uses the referenced response chain.

### 3. Thinking that the Map creates a new entry for every request

Incorrect.

When we use the same conversation ID as the key, `Map.set()` updates its existing value.

### 4. Thinking that the previous response ID remains the same

Incorrect.

Every successful response produces a new response ID. We should update our stored reference.

### 5. Thinking that different users can share the same conversation ID

They should not share a conversation ID when they need independent conversation contexts.

### 6. Thinking that `previous_response_id` removes context window limitations

Incorrect.

Previous context still contributes to token usage.

### 7. Thinking that `...` creates a nested object

Incorrect.

Object spread copies the properties of an object into another object.

### 8. Forgetting to resend top-level instructions

When using `previous_response_id`, top-level `instructions` are not automatically carried forward. Provide them again on subsequent requests.

---

# 16. Interview Preparation

These are important questions to prepare after completing this module.

### Q1. Why doesn't an LLM automatically remember previous API requests?

Because independent API requests do not automatically share conversation context. The application must provide previous messages or use an API-supported conversation mechanism.

### Q2. What is the difference between stateless and stateful applications?

A stateless API request does not automatically retain previous request information. A stateful application maintains relevant information between requests.

### Q3. How do you implement conversation history in an LLM-powered application?

We can maintain an array of user and assistant messages in our backend and pass the relevant history with each new API request.

Alternatively, we can use `previous_response_id` or the Conversations API.

### Q4. What is `previous_response_id`?

It is a parameter in the Responses API that references a previous response, allowing us to continue a conversation without manually resending the entire previous message history.

### Q5. What is the difference between manual history and `previous_response_id`?

Manual history stores actual user and assistant messages in our backend and sends them to OpenAI.

With `previous_response_id`, our backend stores the latest response ID and uses it to reference the previous response chain.

### Q6. Why do we use a Map in our implementation?

We use a Map to associate each conversation ID with its latest OpenAI response ID.

This allows multiple conversations to maintain independent response chains.

### Q7. What happens when a new conversation starts?

The Map does not contain the supplied conversation ID.

Therefore, `Map.get()` returns `undefined`, and the first API request is sent without `previous_response_id`.

After receiving a response, we store its ID in the Map.

### Q8. What happens when the same conversation ID is used again?

The Map returns the previously stored response ID. We pass it as `previous_response_id` and update the Map with the new response ID after receiving the next response.

### Q9. What is a context window?

It is the maximum amount of information a model can process in a request, measured in tokens.

### Q10. How do you manage large conversation histories?

We can limit history, summarize older interactions, compact context, or retrieve only relevant information.

### Q11. What is the purpose of system/developer instructions?

They define how the model should behave, whereas user input contains the actual request.

### Q12. Why do we use conditional object spreading?

It allows us to conditionally add properties to an object.

For example:

```javascript
...(previousResponseId && {
  previous_response_id: previousResponseId
})
```

The object is included only when the previous response ID exists.

---

# 17. Day 6 Completion Checklist

Before moving to the next learning module, ensure that you can:

- [ ] Explain stateless API calls.
- [ ] Explain the difference between stateless APIs and stateful applications.
- [ ] Understand multi-turn conversations.
- [ ] Explain manual conversation history.
- [ ] Implement manual history using an array of messages.
- [ ] Understand how `previous_response_id` works.
- [ ] Implement conversation chaining using response IDs.
- [ ] Understand the purpose of the Conversations API.
- [ ] Explain the difference between manual history and response ID management.
- [ ] Understand system instructions and user input.
- [ ] Understand JavaScript Map and its key-value structure.
- [ ] Trace Map values across multiple API requests.
- [ ] Understand conditional object spreading.
- [ ] Explain context windows and token limitations.
- [ ] Build and test a stateful chatbot using Express and the Responses API.
- [ ] Understand the production limitations of in-memory conversation storage.

---

# 18. Connection to Upcoming GenAI Topics

Conversation history is a fundamental building block for more advanced AI applications.

It will become particularly useful when learning:

### Retrieval-Augmented Generation (RAG)

RAG allows an LLM application to retrieve relevant information from external sources and provide it as context to the model.

Conversation history and retrieved information can work together to produce context-aware answers.

### Agentic AI

Agents can maintain task context, interact with tools, and execute multi-step workflows.

Conversation state helps an agent understand what has already happened and what it needs to do next.

### MCP (Model Context Protocol)

MCP provides a standardized way for AI applications to connect with external tools and data sources.

It will complement the conversation and application architecture learned here.

---

# Final Takeaway

The central concept of Day 6 is that **conversation memory is an application-level responsibility, not automatic permanent memory inside an LLM.**

We learned three ways to manage conversation context:

1. Manual history management – Our backend stores and sends the conversation messages.
2. `previous_response_id` – Our backend stores a response reference, and OpenAI continues the response chain.
3. Conversations API – We use a persistent conversation object to maintain conversation items.

We also implemented a working Express endpoint that maintains multiple independent conversations using a JavaScript Map.

The most important execution sequence to remember is:

```text
Receive user message
        |
        v
Retrieve previous response ID
        |
        v
Call OpenAI Responses API
        |
        v
Receive new response ID
        |
        v
Update conversation Map
        |
        v
Return assistant response
```

**End of Phase 2 – Day 6: Conversation History.**