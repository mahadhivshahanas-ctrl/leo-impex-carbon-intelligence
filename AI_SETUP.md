# Carbon AI setup

The app keeps the carbon calculation engine deterministic. The generative AI is only used to explain and analyze the stored inputs/calculation results.

## Local development

The frontend calls `/api/carbon-ai`. In a normal Vite-only local server that route is not provided, so the UI automatically falls back to the local deterministic analyst.

## Netlify deployment

1. Deploy the project with `npm run build`.
2. In Netlify, add an environment variable named `OPENAI_API_KEY` containing your server-side API key.
3. Optional: set `OPENAI_MODEL` if you want to use another compatible model. The default is `gpt-5.6-luna`.
4. Redeploy.

The API key is never placed in browser code. The Netlify Function sends the user's current dataset context to the OpenAI Responses API and returns only the answer text.

Do not put the API key into `.env` files that are committed to source control or into React/Vite `VITE_*` variables.
