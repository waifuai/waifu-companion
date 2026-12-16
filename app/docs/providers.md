# LLM Providers

Waifu Companion answers chat locally by default. Bring-your-own-key (BYO) LLM providers are optional and tried in priority order when enabled:

1. **Groq** - If enabled ("Use Groq" checked) and an API key is set, Groq is used first
2. **OpenAI-compatible API** - If enabled, with a base URL and API key set (see below)
3. **OpenRouter** - If enabled ("Use OpenRouter" checked) and an API key is set
4. **Local replies** - The built-in on-device conversation engine. Used when no BYO provider is configured (the default), and for any single turn where the configured provider's request fails. No account, API key, or network is needed.

The local engine is an ELIZA-style dialog loop: ranked rules per language (English plus 32 further locales), reflected echoes of what you said, short-term memory of names and topics within the current chat, follow-ups to its last question, and a distinct voice for each persona tone. Starting a new chat, switching chats, clearing the history, or changing persona tone resets that short-term memory.

All BYO providers support streaming responses for real-time text feedback.

## Groq

Groq provides ultra-fast inference powered by LPU hardware. Default model: `llama-3.3-70b-versatile`.

### Setup

1. Open Settings (gear icon)
2. Go to **AI > AI Provider**
3. Check **Use Groq**
4. Enter your API key (starts with `gsk_`)
5. Set the model name

### Configuration

| Setting | Description |
|---------|-------------|
| Use Groq | Enable/disable Groq as the active provider |
| API Key | Your Groq API key from [console.groq.com](https://console.groq.com/) |
| Model Name | The model to use (e.g., `llama-3.3-70b-versatile`, `mixtral-8x7b-32768`) |

### Free Tier

Groq offers free API access with rate limits. Check [console.groq.com](https://console.groq.com/) for current limits and available models.

### JSON Mode

Groq supports `response_format: { type: 'json_object' }` for structured responses. This is used automatically for chat responses.

## OpenRouter

OpenRouter provides access to a wide variety of LLM models from different providers through a single API.

### Setup

1. Open Settings (gear icon)
2. Go to **AI > AI Provider**
3. Check **Use OpenRouter**
4. Enter your API key (starts with `sk-or-v1-`)
5. Set the primary model name

### Configuration

| Setting | Description |
|---------|-------------|
| API Key | Your OpenRouter API key from [openrouter.ai](https://openrouter.ai/) |
| Primary Model | Main model (default: `nex-agi/nex-n2.5-pro:free`) |
| Fallback Model 1 | Used if primary fails (default: `nex-agi/nex-n2.5-mini:free`) |
| Fallback Model 2 | Used if both primary and fallback 1 fail (default: `google/gemma-4-26b-a4b-it:free`) |

Each model row has its own enable checkbox; disabled rows are skipped.

### JSON Mode Compatibility

The app requests structured JSON responses, but there is no per-model exclusion list: if a model replies in plain text instead, the app accepts it as the reply and infers the emotion from the text.

## OpenAI-Compatible API

Any OpenAI-compatible chat-completions endpoint (hosted or local, e.g. LM Studio) can be used:

1. Go to **AI > AI Provider** and check **Use OpenAI Compatible API**
2. **API Base URL**: the endpoint base, without `/chat/completions` (e.g. `http://localhost:1234/v1`)
3. **API Key**: any value if your local server does not require authentication
4. **Model Name**: the model name as expected by your endpoint
5. **CORS Proxy URL** (optional): prefix added to requests when the endpoint does not allow browser cross-origin calls directly

## Decision Model

Separately from chat, she makes two small fixed choices after each reply: which expression she is showing, and — when the reply's language is unsure — which language her voice should use. By default those use built-in guesses and nothing leaves the browser.

If you have your own decision-model key, you can opt in under **AI > AI Provider > Decision Model**:

1. Check **Use a decision model**
2. Pick the provider: **TypeSafe Jev**, **Google Gemini Decision**, or **SubQ Snap**
3. Enter your API key for that provider
4. Model Name and API Base URL start at the selected provider's defaults and can be edited; switching provider resets them to that provider's defaults. The CORS Proxy URL works like the chat one above.

Decision models are not chat models, so this is not the same endpoint shape as the OpenAI-compatible chat settings above: each provider has its own decisions endpoint and key format, which is why the provider is picked here instead of typed free-form. Requests go straight from your browser to the provider you picked, with clipped conversation text (the reply and a few recent turns). If a decision request fails, that turn simply keeps the built-in guesses — a reply is never delayed or failed by this setting.

## Error Handling

With no BYO provider configured, local replies simply answer every turn — there is no connection error. If a configured provider's request fails, that one turn is answered by the local engine instead and the next turn tries the provider again. A brief connection-error message appears only in rare cases where the local reply also cannot run (for example the chat support script failed to load — reload the page — or the request/memory is too large, in which case the message tells you to update the conversation summary; your messages are kept either way).

## How It Works

The AI system constructs a structured prompt containing:
- **Core persona** (system prompt defining character identity)
- **User persona** (additional personality instructions)
- **Conversation summary** (compressed memory from earlier messages)
- **Current settings** (language, voice, memory size, etc.)
- **Context info** (time, battery, tutorial content, user-provided context)
- **Conversation history** (recent messages, configurable depth)

The AI responds with a JSON object containing:
```json
{
    "reply": "The character's response text",
    "emotion": "happy",
    "gesture": "head_tilt"
}
```

Emotions (`happy`, `sad`, `surprised`, `neutral`, `thoughtful`, `excited`) trigger Live2D model expressions and animations.

## Adding a New Provider

Provider modules follow a consistent interface:
```javascript
const NewProviderAPI = {
    isConfigured() { /* returns boolean */ },
    async createCompletion({ messages, json }) {
        /* returns { content: string } */
    },
    async createCompletionStream({ messages, json }) {
        /* returns { stream: ReadableStream, response: Response } */
    }
};
window.NewProviderAPI = NewProviderAPI;
```
