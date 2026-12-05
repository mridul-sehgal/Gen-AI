# Phase 3 – Week 3: Connecting Node.js with an LLM API

## Overview

This week focuses on understanding how a Node.js application communicates with a Large Language Model (LLM) through an API.

The objective is to learn how to authenticate with an AI provider, construct API requests, select models, receive generated responses, and handle errors.

For practical implementation, we use:

- **Programming language:** JavaScript
- **Runtime:** Node.js
- **SDK:** OpenAI Node.js SDK
- **API provider:** Groq
- **Model:** `openai/gpt-oss-20b`
- **API interface:** Responses API

We use Groq instead of OpenAI for practical exercises because Groq provides a free developer tier with usage limits. This allows us to learn API integration without requiring paid OpenAI API access.

> Important: The OpenAI SDK and OpenAI API are two different things. We use the OpenAI SDK as a client library to communicate with Groq's OpenAI-compatible API.

---

# 1. Learning Objectives

By the end of this week, I should understand:

1. API keys and authentication.
2. API request and response structures.
3. Model selection.
4. Basic SDK usage.
5. API error handling.

**Practical objective:** Build a small Node.js application that accepts a user prompt, sends it to an LLM through an API, and displays the generated response.

---

# 2. Understanding API Keys and Authentication

## 2.1 What is an API?

API stands for Application Programming Interface.

An API allows two software applications to communicate with each other and exchange information.

For example, imagine building a React application that needs to retrieve user information.

The frontend sends a request to the backend API, and the backend returns the requested information.

The same concept applies when communicating with an LLM.

Instead of calling our own backend, we send a request to an external AI provider such as OpenAI or Groq.

The provider processes our request using an LLM and returns the generated response.

## 2.2 What is an API key?

An API key is a credential used to authenticate an application when accessing an API.

When our Node.js application sends a request to an AI provider, the provider needs to verify that the request is authorised.

The API key helps identify and authenticate the application.

Think of an API key as a password that allows your application to access a particular service.

### Basic communication flow

```text
Node.js Application
        |
        | API Request + API Key
        |
        v
    AI Provider
        |
        | Authentication
        |
        v
   LLM Processing
        |
        | Generated Response
        |
        v
Node.js Application
```

## 2.3 Generating an API key

For this project, we use Groq.

Steps:

1. Visit https://console.groq.com/
2. Create an account.
3. Navigate to API Keys.
4. Generate a new API key.
5. Copy and securely store the key.

Groq provides a free usage tier subject to its published limits and policies.

## 2.4 What are environment variables?

Environment variables are values stored outside the application's source code that can be accessed while the application is running.

Instead of writing an API key directly inside a JavaScript file, we store it as an environment variable.

For example:

```text
GROQ_API_KEY=your_api_key
```

Node.js can access this value using:

```javascript
process.env.GROQ_API_KEY
```

Here:

- `process.env` provides access to environment variables.
- `GROQ_API_KEY` is the name of our environment variable.
- The value contains the actual API key.

### Setting environment variables on Windows

For the current PowerShell session:

```powershell
$env:GROQ_API_KEY="your_api_key"
```

To persist the variable for future terminal sessions:

```powershell
setx GROQ_API_KEY "your_api_key"
```

After using `setx`, open a new terminal.

### Why shouldn't we hardcode API keys?

Consider this:

```javascript
const client = new OpenAI({
  apiKey: "my-secret-api-key"
});
```

This is unsafe because the key becomes part of the source code.

If the project is uploaded to GitHub, someone could obtain the API key and use it.

Instead:

```javascript
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY
});
```

The application reads the key from the environment without exposing it in the source code.

**Important security practices:**

- Never commit API keys to GitHub.
- Never expose API keys in frontend React applications.
- Keep credentials in environment variables or secure secret-management systems.
- If using a `.env` file, add it to `.gitignore`.
- If a key is accidentally exposed, revoke it and generate a new one.

---

# 3. Understanding API Request and Response Structures

This is one of the most important concepts in GenAI application development.

## 3.1 What is an API request?

An API request is a message sent by one application to another application or service to perform an operation.

In our case, the Node.js application sends a prompt to the AI provider.

The provider processes the request using the selected LLM and returns a response.

The basic communication cycle is:

1. Our application prepares a request.
2. The request is sent to the AI provider.
3. The provider processes the request.
4. The LLM generates a response.
5. The provider returns the response to our application.
6. Our application extracts and displays the generated text.

## 3.2 Understanding the request structure

Consider the following example:

```javascript
const response = await client.responses.create({
  model: "openai/gpt-oss-20b",
  input: "Explain what RAG is."
});
```

Let's understand each component.

| Component | Explanation |
|---|---|
| `client` | Instance of the OpenAI SDK configured to communicate with Groq |
| `responses.create()` | SDK method that sends a request through the Responses API |
| `model` | Identifies which LLM should process the request |
| `input` | Contains the prompt or information sent to the model |
| `response` | Stores the response object returned by the API |

### Why do we use `await`?

API communication involves sending a request over the internet and waiting for an external service to process it.

This operation is asynchronous.

Using `await` allows JavaScript to wait for the API operation to complete before executing the next statement.

Without awaiting the operation, we would receive a Promise rather than the completed response object.

## 3.3 Understanding the response structure

When the API successfully processes our request, it returns a response object.

For our basic application, we primarily need the generated text.

Using the Responses API:

```javascript
console.log(response.output_text);
```

Here:

- `response` contains the complete API response.
- `output_text` provides the generated text.

For example, if we send:

```text
Explain what an API is in simple terms.
```

The model might generate:

```text
An API is a way for two software applications
to communicate and exchange information.
```

Our application extracts this text and displays it in the terminal.

---

# 4. Understanding Model Selection

## 4.1 What is model selection?

An LLM provider may offer multiple models with different capabilities and characteristics.

The `model` property in an API request determines which model processes the input.

Example:

```javascript
const response = await client.responses.create({
  model: "openai/gpt-oss-20b",
  input: "Explain RAG."
});
```

Here, `openai/gpt-oss-20b` is the model identifier used by Groq.

We do not need to train a model or change its underlying parameters to select another model.

We simply specify the desired model in the API request.

## 4.2 Why are there different models?

Models can differ in:

- Reasoning capabilities.
- Response speed.
- Input and output token limits.
- Context window size.
- Multimodal capabilities.
- Pricing and availability.

The model should be selected according to the application's requirements.

| Application requirement | What to consider |
|---|---|
| Simple text classification | Speed and cost |
| Complex reasoning | Reasoning capabilities |
| Document summarisation | Context window and output quality |
| Image understanding | Vision capabilities |
| Large conversational context | Context window size |

## 4.3 Model selection considerations

Before selecting a model, consider:

1. Does the model support the task?
2. What is its context window?
3. What are its input and output limits?
4. What is its response speed?
5. What are its usage limits and costs?
6. Is it available through the provider's API?

**Reference:** https://console.groq.com/docs/models

---

# 5. Understanding SDKs

## 5.1 What is an SDK?

SDK stands for Software Development Kit.

An SDK is a collection of libraries, methods and utilities that makes it easier for developers to communicate with a particular service.

Without an SDK, we could communicate with an API directly using HTTP requests, headers and JSON payloads.

An SDK simplifies this process by providing ready-made methods.

For example, instead of manually constructing an HTTP request, we can write:

```javascript
const response = await client.responses.create({
  model: "openai/gpt-oss-20b",
  input: "Explain RAG."
});
```

The SDK handles much of the underlying HTTP communication.

## 5.2 Why are we using the OpenAI SDK with Groq?

Groq supports OpenAI-compatible API interfaces.

This means we can configure the OpenAI SDK to communicate with Groq instead of the OpenAI API.

The SDK remains the same, but we change the API key and endpoint.

This is particularly useful because we can learn the OpenAI SDK interface without requiring paid OpenAI API access.

## 5.3 Initialising the OpenAI SDK with Groq

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});
```

Understanding the configuration:

| Property | Explanation |
|---|---|
| `OpenAI` | Imported SDK class |
| `new OpenAI()` | Creates an SDK client instance |
| `apiKey` | Supplies the Groq API key |
| `baseURL` | Changes the API endpoint from OpenAI to Groq |

The important point is that the OpenAI SDK is acting as the client library. Groq is processing the actual request.

---

# 6. Understanding Different API Methods

During this week's implementation, we encountered two different methods:

1. `client.responses.create()`
2. `client.chat.completions.create()`

Both can be used to generate responses from an LLM, but they belong to different API interfaces.

## 6.1 Responses API

Example:

```javascript
const response = await client.responses.create({
  model: "openai/gpt-oss-20b",
  input: "Explain RAG."
});

console.log(response.output_text);
```

Important components:

- `responses.create()` sends a request through the Responses API.
- `model` specifies the model.
- `input` contains the prompt.
- `output_text` extracts the generated text.

## 6.2 Chat Completions API

Example:

```javascript
const response = await client.chat.completions.create({
  model: "openai/gpt-oss-20b",
  messages: [
    {
      role: "user",
      content: "Explain RAG."
    }
  ]
});

console.log(response.choices[0].message.content);
```

Unlike the Responses API, Chat Completions uses a `messages` array.

Each message contains:

- `role`: Identifies who is sending the message.
- `content`: Contains the actual message.

The response is extracted using:

```javascript
response.choices[0].message.content
```

## 6.3 Comparison

| Feature | Responses API | Chat Completions API |
|---|---|---|
| SDK method | `responses.create()` | `chat.completions.create()` |
| Input property | `input` | `messages` |
| Response extraction | `output_text` | `choices[0].message.content` |
| Supports system instructions | Yes | Yes |
| Provider | OpenAI and compatible providers | OpenAI and compatible providers |

### Which method should I use?

For our current practical implementation, we standardise on the Responses API.

Groq currently supports this API, although its implementation is documented as beta.

Chat Completions is another important interface and is worth understanding because it is widely supported by different providers.

**Important distinction:** The API key does not determine which method we use. The provider's supported API interface and endpoint determine which methods are available.

---

# 7. Understanding JavaScript File Extensions

During implementation, we also discussed why we initially used `.mjs` instead of `.js` or `.ts`.

## 7.1 Difference between file extensions

| Extension | Meaning | Purpose |
|---|---|---|
| `.js` | JavaScript | Standard JavaScript file |
| `.mjs` | JavaScript Module | Explicitly identifies an ES Module |
| `.ts` | TypeScript | JavaScript with static typing |

## 7.2 CommonJS vs ES Modules

Node.js supports two module systems.

**CommonJS:**

```javascript
const OpenAI = require("openai");
```

**ES Modules:**

```javascript
import OpenAI from "openai";
```

We use ES Modules in our project.

A `.mjs` extension explicitly tells Node.js to treat the file as an ES Module.

However, we can also use a regular `.js` file with ES Modules by configuring `package.json`.

## 7.3 Our preferred approach

We will use regular `.js` files with ES Modules.

Our `package.json`:

```json
{
  "name": "genai-api-practice",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node index.js"
  }
}
```

The `"type": "module"` setting tells Node.js to interpret `.js` files using ES Module syntax.

We use JavaScript instead of TypeScript because our current learning objective is API integration, not TypeScript.

---

# 8. Handling API Errors

API requests do not always succeed.

Several things can go wrong while communicating with an external service.

For example:

- Invalid API key.
- Missing authentication.
- Insufficient quota.
- Rate limits.
- Invalid request parameters.
- Invalid model name.
- Network failures.
- Server-side errors.

## 8.1 Common API errors

| Error | Meaning |
|---|---|
| 400 – Bad Request | Invalid request parameters or request structure |
| 401 – Unauthorized | Missing or invalid API key |
| 403 – Forbidden | Access to the requested resource is not permitted |
| 404 – Not Found | Requested resource or endpoint does not exist |
| 429 – Too Many Requests | Rate limit or quota restriction |
| 500 – Internal Server Error | Server-side failure |
| 503 – Service Unavailable | Service is temporarily unavailable |

The exact error message and status depend on the provider.

## 8.2 Why do we use try...catch?

JavaScript provides `try...catch` to handle errors during execution.

Basic structure:

```javascript
try {
  // Code that might fail

} catch (error) {
  // Handle the error
}
```

When an API request fails, execution moves to the `catch` block.

This prevents an unhandled error from terminating our application unexpectedly.

## 8.3 Handling API errors in our application

```javascript
try {
  const response = await client.responses.create({
    model: "openai/gpt-oss-20b",
    input: "Explain APIs."
  });

  console.log(response.output_text);

} catch (error) {
  console.error("API Request Failed:", error.message);

  if (error.status) {
    console.error("HTTP Status:", error.status);
  }
}
```

We can also inspect the error status to handle different failures differently.

For example:

```javascript
catch (error) {

  if (error.status === 401) {
    console.log("Invalid API key.");

  } else if (error.status === 429) {
    console.log("Rate limit or quota exceeded.");

  } else if (error.status >= 500) {
    console.log("The API provider encountered an error.");

  } else {
    console.log("Request failed:", error.message);
  }

}
```

### Important takeaway

Never assume that an API request will always succeed.

Always consider authentication failures, invalid requests, network problems and provider-side errors.

For more advanced applications, we can later introduce retries, exponential backoff, logging and monitoring.

Reference: https://developers.openai.com/api/docs/guides/error-codes

---

# 9. Practical Implementation – Build a Node.js Application Using Groq

Now let's combine all five learning objectives into one application.

## 9.1 Project requirements

We will create a Node.js application that:

1. Accepts a prompt from the user.
2. Sends the prompt to Groq through the OpenAI SDK.
3. Uses a selected LLM.
4. Receives the generated response.
5. Displays the response in the terminal.
6. Handles API errors.

## 9.2 Project structure

```text
genai-api-practice/
│
├── node_modules/
│
├── package.json
├── package-lock.json
│
├── .gitignore
│
└── index.js
```

## 9.3 Step 1 – Initialise the project

Create the project folder:

```bash
mkdir genai-api-practice
cd genai-api-practice
```

Initialise Node.js:

```bash
npm init -y
```

## 9.4 Step 2 – Configure package.json

Add the following configuration:

```json
{
  "name": "genai-api-practice",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node index.js"
  }
}
```

The `"type": "module"` property enables ES Module syntax in our JavaScript files.

## 9.5 Step 3 – Install the OpenAI SDK

```bash
npm install openai
```

This installs the OpenAI SDK.

We use it as the client library to communicate with Groq.

## 9.6 Step 4 – Configure environment variables

Set the Groq API key in PowerShell:

```powershell
$env:GROQ_API_KEY="your_api_key"
```

For a persistent environment variable:

```powershell
setx GROQ_API_KEY "your_api_key"
```

Add the following to `.gitignore`:

```text
node_modules/
.env
```

## 9.7 Step 5 – Implement the application

Create `index.js`.

```javascript
import OpenAI from "openai";
import readline from "node:readline/promises";
import {
  stdin as input,
  stdout as output
} from "node:process";

// Initialise Groq using the OpenAI SDK
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

// Create terminal input interface
const rl = readline.createInterface({
  input,
  output
});

async function askAI() {

  try {

    // Accept prompt from the user
    const userPrompt = await rl.question(
      "Enter your prompt: "
    );

    // Validate user input
    if (!userPrompt.trim()) {
      console.log("Please enter a valid prompt.");
      return;
    }

    // Send request to Groq
    const response = await client.responses.create({

      model: "openai/gpt-oss-20b",

      input: userPrompt

    });

    // Extract and display AI response
    console.log("\nAI Response:");
    console.log(response.output_text);

  } catch (error) {

    console.error(
      "\nAPI Request Failed:",
      error.message
    );

    if (error.status) {
      console.error("HTTP Status:", error.status);
    }

  } finally {

    rl.close();

  }

}

askAI();
```

## 9.8 Step 6 – Run the application

Execute:

```bash
npm start
```

The terminal will display:

```text
Enter your prompt:
```

Enter:

```text
Explain RAG in simple terms with an example.
```

The application sends your prompt to Groq and prints the generated response.

### Expected application flow

```text
User enters a prompt
        |
        v
Node.js receives the input
        |
        v
OpenAI SDK constructs the request
        |
        v
Groq API receives the request
        |
        v
Selected LLM processes the prompt
        |
        v
API returns the response object
        |
        v
Node.js extracts output_text
        |
        v
Response displayed in terminal
```

---

# 10. Understanding the Final Architecture

The application we built follows this architecture:

```text
             USER
               |
               v
       NODE.JS APPLICATION
               |
               v
          OPENAI SDK
               |
               v
            GROQ API
               |
               v
          SELECTED LLM
               |
               v
        GENERATED RESPONSE
               |
               v
          NODE.JS APP
               |
               v
        TERMINAL OUTPUT
```

### Responsibilities of each component

| Component | Responsibility |
|---|---|
| User | Provides the prompt |
| Node.js | Runs the application and manages input/output |
| OpenAI SDK | Simplifies API communication |
| Groq API | Receives and processes API requests |
| LLM | Generates the response |
| Node.js | Extracts and displays the generated text |

An important architectural concept is that the LLM does not directly communicate with our terminal or frontend.

Our application is responsible for sending requests and handling responses.

This separation becomes particularly important when we build backend APIs and AI-powered applications.

---

# 11. Practical Exercises

After completing the basic application, experiment with the following scenarios.

| Exercise | Modification | Learning outcome |
|---|---|---|
| 1 | Change the prompt | Understand how input affects generated output |
| 2 | Try a different available model | Understand model selection |
| 3 | Use an invalid API key | Understand authentication errors |
| 4 | Use an invalid model ID | Understand request validation |
| 5 | Send a longer prompt | Understand different input sizes |
| 6 | Temporarily disconnect the internet | Understand network failures |
| 7 | Compare Responses API and Chat Completions API | Understand different API interfaces |

### Alternative Chat Completions implementation

To experiment with the second API interface, replace the request section with:

```javascript
const response = await client.chat.completions.create({

  model: "openai/gpt-oss-20b",

  messages: [
    {
      role: "user",
      content: userPrompt
    }
  ]

});

console.log(response.choices[0].message.content);
```

Notice that the client configuration remains unchanged.

Only the API method, request structure and response extraction change.

---

# 12. Important Concepts to Remember

| Concept | Key takeaway |
|---|---|
| API | Allows applications to communicate with external services |
| API key | Authenticates and authorises API access |
| Environment variable | Stores configuration outside source code |
| SDK | Simplifies communication with an API |
| API endpoint | The URL where an API request is sent |
| Base URL | The root URL used by the SDK to construct API requests |
| Model | Specifies which LLM processes the input |
| Request | Information sent to the API |
| Response | Information returned by the API |
| `async/await` | Handles asynchronous API operations |
| `try...catch` | Handles errors during execution |
| Responses API | Uses `input` and provides `output_text` |
| Chat Completions API | Uses `messages` and returns generated text through `choices` |

## Important distinction: SDK vs API provider

These concepts should not be confused.

**SDK:** The library our application uses to communicate with the API.

**API provider:** The service that receives our request and provides access to the LLM.

In our implementation:

- SDK = OpenAI Node.js SDK.
- Provider = Groq.
- Model = `openai/gpt-oss-20b`.

Changing the API provider does not necessarily require changing the SDK or application logic, provided the new provider supports the same API interface and features.

---

# 13. Connection to Future GenAI Topics

The architecture we learned this week is the foundation for more advanced GenAI development.

### RAG – Retrieval-Augmented Generation

Currently, our application sends the user's prompt directly to an LLM.

With RAG, we introduce an additional retrieval step.

```text
User Query
    |
    v
Retrieve Relevant Information
    |
    v
Prepare Context
    |
    v
Send Context + Query to LLM
    |
    v
Generated Response
```

### Agentic AI

Currently, our application sends a prompt and receives a response.

An AI agent can go further by deciding which tools or actions are needed to accomplish a task.

```text
User Request
    |
    v
LLM / Agent
    |
    v
Decide Next Action
    |
    v
Execute Tool
    |
    v
Observe Result
    |
    v
Generate Final Response
```

### MCP – Model Context Protocol

MCP provides a standardised way for AI applications to connect with external tools and data sources.

For example, an AI application could connect to:

- GitHub.
- Databases.
- External APIs.
- File systems.
- Other business applications.

These advanced concepts build upon the basic API communication we learned this week.

---

# 14. Week 3 Completion Checklist

Use this checklist to assess whether the learning objectives have been achieved.

## Concepts

- [ ] I understand what an API is.
- [ ] I understand API keys and authentication.
- [ ] I understand why API keys should not be hardcoded.
- [ ] I understand environment variables.
- [ ] I understand API request and response structures.
- [ ] I understand the purpose of the model parameter.
- [ ] I understand what an SDK is.
- [ ] I understand how the OpenAI SDK can communicate with Groq.
- [ ] I understand Responses API vs Chat Completions API.
- [ ] I understand asynchronous API calls.
- [ ] I understand API error handling.

## Practical implementation

- [ ] I created a Node.js project.
- [ ] I installed the OpenAI SDK.
- [ ] I configured the Groq API key.
- [ ] I initialised the SDK client.
- [ ] I accepted user input through the terminal.
- [ ] I sent a prompt to the model.
- [ ] I extracted and displayed the generated response.
- [ ] I implemented try...catch error handling.
- [ ] I tested invalid authentication.
- [ ] I tested an invalid model name.
- [ ] I successfully executed the application independently.

---

# 15. Official Learning Resources

The following documentation should be used as references when revisiting this week's concepts.

| Topic | Resource |
|---|---|
| Original OpenAI API Quickstart | https://developers.openai.com/api/docs/quickstart |
| OpenAI API error codes | https://developers.openai.com/api/docs/guides/error-codes |
| OpenAI models | https://developers.openai.com/api/docs/models |
| Groq Quickstart | https://console.groq.com/docs/quickstart |
| Groq OpenAI compatibility | https://console.groq.com/docs/openai |
| Groq Responses API | https://console.groq.com/docs/responses-api |
| Groq API reference | https://console.groq.com/docs/api-reference |
| Groq model catalogue | https://console.groq.com/docs/models |
| Groq rate limits | https://console.groq.com/docs/rate-limits |
| Node.js documentation | https://nodejs.org/docs/latest/api/ |

---

# Final Summary

This week established the foundation for integrating LLMs into JavaScript applications.

The most important thing learned is that an LLM-powered application communicates with an external AI service through structured API requests and responses.

We learned how to:

1. Authenticate an application using API keys.
2. Secure credentials using environment variables.
3. Select a model through the API request.
4. Use an SDK to simplify API communication.
5. Send user prompts to an LLM.
6. Extract generated responses.
7. Handle API errors gracefully.
8. Understand the differences between API interfaces.

**Final learning outcome:**

I can now build a basic Node.js application that accepts user input, communicates with an LLM through an API, and displays the generated response.

This is the foundation for the more advanced concepts that follow in the GenAI roadmap, including conversation history, RAG, LangChain, agentic AI and MCP.

---

*End of Phase 3 – Week 3 Learning Notes.*