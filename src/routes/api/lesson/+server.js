import { json } from '@sveltejs/kit';
import { chat, OllamaError } from '$lib/server/ollama.js';
import { buildDrill, cleanLesson, fallbackPassage, proseRequest } from '$lib/server/lessons.js';

/**
 * POST { mode: 'prose' | 'drill', focus?: string[] }
 * -> { text, source: 'ollama' | 'drill' | 'fallback', warning? }
 *
 * A failed model call never fails the request: the page gets a built-in passage
 * plus a warning that says what to fix.
 */
export async function POST({ request }) {
	const { mode, focus } = await request.json().catch(() => ({}));

	if (mode === 'drill') {
		const text = buildDrill(focus);
		if (text) return json({ text, source: 'drill' });
	}

	try {
		const text = cleanLesson(await chat(proseRequest()));
		if (text.length >= 40) return json({ text, source: 'ollama' });
		return json({
			text: fallbackPassage(),
			source: 'fallback',
			warning: 'The model returned an unusable lesson, so a built-in one is shown.'
		});
	} catch (err) {
		if (!(err instanceof OllamaError)) console.error(err);
		return json({
			text: fallbackPassage(),
			source: 'fallback',
			warning:
				err instanceof OllamaError
					? `${err.message} Showing a built-in lesson instead.`
					: 'Something went wrong generating a lesson, so a built-in one is shown.'
		});
	}
}
