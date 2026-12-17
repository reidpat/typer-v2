// Finished-lesson history, kept in localStorage under the same key as before.
const KEY = 'typingStats';

export function readHistory() {
	try {
		const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		return Array.isArray(stored?.lessons) ? stored.lessons : [];
	} catch {
		return [];
	}
}

/** Append one finished lesson and return the full list. */
export function saveLesson({ wpm, accuracy }) {
	const lessons = readHistory();
	lessons.push({ wpm, accuracy, date: new Date().toISOString() });
	localStorage.setItem(KEY, JSON.stringify({ lessons }));
	return lessons;
}

/** Average WPM and accuracy, or nulls when there is no usable history. */
export function averages(lessons) {
	const valid = lessons
		.map((l) => ({ wpm: Number(l.wpm), accuracy: Number(l.accuracy) }))
		.filter((l) => Number.isFinite(l.wpm) && Number.isFinite(l.accuracy));
	if (valid.length === 0) return { wpm: null, accuracy: null, count: 0 };
	const sum = (key) => valid.reduce((total, l) => total + l[key], 0);
	return {
		wpm: sum('wpm') / valid.length,
		accuracy: sum('accuracy') / valid.length,
		count: valid.length
	};
}
