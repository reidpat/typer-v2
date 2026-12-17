<script>
	let { wpm = 0, accuracy = null, errors = [], focus = [], avgWpm = null, avgAccuracy = null } =
		$props();

	// "+1.25" / "-0.50" against the average, or nothing when there is nothing to compare.
	function diff(value, average) {
		if (value === null || average === null) return null;
		const text = (value - average).toFixed(2);
		const sign = Math.sign(Number(text));
		return { text: sign === 0 ? '0.00' : `${sign > 0 ? '+' : ''}${text}`, colour: ['text-red-300', '', 'text-green-300'][sign + 1] };
	}

	// Nothing typed yet (accuracy is null): no comparison.
	let wpmDiff = $derived(accuracy === null ? null : diff(wpm, avgWpm));
	let accuracyDiff = $derived(diff(accuracy, avgAccuracy));
</script>

<div class="m-auto w-3/5 flex flex-wrap justify-start items-center gap-4" data-testid="stats">
	<div>
		WPM: {wpm.toFixed(2)}
		{#if wpmDiff}
			<span class={wpmDiff.colour}>({wpmDiff.text})</span>
		{/if}
	</div>
	<div>
		Accuracy: {accuracy === null ? '—' : `${accuracy.toFixed(1)}%`}
		{#if accuracyDiff}
			<span class={accuracyDiff.colour}>({accuracyDiff.text})</span>
		{/if}
	</div>
	<div>
		<span>Errors:</span>
		<span style="color: red;">{errors.join(',')}</span>
	</div>
	<div>
		<span>Focus:</span>
		<span class="text-green-300">{focus.join(',')}</span>
	</div>
</div>
