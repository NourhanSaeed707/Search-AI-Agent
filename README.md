# 🤖 AI Search Agent – LCEL Web Agent

An AI-powered search assistant built with **LangChain Expression Language (LCEL)**, Node.js, Express, and Next.js.

The application intelligently decides whether a user's question can be answered directly using an LLM or requires web searching. When web search is needed, it retrieves relevant webpages, extracts and summarizes their content, and generates a concise answer with source URLs.

## ✨ Features

- **Intelligent Query Routing:** Automatically determines whether to use direct LLM answering or web search.
- **Multiple LLM Providers:** Supports Google Gemini, Groq, and OpenAI.
- **Web Search Integration:** Uses Tavily API to retrieve relevant search results.
- **Webpage Extraction:** Fetches webpages and converts HTML into clean, readable text.
- **AI Summarization:** Summarizes webpage content before passing it to the final LLM.
- **Parallel Processing:** Opens and summarizes multiple webpages concurrently using `Promise.allSettled()`.
- **Answer Validation:** Uses Zod schemas to validate AI-generated responses and attempts to repair invalid outputs.
- **Source Tracking:** Returns source URLs alongside web-based answers.
- **Interactive Chat Interface:** Built with Next.js and React, with loading states, response times, and source links.

## 🏗️ Architecture

The application consists of two main parts:

### 1. Backend – AI Search Pipeline

Built with Node.js, Express, TypeScript, and LangChain.

The backend follows a pipeline architecture using **LangChain Expression Language (LCEL)**.

#### Main Search Flow

```text
User Question
      |
      ▼
   routerStep
      |
      ▼
   RunnableBranch
      |
      ├───────────────┐
      ▼               ▼
   Web Path        Direct Path
      |               |
      ▼               ▼
 Web Search       Get LLM Model
      |               |
      ▼               ▼
 Open Webpages    Generate Answer
      |
      ▼
 Summarize Pages
      |
      ▼
 Compose Final Answer
      |
      └───────┬───────┘
              ▼
    finalValidateAndPolish
              |
              ▼
       Final Response
```

#### Pipeline Components

**1. Router Step (`routerStep`)**

Analyzes the user's question and determines which path should be executed.

The routing strategy considers:
- Query length.
- Recent years (2024–2039).
- Keywords such as `latest`, `today`, `current`, `best`, and `compare`.
- Pricing, rankings, releases, and compatibility-related queries.

**2. Web Path (`webPath`)**

Used when the question requires external or potentially updated information.

It consists of three main steps:

- `webSearchStep`: Searches the internet using the Tavily API.
- `openAndSummarizeStep`: Opens the top search results, extracts readable content, and summarizes webpages concurrently.
- `ComposeStep`: Uses the LLM to generate a final answer based on the extracted summaries and returns the source URLs.

**3. Direct Path (`directPath`)**

Used when the question can be answered using the LLM's existing knowledge.

It sends the user's question and system instructions directly to the selected chat model and returns the generated answer without web searching.

**4. Final Validation (`finalValidateAndPolish`)**

Ensures the final response follows the expected structure using Zod.

- Validates the answer and sources.
- If validation fails, asks the LLM to repair the response.
- Validates the repaired response again.

### 2. Frontend – Chat Interface

Built with Next.js, React, TypeScript, and Tailwind CSS.

Frontend features:
- Interactive chat interface.
- User and AI message separation.
- Loading indicators while the agent processes requests.
- Response execution time.
- Clickable source URLs.
- Error handling.
- Automatic scrolling to the latest message.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Backend | Node.js, Express.js, TypeScript |
| Frontend | Next.js, React, TypeScript |
| AI Framework | LangChain, LCEL |
| LLM Providers | Google Gemini, Groq, OpenAI |
| Web Search | Tavily API |
| Validation | Zod |
| HTML Extraction | html-to-text |
| Styling | Tailwind CSS |

## 📂 Project Structure

```text
AI-Search-Agent/
│
├── agent/
│   └── src/
│       ├── search_tool/
│       │   ├── searchChain.ts
│       │   ├── routesStrategy.ts
│       │   ├── directPipline.ts
│       │   ├── webPipleline.ts
│       │   ├── finalValidate.ts
│       │   └── types.ts
│       │
│       ├── shared/
│       │   ├── models.ts
│       │   └── env.ts
│       │
│       ├── utils/
│       │   ├── schemas.ts
│       │   ├── webSearch.ts
│       │   ├── openUrl.ts
│       │   └── summarize.ts
│       │
│       └── routes/
│           └── search.ts
│
└── client/
    └── src/
        └── app/
            └── page.tsx
```

*Note: This is a simplified representation of the main project files.*

## ⚙️ Getting Started

### Prerequisites

Make sure you have installed:

- Node.js (LTS recommended).
- npm.
- A Tavily API key.
- An API key from at least one supported LLM provider.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git

cd AI-Search-Agent
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd agent
npm install
```

Create a `.env` file:

```env
PORT=5000
ALLOWED_ORIGIN=http://localhost:3000

MODEL_PROVIDER=gemini

GOOGLE_API_KEY=your_google_api_key
GEMINI_MODEL=your_gemini_model

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_groq_model

OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=your_openai_model

TAVILY_API_KEY=your_tavily_api_key
```

Configure the provider and model you want to use.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

## 🔌 API Endpoint

### Search

**POST** `/search`

Request body:

```json
{
  "q": "What is the latest Node.js version in 2026?"
}
```

Response example:

```json
{
  "answer": "The answer generated by the AI agent...",
  "sources": [
    "https://example.com/article"
  ]
}
```

For direct answers, the `sources` array is empty.

## 🧠 Key Concepts Implemented

This project demonstrates practical implementation of:

- **LangChain LCEL:** Building composable AI pipelines using `RunnableLambda`, `RunnableSequence`, and `RunnableBranch`.
- **AI Routing:** Selecting different execution paths based on user queries.
- **Prompt Engineering:** Using system and human messages to guide LLM behavior.
- **Multiple Model Providers:** Switching between different LLM providers through environment configuration.
- **Tool Integration:** Connecting the LLM application to external web search and webpage extraction utilities.
- **Parallel Execution:** Processing multiple webpages concurrently.
- **Structured Validation:** Enforcing reliable data structures using Zod.
- **Error Handling:** Handling failed webpage requests and implementing fallback strategies.

## 🔮 Future Improvements

- Improve query routing using an LLM-based classifier.
- Add conversation memory for multi-turn conversations.
- Implement streaming responses.
- Add retry mechanisms and rate limiting.
- Improve webpage extraction and content relevance.
- Add more advanced RAG capabilities.

## 👩‍💻 Author

**Your Name**

Full Stack Developer | Node.js | React | TypeScript | Java | AI Engineering

<img width="1886" height="960" alt="run-search-ai-agent-proj" src="https://github.com/user-attachments/assets/11533832-211a-46ec-839d-f94b72014d27" />
