# Dynamic Quiz Game

A responsive, accessible web-based quiz application that tests your knowledge across various topics including science, history, geography, culture, and more. Features dynamic question loading, real-time feedback, per-question timers, and a persistent leaderboard.

## Features

✅ **Dynamic Question Loading** - Load questions from JSON file or API endpoint  
✅ **One Question at a Time** - Clean, focused interface  
✅ **Immediate Feedback** - Visual indicators for correct/incorrect answers  
✅ **Score Tracking** - Real-time score calculation and display  
✅ **Per-Question Timers** - Optional countdown timers with auto-advance  
✅ **Local Leaderboard** - Top 10 scores saved in browser localStorage  
✅ **Responsive Design** - Works on desktop, tablet, and mobile devices  
✅ **Keyboard Accessible** - Full keyboard navigation support  
✅ **Error Handling** - Graceful handling of network and data errors  

## Quick Start

### Option 1: Python HTTP Server (Recommended)
```bash
cd /path/to/web3test
python -m http.server 8000
```
Then open http://localhost:8000 in your browser.

### Option 2: Node.js HTTP Server
```bash
npx http-server -p 8000
```

### Option 3: PHP Built-in Server
```bash
php -S localhost:8000
```

## How to Play

1. **Start Quiz** - Questions load automatically and are shuffled randomly
2. **Answer Questions** - Click or tap your answer choice
3. **Get Feedback** - Correct answers show in green, incorrect in red
4. **Timer (Optional)** - Some questions have countdown timers that auto-advance when time expires
5. **View Score** - See your final score at the end
6. **Save to Leaderboard** - Enter your name to save your score
7. **Play Again** - Questions reshuffle for a new experience

## Question Format

Each question in `questions.json` follows this structure:

```json
{
  "id": 1,
  "category": "Science",
  "question": "What is the chemical symbol for water?",
  "choices": ["H2O", "O2", "CO2", "HO"],
  "answer": 0,
  "time": 15
}
```

### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | number | Yes | Unique identifier for the question |
| `category` | string | No | Question category/topic |
| `question` | string | Yes | The question text |
| `choices` | array | Yes | Array of answer options (minimum 2) |
| `answer` | number | Yes | Index of correct answer (0-based) |
| `time` | number | No | Countdown timer in seconds |

## Current Question Bank

The game includes **39 trivia questions** covering:
- Science & Technology
- History & Geography
- Food & Culture
- Art & Literature
- Sports & Entertainment
- Mythology & Folklore
- And more!

## Technical Details

### Architecture
- **Pure vanilla JavaScript** (ES6+ modules)
- **No frameworks or dependencies**
- **Static files only** - easy to deploy anywhere
- **localStorage** for leaderboard persistence

### Files
```
web3test/
├── index.html       # Main HTML structure
├── styles.css       # Responsive styling
├── app.js          # Quiz logic and state management
├── questions.json  # Question database (39 questions)
└── README.md       # This file
```

### Browser Requirements
- ES6+ support (modern browsers)
- localStorage enabled
- JavaScript enabled

### Key Behaviors

**Timer System:**
- Timers are per-question (not global)
- Only questions with `time` property show timers
- When timer reaches 0:
  - Correct answer is revealed
  - After 1.5 seconds, automatically advances to next question
  - Manual actions (clicking answer/next) cancel auto-advance

**Scoring:**
- +1 point for each correct answer
- No penalty for incorrect or timeout
- Final score displayed as: "You scored X / Y"

**Leaderboard:**
- Stores top 10 scores
- Sorted by score (highest first), then date (newest first)
- Data stored in localStorage key: `quiz_leaderboard`
- Format: `{name, score, total, date}`
- Handles corrupted data gracefully

## Customization

### Adding Questions
Edit `questions.json` and add new question objects following the format above.

### Changing Timer Defaults
Modify the `time` property in individual questions or remove it for no timer.

### Adjusting Auto-Advance Delay
In `app.js`, find `handleTimeout()` and change the timeout value (currently 1500ms).

### Styling
All styles are in `styles.css`. Key CSS variables in `:root`:
```css
--bg: #0f1724;        /* Background color */
--accent: #6ee7b7;    /* Primary accent */
--primary: #60a5fa;   /* Primary button */
--danger: #fb7185;    /* Error/warning */
```

## Error Handling

The application handles:
- ❌ Failed question loading (network errors)
- ❌ Invalid JSON format
- ❌ Missing required question fields
- ❌ Corrupted localStorage data
- ❌ Out-of-range answer indices

All errors display user-friendly messages without breaking the app.

## Accessibility

- ✓ Semantic HTML structure
- ✓ ARIA attributes for screen readers
- ✓ Keyboard navigation (Tab, Enter, Space)
- ✓ Focus indicators on all interactive elements
- ✓ High contrast text and backgrounds
- ✓ Large touch targets for mobile

## API Integration (Optional)

To load questions from an API instead of JSON file, modify `app.js`:

```javascript
const QUESTIONS_URL = 'https://your-api.com/questions';
```

Ensure your API returns an array of question objects in the same format.

## Future Enhancements

Potential features to add:
- [ ] Category filtering
- [ ] Difficulty levels
- [ ] Question explanations after answers
- [ ] Sound effects and animations
- [ ] Dark/light theme toggle
- [ ] Backend leaderboard API
- [ ] Multi-language support
- [ ] Share scores on social media

## License

MIT License - Feel free to use, modify, and distribute.

## Credits

Built with vanilla JavaScript, HTML5, and CSS3.  
No external dependencies required.