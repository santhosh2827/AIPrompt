Lightweight AI Prompt App

A minimal and elegant AI prompt testing web app that lets you send prompts to AI APIs like OpenAI and Hugging Face, view results dynamically, and save your chat history — all locally, with no external data storage.

Features

✅ Clean & responsive UI using HTML5 + CSS3 + JavaScript
✅ Choose between OpenAI and Hugging Face as providers
✅ Dynamic model selection or custom model input
✅ API Key stored locally (session only) for security
✅ Displays loading spinners and detailed error messages
✅ Saves chat history to LocalStorage (persists across refreshes)
✅ Clear chat history & export results as .json file
✅ Token estimation for prompt size

Folder Structure
ai-prompt-app/
│
├── index.html          # Main HTML structure
├── styles.css          # UI styling
├── script.js           # Core logic and API handling
└── README.md           # Project documentation


Open index.html in a Browser

Simply double-click the file or use a live server (like VS Code’s Live Server extension).
No build tools required — this app runs fully client-side.

Using OpenAI

Go to OpenAI Dashboard → API Keys

Create a new API key

Copy and paste it into the “API Key” input box in the app

Optionally select or type your model name (e.g., gpt-4o-mini)

If you’re using a Project-based key (starts with sk-proj-), the app automatically adds your project ID header.

🤖 Using Hugging Face

Create a free account at https://huggingface.co

Generate an Access Token under Settings → Access Tokens

Use models that support inference (e.g., gpt2, google/flan-t5-small)

Enter your key in the API Key box and select the model

Note: Some Hugging Face models may return 403 or 404 if they’re private or don’t have inference endpoints enabled.

How It Works

The user inputs a prompt and selects a provider (OpenAI or Hugging Face).

The app sends a fetch request to the chosen API endpoint.

The response is displayed dynamically in the output area.

Each query and result is saved locally (in LocalStorage).

History & Storage

Chat History: Stored in your browser’s localStorage.

API Keys: Stored temporarily in sessionStorage (cleared when the tab closes).

Export: Click “Export” to download all history as ai_prompt_history.json.

Error Handling

Displays human-readable messages for:

Invalid API key

Model not found

Rate limits or quota errors

Timeouts or request failures

Technologies Used

HTML5 for structure

CSS3 for responsive styling

Vanilla JavaScript (ES6) for interactivity and API integration

Author

Developed by: [Your Name]
Contact: [your.email@example.com]
GitHub: https://github.com/santhosh2827/AIPrompt