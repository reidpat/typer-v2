import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			// adapter-auto only supports some hosting platforms; see https://svelte.dev/docs/kit/adapters
			// to pick one for where you deploy. Local `npm run dev` and `npm run preview` work either way.
			adapter: adapter()
		})
	]
});
