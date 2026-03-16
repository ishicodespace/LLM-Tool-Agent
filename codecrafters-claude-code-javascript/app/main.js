// User runs program
//         ↓
// Program reads prompt from CLI
//         ↓
// Program sends API request to Claude
//         ↓
// Claude generates response
//         ↓
// Program prints response

import "dotenv/config";
import fs from "fs";
import { execSync } from "child_process";
import OpenAI from "openai";

async function main() {
  //reading the prompt from the command line arguments
  // Node stores that in process.argv, which is an array of command line arguments. The first two elements are the path to the node executable and the path to the script file, so we skip those and get the flag and prompt.
  //  process.argv = [
  //   "node",
  //   "main.js",
  //   "-p",
  //   "What is a neural network?"
  // ]
  const [, , flag, prompt] = process.argv; //destructuring to get the flag and prompt from the command line arguments

  const apiKey = process.env.OPENROUTER_API_KEY;
  const baseURL =
    process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1"; //?? is the nullish coalescing operator. means if env variable exists → use it, else → use default URL

  // if the API key is not set, we throw an error
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set");
  }

  // flag and prompt are required, if the user doesn't provide them, we throw an error
  if (flag !== "-p" || !prompt) {
    throw new Error("error: -p flag is required");
  }

  //creating a new OpenAI client with the API key and base URL
  const client = new OpenAI({
    apiKey: apiKey,
    baseURL: baseURL,
  });

  let messages = [{ role: "user", content: prompt }];

  while (true) {
    const response = await client.chat.completions.create({
      model: "z-ai/glm-4.5-air:free", // free local model for testing
      messages: messages,
      // model: "anthropic/claude-haiku-4.5", //llm model for production
      tools: [
        {
          type: "function",
          function: {
            name: "Read",
            description: "Read and return the contents of a file",
            parameters: {
              type: "object",
              properties: {
                file_path: {
                  type: "string",
                  description: "The path to the file to read",
                },
              },
              required: ["file_path"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "Write",
            description: "Write content to a file",
            parameters: {
              type: "object",
              required: ["file_path", "content"],
              properties: {
                file_path: {
                  type: "string",
                  description: "The path of the file to write to",
                },
                content: {
                  type: "string",
                  description: "The content to write to the file",
                },
              },
            },
          },
        },
        {
          type: "function",
          function: {
            name: "Bash",
            description: "Execute a shell command",
            parameters: {
              type: "object",
              required: ["command"],
              properties: {
                command: {
                  type: "string",
                  description: "The command to execute",
                },
              },
            },
          },
        },
      ],
    });

    //Check if the API returned a valid response
    if (!response.choices || response.choices.length === 0) {
      throw new Error("no choices in response");
    }

    //The assistant message must be pushed before executing tools.
    messages.push(response.choices[0].message);

    //Did the model ask me to run a tool?
    if (response.choices[0].message.tool_calls) {
      const args = JSON.parse(
        response.choices[0].message.tool_calls[0].function.arguments,
      );
      if (response.choices[0].message.tool_calls[0].function.name == "Read") {
        const filePath = args.file_path;
        const content = fs.readFileSync(filePath, "utf8");
        messages.push({
          role: "tool",
          tool_call_id: response.choices[0].message.tool_calls[0].id,
          content: content,
        });
      } else if (
        response.choices[0].message.tool_calls[0].function.name == "Write"
      ) {
        const filePath = args.file_path;
        const content = args.content;
        fs.writeFileSync(filePath, content, "utf8");
        messages.push({
          role: "tool",
          tool_call_id: response.choices[0].message.tool_calls[0].id,
          content: "File written successfully",
        });
      } else if (
        response.choices[0].message.tool_calls[0].function.name == "Bash"
      ) {
        const command = args.command;
        const output = execSync(command).toString();
        messages.push({
          role: "tool",
          tool_call_id: response.choices[0].message.tool_calls[0].id,
          content: output,
        });
      }
    } else {
      console.log(response.choices[0].message.content);
      break;
    }
    // You can use print statements as follows for debugging, they'll be visible when running tests.
    console.error("Logs from your program will appear here!");
  }
}

main();

// // main.rs
//     dotenv::dotenv().ok();

//     let is_local = std::env::var("local")
//         .map(|local| local == "true")
//         .unwrap_or(false);

//     let model = if is_local {
//         "z-ai/glm-4.5-air:free"
//     } else {
//         "anthropic/claude-haiku-4.5"
//     };

//here is what response from the API looks like when the model calls a tool:
// {
//   "choices": [
//     {
//       "index": 0,
//       "message": {
//         "role": "assistant",
//         "content": null,
//         "tool_calls": [
//           {
//             "id": "call_abc123",
//             "type": "function",
//             "function": {
//               "name": "Read",
//               "arguments": "{\"file_path\": \"/path/to/file.txt\"}"
//             }
//           }
//         ]
//       },
//       "finish_reason": "tool_calls"
//     }
//   ]
// }
