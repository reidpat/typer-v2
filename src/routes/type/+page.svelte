<script>
	import { onMount } from 'svelte';
	import TypingLesson from '#lib/components/TypingLesson.svelte';
	import Stats from '#lib/components/Stats.svelte';
	import { averages, readHistory, saveLesson } from '#lib/history.js';

	let lesson = $state(null); // { text, source, warning? }
	let loading = $state(false);
	let failure = $state('');
	let live = $state({ wpm: 0, accuracy: null, errors: [] });
	let focus = $state([]); // keys the current drill practises
	let history = $state([]);
	let avg = $derived(averages(history));

	/**
	 * @param {'prose' | 'drill'} mode
	 * @param {boolean} keepStats leave the finished lesson's numbers up until typing starts
	 */
	async function loadLesson(mode, keepStats = false) {
		loading = true;
		failure = '';
		lesson = null;
		if (!keepStats) live = { wpm: 0, accuracy: null, errors: [] };
		try {
			const res = await fetch('/api/lesson', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ mode, focus: $state.snapshot(focus) })
			});
			if (!res.ok) throw new Error(`the server answered ${res.status}`);
			lesson = await res.json();
		} catch (err) {
			failure = `Couldn't load a lesson: ${err.message}.`;
		} finally {
			loading = false;
		}
	}

	function lettersIn(keys) {
		return [...new Set(keys.map((k) => k.toLowerCase()).filter((k) => /^[a-z]$/.test(k)))];
	}

	function handleComplete(result) {
		live = { ...result, errors: [] };
		history = saveLesson({ wpm: result.wpm, accuracy: result.accuracy });

		// After a prose lesson with mistakes, drill the missed keys; then go back to prose.
		const missed = lettersIn(result.errors);
		const drillNext = lesson?.source !== 'drill' && missed.length > 0;
		focus = drillNext ? missed : [];
		loadLesson(drillNext ? 'drill' : 'prose', true);
	}

	function handleSkip() {
		focus = [];
		loadLesson('prose');
	}

	onMount(() => {
		history = readHistory();
		loadLesson('prose');
	});
</script>

<div class="m-20">
	<Stats
		wpm={live.wpm}
		accuracy={live.accuracy}
		errors={live.errors}
		{focus}
		avgWpm={avg.wpm}
		avgAccuracy={avg.accuracy}
	/>
	<div class="divider w-4/5 m-auto"></div>

	{#if lesson?.warning}
		<div role="alert" class="alert alert-warning w-4/5 m-auto mt-4" data-testid="warning">
			{lesson.warning}
		</div>
	{/if}

	{#if loading}
		<div class="w-4/5 m-auto flex flex-col justify-center items-center gap-2 p-4">
			<div class="skeleton h-6 w-full"></div>
			<div class="skeleton h-6 w-full"></div>
		</div>
	{:else if lesson}
		{#key lesson}
			<TypingLesson
				text={lesson.text}
				onProgress={(stats) => (live = stats)}
				onComplete={handleComplete}
				onSkip={handleSkip}
			/>
		{/key}
		<span class="m-auto w-3/5 text-center flex justify-center items-center gap-4">
			Press 'esc' to skip to a new lesson
		</span>
	{:else if failure}
		<div class="w-4/5 m-auto mt-4 flex flex-col items-center gap-4">
			<div role="alert" class="alert alert-error">{failure}</div>
			<button class="btn" onclick={() => loadLesson('prose')}>Try again</button>
		</div>
	{/if}
</div>
