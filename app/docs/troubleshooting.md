# Troubleshooting Guide

## Common Issues

### Chat Not Working
1. Nothing is required for the built-in local replies — they need no account, API key, or (once the page has loaded) connection
2. If you opted into a bring-your-own-key provider, verify its checkbox and API key in Settings > AI > AI Provider (Groq, OpenAI-compatible, or OpenRouter)
3. If a provider request fails, that turn is answered locally instead; check the Debug Panel if replies stop matching the provider you configured

### Groq Provider Issues
- **API Key Error**: Ensure your key starts with `gsk_` and is valid at [console.groq.com](https://console.groq.com/)
- **Model Not Found**: Check the model name is correct (e.g., `llama-3.3-70b-versatile`)
- **Rate Limit**: Free tier has rate limits; wait or switch to OpenRouter
- **No Response**: Verify the "Use Groq" checkbox is checked in Settings > AI > AI Provider (otherwise the built-in local replies answer instead)

### OpenRouter Issues
- **API Key Error**: Ensure your key starts with `sk-or-v1-` and has sufficient credits
- **Model Not Found**: Model names are case-sensitive; check [openrouter.ai/models](https://openrouter.ai/models)
- **JSON Errors**: Some models reply in plain text instead of JSON; the app accepts plain text and infers the emotion, so no fix is needed

### Live2D Model Not Loading
- Verify the model URL points to a valid `.model3.json` file
- Check browser console for CORS errors
- Ensure the model is compatible with Cubism SDK
- Try loading a built-in model from the gallery first

### Voice Not Working
- Check microphone permissions for STT
- Verify TTS is enabled in Voice Settings (TikTok, Kokoro, or Browser)
- **Kokoro issues**: Requires WebGPU or WASM support. Check browser compatibility. Disabled on low RAM (<4GB) or slow networks
- **TikTok issues**: Depends on external API availability
- Try switching between TTS providers

### Lip-Sync Not Working
- Ensure TTS is enabled and producing audio
- A Live2D model must be loaded with mouth parameters (`ParamMouthOpenY`)
- Check that audio is actually playing (TTS volume not muted)

### Connection Errors
If a configured provider is temporarily unavailable, that turn is answered by the built-in local replies — just keep chatting. A brief error message appears only when even the local reply cannot run (chat support failed to load: reload the page; or the request/memory is too large: update the conversation summary). Your messages are kept either way.

### Background Not Loading
- Verify the image URL is publicly accessible
- Check for CORS restrictions on the image host
- Try a different image source
- Use the background library for pre-tested images

### Ambient Mode Not Triggering
- Verify ambient mode is enabled in Settings > AI > Ambient & Queue
- Check the trigger delay setting (default: 10 seconds)
- Ensure an ambient prompt is configured
- Ambient mode only triggers after the AI finishes responding

### Model Gallery Issues
- Thumbnails load from external CDNs; check internet connection
- If a model fails to load, try another or check the browser console for errors
- Some models may have CORS restrictions on their hosting CDN

## Debug Panel

The Debug Panel provides detailed logs for troubleshooting:
- **Live2D logs**: Model loading and rendering issues
- **AI logs**: API calls, responses, and provider selection
- **TTS logs**: Voice synthesis status and queue state
- **Network logs**: HTTP requests, response times, and errors
- **Chat Context**: View the full prompt sent to the AI (enable in Debug Settings)

### Debug Settings
- **Enable Debug Panel**: Show/hide the debug log viewer
- **Show AI Logs**: Filter AI-related debug messages
- **Show TTS Logs**: Filter TTS-related debug messages
- **Show Verbose Logs**: Include detailed/verbose messages
- **Show Chat Context**: Log the full system prompt and conversation sent to AI
- **Copy Debug Log**: Copy all debug history to clipboard
- **Auto-scroll**: Automatically scroll to newest log entries

Access via Settings > Advanced > Debug.

### Categorized Log Filtering
Logs are automatically categorized:
- AI completions, translations, and summarization
- TTS synthesis, queue, and preloading
- Network requests and responses
- Live2D model operations
- General application events

## Getting Help

If issues persist:
1. Check the Debug Panel for specific error messages (enable verbose logging)
2. Review Settings > Help & Tutorial for the interactive guide
3. Check the [GitHub issues](https://github.com/waifuai/waifu-companion/issues) for known problems
4. Visit [waifuai.com](https://waifuai.com) for the latest version

## Image generation fails

Refused prompts (adult content) get an in-character refusal - rephrase. Occasionally a drawing takes longer or fails: the chat stays usable the whole time, and you can simply ask again. The chat window never locks while an image renders.
