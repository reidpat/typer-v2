# Typer

A typing tutor. A small AI model running on your own machine, through
[Ollama](https://ollama.com), writes each practice passage. After a lesson with
mistakes, the next lesson is a drill on the keys you missed. Your WPM and
accuracy are compared with your average, which is kept in your browser.

## Requirements

- Node.js 22.17 or newer (`npm install` stops with an error on older versions)
- [Ollama](https://ollama.com/download)

## Setup

1. Pull a model. The default is `llama3.2:3b` (about 2 GB, runs fine on a CPU):

   ```bash
   ollama pull llama3.2:3b
   ```

   Make sure Ollama is running: the desktop app starts it, or run `ollama serve`.

2. Install and start the app:

   ```bash
   npm install
   npm run dev -- --open
   ```

3. Go to `/type` and start typing. Press `Esc` to skip to a new lesson.

If Ollama isn't running or the model isn't installed, the app still works: it
shows a built-in passage and a message that says what to fix.

## Configuration

Copy `.env.example` to `.env` (or set them in your shell) to change these.
They are declared and checked in `src/env.js`; an invalid `OLLAMA_URL` stops the
server at startup with a message saying why.

| Variable       | Default                  | Meaning                     |
| -------------- | ------------------------ | --------------------------- |
| `OLLAMA_URL`   | `http://127.0.0.1:11434` | Where Ollama is listening   |
| `OLLAMA_MODEL` | `llama3.2:3b`            | Which pulled model to use   |

Other small models that work: `llama3.2:1b` (fastest), `qwen2.5:3b`, `gemma3:4b`.

## How it works

- `src/routes/api/lesson/+server.js` is the only place that talks to Ollama, so
  the browser never calls the model directly.
- `src/lib/server/lessons.js` holds the prompt, cleans up the model's reply into
  plain keyboard characters, builds key drills, and has the built-in passages.
- `src/lib/components/TypingLesson.svelte` handles typing. A wrong key sends you
  back to the start of the word.

## Building

```bash
npm run build
npm run preview
```

`npm run preview` serves the production build locally. To host it elsewhere,
swap `@sveltejs/adapter-auto` in `vite.config.js` for an
[adapter](https://svelte.dev/docs/kit/adapters) that fits, such as
`@sveltejs/adapter-node`. (SvelteKit 3 has no `svelte.config.js`; its settings
live in the `sveltekit()` plugin in `vite.config.js`.)
