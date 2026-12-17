import { defineEnvVars } from '@sveltejs/kit/env';

// Both are optional and server-only; set them in .env (see .env.example) or the shell.
export const variables = defineEnvVars({
	OLLAMA_URL: {
		description: 'Where Ollama is listening.',
		schema: (value) => {
			const url = (value || 'http://127.0.0.1:11434').replace(/\/+$/, '');
			if (!/^https?:\/\/\S+$/.test(url)) {
				throw new Error(`OLLAMA_URL must start with http:// or https://, got "${value}"`);
			}
			return url;
		}
	},
	OLLAMA_MODEL: {
		description: 'Which model, pulled with `ollama pull`, writes the lessons.',
		schema: (value) => value || 'llama3.2:3b'
	}
});
