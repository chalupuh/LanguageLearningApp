const audioRoot = "/audio/swedish-starter/v1";

// Excerpts from the bundled sv-hej and sv-hjalp dialogues, cut in the pauses between sentences.
export const swedishStarterClips = {
  hello: { text: "Hej!", meaning: "Hi!", audio: `${audioRoot}/hello.wav` },
  anna: { text: "Jag heter Anna.", meaning: "My name is Anna.", audio: `${audioRoot}/anna.wav` },
  question: { text: "Vad heter du?", meaning: "What’s your name?", audio: `${audioRoot}/question.wav` },
  erik: { text: "Jag heter Erik.", meaning: "My name is Erik.", audio: `${audioRoot}/erik.wav` },
  room: { text: "Du ska gå till rum femton.", meaning: "You should go to room fifteen.", audio: `${audioRoot}/room.wav` },
  dontUnderstand: { text: "Förlåt, jag förstår inte.", meaning: "Sorry, I don’t understand.", audio: `${audioRoot}/dont-understand.wav` },
  askAgain: { text: "Kan du säga det igen?", meaning: "Can you say that again?", audio: `${audioRoot}/ask-again.wav` },
  roomAgain: { text: "Rum femton. Ett, fem.", meaning: "Room fifteen. One, five.", audio: `${audioRoot}/room-again.wav` },
} as const;

export const swedishStarterTitle = "Say hello and give your name";
export const swedishStarterConversation = "sv-hej";

export type SwedishStarterClip = { text: string; meaning: string; audio?: string };
type Clip = SwedishStarterClip;
type ListeningCheck = {
  title: string;
  instruction: string;
  clip: Clip;
  label: string;
  choices: readonly [string, string];
  correct: 0 | 1;
  success: string;
  hint: string;
};

export type SwedishStarterLesson = {
  title: string;
  eyebrow: string;
  description: string;
  intro: string;
  models: readonly { clip: Clip; label: string }[];
  modelGroupSize?: number;
  meaning: ListeningCheck;
  reply: {
    situation: string;
    cue: Clip;
    label: string;
    hideCue?: boolean;
    choices: readonly [{ text: string; meaning: string }, { text: string; meaning: string }];
    correct: 0 | 1;
    model: Clip;
    hint: string;
    say: string;
    sayInstruction: string;
    followUp?: { clip: Clip; cue: string; label: string };
  };
  reviewTitle: string;
  review: ListeningCheck;
  completion: { title: string; phrase: string; cue: string; action: string };
};

const clips = swedishStarterClips;
export const swedishGreetingLesson: SwedishStarterLesson = {
  title: swedishStarterTitle,
  eyebrow: "Swedish starter · Lesson 1",
  description: "Hear a greeting and try your first reply.",
  intro: "Listen to Anna say hello and introduce herself.",
  models: [{ clip: clips.hello, label: "greeting" }, { clip: clips.anna, label: "introduction" }],
  meaning: {
    title: "What does the question mean?", instruction: "Listen to Anna’s question, then choose its English meaning.",
    clip: clips.question, label: "question", choices: [clips.question.meaning, "Where are you from?"], correct: 0,
    success: "Yes, Anna is asking for your name.", hint: "Listen again. The question is about someone’s name.",
  },
  reply: {
    situation: "Anna asks for your name. Choose a reply that gives a name.",
    cue: clips.question, label: "question", choices: [{ text: "Tack!", meaning: "Thank you!" }, clips.erik], correct: 1,
    model: clips.erik, hint: "Tack means “thank you.” Choose the reply that gives a name.",
    say: "Jag heter …", sayInstruction: "Try saying this with your own name.",
  },
  reviewTitle: "Greeting review",
  review: {
    title: "Whose name did you hear?", instruction: "Listen, then choose the name you hear.", clip: clips.erik,
    label: "introduction", choices: ["Anna", "Erik"], correct: 1, success: "Yes, Erik introduced himself.",
    hint: "Try again. Listen for the last word.",
  },
  completion: { title: "You practised giving your name", phrase: "Hej, jag heter …", cue: "Use this to say hello and give your name.", action: "Try a short conversation" },
};

export const swedishRepeatLesson: SwedishStarterLesson = {
  title: "Ask someone to repeat",
  eyebrow: "Swedish starter · Lesson 2",
  description: "Learn what to say when you miss a word or number.",
  intro: "Missed what someone said? Listen to two ways to keep the conversation going.",
  models: [{ clip: clips.dontUnderstand, label: "first phrase" }, { clip: clips.askAgain, label: "second phrase" }],
  meaning: {
    title: "What did Erik say?", instruction: "Listen, then choose the English meaning.",
    clip: clips.dontUnderstand, label: "phrase", choices: ["Sorry, I understand.", clips.dontUnderstand.meaning], correct: 1,
    success: "Yes. Förlåt means “sorry,” and inte makes it “I don’t understand.”",
    hint: "Listen for inte at the end. It means “not.”",
  },
  reply: {
    situation: "You’re at a hotel. Anna tells you a room number, but you miss it. What could you say?",
    cue: clips.room, label: "room number", choices: [clips.askAgain, clips.erik], correct: 0,
    model: clips.askAgain, hint: "Jag heter Erik means “My name is Erik.” Choose the reply that asks Anna to repeat.",
    say: clips.askAgain.text, sayInstruction: "Try saying this aloud.",
    followUp: { clip: clips.roomAgain, cue: "Anna repeats the room number.", label: "Anna’s reply" },
  },
  reviewTitle: "Asking for repetition review",
  review: {
    title: "What is Erik asking?", instruction: "Listen, then choose what he wants Anna to do.", clip: clips.askAgain,
    label: "question", choices: ["Say it again", "Say it more slowly"], correct: 0,
    success: "Yes. Igen means “again.”", hint: "Listen for igen, the last word.",
  },
  completion: { title: "You practised asking someone to repeat", phrase: clips.askAgain.text, cue: "Use this when you miss what someone said.", action: "Try the Ask for help mission" },
};
