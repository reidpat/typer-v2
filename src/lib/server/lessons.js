// Building and cleaning lesson text. Small local models are loose with instructions,
// so everything the model returns goes through cleanLesson() before it reaches the page.

const TOPICS = [
	'how bees find flowers',
	'why the sky changes colour at sunset',
	'learning to ride a bicycle',
	'the life of a lighthouse keeper',
	'how bread rises',
	'a walk through a quiet forest',
	'why sleep matters',
	'how maps help people explore',
	'the first snowfall of winter',
	'building a small wooden boat',
	'how rivers shape valleys',
	'the habits of good writers',
	'what makes a garden grow',
	'how the moon affects the tides',
	'a busy market in the morning',
	'learning a musical instrument',
	'how owls hunt at night',
	'why practice makes skills stick',
	'the journey of a letter through the post',
	'how volcanoes form islands'
];

export const SYSTEM_PROMPT =
	'You write short passages for typing practice. Reply with the passage only: ' +
	'no title, no introduction, no quotation marks, no lists, no markdown.';

/** A prompt for an ordinary prose lesson on a random topic. */
export function proseRequest() {
	const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
	return {
		system: SYSTEM_PROMPT,
		prompt: `Write 3 or 4 sentences about ${topic}. Use plain, everyday words.`,
		maxTokens: 160,
		temperature: 0.8
	};
}

const LEAD_IN = /^\s*(?:sure|certainly|okay|ok|of course|here(?:'|’)?s|here is)\b([^\n:]{0,80}):(\s*\n)?/i;

/**
 * Turn raw model output into plain text that can be typed on a US keyboard.
 * Returns an empty string if nothing usable is left.
 */
export function cleanLesson(raw, maxChars = 450) {
	let text = String(raw ?? '');

	// Reasoning models (qwen3, deepseek-r1, ...) may include their thinking.
	text = text.replace(/<think>[\s\S]*?<\/think>/gi, '');

	// Drop a chatty lead-in such as "Here's a short passage about bees:".
	const leadIn = text.match(LEAD_IN);
	if (leadIn && (leadIn[2] || /passage|paragraph|typing|text|test|practice/i.test(leadIn[1]))) {
		text = text.slice(leadIn[0].length);
	}

	text = text
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '') // accents: café -> cafe
		.replace(/[‘’‚‛′]/g, "'")
		.replace(/[“”„‟″]/g, '"')
		.replace(/[‐‑‒–—―−]/g, '-')
		.replace(/…/g, '...')
		.replace(/[*_#`]/g, '') // markdown emphasis and headings
		.replace(/\s+/g, ' ')
		.replace(/[^\x20-\x7E]/g, '') // anything else not on the keyboard
		.trim();

	if (/^"[^"]*"$/.test(text)) text = text.slice(1, -1).trim();

	if (text.length > maxChars) {
		const cut = text.slice(0, maxChars);
		const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
		text = sentenceEnd > 80 ? cut.slice(0, sentenceEnd + 1) : cut.slice(0, cut.lastIndexOf(' '));
		text = text.trim();
	}
	return text;
}

const FILLER = 'etaoinshrl';

/**
 * A drill of short made-up words built mostly from the given keys.
 * Made in code rather than by the model: small models don't keep to a set of letters.
 * Returns null if there are no letter keys to practise.
 */
export function buildDrill(keys) {
	const focus = [
		...new Set(
			(Array.isArray(keys) ? keys : [])
				.map((k) => String(k).toLowerCase())
				.filter((k) => /^[a-z]$/.test(k))
		)
	];
	if (focus.length === 0) return null;

	const filler = [...FILLER].filter((c) => !focus.includes(c));
	const pick = (list) => list[Math.floor(Math.random() * list.length)];
	const count = Math.max(14, focus.length);
	const words = [];

	for (let w = 0; w < count; w++) {
		const length = 3 + Math.floor(Math.random() * 4);
		const chars = [focus[w % focus.length]]; // every focus key appears at least once
		while (chars.length < length) {
			chars.push(Math.random() < 0.6 || filler.length === 0 ? pick(focus) : pick(filler));
		}
		for (let i = chars.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[chars[i], chars[j]] = [chars[j], chars[i]];
		}
		words.push(chars.join(''));
	}
	return words.join(' ');
}

const FALLBACK_PASSAGES = [
	'A small boat rocked gently against the dock while gulls circled overhead. The fisherman checked his nets, tied a careful knot, and pushed off into the grey morning water.',
	'Every good habit starts with a single repetition. Type slowly at first, keep your eyes on the screen, and let your fingers find the keys on their own.',
	'The old clock in the hallway ticked louder at night. Its brass pendulum swung back and forth, counting each second as the house slept around it.',
	'Rain drummed on the tin roof of the workshop. Inside, a carpenter sanded a chair leg until the wood felt as smooth as a river stone.',
	'Mountains look still, but they are always changing. Wind, ice, and water wear them down grain by grain over millions of quiet years.',
	'She opened the notebook to a clean page and began to sketch the garden: the crooked fence, the tall sunflowers, and a cat asleep in the shade.',
	'Bread needs only flour, water, salt, and yeast. Time does the rest, as the dough slowly rises and fills the kitchen with a warm smell.',
	'Stars that look close together in the sky may be very far apart. Their light left them long ago and has travelled for years to reach your eyes.'
];

export function fallbackPassage() {
	return FALLBACK_PASSAGES[Math.floor(Math.random() * FALLBACK_PASSAGES.length)];
}
