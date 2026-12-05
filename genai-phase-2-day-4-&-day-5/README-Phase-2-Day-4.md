# Phase 2 — Day 4: Building a Backend API for an LLM

## 1. Learning Objectives

**Main Objective:** Build a backend API using Node.js and Express that accepts user messages, communicates with an LLM through the OpenAI API, and returns the generated response to the client.

### Topics to Learn

- Express routes.
- HTTP request bodies and response objects.
- Environment variables.
- Calling an LLM from a backend.
- Integrating the OpenAI SDK with an Express application.
- Understanding the flow of data between a frontend, backend, and LLM.

### Practical Exercise

Create a `POST /api/chat` endpoint that:

1. Accepts a user message from the client.
2. Extracts and validates the message.
3. Sends the message to an LLM through the OpenAI API.
4. Receives the generated response.
5. Returns the response to the client in JSON format.

---

# 2. Understanding Backend APIs in GenAI Applications

Before implementing the API, it is important to understand why a backend is required when building an LLM-powered application.

Consider a chatbot application where a user enters a question and expects an AI-generated answer.

There are two possible approaches.

### Approach 1: Calling the LLM directly from the frontend

```text
Frontend (React)
       |
       |
       v
   OpenAI API
       |
       v
  AI-generated response
```

This approach is not recommended for applications containing private API credentials.

**Problem:** If the OpenAI API key is placed in frontend code, it can potentially be exposed to users through browser developer tools, network requests, or bundled application files.

Anyone obtaining the key could potentially use it to make API requests using your credentials.

### Approach 2: Calling the LLM through a backend

```text
Frontend (React)
       |
       | HTTP Request
       v
Backend (Node.js + Express)
       |
       | 1. Receive user message
       | 2. Validate user input
       | 3. Prepare instructions
       | 4. Call OpenAI API
       |
       v
OpenAI API (LLM)
       |
       | Generated response
       v
Backend (Express)
       |
       | HTTP Response
       v
Frontend (React)
```

This is the recommended architecture for our practical exercise.

The backend acts as an intermediary between the frontend and the LLM.

It provides a place to:

- Securely store API credentials.
- Validate incoming requests.
- Prepare system instructions and prompts.
- Apply application-specific business logic.
- Handle errors from external APIs.
- Connect databases and other backend services.
- Implement advanced GenAI capabilities such as RAG and AI agents.

**Important Concept:**

The LLM generates the response, but the backend controls how the application communicates with the LLM.

---

# 3. Mapping Learning Objectives to Official Documentation

The primary reference for this learning day is:

**OpenAI Developer Quickstart**

https://developers.openai.com/api/docs/quickstart

The Quickstart focuses on setting up the OpenAI API and making API calls. It does not teach Express or general backend development.

Therefore, the learning objectives are divided between the official OpenAI documentation and our practical implementation.

| Learning Objective | Relevant Resource | What to Understand |
|---|---|---|
| Express routes | Practical implementation | `app.get()` and `app.post()` |
| Request bodies | Practical implementation | `express.json()` and `req.body` |
| Response objects | Practical implementation | `res.json()` and `res.status()` |
| Environment variables | OpenAI Quickstart | API key configuration and environment variables |
| OpenAI SDK installation | OpenAI Quickstart | Installing the `openai` npm package |
| Calling the LLM | OpenAI Quickstart | `client.responses.create()` |
| Extracting the response | OpenAI Quickstart | `response.output_text` |

### Sections to Read in the OpenAI Quickstart

**1. Create and export an API key**

Understand:
- How to generate an OpenAI API key.
- Why API keys should be stored securely.
- How environment variables are used to store credentials.
- How the OpenAI SDK accesses the API key.

**2. Install the OpenAI SDK and Run an API Call**

Focus on the JavaScript/TypeScript example.

Understand:
- Installing the `openai` package.
- Importing the OpenAI SDK.
- Initializing the OpenAI client.
- Calling `client.responses.create()`.
- Extracting the generated text using `response.output_text`.

You do not need to read the entire Quickstart for this learning day.

---

# 4. Understanding Express and Backend Fundamentals

## 4.1 What is Express?

Express is a lightweight web framework built on top of Node.js.

Node.js allows JavaScript to run outside the browser, including on servers.

Express simplifies backend development by providing functionality to:

- Create HTTP servers.
- Define API endpoints.
- Handle incoming HTTP requests.
- Process request data.
- Send HTTP responses.
- Implement middleware.

Instead of manually handling incoming HTTP requests using Node.js's built-in HTTP module, Express provides a simpler interface.

Example:

```javascript
import express from "express";

const app = express();

app.listen(3000);
```

This creates an Express application and starts a server on port 3000.

## 4.2 Understanding HTTP Methods

An API endpoint is an address through which a client communicates with a backend.

HTTP methods define the type of operation being performed.

Common HTTP methods:

| Method | Purpose | Example |
|---|---|---|
| GET | Retrieve information | Fetch user details |
| POST | Submit data or initiate an operation | Send a chat message |
| PUT | Replace an existing resource | Update user details |
| PATCH | Partially update a resource | Update a user's email |
| DELETE | Delete a resource | Delete a user account |

For our application, we use POST because the frontend submits a message that the backend needs to process.

## 4.3 Understanding Express Routes

A route defines how the backend responds when a client sends a request to a particular endpoint.

Example:

```javascript
app.post("/api/chat", (req, res) => {

    // Handle the incoming request

});
```

Understanding each component:

| Component | Meaning |
|---|---|
| `app` | Express application instance |
| `post` | HTTP method |
| `/api/chat` | API endpoint |
| `req` | Incoming request object |
| `res` | Outgoing response object |

The route essentially tells Express:

"When a client sends a POST request to `/api/chat`, execute this function."

## 4.4 Understanding Request Bodies

A request body contains the data submitted by the client to the backend.

For example, the frontend might send:

```json
{
    "message": "Explain what an LLM is"
}
```

This JSON object is the request body.

Express provides access to the request body through:

```javascript
req.body
```

To process incoming JSON requests, we need middleware:

```javascript
app.use(express.json());
```

### What is Middleware?

Middleware is a function that executes during the request-response lifecycle.

It can inspect, process, or modify incoming requests before they reach the route handler.

`express.json()` is built-in Express middleware that parses incoming JSON request bodies and makes the parsed data available through `req.body`.

Without this middleware, Express will not automatically parse JSON request bodies.

### Extracting the User Message

```javascript
const message = req.body.message;
```

Here:

- `req.body` accesses the incoming JSON object.
- `.message` accesses its `message` property.
- The extracted value is stored in the `message` variable.

## 4.5 Understanding Response Objects

After processing the request, the backend needs to send a response to the client.

Express provides the `res` object for this purpose.

Example:

```javascript
res.json({
    reply: "An LLM is a large language model."
});
```

This sends a JSON response to the client.

### Important Response Methods

**1. `res.json()`**

Sends a JSON response.

```javascript
res.json({
    message: "Request successful"
});
```

**2. `res.status()`**

Sets the HTTP status code.

```javascript
res.status(400).json({
    error: "Message is required"
});
```

The status code communicates the result of the request.

Common HTTP status codes:

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource successfully created |
| 400 | Invalid request |
| 401 | Authentication required or invalid credentials |
| 403 | Access forbidden |
| 404 | Resource or endpoint not found |
| 429 | Too many requests |
| 500 | Internal server error |

**Important:** `res.status()` sets the status code, while `res.json()` sends the response body.

They are commonly chained together.

---

# 5. Understanding Environment Variables

Environment variables allow applications to access configuration values without hardcoding them directly into the source code.

Examples include:

- API keys.
- Database connection strings.
- Server ports.
- Environment-specific configurations.
- External service credentials.

## 5.1 Why Are Environment Variables Important?

Consider this example:

```javascript
const client = new OpenAI({
    apiKey: "sk-your-secret-api-key"
});
```

This is not recommended because the API key is directly embedded in the source code.

If the code is pushed to GitHub, the key could accidentally become public.

Instead, credentials should be stored separately from application code.

## 5.2 Creating a `.env` File

Create a file named `.env` in the project root.

```env
OPENAI_API_KEY=your_actual_openai_api_key
OPENAI_MODEL=gpt-6.2-astra
PORT=3000
```

Replace the API key placeholder with your actual key.

The model shown here is the model used in the official Quickstart at the time of writing. You can change it to another model supported by your API account.

## 5.3 Installing dotenv

Install the `dotenv` package:

```bash
npm install dotenv
```

Import it into the application:

```javascript
import dotenv from "dotenv";

dotenv.config();
```

This loads the variables from `.env` into the Node.js environment.

Now they can be accessed through:

```javascript
process.env.OPENAI_API_KEY
```

For example:

```javascript
const apiKey = process.env.OPENAI_API_KEY;
```

## 5.4 Why Use `.gitignore`?

The `.gitignore` file specifies files and folders that Git should not track.

Add:

```gitignore
node_modules/
.env
```

This prevents the local dependency directory and environment file from being committed to Git.

**Security Rule:** Never push API keys or other private credentials to GitHub.

The OpenAI SDK can automatically read `OPENAI_API_KEY` from the environment, so explicitly passing it to the client is optional when the variable is available.

---

# 6. Understanding the OpenAI SDK

The official OpenAI Quickstart demonstrates how to communicate with OpenAI models using the JavaScript SDK.

Documentation:

https://developers.openai.com/api/docs/quickstart

## 6.1 Installing the OpenAI SDK

Install the package:

```bash
npm install openai
```

Import the SDK:

```javascript
import OpenAI from "openai";
```

## 6.2 Initializing the OpenAI Client

```javascript
const client = new OpenAI();
```

This initializes an OpenAI client.

The SDK automatically reads the API key from the `OPENAI_API_KEY` environment variable.

Alternatively, the API key can be passed explicitly:

```javascript
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});
```

Both approaches are valid.

## 6.3 Making an LLM API Call

The Responses API is used to send input to a model and receive its generated response.

Example:

```javascript
const response = await client.responses.create({

    model: "gpt-6.2-astra",

    input: "Explain what an LLM is in simple terms"

});
```

Understanding the properties:

| Property | Purpose |
|---|---|
| `client` | Initialized OpenAI client |
| `responses.create()` | Creates a response using the Responses API |
| `model` | Specifies which LLM should process the input |
| `input` | Contains the content sent to the model |
| `response` | Stores the API response |

The `await` keyword is used because the API request is asynchronous.

The backend waits for the API operation to complete before accessing the result.

## 6.4 Extracting the Generated Response

```javascript
console.log(response.output_text);
```

`response.output_text` provides a convenient way to access the generated text from the Responses API response.

Example:

```javascript
const aiReply = response.output_text;
```

We can then send this text to the frontend using Express.

---

# 7. Understanding Asynchronous JavaScript

Calling an external API takes time.

The backend must wait for the OpenAI API to process the request and return the generated response.

This is where JavaScript's asynchronous programming model becomes important.

## 7.1 What is `async`?

The `async` keyword allows a function to use `await` and makes the function return a Promise.

Example:

```javascript
async function getResponse() {

    // Asynchronous operations

}
```

## 7.2 What is `await`?

The `await` keyword pauses the execution of the current async function until the Promise settles.

Example:

```javascript
const response = await client.responses.create({

    model: "gpt-6.2-astra",

    input: "Explain RAG"

});
```

The function waits for the OpenAI API request to complete before moving to the next statement.

It does not block the entire Node.js application. Other requests and operations can continue while the API call is pending.

## 7.3 Why Do We Need `try/catch`?

External API calls can fail for several reasons:

- Invalid API key.
- Network connectivity problems.
- Rate limits.
- Insufficient API credits.
- Invalid model configuration.
- Temporary service failures.

We use `try/catch` to handle such errors.

Example:

```javascript
try {

    const response = await client.responses.create({

        model: "gpt-6.2-astra",

        input: "Explain RAG"

    });

} catch (error) {

    console.error("API Error:", error);

}
```

The `try` block contains the operation that might fail.

The `catch` block handles the error if an exception occurs.

---

# 8. Practical Implementation — Building the GenAI Backend

Now we combine all the concepts into a working application.

## 8.1 Project Setup

Create a folder:

```text
genai-backend-day4
```

Open the folder in VS Code and run:

```bash
npm init -y
```

This initializes the Node.js project and generates `package.json`.

Install the dependencies:

```bash
npm install express openai dotenv
```

### Dependencies

| Package | Purpose |
|---|---|
| `express` | Creates and manages the backend API |
| `openai` | Communicates with the OpenAI API |
| `dotenv` | Loads environment variables from `.env` |

## 8.2 Project Structure

The project structure will look like this:

```text
genai-backend-day4/
│
├── node_modules/
│
├── .env
│
├── .gitignore
│
├── package.json
│
└── server.mjs
```

We use `.mjs` because it supports ES module syntax, allowing us to use `import` and `export` without additional package configuration.

## 8.3 Configure Environment Variables

Inside `.env`:

```env
OPENAI_API_KEY=your_actual_openai_api_key
OPENAI_MODEL=gpt-6.2-astra
PORT=3000
```

Inside `.gitignore`:

```gitignore
node_modules/
.env
```

## 8.4 Build a Basic Express Server

Before connecting the LLM, first create a basic backend server.

Inside `server.mjs`:

```javascript
import express from "express";

const app = express();

const PORT = 3000;

// Middleware to parse incoming JSON
app.use(express.json());

// Basic GET route
app.get("/", (req, res) => {

    res.json({
        message: "GenAI backend is running!"
    });

});

// Start the server
app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});
```

### Code Explanation

**1. Import Express**

```javascript
import express from "express";
```

Imports the Express framework.

**2. Create the Express application**

```javascript
const app = express();
```

Creates an Express application instance.

**3. Configure the port**

```javascript
const PORT = 3000;
```

Specifies the port on which the server will run.

**4. Configure JSON middleware**

```javascript
app.use(express.json());
```

Allows Express to parse incoming JSON request bodies.

**5. Create a GET route**

```javascript
app.get("/", (req, res) => {

    res.json({
        message: "GenAI backend is running!"
    });

});
```

Defines a GET endpoint at `/`.

When someone visits the endpoint, the backend returns a JSON response.

**6. Start the server**

```javascript
app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});
```

Starts the Express server and listens for incoming requests on port 3000.

## 8.5 Run and Test the Basic Server

Run:

```bash
node server.mjs
```

Expected terminal output:

```text
Server running on port 3000
```

Open the following URL:

```text
http://localhost:3000
```

Expected response:

```json
{
    "message": "GenAI backend is running!"
}
```

At this stage, the backend is running successfully.

---

# 9. Creating the POST /api/chat Endpoint

Our next objective is to create an endpoint that accepts a message from the client.

Add the following route to `server.mjs`:

```javascript
app.post("/api/chat", (req, res) => {

    const message = req.body.message;

    if (!message) {

        return res.status(400).json({
            error: "Message is required"
        });

    }

    res.json({

        receivedMessage: message

    });

});
```

## 9.1 Understanding the Endpoint

**1. Define the POST route**

```javascript
app.post("/api/chat", (req, res) => {
```

Creates an endpoint that accepts POST requests at `/api/chat`.

**2. Extract the user message**

```javascript
const message = req.body.message;
```

Extracts the `message` property from the incoming request body.

**3. Validate the input**

```javascript
if (!message) {

    return res.status(400).json({
        error: "Message is required"
    });

}
```

Checks whether the user has provided a message.

If the message is missing, the backend returns an HTTP 400 response.

The `return` prevents the rest of the route handler from executing.

**4. Send the response**

```javascript
res.json({
    receivedMessage: message
});
```

Returns the received message to the client.

## 9.2 Test the POST Endpoint

The endpoint expects a JSON request body:

```json
{
    "message": "What is RAG?"
}
```

You can use Postman, VS Code REST Client, or PowerShell to test it.

PowerShell command:

```powershell
Invoke-RestMethod `
  -Uri "http://localhost:3000/api/chat" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"message":"What is RAG?"}'
```

Expected response:

```json
{
    "receivedMessage": "What is RAG?"
}
```

### Test Invalid Input

Send an empty JSON object:

```powershell
Invoke-RestMethod `
  -Uri "http://localhost:3000/api/chat" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{}'
```

Expected result:

```json
{
    "error": "Message is required"
}
```

The actual HTTP status code is 400.

**Important Learning:**

At this stage, we have only created an API that receives and returns data.

We have not connected an LLM yet.

This is intentional: first understand request handling and response handling, then introduce the external API integration.

---

# 10. Connecting the Backend to OpenAI

Now we integrate the OpenAI SDK into our Express application.

## 10.1 Import Required Packages

At the beginning of `server.mjs`:

```javascript
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
```

Each package serves a different purpose:

- Express: Backend API.
- OpenAI: LLM communication.
- dotenv: Environment variable configuration.

## 10.2 Load Environment Variables

```javascript
dotenv.config();
```

Loads the variables from `.env`.

This must execute before initializing the OpenAI client if the client is going to read the environment variable.

## 10.3 Initialize the OpenAI Client

```javascript
const client = new OpenAI({

    apiKey: process.env.OPENAI_API_KEY

});
```

Creates the OpenAI client using the API key stored in the environment variable.

## 10.4 Call the LLM from the Backend

Inside the Express route:

```javascript
const response = await client.responses.create({

    model: process.env.OPENAI_MODEL || "gpt-6.2-astra",

    instructions: "You are a helpful AI assistant. Explain things clearly and simply.",

    input: message

});
```

### Understanding the Properties

**model**

```javascript
model: process.env.OPENAI_MODEL || "gpt-6.2-astra"
```

Specifies which model should process the request.

The application first checks the `OPENAI_MODEL` environment variable and uses the default if it is not configured.

**instructions**

```javascript
instructions: "You are a helpful AI assistant. Explain things clearly and simply."
```

Provides instructions that guide the model's behavior.

For example, we can instruct the model to behave like a JavaScript tutor or explain technical concepts using beginner-friendly examples.

**input**

```javascript
input: message
```

Contains the actual message submitted by the user.

### Important Distinction: Instructions vs Input

| Property | Purpose | Example |
|---|---|---|
| `instructions` | Defines the model's behavior | You are a helpful programming tutor |
| `input` | Contains the user's actual request | Explain React hooks |

The backend can prepare both instructions and user input before sending the request to the LLM.

This is an important concept for understanding prompt engineering and future GenAI application architecture.

## 10.5 Extract the LLM Response

```javascript
const aiReply = response.output_text;
```

Extracts the generated text from the OpenAI response.

The backend can now return this answer to the frontend.

---

# 11. Complete Implementation — server.mjs

The following is the complete implementation combining Express, environment variables, request handling, OpenAI integration, and error handling.

```javascript
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Configure port
const PORT = process.env.PORT || 3000;

// Initialize OpenAI client
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Middleware to parse incoming JSON
app.use(express.json());

// Basic health-check endpoint
app.get("/", (req, res) => {

    res.json({
        message: "GenAI backend is running!"
    });

});

// Chat API endpoint
app.post("/api/chat", async (req, res) => {

    try {

        // 1. Extract user message
        const message = req.body.message;

        // 2. Validate user input
        if (
            !message ||
            typeof message !== "string" ||
            !message.trim()
        ) {

            return res.status(400).json({

                error: "A valid message is required"

            });

        }

        // 3. Send the message to OpenAI
        const response = await client.responses.create({

            model: process.env.OPENAI_MODEL || "gpt-6.2-astra",

            instructions:
                "You are a helpful AI assistant. Explain things clearly and simply.",

            input: message

        });

        // 4. Extract generated response
        const aiReply = response.output_text;

        // 5. Return response to client
        res.json({

            userMessage: message,

            reply: aiReply

        });

    } catch (error) {

        // Handle API or server errors
        console.error("LLM API error:", error);

        res.status(500).json({

            error: "Something went wrong while processing your request"

        });

    }

});

// Start server
app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});
```

### What Happens When a User Sends a Message?

The complete execution flow is:

1. The frontend sends a POST request to `/api/chat`.
2. Express receives the request.
3. `req.body.message` extracts the user message.
4. The backend validates the input.
5. The backend calls `client.responses.create()`.
6. The OpenAI API processes the request.
7. The LLM generates a response.
8. The backend extracts the answer using `response.output_text`.
9. Express returns the generated answer using `res.json()`.
10. The frontend receives the JSON response and displays the answer.

---

# 12. Testing the Complete GenAI Backend

Start the server:

```bash
node server.mjs
```

Expected output:

```text
Server running on port 3000
```

Send the following request using PowerShell:

```powershell
Invoke-RestMethod `
  -Uri "http://localhost:3000/api/chat" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"message":"Explain RAG in simple terms"}'
```

Expected response structure:

```json
{
    "userMessage": "Explain RAG in simple terms",
    "reply": "RAG stands for Retrieval-Augmented Generation..."
}
```

The exact generated answer will depend on the LLM response.

### Additional Test Cases

| Test Case | Expected Result |
|---|---|
| Send a valid message | Receive an AI-generated answer |
| Send an empty object | HTTP 400 response |
| Send an empty string | HTTP 400 response |
| Send only whitespace | HTTP 400 response |
| Send a number instead of a string | HTTP 400 response |
| Use an invalid API key | API authentication error handled by backend |
| Encounter an API/network failure | HTTP 500 response from our error handler |

Note: The simplified error handler returns HTTP 500 for all caught OpenAI API errors. In a production application, error types should be classified more carefully.

---

# 13. Important Concepts Learned

## 13.1 Backend vs LLM

The backend and LLM perform different responsibilities.

| Backend | LLM |
|---|---|
| Receives HTTP requests | Processes supplied input |
| Validates user input | Generates responses |
| Prepares instructions | Follows supplied instructions |
| Calls external APIs | Produces model output |
| Handles API errors | Returns model results |
| Sends HTTP responses | Does not directly manage our frontend |

The backend acts as the application layer, while the LLM provides the intelligence for generating responses.

## 13.2 Why Does the Backend Prepare Instructions?

The backend does not simply forward the user's message.

It can also provide instructions that define how the LLM should behave.

For example:

```javascript
const response = await client.responses.create({

    model: process.env.OPENAI_MODEL || "gpt-6.2-astra",

    instructions: "You are a JavaScript programming tutor.",

    input: message

});
```

This separation is useful because:

- The application controls the assistant's behavior.
- Users can submit their own questions independently.
- The same instructions can be reused across requests.
- Different application features can use different instructions.

This concept will become more important when learning multi-turn conversations, RAG, and agentic AI.

## 13.3 Why Is the Backend Important for Future GenAI Concepts?

The backend architecture we created today will serve as the foundation for more advanced applications.

| Current Learning | Future Application |
|---|---|
| Express routes | Multiple AI application endpoints |
| Request bodies | User queries and conversation context |
| Environment variables | Secure configuration of external services |
| OpenAI SDK | LLM integration |
| Instructions | Prompt engineering |
| Response handling | Conversational applications |
| Backend logic | RAG pipelines |
| API integration | AI agents and external tools |

---

# 14. Practical Exercises / Homework

The following exercises help reinforce the concepts learned today.

### Exercise 1: Modify Assistant Instructions

Change the instructions to:

```javascript
instructions: "You are a JavaScript programming tutor. Explain concepts using simple examples."
```

Test the endpoint with different JavaScript questions.

### Exercise 2: Add a Timestamp

Modify the response to include an additional property:

```javascript
res.json({

    userMessage: message,

    reply: aiReply,

    timestamp: new Date().toISOString()

});
```

Understand how the backend can enrich the response before returning it.

### Exercise 3: Improve Input Validation

Test the API with:

- Missing message.
- Empty message.
- Whitespace-only message.
- Number instead of string.

Understand why validation is important.

### Exercise 4: Modify the Instructions

Make the assistant explain every technical concept using:

1. A simple definition.
2. A real-world analogy.
3. A practical code example.

Observe how changing the instructions affects the generated response.

### Exercise 5: Test Error Handling

Temporarily use an invalid API key.

Observe:

- What error appears in the backend terminal?
- What response does the client receive?
- Why does the `catch` block execute?

Restore your valid API key afterward.

---

# 15. Troubleshooting

| Problem | Possible Cause | Solution |
|---|---|---|
| `Cannot find package 'express'` | Express is not installed | Run `npm install express` |
| `Cannot find package 'openai'` | OpenAI SDK is not installed | Run `npm install openai` |
| `Cannot find package 'dotenv'` | dotenv is not installed | Run `npm install dotenv` |
| `OPENAI_API_KEY` is missing | Environment variable is not configured or loaded | Check `.env` and `dotenv.config()` |
| Invalid API key error | Incorrect or invalid credentials | Verify the API key |
| Model not found or unavailable | Model identifier or access issue | Check the currently supported models |
| Port already in use | Another application is using port 3000 | Change the PORT environment variable |
| `req.body` is undefined | JSON middleware is missing or incorrectly configured | Add `app.use(express.json())` before the routes |
| POST endpoint returns 404 | Incorrect endpoint or HTTP method | Verify the URL and use POST |
| API request fails | Network, authentication, billing, or service issue | Inspect the backend error log |

---

# 16. Key Takeaways

By completing Day 4, the following concepts should be clear:

1. **Express:** A Node.js framework used to build backend applications and APIs.

2. **Routes:** Define how the backend responds to HTTP requests.

3. **Request body:** Contains the data submitted by the client and can be accessed through `req.body`.

4. **Middleware:** Processes requests before they reach the route handler. `express.json()` parses JSON request bodies.

5. **Response object:** Allows the backend to send data and HTTP status codes to the client.

6. **Environment variables:** Store configuration values and sensitive credentials outside application source code.

7. **OpenAI SDK:** Provides a convenient way to communicate with OpenAI models.

8. **Responses API:** Allows the backend to send input to an LLM and receive generated output.

9. **Async/await:** Handles asynchronous API operations.

10. **Try/catch:** Handles errors that occur during API operations.

11. **Backend responsibilities:** The backend receives user input, validates it, prepares instructions, calls the LLM, processes the result, and returns the response.

### Final Architecture

```text
                CLIENT
                  |
                  |
             POST /api/chat
                  |
                  v
          EXPRESS BACKEND
                  |
          Extract User Input
                  |
          Validate User Input
                  |
          Prepare Instructions
                  |
          Call OpenAI API
                  |
                  v
              OPENAI
                  |
             LLM Processing
                  |
             Generated Text
                  |
                  v
          EXPRESS BACKEND
                  |
             res.json()
                  |
                  v
                CLIENT
```

### Day 4 Completion Checklist

- [ ] Understand the purpose of a backend in a GenAI application.
- [ ] Understand Express and HTTP routes.
- [ ] Understand GET and POST requests.
- [ ] Understand request bodies and `req.body`.
- [ ] Understand JSON middleware.
- [ ] Understand response objects and HTTP status codes.
- [ ] Understand environment variables and `.env`.
- [ ] Understand why API keys must not be exposed.
- [ ] Install and initialize the OpenAI SDK.
- [ ] Understand `client.responses.create()`.
- [ ] Understand `instructions` vs `input`.
- [ ] Understand `async/await` and `try/catch`.
- [ ] Build a working `POST /api/chat` endpoint.
- [ ] Test successful and unsuccessful requests.

---

# 17. Official Learning Resources

| Resource | Purpose | Link |
|---|---|---|
| OpenAI Developer Quickstart | API key setup, SDK installation and first API call | https://developers.openai.com/api/docs/quickstart |
| OpenAI Responses API | Understanding the Responses API | https://developers.openai.com/api/reference/responses |
| Express Documentation | Express fundamentals, routing and middleware | https://expressjs.com/ |
| Express Routing | Understanding GET and POST routes | https://expressjs.com/en/guide/routing.html |
| Express Middleware | Understanding middleware and request processing | https://expressjs.com/en/guide/using-middleware.html |
| Node.js Documentation | Understanding Node.js and JavaScript runtime concepts | https://nodejs.org/docs/latest/api/ |

---

**Phase 2 — Day 4 Complete**

**Main Achievement:** Built a Node.js + Express backend that accepts user messages through a POST endpoint, sends them to an LLM using the OpenAI Responses API, and returns AI-generated responses to the client.

**Core Concept to Remember:**

The backend acts as the bridge between the frontend and the LLM. It controls how user input is received, validated, transformed into instructions, sent to the model, and returned to the application.

This architecture forms the foundation for building more advanced GenAI applications involving conversation history, RAG, external tools, and agentic AI.