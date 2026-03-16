# llm-tool-agent-js

[![progress-banner](https://backend.codecrafters.io/progress/claude-code/9c383004-af36-43b5-901a-b4152d3eae0b)](https://app.codecrafters.io/users/codecrafters-bot?r=2qF)

This project is my solution to the **"Build Your Own Claude Code" challenge** on CodeCrafters.

Claude Code is an AI coding assistant that uses Large Language Models (LLMs) and tool calling to understand a codebase and perform actions like reading files, writing files, and executing shell commands.

In this project, I built a simplified Claude Code agent in **JavaScript (Node.js)** that communicates with an LLM via the OpenRouter API.

---

## Features

The agent supports multiple tools that the LLM can call:

* **Read Tool** – Reads the contents of files
* **Write Tool** – Writes content to files
* **Bash Tool** – Executes shell commands and returns output
* **Agent Loop** – Continuously interacts with the LLM until a final result is produced

The program works by:

1. Sending a prompt to the LLM
2. Detecting tool calls requested by the model
3. Executing those tools locally
4. Returning the results to the LLM
5. Repeating until the task is completed

---

## Architecture

The program follows a simple agent loop:

```
User Prompt
     ↓
Send request to LLM
     ↓
LLM may request a tool
     ↓
Program executes tool
     ↓
Tool result returned to the LLM
     ↓
Repeat until the model returns a final answer
```

---

## Concepts Implemented

This project demonstrates:

* LLM API integration
* OpenAI-compatible tool calling
* Building an agent loop
* Handling structured tool responses
* File system interaction in Node.js
* Executing shell commands safely

---

## Project Structure

```
app/
 └─ main.js        # Agent implementation

your_program.sh    # Runs the program
```

---

## Running the Project

Install dependencies:

```
npm install
```

Set your API key:

```
export OPENROUTER_API_KEY=your_api_key
```

Run the program:

```
./your_program.sh -p "Your prompt here"
```
