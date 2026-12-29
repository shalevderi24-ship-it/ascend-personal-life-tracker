// Starter content. It is written only when the person finishes setup, never on load.
const ALL = [0, 1, 2, 3, 4, 5, 6];
export const PRODUCTS = [
  { id: 'am-cleanser', name: 'Facial cleanser', routine: 'am', days: ALL },
  { id: 'am-azelaic', name: 'Azelaic acid', routine: 'am', days: ALL, active: true },
  { id: 'am-moisturizer', name: 'Moisturizer', routine: 'am', days: ALL },
  { id: 'am-spf', name: 'SPF 50 sunscreen', routine: 'am', days: ALL },
  { id: 'pm-cleanser', name: 'Facial cleanser', routine: 'pm', days: ALL },
  { id: 'pm-adapalene', name: 'Adapalene 0.1%', routine: 'pm', days: [], active: true },
  { id: 'pm-moisturizer', name: 'Moisturizer', routine: 'pm', days: ALL },
];
export const HABITS = [
  { id: 'h-water', name: 'Drink enough water', icon: 'water' },
  { id: 'h-read', name: 'Read', icon: 'book' },
  { id: 'h-stretch', name: 'Stretch', icon: 'stretch' },
  { id: 'h-exercise', name: 'Exercise', icon: 'dumbbell', auto: 'workout' },
  { id: 'h-sleep', name: 'Get enough sleep', icon: 'moon', auto: 'sleep' },
  { id: 'h-supplements', name: 'Take supplements', icon: 'pill' },
  { id: 'h-learn', name: 'Learn something new', icon: 'bulb' },
  { id: 'h-screen', name: 'Limit screen time', icon: 'phone' },
];
export const HABIT_ICONS = ['water', 'book', 'stretch', 'dumbbell', 'moon', 'pill', 'bulb', 'phone', 'heart', 'run', 'food', 'star', 'flag', 'drop'];

const ex = (name, sets, reps, rest) => ({ name, sets, reps, weight: null, rest });
const push = [ex('Bench press', 4, 8, 150), ex('Overhead press', 3, 8, 120), ex('Incline dumbbell press', 3, 10, 90), ex('Lateral raise', 3, 15, 60), ex('Triceps pushdown', 3, 12, 60)];
const pull = [ex('Barbell row', 4, 8, 150), ex('Pull-up', 3, 8, 120), ex('Seated cable row', 3, 10, 90), ex('Face pull', 3, 15, 60), ex('Biceps curl', 3, 12, 60)];
const legs = [ex('Back squat', 4, 6, 180), ex('Romanian deadlift', 3, 8, 150), ex('Leg press', 3, 12, 120), ex('Leg curl', 3, 12, 75), ex('Standing calf raise', 4, 12, 60)];
export const TEMPLATES = [
  { name: 'Push / Pull / Legs', days: [{ name: 'Push', days: [0], exercises: push }, { name: 'Pull', days: [2], exercises: pull }, { name: 'Legs', days: [4], exercises: legs }] },
  { name: 'Upper / Lower', days: [
    { name: 'Upper A', days: [0], exercises: [push[0], pull[0], push[1], pull[1], pull[4]] },
    { name: 'Lower A', days: [1], exercises: legs },
    { name: 'Upper B', days: [3], exercises: [push[1], pull[2], push[2], pull[3], push[4]] },
    { name: 'Lower B', days: [4], exercises: [ex('Deadlift', 3, 5, 180), ex('Front squat', 3, 8, 150), ex('Walking lunge', 3, 12, 90), ex('Leg curl', 3, 12, 75), ex('Hanging leg raise', 3, 12, 60)] }] },
  { name: 'Full body', days: [
    { name: 'Full body A', days: [0], exercises: [legs[0], push[0], pull[0], ex('Hanging leg raise', 3, 12, 60)] },
    { name: 'Full body B', days: [2], exercises: [ex('Deadlift', 3, 5, 180), push[1], pull[1], push[3]] },
    { name: 'Full body C', days: [4], exercises: [legs[2], push[2], pull[2], pull[4]] }] },
  { name: 'Blank program', days: [{ name: 'Day 1', days: [], exercises: [] }] },
];
export const EXERCISES = [...new Set(TEMPLATES.flatMap(t => t.days.flatMap(d => d.exercises.map(e => e.name))).concat(['Dumbbell row', 'Lat pulldown', 'Dip', 'Push-up', 'Chest fly', 'Hip thrust', 'Bulgarian split squat', 'Leg extension', 'Hammer curl', 'Skull crusher', 'Rear delt fly', 'Shrug', 'Hanging leg raise', 'Cable crunch', 'Goblet squat', 'Dumbbell bench press', 'Arnold press', 'Chin-up']))].sort();

export const MEASURES = [
  { id: 'weight', name: 'Body weight', unit: 'kg', min: 20, max: 400 }, { id: 'fat', name: 'Body fat', unit: '%', min: 1, max: 75 },
  { id: 'waist', name: 'Waist', unit: 'cm' }, { id: 'chest', name: 'Chest', unit: 'cm' }, { id: 'arm', name: 'Arm', unit: 'cm' }, { id: 'thigh', name: 'Thigh', unit: 'cm' },
];
export const MEAL_CATS = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snack', 'Snacks']];
export const MOODS = ['Rough', 'Low', 'Okay', 'Good', 'Great'];
export const POSITIVE = [['well', 'What went well today?'], ['accomplished', 'What did I accomplish?'], ['proud', 'What am I proud of?'], ['happy', 'What made me happy?']];
export const NEGATIVE = [['wrong', 'What went wrong?'], ['frustrated', 'What frustrated me?'], ['improve', 'What could I improve?'], ['mistakes', 'What mistakes did I make?']];
export const SYMPTOMS = [['acne', 'Acne'], ['redness', 'Redness'], ['irritation', 'Irritation'], ['oiliness', 'Oiliness'], ['dryness', 'Dryness']];
export const LEVELS = ['None', 'Mild', 'Medium', 'Strong'];
export const GOAL_CATS = [['fitness', 'Fitness'], ['appearance', 'Appearance and skincare'], ['financial', 'Financial'], ['learning', 'Learning'], ['personal', 'Personal']];
