import { OLLAMA_MODEL, OLLAMA_URL } from '$app/env/private';

/** An error whose message is safe and useful to show to the person typing. */
export class OllamaError extends Error {}

/**
 * Send one system + user message to Ollama's chat API and return the reply text.
 * @param {{ system: string, prompt: string, maxTokens?: number, temperature?: number }} request
 */
export async function chat({ system, prompt, maxTokens = 160, temperature = 0.8 }) {
	const url = OLLAMA_URL;
	const model = OLLAMA_MODEL;

	let res;
	try {
		res = await fetch(`${url}/api/chat`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				model,
				stream: false,
				messages: [
					{ role: 'system', content: system },
					{ role: 'user', content: prompt }
				],
				options: { temperature, num_predict: maxTokens }
			}),
			// The first request after starting Ollama also loads the model, which can be slow.
			signal: AbortSignal.timeout(120_000)
		});
	} catch (err) {
		if (err?.name === 'TimeoutError') {
			throw new OllamaError(`Ollama at ${url} took too long to answer.`);
		}
		throw new OllamaError(
			`Couldn't reach Ollama at ${url}. Is it running? Start it with "ollama serve".`
		);
	}

	const body = await res.json().catch(() => ({}));
	if (!res.ok) {
		if (res.status === 404) {
			throw new OllamaError(`The model "${model}" isn't installed. Run "ollama pull ${model}".`);
		}
		throw new OllamaError(`Ollama returned an error: ${body.error || `HTTP ${res.status}`}`);
	}
	return body.message?.content ?? '';
}
