# OpenRouter Integration

OpenRouter provides access to a wide variety of LLM models through a single API. It is an optional bring-your-own-key provider: chat uses built-in local replies by default, and [Groq](providers.md) and any OpenAI-compatible endpoint can also be configured. See [providers.md](providers.md) for the full priority order.

## Enabling OpenRouter

1. Open the Settings panel (click the gear icon)
2. Go to **AI > AI Provider**
3. Check **Use OpenRouter**
4. Enter your API key and model name

OpenRouter is used when it is enabled and an API key is set, and neither Groq nor an OpenAI-compatible API (both higher priority) is enabled and configured.

## Configuration Options

### API Key
- Input field for your OpenRouter API key (starts with `sk-or-v1-`)
- Stored locally in your browser only
- Sent directly to openrouter.ai over HTTPS

### Model Selection

**Primary Model**: The main LLM model to use (default: `nex-agi/nex-n2.5-pro:free`)

**Fallback Models** (up to 2):
- First fallback: Used if primary model fails (default: `nex-agi/nex-n2.5-mini:free`)
- Second fallback: Used if primary and first fallback both fail (default: `google/gemma-4-26b-a4b-it:free`)

Each model row has its own enable checkbox; disabled rows are skipped.

### Example Free Models

The current defaults are free models:
- `nex-agi/nex-n2.5-pro:free`
- `nex-agi/nex-n2.5-mini:free`
- `google/gemma-4-26b-a4b-it:free`

## Features

### Streaming Mode
Both streaming and non-streaming completions are supported. Streaming provides real-time character-by-character text feedback for a more natural conversation flow.

### JSON Mode
The API requests structured JSON responses for chat. There is no per-model exclusion list: if a model replies in plain text instead of JSON, the app accepts it as the reply and infers the emotion from the text.

### Request Headers
OpenRouter requests include standard headers for tracking:
- `HTTP-Referer`: https://waifuai.com
- `X-OpenRouter-Title`: Waifu AI
- `X-Title`: Waifu AI
- `X-OpenRouter-Categories`: character-chat

### Usage Tracking
Response metadata is logged (when debug is enabled):
- Prompt tokens
- Completion tokens
- Total tokens
- Request duration

## API Wrapper

The OpenRouter integration is implemented as a standalone module (`openrouter.js`) with a consistent interface:

```javascript
window.OpenRouterAPI.isConfigured()    // True when enabled, an API key is set, and at least one model row is enabled
window.OpenRouterAPI.createCompletion({ messages, json })
window.OpenRouterAPI.createCompletionStream({ messages, json })
```

## Troubleshooting

- **API Key Error**: Ensure your key is valid and has sufficient credits
- **Model Not Found**: Check the model name is correct (case-sensitive)
- **Fallback Not Working**: Ensure "Use OpenRouter" is checked, the fallback rows are enabled, and their model names are set
- **JSON Parse Errors**: Some models may return plain text instead of JSON; the app accepts plain text and infers the emotion from it, so no action is needed. If every OpenRouter model fails, that turn is answered by the built-in local replies
- **Rate Limits**: Free models have rate limits; try a different model or add credits

See [troubleshooting.md](troubleshooting.md) for general troubleshooting.
