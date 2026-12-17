<script>
	let { text, onProgress, onComplete, onSkip } = $props();

	// Words and the spaces between them are separate tokens, so words wrap as a unit.
	function tokenize(t) {
		const tokens = [];
		let start = 0;
		for (let i = 0; i <= t.length; i++) {
			if (i === t.length || t[i] === ' ') {
				if (i > start) tokens.push({ start, end: i, isSpace: false });
				if (i < t.length) tokens.push({ start: i, end: i + 1, isSpace: true });
				start = i + 1;
			}
		}
		return tokens;
	}

	let characters = $derived([...text]);
	let tokens = $derived(tokenize(text));

	let index = $state(0); // position of the next character to type
	let keystrokes = $state(0); // every key that was meant as a character, right or wrong
	let mistakes = 0;
	let correctSinceStart = 0; // correct keys after the first, which starts the timer
	let startTime = null;
	let missed = []; // the expected character each time a key was wrong
	let finished = false;

	// On a mistake, go back to the start of the current word.
	function wordStart(i) {
		if (characters[i] === ' ') return i;
		let s = i;
		while (s > 0 && characters[s - 1] !== ' ') s--;
		return s;
	}

	function currentStats() {
		const minutes = startTime === null ? 0 : (performance.now() - startTime) / 60000;
		const wpm = minutes > 0 ? correctSinceStart / 5 / minutes : 0;
		const accuracy = keystrokes > 0 ? ((keystrokes - mistakes) / keystrokes) * 100 : null;
		return {
			wpm: Math.round(wpm * 100) / 100,
			accuracy: accuracy === null ? null : Math.round(accuracy * 10) / 10,
			errors: [...missed]
		};
	}

	function handleKeydown(event) {
		if (finished || event.ctrlKey || event.metaKey || event.altKey) return;

		if (event.key === 'Escape') {
			event.preventDefault();
			onSkip?.();
			return;
		}
		// Shift, Tab, arrows, function keys and so on are left to the browser.
		if (event.key.length !== 1) return;
		event.preventDefault(); // stops Space scrolling the page and ' opening quick find

		const firstKey = startTime === null;
		if (firstKey) startTime = performance.now();
		keystrokes++;

		const expected = characters[index];
		if (event.key === expected) {
			if (!firstKey) correctSinceStart++;
			index++;
			if (index >= characters.length) {
				finished = true;
				onComplete?.(currentStats());
				return;
			}
		} else {
			mistakes++;
			missed.push(expected);
			index = wordStart(index);
		}
		onProgress?.(currentStats());
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="typing-wrapper">
	<div class="text-wrapper">
		<div class="text-content" data-testid="lesson-text">
			{#each tokens as token}
				<span class="word" class:space={token.isSpace}>
					{#each characters.slice(token.start, token.end) as char, i}
						{@const at = token.start + i}
						{@const shown = token.isSpace ? '\u00A0' : char}
						{#if at === index}
							<!-- Re-created on every key so the blink restarts. -->
							{#key keystrokes}
								<span class="next-letter blink-me">{shown}</span>
							{/key}
						{:else}
							<span class={at < index ? 'complete-text' : 'incomplete-text'}>{shown}</span>
						{/if}
					{/each}
				</span>
			{/each}
		</div>
	</div>
</div>

<style>
	.typing-wrapper {
		--main: #c4c2b9;
		margin: auto;
		width: 80%;
		max-width: 1200px;
		padding: 20px;
		margin-top: 0px;
	}
	.word {
		display: inline-block;
		white-space: nowrap;
	}
	.space {
		white-space: pre;
	}
	.text-wrapper {
		padding: 2rem;
		border-radius: 5px;
		background-color: rgba(0, 0, 0, 0.2);
	}
	.text-content {
		font-family: 'Roboto Mono', monospace;
		font-size: 1.5rem;
		line-height: 1.6;
		color: var(--main);
		word-wrap: break-word;
		white-space: pre-wrap;
	}
	.complete-text {
		color: #575757;
	}
	.next-letter {
		color: var(--main);
		display: inline-block;
		min-width: 0.5em;
		line-height: 0.99;
		box-sizing: border-box;
	}
	.blink-me {
		animation: blinker 0.7s step-end 0s infinite;
		background-color: white;
		color: black;
	}

	@keyframes blinker {
		50% {
			background-color: transparent;
			color: white;
		}
	}
</style>
