const audioRoot = "/audio/swedish-starter/v1";

// Excerpts from the bundled sv-hej dialogue, with cuts in the pauses between sentences.
export const swedishStarterClips = {
  hello: { text: "Hej!", meaning: "Hi!", audio: `${audioRoot}/hello.wav` },
  anna: { text: "Jag heter Anna.", meaning: "My name is Anna.", audio: `${audioRoot}/anna.wav` },
  question: { text: "Vad heter du?", meaning: "What’s your name?", audio: `${audioRoot}/question.wav` },
  erik: { text: "Jag heter Erik.", meaning: "My name is Erik.", audio: `${audioRoot}/erik.wav` },
} as const;

export const swedishStarterTitle = "Say hello and give your name";
export const swedishStarterConversation = "sv-hej";
