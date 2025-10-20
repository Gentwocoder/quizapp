# Dynamic Quiz Game

A small static web quiz that loads questions from `questions.json` (or an API endpoint), shows one question at a time, provides immediate feedback, tracks score, optional per-question timer, and a local leaderboard stored in localStorage.

How to run

Open `index.html` in a browser. For full functionality (module scripts and fetch), serve with a local static server, for example:

# Python 3
python -m http.server 8000

Then open http://localhost:8000 in your browser.

JSON format

Each question is an object with these fields:
- id: number
- category: string (optional)
- question: string
- choices: array of strings
- answer: index of correct choice (0-based)
- time: optional seconds for timer (if present the question will show a countdown)

Notes

- Leaderboard uses `localStorage` (key `quiz_leaderboard`). It stores an array of {name,score,date}.
- Error handling gracefully shows an error message and allows retry.

License: MIT