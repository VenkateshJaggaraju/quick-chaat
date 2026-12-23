import { useEffect, useState } from 'react'
import '../styles/Games.css'

type GameKey =
  | 'dragger' | 'counterfeit' | 'memory' | 'word-scramble'
  | '2048' | 'color-lines' | 'sudoku' | 'tic-tac-toe' | 'connect-four'
  | 'minesweeper' | 'hangman' | 'anagram' | 'odd-one-out' | 'quick-math'
  | 'pattern-recall' | 'emoji-quiz' | 'food-trivia' | 'reaction-tap'
  | 'number-memory' | 'word-chain' | 'simon-says' | 'logic-grid'
  | 'higher-lower' | 'find-pair' | 'riddle-bite' | 'spice-route' | 'pair-flip'

type QuickQuestion = { prompt: string; options: string[]; answer: string }

type QuickGame = {
  key: GameKey
  title: string
  description: string
  detail: string
  icon: string
  prompt: string
  options: string[]
  answer: string
}

const TARGET_CHALLENGES = 50
const TOTAL_PUZZLE_LEVELS = 50

const quickGames: QuickGame[] = [
  { key: '2048', title: '2048', description: 'Choose the next tile and keep your number streak alive.', detail: 'Number strategy', icon: '🔢', prompt: 'What comes after 128 in the power-of-two sequence?', options: ['192', '256', '512'], answer: '256' },
  { key: 'color-lines', title: 'Color Lines', description: 'Spot the color that does not belong in the line.', detail: 'Color focus', icon: '🎨', prompt: 'Which color is different?', options: ['🟠 🟠 🟠', '🔵 🟢 🔵', '🟣 🟣 🟣'], answer: '🔵 🟢 🔵' },
  { key: 'sudoku', title: 'Sudoku Mini', description: 'Solve a tiny number grid one clue at a time.', detail: 'Logic puzzle', icon: '🔲', prompt: 'Complete the row: 1, 2, 3, 1, 2, ?', options: ['1', '2', '3'], answer: '3' },
  { key: 'tic-tac-toe', title: 'Tic-Tac-Toe', description: 'Choose the winning move in this classic grid.', detail: 'Classic strategy', icon: '⭕', prompt: 'If X has two corners, what should O play first?', options: ['The center', 'A corner', 'The edge'], answer: 'The center' },
  { key: 'connect-four', title: 'Connect Four', description: 'Find the move that connects four before your opponent.', detail: 'Board strategy', icon: '🔴', prompt: 'How many discs must connect to win?', options: ['3', '4', '5'], answer: '4' },
  { key: 'minesweeper', title: 'Minesweeper', description: 'Use the clues and choose the safest square.', detail: 'Deduction game', icon: '💣', prompt: 'A clue says 1. What does it mean?', options: ['One mine nearby', 'One safe tile', 'One row left'], answer: 'One mine nearby' },
  { key: 'hangman', title: 'Hangman', description: 'Guess the hidden food word before the guesses run out.', detail: 'Word guessing', icon: '🪢', prompt: 'Guess the missing letter: P _ Z Z A', options: ['I', 'E', 'O'], answer: 'I' },
  { key: 'anagram', title: 'Anagram', description: 'Rearrange letters quickly to reveal the hidden word.', detail: 'Word puzzle', icon: '🔤', prompt: 'Unscramble: “TAE”', options: ['EAT', 'TEA', 'Both EAT and TEA'], answer: 'Both EAT and TEA' },
  { key: 'odd-one-out', title: 'Odd One Out', description: 'Find the item that breaks the pattern.', detail: 'Pattern spotting', icon: '👀', prompt: 'Which one is different?', options: ['🍎', '🍊', '🥕'], answer: '🥕' },
  { key: 'quick-math', title: 'Quick Math', description: 'Answer a fast calculation before your brain changes lanes.', detail: 'Mental arithmetic', icon: '➗', prompt: 'What is 18 + 7?', options: ['24', '25', '26'], answer: '25' },
  { key: 'pattern-recall', title: 'Pattern Recall', description: 'Remember the sequence and choose what comes next.', detail: 'Short-term memory', icon: '🧠', prompt: 'What comes next? 🔴 🔵 🔴 🔵 ?', options: ['🔴', '🟢', '🟡'], answer: '🔴' },
  { key: 'emoji-quiz', title: 'Emoji Quiz', description: 'Decode the food phrase hidden in a few emojis.', detail: 'Visual quiz', icon: '😄', prompt: 'What food is this? 🍎 + 🥧', options: ['Apple pie', 'Fruit salad', 'Apple juice'], answer: 'Apple pie' },
  { key: 'food-trivia', title: 'Food Trivia', description: 'Test your everyday food knowledge with a quick question.', detail: 'Trivia challenge', icon: '🍽️', prompt: 'Which ingredient makes bread rise?', options: ['Yeast', 'Salt', 'Pepper'], answer: 'Yeast' },
  { key: 'reaction-tap', title: 'Reaction Tap', description: 'Stay alert and choose the action that matches the signal.', detail: 'Focus test', icon: '⚡', prompt: 'The signal is GREEN. What should you do?', options: ['Tap now', 'Wait', 'Close the game'], answer: 'Tap now' },
  { key: 'number-memory', title: 'Number Memory', description: 'Hold a short number sequence in your mind and recall it.', detail: 'Memory test', icon: '🔐', prompt: 'Remember 4-8-2. What was the middle number?', options: ['4', '8', '2'], answer: '8' },
  { key: 'word-chain', title: 'Word Chain', description: 'Continue the chain by finding a word with the right first letter.', detail: 'Language game', icon: '🔗', prompt: 'Continue: FOOD → ?', options: ['DISH', 'PLATE', 'RICE'], answer: 'DISH' },
  { key: 'simon-says', title: 'Simon Says', description: 'Follow the instruction only when Simon says it.', detail: 'Listening game', icon: '🗣️', prompt: 'Simon says: choose the fruit.', options: ['🍕', '🍓', '🍔'], answer: '🍓' },
  { key: 'logic-grid', title: 'Logic Grid', description: 'Use the clue to match the right person, place, or item.', detail: 'Reasoning game', icon: '🧩', prompt: 'If A is taller than B and B is taller than C, who is shortest?', options: ['A', 'B', 'C'], answer: 'C' },
  { key: 'higher-lower', title: 'Higher or Lower', description: 'Predict whether the next number will be higher or lower.', detail: 'Prediction game', icon: '📈', prompt: 'The sequence is 2, 4, 8. The next number is…', options: ['Higher than 8', 'Lower than 8', 'Equal to 8'], answer: 'Higher than 8' },
  { key: 'find-pair', title: 'Find a Pair', description: 'Choose the two items that naturally belong together.', detail: 'Association game', icon: '🧷', prompt: 'Which pair belongs together?', options: ['🍞 + 🧈', '🍎 + 🔨', '🍜 + 🚲'], answer: '🍞 + 🧈' },
  { key: 'riddle-bite', title: 'Riddle Bite', description: 'Crack short food riddles with lateral thinking.', detail: 'Food riddles', icon: '🥠', prompt: 'I have layers but no skin, and make cooks cry. What am I?', options: ['Onion', 'Cabbage', 'Garlic'], answer: 'Onion' },
  { key: 'spice-route', title: 'Spice Route', description: 'Match flavors, aromatics, and pantry staples.', detail: 'Flavor trivia', icon: '🫙', prompt: 'Which spice is famously harvested from crocus flowers?', options: ['Saffron', 'Clove', 'Star anise'], answer: 'Saffron' },
  { key: 'pair-flip', title: 'Pair Flip', description: 'Spot classic culinary pairings in a flash.', detail: 'Quick pairing', icon: '🥂', prompt: 'What classically tops a classic Margherita pizza?', options: ['Basil & mozzarella', 'Pickles & mustard', 'Peanut butter & jam'], answer: 'Basil & mozzarella' },
]

const questionVariants: Partial<Record<GameKey, QuickQuestion[]>> = {
  '2048': [
    { prompt: 'What comes after 256 in the power-of-two sequence?', options: ['384', '512', '768'], answer: '512' },
    { prompt: 'Merging two 64 tiles produces which tile?', options: ['128', '256', '512'], answer: '128' },
    { prompt: 'Which tile comes right before 2048?', options: ['512', '1024', '4096'], answer: '1024' },
    { prompt: 'What is 512 + 512 in 2048?', options: ['1000', '1024', '2048'], answer: '1024' },
    { prompt: 'Which corner strategy helps keep high tiles organized?', options: ['Scatter randomly', 'Anchor one corner', 'Clear the bottom row'], answer: 'Anchor one corner' },
  ],
  'color-lines': [
    { prompt: 'Which color is different?', options: ['🟢 🟢 🟢', '🟡 🟡 🔴', '🔵 🔵 🔵'], answer: '🟡 🟡 🔴' },
    { prompt: 'Spot the odd line:', options: ['🟣 🟣 🟣', '🟠 🟠 🟠', '🟤 ⚪ 🟤'], answer: '🟤 ⚪ 🟤' },
    { prompt: 'Which sequence is NOT uniform?', options: ['🔴 🔴 🔴', '🟢 🔵 🟢', '🟡 🟡 🟡'], answer: '🟢 🔵 🟢' },
    { prompt: 'Find the mismatch:', options: ['⚫ ⚫ ⚫', '⚪ ⚪ ⚪', '🔴 🔴 🟡'], answer: '🔴 🔴 🟡' },
    { prompt: 'Which line has a rogue tile?', options: ['🔵 🔵 🔵', '🟠 🟠 🟠', '🟢 🟢 🟣'], answer: '🟢 🟢 🟣' },
  ],
  sudoku: [
    { prompt: 'Complete the row: 3, 1, 2, 3, 1, ?', options: ['1', '2', '3'], answer: '2' },
    { prompt: 'In a 1–4 mini row [1, 3, ?, 4], which number is missing?', options: ['1', '2', '3'], answer: '2' },
    { prompt: 'Complete the repeating block: 2, 4, 1, 2, 4, ?', options: ['1', '2', '4'], answer: '1' },
    { prompt: 'A valid 3×3 Sudoku box must contain digits…', options: ['1 to 3 once each', '1 to 9 three times', 'Only even numbers'], answer: '1 to 3 once each' },
    { prompt: 'In [4, ?, 2, 1], what fills the gap so 1–4 appear once?', options: ['2', '3', '4'], answer: '3' },
  ],
  'tic-tac-toe': [
    { prompt: 'How many squares are on a Tic-Tac-Toe board?', options: ['6', '9', '12'], answer: '9' },
    { prompt: 'How many total winning lines (rows, columns, diagonals) exist?', options: ['6', '8', '9'], answer: '8' },
    { prompt: 'If X has two in a row with one open square, what should O do?', options: ['Block the square', 'Play the opposite edge', 'Pass'], answer: 'Block the square' },
    { prompt: 'Which starting square participates in the most winning lines?', options: ['Center', 'Top edge', 'Bottom edge'], answer: 'Center' },
    { prompt: 'When all 9 squares are full with no 3-in-a-row, the result is…', options: ['A draw', 'X wins', 'O wins'], answer: 'A draw' },
  ],
  'connect-four': [
    { prompt: 'How many columns are on a Connect Four board?', options: ['5', '7', '9'], answer: '7' },
    { prompt: 'How many rows are on a standard Connect Four board?', options: ['5', '6', '8'], answer: '6' },
    { prompt: 'In which directions can you win?', options: ['Horizontal & vertical only', 'Diagonals only', 'Horizontal, vertical, and diagonal'], answer: 'Horizontal, vertical, and diagonal' },
    { prompt: 'Which column is generally strongest for opening control?', options: ['Center column', 'Far-left edge', 'Far-right edge'], answer: 'Center column' },
    { prompt: 'Where does a dropped disc always land?', options: ['Lowest open slot in that column', 'Top slot', 'Randomly'], answer: 'Lowest open slot in that column' },
  ],
  minesweeper: [
    { prompt: 'What should you do when a square is marked with a flag?', options: ['Open it', 'Leave it alone', 'Move it'], answer: 'Leave it alone' },
    { prompt: 'A safe square shows 0. What does that reveal?', options: ['No adjacent mines', 'One mine below', 'Game over'], answer: 'No adjacent mines' },
    { prompt: 'A 2 clue has 2 flagged neighbors. Are remaining covered neighbors safe?', options: ['Yes', 'No', 'Only diagonals'], answer: 'Yes' },
    { prompt: 'How many neighbors can an interior square check?', options: ['4', '6', '8'], answer: '8' },
    { prompt: 'What happens if you click an unflagged mine?', options: ['Round ends', 'Score doubles', 'Flag appears'], answer: 'Round ends' },
  ],
  hangman: [
    { prompt: 'Guess the missing letter: B _ N A N A', options: ['A', 'E', 'I'], answer: 'A' },
    { prompt: 'Guess the missing letter: T _ C O', options: ['A', 'O', 'U'], answer: 'A' },
    { prompt: 'Guess the missing letter: S O _ P', options: ['U', 'A', 'I'], answer: 'U' },
    { prompt: 'Guess the missing letter: M _ N G O', options: ['A', 'E', 'O'], answer: 'A' },
    { prompt: 'Guess the missing letter: B R _ A D', options: ['E', 'I', 'O'], answer: 'E' },
  ],
  anagram: [
    { prompt: 'Unscramble: “RTA”', options: ['RAT', 'ART', 'Both RAT and ART'], answer: 'Both RAT and ART' },
    { prompt: 'Unscramble: “LIME”', options: ['MILE', 'LAME', 'MULE'], answer: 'MILE' },
    { prompt: 'Unscramble: “PAER”', options: ['PEAR', 'PARE', 'Both PEAR and PARE'], answer: 'Both PEAR and PARE' },
    { prompt: 'Unscramble: “TARO”', options: ['ROAT', 'TARO', 'TORA'], answer: 'TARO' },
    { prompt: 'Unscramble: “FLOW”', options: ['WOLF', 'FOUL', 'FLAW'], answer: 'WOLF' },
  ],
  'odd-one-out': [
    { prompt: 'Which one is different?', options: ['🔺', '🔵', '🔻'], answer: '🔵' },
    { prompt: 'Which one is NOT a dairy item?', options: ['🧀', '🥛', '🥩'], answer: '🥩' },
    { prompt: 'Which one is NOT a beverage?', options: ['☕', '🍵', '🥨'], answer: '🥨' },
    { prompt: 'Which one is NOT baked?', options: ['🥐', '🧁', '🍣'], answer: '🍣' },
    { prompt: 'Which one is NOT a utensil?', options: ['🥄', '🍴', '🍉'], answer: '🍉' },
  ],
  'quick-math': [
    { prompt: 'What is 7 × 6?', options: ['36', '42', '48'], answer: '42' },
    { prompt: 'What is 100 - 37?', options: ['63', '67', '73'], answer: '63' },
    { prompt: 'What is 9 × 9?', options: ['72', '81', '90'], answer: '81' },
    { prompt: 'What is 48 ÷ 6?', options: ['6', '7', '8'], answer: '8' },
    { prompt: 'What is 15 + 28?', options: ['42', '43', '44'], answer: '43' },
  ],
  'pattern-recall': [
    { prompt: 'What comes next? 🟢 🟢 🟡 🟢 🟢 🟡 ?', options: ['🟢', '🟡', '🔵'], answer: '🟢' },
    { prompt: 'What comes next? ⭐ ⭐ 🌙 ⭐ ⭐ ?', options: ['🌙', '⭐', '☀️'], answer: '🌙' },
    { prompt: 'What comes next? 1, 3, 5, 7, ?', options: ['8', '9', '10'], answer: '9' },
    { prompt: 'What comes next? A, C, E, G, ?', options: ['H', 'I', 'J'], answer: 'I' },
    { prompt: 'What comes next? 🟥 🟦 🟩 🟥 🟦 ?', options: ['🟩', '🟥', '🟦'], answer: '🟩' },
  ],
  'emoji-quiz': [
    { prompt: 'What food is this? 🥜 + 🧈', options: ['Peanut butter', 'Popcorn', 'Pancake'], answer: 'Peanut butter' },
    { prompt: 'What food is this? 🧀 + 🍔', options: ['Cheeseburger', 'Hot dog', 'Sandwich'], answer: 'Cheeseburger' },
    { prompt: 'What food is this? 🍦 + 🥄', options: ['Sundae', 'Milkshake', 'Waffle'], answer: 'Sundae' },
    { prompt: 'What food is this? 🌶️ + 🐕', options: ['Chili dog', 'Taco', 'Nachos'], answer: 'Chili dog' },
    { prompt: 'What food is this? 🍋 + 💧', options: ['Lemonade', 'Iced tea', 'Smoothie'], answer: 'Lemonade' },
  ],
  'food-trivia': [
    { prompt: 'Which fruit is traditionally yellow when ripe?', options: ['Banana', 'Blueberry', 'Cherry'], answer: 'Banana' },
    { prompt: 'Which grain is the main ingredient in traditional risotto?', options: ['Arborio rice', 'Couscous', 'Quinoa'], answer: 'Arborio rice' },
    { prompt: 'Which dairy product is cultured and tangy?', options: ['Yogurt', 'Heavy cream', 'Ghee'], answer: 'Yogurt' },
    { prompt: 'Guacamole is primarily mashed from which fruit?', options: ['Avocado', 'Kiwi', 'Cucumber'], answer: 'Avocado' },
    { prompt: 'Which herb is classic in pesto Genovese?', options: ['Sweet basil', 'Rosemary', 'Dill'], answer: 'Sweet basil' },
  ],
  'reaction-tap': [
    { prompt: 'The signal is RED. What should you do?', options: ['Tap now', 'Wait', 'Speed up'], answer: 'Wait' },
    { prompt: 'The light flashes AMBER. Best move?', options: ['Prepare to stop', 'Mash full speed', 'Ignore it'], answer: 'Prepare to stop' },
    { prompt: 'A false-start warning appears. What do you do?', options: ['Hold until go', 'Double tap', 'Quit'], answer: 'Hold until go' },
    { prompt: 'GO! appears on screen. Action?', options: ['Tap immediately', 'Count to 5', 'Wait for red'], answer: 'Tap immediately' },
    { prompt: 'Timer hits 0.0s with green badge. Move?', options: ['Tap now', 'Wait for reset', 'Close tab'], answer: 'Tap now' },
  ],
  'number-memory': [
    { prompt: 'Remember 7-3-9. What was the last number?', options: ['7', '3', '9'], answer: '9' },
    { prompt: 'Remember 5-1-6-2. What was the first number?', options: ['5', '1', '6'], answer: '5' },
    { prompt: 'Remember 9-0-4. What was the middle number?', options: ['9', '0', '4'], answer: '0' },
    { prompt: 'Remember 2-6-8-4. What was the third number?', options: ['6', '8', '4'], answer: '8' },
    { prompt: 'Remember 1-9-3. Sum of first and last?', options: ['4', '10', '12'], answer: '4' },
  ],
  'word-chain': [
    { prompt: 'Continue: RICE → ?', options: ['CAKE', 'CLOUD', 'CHAIR'], answer: 'CAKE' },
    { prompt: 'Continue: SOUP → ?', options: ['PIE', 'APPLE', 'BREAD'], answer: 'PIE' },
    { prompt: 'Continue: TACO → ?', options: ['OLIVE', 'SALAD', 'MELON'], answer: 'OLIVE' },
    { prompt: 'Continue: MILK → ?', options: ['KIWI', 'PEAR', 'FIG'], answer: 'KIWI' },
    { prompt: 'Continue: PLUM → ?', options: ['MANGO', 'LIME', 'PEACH'], answer: 'MANGO' },
  ],
  'simon-says': [
    { prompt: 'Simon says: choose the drink.', options: ['🍵', '🍞', '🍰'], answer: '🍵' },
    { prompt: 'Choose the dessert (no Simon prefix, just answer).', options: ['🍨', '🥦', '🧂'], answer: '🍨' },
    { prompt: 'Simon says: pick the yellow item.', options: ['🍌', '🍇', '🫐'], answer: '🍌' },
    { prompt: 'Simon says: tap the round pastry.', options: ['🍩', '🥖', '🌮'], answer: '🍩' },
    { prompt: 'Simon says: choose the citrus.', options: ['🍋', '🥔', '🧅'], answer: '🍋' },
  ],
  'logic-grid': [
    { prompt: 'If Monday comes before Tuesday, which comes later?', options: ['Monday', 'Tuesday', 'Sunday'], answer: 'Tuesday' },
    { prompt: 'All apples are fruit. Gala is an apple. Therefore…', options: ['Gala is fruit', 'Gala is meat', 'Fruit is Gala'], answer: 'Gala is fruit' },
    { prompt: 'Box A is larger than Box B, and Box C is smaller than Box B. Largest box?', options: ['Box A', 'Box B', 'Box C'], answer: 'Box A' },
    { prompt: 'If it rains, the street gets wet. Street is dry. So…', options: ['Not raining', 'Definitely snowing', 'Flooding'], answer: 'Not raining' },
    { prompt: 'Sam finishes before Mia; Mia finishes before Leo. Who is last?', options: ['Sam', 'Mia', 'Leo'], answer: 'Leo' },
  ],
  'higher-lower': [
    { prompt: 'The sequence is 10, 8, 6. The next number is…', options: ['Higher than 6', 'Lower than 6', 'Equal to 6'], answer: 'Lower than 6' },
    { prompt: 'Sequence: 1, 2, 4. Next number is…', options: ['Higher than 4', 'Lower than 4', 'Equal to 4'], answer: 'Higher than 4' },
    { prompt: 'Sequence: 50, 50, 50. Next number is…', options: ['Higher than 50', 'Lower than 50', 'Equal to 50'], answer: 'Equal to 50' },
    { prompt: 'Sequence: 100, 75, 50. Next number is…', options: ['Higher than 50', 'Lower than 50', 'Equal to 50'], answer: 'Lower than 50' },
    { prompt: 'Sequence: 3, 9, 27. Next number is…', options: ['Higher than 27', 'Lower than 27', 'Equal to 27'], answer: 'Higher than 27' },
  ],
  'find-pair': [
    { prompt: 'Which pair belongs together?', options: ['☕ + 🍪', '🍉 + 🧤', '🍔 + 📚'], answer: '☕ + 🍪' },
    { prompt: 'Which pair belongs together?', options: ['🧂 + 🫙', '🍝 + 👟', '🍟 + 🔭'], answer: '🧂 + 🫙' },
    { prompt: 'Which pair belongs together?', options: ['🥞 + 🍯', '🥗 + 🎸', '🍕 + ⚓'], answer: '🥞 + 🍯' },
    { prompt: 'Which pair belongs together?', options: ['🍵 + 🍋', '🥩 + 🚲', '🧀 + 🧸'], answer: '🍵 + 🍋' },
    { prompt: 'Which pair belongs together?', options: ['🥣 + 🥄', '🍰 + 🔨', '🌮 + 🧤'], answer: '🥣 + 🥄' },
  ],
  'riddle-bite': [
    { prompt: 'Full of holes yet still holds water. What am I?', options: ['Sponge', 'Colander', 'Sieve'], answer: 'Sponge' },
    { prompt: 'I get whiter the dirtier I get. What am I?', options: ['Chalkboard', 'Eraser', 'Apron'], answer: 'Chalkboard' },
    { prompt: 'I have teeth yet never bite. What am I?', options: ['Saw / comb', 'Fork', 'Grater'], answer: 'Saw / comb' },
    { prompt: 'Break me and I am useful; keep me whole and I wait. What am I?', options: ['Egg', 'Plate', 'Glass'], answer: 'Egg' },
    { prompt: 'I have a neck but no head. What am I?', options: ['Bottle', 'Spoon', 'Bowl'], answer: 'Bottle' },
  ],
  'spice-route': [
    { prompt: 'Which warm spice is common in chai masala?', options: ['Cardamom', 'Oregano', 'Thyme'], answer: 'Cardamom' },
    { prompt: 'Smoked paprika gets its color mainly from…', options: ['Dried peppers', 'Turmeric root', 'Beet sugar'], answer: 'Dried peppers' },
    { prompt: 'Which seed is ground to make Dijon mustard?', options: ['Mustard seed', 'Sesame seed', 'Poppy seed'], answer: 'Mustard seed' },
    { prompt: 'Star anise tastes most similar to…', options: ['Licorice', 'Mint', 'Ginger'], answer: 'Licorice' },
    { prompt: 'Which spice turns curries bright golden-yellow?', options: ['Turmeric', 'Sumac', 'Clove'], answer: 'Turmeric' },
  ],
  'pair-flip': [
    { prompt: 'Classic pairing with fish & chips?', options: ['Malt vinegar & lemon', 'Maple syrup', 'Soy & wasabi'], answer: 'Malt vinegar & lemon' },
    { prompt: 'Classic pairing with strawberries?', options: ['Whipped cream', 'Ketchup', 'Mustard'], answer: 'Whipped cream' },
    { prompt: 'Classic pairing with sourdough toast?', options: ['Cultured butter', 'Relish', 'Soy sauce'], answer: 'Cultured butter' },
    { prompt: 'Classic pairing with guacamole?', options: ['Tortilla chips', 'Pretzel rods', 'Croissants'], answer: 'Tortilla chips' },
    { prompt: 'Classic pairing with espresso?', options: ['Biscotti', 'Pickles', 'Popcorn'], answer: 'Biscotti' },
  ],
}

const seededPick = <T,>(items: T[], seed: number): T =>
  items[Math.abs(seed) % items.length]

const makeOptions = (correct: string, distractors: string[], seed: number): string[] => {
  const uniqueDistractors = Array.from(new Set(distractors.filter((d) => d !== correct)))
  const picked = [
    uniqueDistractors[seed % uniqueDistractors.length] ?? 'Option A',
    uniqueDistractors[(seed + 1) % uniqueDistractors.length] ?? 'Option B',
  ]
  const pool = [correct, ...picked]
  const rotateBy = seed % pool.length
  return [...pool.slice(rotateBy), ...pool.slice(0, rotateBy)]
}

const generateGameChallenges = (game: QuickGame, index: number): QuickQuestion => {
  const n = index + 1

  switch (game.key) {
    case 'quick-math': {
      const mode = n % 4
      if (mode === 0) {
        const a = 12 + ((n * 7) % 80)
        const b = 5 + ((n * 3) % 45)
        const ans = a + b
        return { prompt: `What is ${a} + ${b}?`, options: makeOptions(`${ans}`, [`${ans - 2}`, `${ans + 3}`], n), answer: `${ans}` }
      }
      if (mode === 1) {
        const a = 40 + ((n * 9) % 120)
        const b = 8 + ((n * 5) % 30)
        const ans = a - b
        return { prompt: `What is ${a} - ${b}?`, options: makeOptions(`${ans}`, [`${ans + 4}`, `${ans - 5}`], n), answer: `${ans}` }
      }
      if (mode === 2) {
        const a = 3 + (n % 11)
        const b = 4 + ((n * 2) % 9)
        const ans = a * b
        return { prompt: `What is ${a} × ${b}?`, options: makeOptions(`${ans}`, [`${ans + a}`, `${Math.max(1, ans - b)}`], n), answer: `${ans}` }
      }
      const b = 2 + (n % 9)
      const ans = 4 + ((n * 3) % 15)
      const a = b * ans
      return { prompt: `What is ${a} ÷ ${b}?`, options: makeOptions(`${ans}`, [`${ans + 1}`, `${Math.max(1, ans - 1)}`], n), answer: `${ans}` }
    }

    case '2048': {
      const exp = 2 + (n % 10)
      const current = 2 ** exp
      const next = current * 2
      return {
        prompt: `What tile do you get by merging two ${current} tiles?`,
        options: makeOptions(`${next}`, [`${current + 64}`, `${next * 2}`], n),
        answer: `${next}`,
      }
    }

    case 'sudoku': {
      const base = [1, 2, 3, 4]
      const shift = n % 4
      const row = base.map((_, i) => base[(i + shift) % 4])
      const hideIdx = n % 4
      const answer = `${row[hideIdx]}`
      const shown = row.map((v, i) => (i === hideIdx ? '?' : `${v}`)).join(', ')
      return {
        prompt: `4×4 Sudoku row clue: [${shown}] — missing digit?`,
        options: makeOptions(answer, ['1', '2', '3', '4'], n),
        answer,
      }
    }

    case 'higher-lower': {
      const start = 10 + ((n * 3) % 60)
      const step = (n % 2 === 0 ? 1 : -1) * (2 + (n % 6))
      const seq = [start, start + step, start + step * 2]
      const last = seq[seq.length - 1]
      const answer = step > 0 ? `Higher than ${last}` : `Lower than ${last}`
      return {
        prompt: `Sequence: ${seq.join(', ')}. The next number is…`,
        options: [`Higher than ${last}`, `Lower than ${last}`, `Equal to ${last}`],
        answer,
      }
    }

    case 'number-memory': {
      const digits = Array.from({ length: 4 }, (_, i) => ((n * 3 + i * 5) % 9) + 1)
      const askPos = n % 4
      const labels = ['first', 'second', 'third', 'fourth']
      const answer = `${digits[askPos]}`
      return {
        prompt: `Memorize ${digits.join('-')}. What was the ${labels[askPos]} digit?`,
        options: makeOptions(answer, ['1', '3', '5', '7', '9'], n),
        answer,
      }
    }

    case 'pattern-recall': {
      const palette = ['🔴', '🔵', '🟢', '🟡', '🟣']
      const a = palette[n % palette.length]
      const b = palette[(n + 1) % palette.length]
      const pattern = `${a} ${b} ${a} ${b} ?`
      return {
        prompt: `What comes next? ${pattern}`,
        options: makeOptions(a, palette, n),
        answer: a,
      }
    }

    case 'color-lines': {
      const colors = ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣']
      const base = colors[n % colors.length]
      const odd = colors[(n + 2) % colors.length]
      const oddLine = `${base} ${odd} ${base}`
      const lineA = `${colors[(n + 1) % colors.length]} ${colors[(n + 1) % colors.length]} ${colors[(n + 1) % colors.length]}`
      const lineB = `${colors[(n + 3) % colors.length]} ${colors[(n + 3) % colors.length]} ${colors[(n + 3) % colors.length]}`
      return {
        prompt: 'Which line has the odd color?',
        options: makeOptions(oddLine, [lineA, lineB], n),
        answer: oddLine,
      }
    }

    case 'hangman': {
      const words = [
        { word: 'PIZZA', missing: 1 },
        { word: 'PASTA', missing: 2 },
        { word: 'MANGO', missing: 1 },
        { word: 'LEMON', missing: 2 },
        { word: 'OLIVE', missing: 0 },
        { word: 'BAGEL', missing: 2 },
        { word: 'CHILI', missing: 3 },
        { word: 'MELON', missing: 1 },
      ]
      const entry = seededPick(words, n)
      const answer = entry.word[entry.missing]
      const masked = entry.word
        .split('')
        .map((ch, i) => (i === entry.missing ? '_' : ch))
        .join(' ')
      return {
        prompt: `Guess the missing letter: ${masked}`,
        options: makeOptions(answer, ['A', 'E', 'I', 'O', 'U'], n),
        answer,
      }
    }

    case 'word-chain': {
      const chains = [
        { prev: 'FOOD', next: 'DISH' },
        { prev: 'RICE', next: 'EGG' },
        { prev: 'SOUP', next: 'PIE' },
        { prev: 'TACO', next: 'OLIVE' },
        { prev: 'MILK', next: 'KIWI' },
        { prev: 'NAAN', next: 'NOODLE' },
      ]
      const pair = seededPick(chains, n)
      return {
        prompt: `Chain #${n}: ${pair.prev} → ?`,
        options: makeOptions(pair.next, ['CAKE', 'PLATE', 'BREAD', 'SALAD'], n),
        answer: pair.next,
      }
    }

    case 'minesweeper': {
      const clues = [
        { prompt: `Clue #${n}: A tile reads 0.`, answer: 'No adjacent mines' },
        { prompt: `Clue #${n}: A tile reads 1 with 1 flag touching it.`, answer: 'Remaining covered neighbors are safe' },
        { prompt: `Clue #${n}: A tile reads 8.`, answer: 'All 8 neighbors are mines' },
      ]
      const picked = seededPick(clues, n)
      return {
        prompt: picked.prompt,
        options: makeOptions(
          picked.answer,
          ['No adjacent mines', 'Remaining covered neighbors are safe', 'All 8 neighbors are mines'],
          n,
        ),
        answer: picked.answer,
      }
    }

    case 'reaction-tap': {
      const signals = [
        { signal: 'GREEN', answer: 'Tap now' },
        { signal: 'RED', answer: 'Wait' },
        { signal: 'AMBER', answer: 'Prepare to stop' },
      ]
      const picked = seededPick(signals, n)
      return {
        prompt: `Signal #${n} is ${picked.signal}. Best action?`,
        options: ['Tap now', 'Wait', 'Prepare to stop'],
        answer: picked.answer,
      }
    }

    default: {
      const pool = [game, ...(questionVariants[game.key] ?? [])]
      const base = pool[index % pool.length]
      return {
        prompt: `${base.prompt} (Set ${Math.floor(index / pool.length) + 1})`,
        options: base.options,
        answer: base.answer,
      }
    }
  }
}

const questionsFor = (game: QuickGame): QuickQuestion[] => {
  const authored: QuickQuestion[] = [game, ...(questionVariants[game.key] ?? [])]
  if (authored.length >= TARGET_CHALLENGES) return authored

  const generated = Array.from(
    { length: TARGET_CHALLENGES - authored.length },
    (_, i) => generateGameChallenges(game, authored.length + i),
  )
  return [...authored, ...generated]
}

const gameOptions = [
  { key: 'dragger' as const, title: 'Dragger', description: 'Rebuild the picture by dragging each tile into its place.', detail: '50 levels · Visual puzzle', icon: '🧩' },
  { key: 'counterfeit' as const, title: 'Counterfeit', description: 'Study the two paintings and find every tiny difference.', detail: '50 rounds · Observation challenge', icon: '🔎' },
  { key: 'memory' as const, title: 'Memory Match', description: 'Flip cards and match all the food pairs with as few turns as possible.', detail: 'A memory challenge', icon: '🃏' },
  { key: 'word-scramble' as const, title: 'Word Scramble', description: 'Unscramble food words before the timer in your head runs out.', detail: 'A vocabulary challenge', icon: '🔤' },
  ...quickGames,
]

function shuffle<T>(items: T[]) {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]]
  }
  return copy
}

const draggerEmojiSets: string[][] = [
  ['🍊', '🌿', '🥣', '🍋', '🌶️', '🍽️', '🥕', '🍎', '🌱'],
  ['🍕', '🍔', '🍟', '🌭', '🥗', '🌮', '🌯', '🧀', '🥨'],
  ['🍓', '🫐', '🍒', '🍑', '🍍', '🥝', '🍉', '🍇', '🥭'],
  ['🥐', '🥯', '🥞', '🧇', '🧈', '🍯', '🍩', '🍪', '🧁'],
  ['🍜', '🍣', '🍤', '🥟', '🍙', '🍱', '🥢', '🍲', '🍥'],
  ['☕', '🍵', '🧋', '🍋', '🧊', '🥛', '🍫', '🍬', '🍮'],
]

const draggerLevels = Array.from({ length: TOTAL_PUZZLE_LEVELS }, (_, levelIndex) => {
  const baseIcons = draggerEmojiSets[levelIndex % draggerEmojiSets.length]
  const shift = (levelIndex * 3) % baseIcons.length
  const icons = baseIcons.map((_, i) => baseIcons[(i + shift) % baseIcons.length])
  const solvedOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8]
  const rotated = solvedOrder.map((_, i) => (i + 1 + (levelIndex % 7)) % 9)
  const initialTiles = rotated.some((v, i) => v !== i) ? rotated : [3, 0, 7, 4, 1, 8, 2, 6, 5]
  return { level: levelIndex + 1, icons, initialTiles }
})

const Dragger = ({ onBack }: { onBack: () => void }) => {
  const [levelIndex, setLevelIndex] = useState(0)
  const [completedLevels, setCompletedLevels] = useState<number[]>([])
  const currentLevel = draggerLevels[levelIndex]
  const [tiles, setTiles] = useState<number[]>(currentLevel.initialTiles)
  const [dragged, setDragged] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const solved = tiles.every((tile, index) => tile === index)

  const loadLevel = (nextIndex: number) => {
    const normalized = (nextIndex + TOTAL_PUZZLE_LEVELS) % TOTAL_PUZZLE_LEVELS
    setLevelIndex(normalized)
    setTiles(draggerLevels[normalized].initialTiles)
    setDragged(null)
    setSelected(null)
  }

  const reshuffleCurrent = () => {
    const shuffled = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8])
    const isSolved = shuffled.every((tile, idx) => tile === idx)
    setTiles(isSolved ? [1, 0, 2, 3, 4, 5, 6, 7, 8] : shuffled)
    setDragged(null)
    setSelected(null)
  }

  const swapTiles = (target: number) => {
    const source = dragged ?? selected
    if (source === null || source === target) {
      setSelected(source === target ? null : target)
      return
    }
    setTiles((current) => {
      const next = [...current]
      ;[next[source], next[target]] = [next[target], next[source]]
      if (next.every((tile, idx) => tile === idx)) {
        setCompletedLevels((prev) => (prev.includes(currentLevel.level) ? prev : [...prev, currentLevel.level]))
      }
      return next
    })
    setDragged(null)
    setSelected(null)
  }

  return (
    <section className="games-player">
      <button className="games-back" type="button" onClick={onBack}>← All games</button>
      <div className="games-player-heading">
        <div>
          <p className="games-eyebrow">Memory game · Level {currentLevel.level} / {TOTAL_PUZZLE_LEVELS}</p>
          <h2>Dragger</h2>
          <p>Drag and drop the tiles to build the right picture. You can also tap two tiles to swap them.</p>
        </div>
        <span className="games-score">
          {solved ? 'Solved!' : `Level ${currentLevel.level} / ${TOTAL_PUZZLE_LEVELS}`} · {completedLevels.length} cleared
        </span>
      </div>
      <div className={`dragger-layout ${solved ? 'dragger-layout--solved' : ''}`}>
        <div className="dragger-board" aria-label="Dragger puzzle board">
          {tiles.map((tile, index) => (
            <button
              className={`dragger-tile dragger-tile--${tile} ${selected === index ? 'dragger-tile--selected' : ''}`}
              draggable
              key={`${levelIndex}-${tile}`}
              type="button"
              aria-label={`Puzzle tile ${tile + 1}`}
              onDragStart={() => setDragged(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => swapTiles(index)}
              onClick={() => swapTiles(index)}
            >
              <span aria-hidden="true">{currentLevel.icons[tile]}</span>
            </button>
          ))}
        </div>
        <div className="dragger-tip">
          <span className="games-tip-icon">✦</span>
          <strong>{solved ? `Level ${currentLevel.level} solved!` : `Level ${currentLevel.level} of ${TOTAL_PUZZLE_LEVELS}`}</strong>
          <p>{solved ? 'You found the right arrangement. Ready for the next puzzle?' : 'Move tiles around until every piece is in the correct position.'}</p>
          <div className="flex flex-wrap gap-2">
            <button className="games-button games-button--secondary" type="button" onClick={() => loadLevel(levelIndex - 1)}>Prev</button>
            <button className="games-button games-button--secondary" type="button" onClick={reshuffleCurrent}>New puzzle</button>
            <button className="games-button btn-primary" type="button" onClick={() => loadLevel(levelIndex + 1)}>
              {solved ? 'Next level →' : 'Skip level'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

type DifferenceSpot = { top: string; left: string; label: string }

const counterfeitLevels = Array.from({ length: TOTAL_PUZZLE_LEVELS }, (_, levelIndex) => {
  const count = 3 + (levelIndex % 4) // 3 to 6 differences per round
  const spots: DifferenceSpot[] = Array.from({ length: count }, (_, i) => {
    const top = `${15 + ((levelIndex * 11 + i * 19) % 68)}%`
    const left = `${14 + ((levelIndex * 17 + i * 23) % 72)}%`
    return { top, left, label: `difference #${i + 1} in round ${levelIndex + 1}` }
  })
  const originals = ['🌿', '🍊', '🍎', '🥣', '🍋', '🥖']
  const fakes = ['🌱', '🍋', '🍐', '🍲', '🍈', '🥐']
  const idx = levelIndex % originals.length
  return {
    round: levelIndex + 1,
    originalIcon: originals[idx],
    counterfeitIcon: fakes[idx],
    spots,
  }
})

const Painting = ({
  found,
  onFind,
  spots,
  icon,
  counterfeit = false,
}: {
  found: number[]
  onFind: (index: number) => void
  spots: DifferenceSpot[]
  icon: string
  counterfeit?: boolean
}) => (
  <div className={`painting ${counterfeit ? 'painting--counterfeit' : ''}`} role="group" aria-label="Painting to inspect">
    <div className="painting-sun" />
    <div className="painting-vase">{icon}</div>
    <div className="painting-fruit painting-fruit--one">{counterfeit ? '🍋' : '🍊'}</div>
    <div className="painting-fruit painting-fruit--two">{counterfeit ? '🍐' : '🍎'}</div>
    <div className="painting-bowl">{counterfeit ? '🍲' : '🥣'}</div>
    <div className="painting-table" />
    {spots.map((difference, index) => (
      <button
        className={`difference-marker ${found.includes(index) ? 'difference-marker--found' : ''}`}
        key={difference.label}
        type="button"
        style={{ top: difference.top, left: difference.left }}
        aria-label={found.includes(index) ? `${difference.label}, found` : `Find ${difference.label}`}
        onClick={() => onFind(index)}
      >
        {found.includes(index) ? '✓' : ''}
      </button>
    ))}
  </div>
)

const Counterfeit = ({ onBack }: { onBack: () => void }) => {
  const [roundIndex, setRoundIndex] = useState(0)
  const [foundByRound, setFoundByRound] = useState<Record<number, number[]>>({})
  const current = counterfeitLevels[roundIndex]
  const found = foundByRound[roundIndex] ?? []
  const finished = found.length === current.spots.length

  const findDifference = (index: number) => {
    if (found.includes(index)) return
    setFoundByRound((prev) => ({
      ...prev,
      [roundIndex]: [...(prev[roundIndex] ?? []), index],
    }))
  }

  const goToRound = (nextIndex: number) => {
    setRoundIndex((nextIndex + TOTAL_PUZZLE_LEVELS) % TOTAL_PUZZLE_LEVELS)
  }

  const replayRound = () => {
    setFoundByRound((prev) => ({ ...prev, [roundIndex]: [] }))
  }

  return (
    <section className="games-player">
      <button className="games-back" type="button" onClick={onBack}>← All games</button>
      <div className="games-player-heading">
        <div>
          <p className="games-eyebrow">Observation game · Round {current.round} / {TOTAL_PUZZLE_LEVELS}</p>
          <h2>Counterfeit</h2>
          <p>Click the {current.spots.length} places where the paintings differ.</p>
        </div>
        <span className="games-score">{found.length} / {current.spots.length} found · Round {current.round}/{TOTAL_PUZZLE_LEVELS}</span>
      </div>
      <div className="counterfeit-paintings">
        <div>
          <p className="painting-label">Original</p>
          <Painting found={[]} onFind={() => undefined} spots={current.spots} icon={current.originalIcon} />
        </div>
        <div>
          <p className="painting-label">Counterfeit</p>
          <Painting found={found} onFind={findDifference} spots={current.spots} icon={current.counterfeitIcon} counterfeit />
        </div>
      </div>
      <div className={`counterfeit-message ${finished ? 'counterfeit-message--success' : ''}`}>
        <span>{finished ? '🎉' : '💡'}</span>
        <strong>{finished ? `Round ${current.round} complete!` : 'Look closely'}</strong>
        <p>{finished ? 'Sharp eyes! Advance to the next round or replay this one.' : 'Some differences are hiding in the details.'}</p>
        <div className="flex flex-wrap gap-2">
          <button className="games-button games-button--secondary" type="button" onClick={() => goToRound(roundIndex - 1)}>Prev round</button>
          {finished && <button className="games-button games-button--secondary" type="button" onClick={replayRound}>Play again</button>}
          <button className="games-button btn-primary" type="button" onClick={() => goToRound(roundIndex + 1)}>Next round →</button>
        </div>
      </div>
    </section>
  )
}

const memoryCards = ['🍕', '🍕', '🍔', '🍔', '🍜', '🍜', '🍩', '🍩', '🍉', '🍉', '🌮', '🌮']

const MemoryMatch = ({ onBack }: { onBack: () => void }) => {
  const [cards, setCards] = useState(() => shuffle(memoryCards))
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [turns, setTurns] = useState(0)
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    if (open.length !== 2) return
    const [first, second] = open
    setLocked(true)
    const timer = window.setTimeout(() => {
      if (cards[first] === cards[second]) {
        setMatched((current) => [...current, first, second])
      }
      setOpen([])
      setLocked(false)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [open, cards])

  const flip = (index: number) => {
    if (locked || open.includes(index) || matched.includes(index)) return
    if (open.length === 0) {
      setOpen([index])
      return
    }
    if (open.length === 1) {
      setTurns((current) => current + 1)
      setOpen([open[0], index])
    }
  }

  const finished = matched.length === memoryCards.length
  const restart = () => { setCards(shuffle(memoryCards)); setOpen([]); setMatched([]); setTurns(0); setLocked(false) }

  return (
    <section className="games-player">
      <button className="games-back" type="button" onClick={onBack}>← All games</button>
      <div className="games-player-heading"><div><p className="games-eyebrow">Memory game</p><h2>Memory Match</h2><p>Flip two cards at a time and find every matching food pair.</p></div><span className="games-score">{finished ? 'Complete!' : `${turns} turns`}</span></div>
      <div className="memory-layout">
        <div className="memory-grid" aria-label="Memory matching cards">
          {cards.map((card, index) => <button className={`memory-card ${open.includes(index) || matched.includes(index) ? 'memory-card--open' : ''} ${matched.includes(index) ? 'memory-card--matched' : ''}`} key={`${card}-${index}`} type="button" onClick={() => flip(index)} aria-label={open.includes(index) || matched.includes(index) ? `Card ${card}` : 'Hidden memory card'}>{open.includes(index) || matched.includes(index) ? card : '?'}</button>)}
        </div>
        <div className="dragger-tip"><span className="games-tip-icon">✦</span><strong>{finished ? 'All pairs found!' : 'Remember the cards'}</strong><p>{finished ? `You completed the board in ${turns} turns.` : 'Match each pair using as few turns as you can.'}</p><button className="games-button games-button--secondary" type="button" onClick={restart}>Restart</button></div>
      </div>
    </section>
  )
}

const foodWords = [
  'PIZZA', 'BURGER', 'NOODLE', 'CAKE', 'TACOS', 'BANANA', 'MANGO', 'PASTA',
  'SUSHI', 'BAGEL', 'DONUT', 'RAMEN', 'SALAD', 'STEAK', 'WAFFLE', 'PRETZEL',
  'CHERRY', 'PEACH', 'PLUM', 'GRAPE', 'LEMON', 'LIME', 'OLIVE', 'ONION',
  'GARLIC', 'GINGER', 'PEPPER', 'CHEESE', 'BUTTER', 'YOGURT', 'CREAM', 'HONEY',
  'MAPLE', 'COCOA', 'MOCHA', 'LATTE', 'ESPRESSO', 'MATCHA', 'COOKIE', 'BROWNIE',
  'MUFFIN', 'TART', 'CUSTARD', 'PUDDING', 'SORBET', 'GELATO', 'NACHOS', 'QUESO',
  'FALAFEL', 'HUMMUS', 'CURRY', 'SAMOSA', 'BIRYANI', 'IDLI', 'DOSA', 'NAAN',
]

const scrambleWord = (word: string, seed: number) => {
  const chars = word.split('')
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = (seed + i * 3) % (i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  const result = chars.join('')
  return result === word ? `${chars.slice(1).join('')}${chars[0]}` : result
}

const scrambleRounds = foodWords.map((answer, idx) => ({
  scrambled: scrambleWord(answer, idx + 1),
  answer,
}))

const WordScramble = ({ onBack }: { onBack: () => void }) => {
  const [round, setRound] = useState(0)
  const [answer, setAnswer] = useState('')
  const [notice, setNotice] = useState('')
  const current = scrambleRounds[round]

  const checkAnswer = () => {
    if (answer.trim().toUpperCase() !== current.answer) { setNotice('Not quite — try again!'); return }
    if (round === scrambleRounds.length - 1) { setRound(0); setAnswer(''); setNotice('🎉 You solved every word! New round unlocked.') }
    else { setRound((value) => value + 1); setAnswer(''); setNotice('Correct! Next word…') }
  }

  return (
    <section className="games-player">
      <button className="games-back" type="button" onClick={onBack}>← All games</button>
      <div className="games-player-heading"><div><p className="games-eyebrow">Word game</p><h2>Word Scramble</h2><p>Rearrange the letters into a food word.</p></div><span className="games-score">{round + 1} / {scrambleRounds.length}</span></div>
      <div className="word-game"><div className="word-scramble-letters" aria-label="Scrambled word">{current.scrambled.split('').map((letter, index) => <span key={`${letter}-${index}`}>{letter}</span>)}</div><label className="word-answer-label" htmlFor="word-answer">Your answer</label><input id="word-answer" className="field word-answer" value={answer} onChange={(event) => { setAnswer(event.target.value); setNotice('') }} onKeyDown={(event) => { if (event.key === 'Enter') checkAnswer() }} autoComplete="off" autoCapitalize="characters" /><button className="games-button btn-primary" type="button" onClick={checkAnswer}>Check word</button>{notice && <p className={`word-notice ${notice.startsWith('Not') ? 'word-notice--error' : ''}`}>{notice}</p>}</div>
    </section>
  )
}

const QuickChallenge = ({ game, onBack }: { game: QuickGame; onBack: () => void }) => {
  const [selected, setSelected] = useState('')
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(1)
  const questions = questionsFor(game)
  const challenge = questions[(round - 1) % questions.length]

  const choose = (option: string) => {
    setSelected(option)
    if (option === challenge.answer) setScore((current) => current + 1)
  }

  const nextRound = () => {
    setSelected('')
    setRound((current) => current + 1)
  }

  return (
    <section className="games-player">
      <button className="games-back" type="button" onClick={onBack}>← All games</button>
      <div className="games-player-heading"><div><p className="games-eyebrow">Quick challenge</p><h2>{game.title}</h2><p>{game.description}</p></div><span className="games-score">Round {((round - 1) % questions.length) + 1} / {questions.length} · {score} correct</span></div>
      <div className="quick-challenge">
        <span className="quick-challenge-round">Round {round}</span>
        <h3>{challenge.prompt}</h3>
        <div className="quick-challenge-options">{challenge.options.map((option) => <button className={`quick-option ${selected === option ? (option === challenge.answer ? 'quick-option--correct' : 'quick-option--wrong') : ''}`} type="button" key={option} onClick={() => choose(option)} disabled={Boolean(selected)}>{option}</button>)}</div>
        {selected && <div className="quick-feedback"><strong>{selected === challenge.answer ? 'Correct! New challenge unlocked 🎉' : `The answer is ${challenge.answer}`}</strong><button className="games-button games-button--secondary" type="button" onClick={nextRound}>Play next challenge</button></div>}
      </div>
    </section>
  )
}

export const Games = () => {
  const [activeGame, setActiveGame] = useState<GameKey | null>(null)
  if (activeGame === 'dragger') return <Dragger onBack={() => setActiveGame(null)} />
  if (activeGame === 'counterfeit') return <Counterfeit onBack={() => setActiveGame(null)} />
  if (activeGame === 'memory') return <MemoryMatch onBack={() => setActiveGame(null)} />
  if (activeGame === 'word-scramble') return <WordScramble onBack={() => setActiveGame(null)} />
  const quickGame = quickGames.find((game) => game.key === activeGame)
  if (quickGame) return <QuickChallenge game={quickGame} onBack={() => setActiveGame(null)} />
  return (
    <section className="games-page">
      <div className="games-hero"><div><p className="games-eyebrow">QuickChaat playroom</p><h1>Take a little brain break</h1><p>Choose a game, slow down for a few minutes, and give your mind a fun challenge.</p></div><div className="games-hero-art" aria-hidden="true">🧠<span>✦</span></div></div>
      <div className="games-section-heading"><div><h2>Choose your game</h2><p>Pick a challenge and start playing instantly.</p></div><span className="games-count">{gameOptions.length} games</span></div>
      <div className="games-grid">{gameOptions.map((game) => <button className={`game-card game-card--${game.key}`} key={game.key} type="button" onClick={() => setActiveGame(game.key)}><span className="game-card-icon" aria-hidden="true">{game.icon}</span><span className="game-card-copy"><strong>{game.title}</strong><small>{game.detail}</small><span>{game.description}</span></span><span className="game-card-arrow" aria-hidden="true">→</span></button>)}</div>
    </section>
  )
}