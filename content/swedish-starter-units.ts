import { swedishGreetingLesson, swedishRepeatLesson, type SwedishStarterClip, type SwedishStarterLesson } from "./swedish-starter.ts";
import type { SwedishCourseUnit } from "../lib/swedish-starter.ts";
import { swedishCourseAudio } from "./swedish-starter-audio.ts";

function clip(text: string, meaning: string): SwedishStarterClip {
  return { text, meaning, audio: swedishCourseAudio[text] };
}

function model(clip: SwedishStarterClip, label: string) {
  return { clip, label };
}

const numbers = ["noll", "ett", "två", "tre", "fyra", "fem", "sex", "sju", "åtta", "nio", "tio"]
  .map((word, digit) => clip(word, String(digit)));
const three = clip("Klockan tre?", "Three o’clock?");
const ten = clip("Klockan tio.", "At ten o’clock.");
const coffee = clip("Hej! En kaffe, tack.", "Hi! A coffee, please.");
const withMilk = clip("Ja, lite mjölk, tack.", "Yes, a little milk, please.");
const noMilk = clip("Nej, tack.", "No, thank you.");
const milk = clip("Vill du ha mjölk?", "Would you like milk?");
const station = clip("Ursäkta, var ligger stationen?", "Excuse me, where is the station?");
const left = clip("Gå rakt fram och sväng vänster.", "Go straight ahead and turn left.");
const right = clip("Den är där borta, till höger.", "It’s over there, on the right.");
const thanks = clip("Tack för hjälpen!", "Thanks for the help!");
const price = clip("Ursäkta, vad kostar den här bullen?", "Excuse me, how much is this bun?");
const thirty = clip("Den kostar trettio kronor.", "It costs thirty kronor.");
const sixty = clip("Det blir sextio kronor.", "That comes to sixty kronor.");
const card = clip("Kan jag betala med kort?", "Can I pay by card?");
const opening = clip("Hej! När öppnar ni i morgon?", "Hi! When do you open tomorrow?");
const nine = clip("Vi öppnar klockan nio.", "We open at nine o’clock.");
const fika = clip("Vill du ta en fika efter jobbet?", "Would you like a coffee break after work?");
const confirm = clip("Det passar bra. Vi ses på kaféet.", "That works. See you at the café.");
const closed = clip("Nej, på söndag har vi stängt.", "No, we’re closed on Sunday.");

export const swedishCourseLessons: Record<SwedishCourseUnit, SwedishStarterLesson> = {
  greeting: swedishGreetingLesson,
  repeat: swedishRepeatLesson,
  numbers: {
    title: "Hear numbers and tell a simple time",
    eyebrow: "Swedish starter · Lesson 3",
    description: "Recognize numbers 0–10 and pick out a meeting time.",
    intro: "Listen to the numbers in small groups. In a time expression, klockan comes before the hour.",
    models: [...numbers.map((number, digit) => model(number, `number ${digit}`)), model(three, "example time")],
    modelGroupSize: 4,
    meaning: {
      title: "Which number did you hear?", instruction: "Listen and tap the matching number.",
      clip: numbers[8], label: "number", choices: ["7", "8"], correct: 1,
      success: "Yes. Åtta is eight.", hint: "Replay it. Listen for the opening å sound.",
    },
    reply: {
      situation: "A friend suggests a time to meet. Which time did you hear?",
      cue: three, label: "meeting time", hideCue: true, choices: [{ text: "2:00", meaning: "Two o’clock" }, { text: "3:00", meaning: "Three o’clock" }],
      correct: 1, model: three, hint: "Listen for tre after klockan.", say: "Klockan tre.", sayInstruction: "Try saying the time aloud.",
    },
    reviewTitle: "Numbers and time review",
    review: {
      title: "What time did you hear?", instruction: "Listen for the number after klockan.",
      clip: ten, label: "time", choices: ["10:00", "2:00"], correct: 0,
      success: "Yes. Tio is ten.", hint: "Listen again. Tio starts with the same sound as the first letter in English ‘tea’.",
    },
    completion: { title: "You practised numbers and a meeting time", phrase: "Klockan tre.", cue: "Change the last word to say a different hour.", action: "Hear a time in the breakfast dialogue" },
  },
  cafe: {
    title: "Order a drink",
    eyebrow: "Swedish starter · Lesson 4",
    description: "Order a coffee and answer a question about milk.",
    intro: "At the café, tack makes a short order polite. Listen to an order, a question, and a reply.",
    models: [model(coffee, "order"), model(milk, "question about milk"), model(withMilk, "reply")],
    meaning: {
      title: "What is the server asking?", instruction: "Listen for what the server is offering.",
      clip: milk, label: "question", choices: ["Would you like milk?", "Would you like sugar?"], correct: 0,
      success: "Yes. Mjölk means milk.", hint: "Listen for mjölk at the end.",
    },
    reply: {
      situation: "You want a little milk in your coffee. How could you answer?",
      cue: milk, label: "server’s question", choices: [noMilk, withMilk], correct: 1, model: withMilk,
      hint: "Nej, tack turns the offer down. Use ja to accept.", say: withMilk.text, sayInstruction: "Try saying your answer aloud.",
    },
    reviewTitle: "Café review",
    review: {
      title: "What would the customer like?", instruction: "Listen to the order.",
      clip: clip("En kaffe med mjölk, tack.", "A coffee with milk, please."), label: "order",
      choices: ["A coffee with milk", "A coffee without milk"], correct: 0,
      success: "Yes. Med mjölk means with milk.", hint: "Replay and listen for med before mjölk.",
    },
    completion: { title: "You practised ordering a coffee", phrase: coffee.text, cue: "Use the same pattern with another drink.", action: "Try the fika order mission" },
  },
  directions: {
    title: "Ask for a place and follow a direction",
    eyebrow: "Swedish starter · Lesson 5",
    description: "Find the station and recognize left and right.",
    intro: "Listen to a question you can use with a place name, then hear two directions.",
    models: [model(station, "question"), model(left, "first direction"), model(right, "second direction")],
    meaning: {
      title: "Which way should you turn?", instruction: "Listen for the direction at the end.",
      clip: left, label: "direction", choices: ["Turn right", "Turn left"], correct: 1,
      success: "Yes. Vänster means left.", hint: "Listen for vänster, the last word.",
    },
    reply: {
      situation: "You’ve understood the directions and want to thank the person who helped. What can you say?",
      cue: right, label: "direction", choices: [thanks, station], correct: 0, model: thanks,
      hint: "Var ligger asks where a place is. Start with tack to thank someone.", say: thanks.text, sayInstruction: "Try saying this aloud.",
    },
    reviewTitle: "Directions review",
    review: {
      title: "Which side is the stop on?", instruction: "Listen for left or right.",
      clip: right, label: "direction", choices: ["Right", "Left"], correct: 0,
      success: "Yes. Höger means right.", hint: "Replay and listen for höger at the end.",
    },
    completion: { title: "You practised finding your way", phrase: "Var ligger stationen?", cue: "Replace stationen with another place you need to find.", action: "Try the Find the station mission" },
  },
  shopping: {
    title: "Ask a price and pay by card",
    eyebrow: "Swedish starter · Lesson 6",
    description: "Hear a price, say a quantity, and ask to pay by card.",
    intro: "At the bakery, listen for how much one bun costs and how the total changes for two.",
    models: [model(price, "price question"), model(thirty, "price"), model(clip("Jag tar två, tack.", "I’ll take two, please."), "quantity"), model(card, "card question")],
    meaning: {
      title: "How much is one bun?", instruction: "Listen for the number before kronor.",
      clip: thirty, label: "price", choices: ["30 kronor", "60 kronor"], correct: 0,
      success: "Yes. Trettio is thirty.", hint: "Listen for trettio, which begins with tre.",
    },
    reply: {
      situation: "You hear the total and want to pay by card. What can you ask?",
      cue: sixty, label: "total", choices: [price, card], correct: 1, model: card,
      hint: "The price question helps before you buy. Use betala med kort to ask about paying by card.", say: card.text, sayInstruction: "Try asking aloud.",
    },
    reviewTitle: "Prices and payment review",
    review: {
      title: "What is the total?", instruction: "Listen to the amount.",
      clip: sixty, label: "total", choices: ["30 kronor", "60 kronor"], correct: 1,
      success: "Yes. Sextio is sixty.", hint: "Sextio begins with sex, the word for six.",
    },
    completion: { title: "You practised asking a price and paying", phrase: card.text, cue: "Use this whenever you want to pay by card.", action: "Try the Pay at the shop mission" },
  },
  plans: {
    title: "Understand opening hours and make a plan",
    eyebrow: "Swedish starter · Lesson 7",
    description: "Hear when a shop opens and agree on a time to meet.",
    intro: "Listen for a day or time after asking when. Then hear an invitation and a way to confirm it.",
    models: [model(opening, "opening-hours question"), model(nine, "opening time"), model(fika, "invitation"), model(confirm, "confirmation")],
    meaning: {
      title: "When does the shop open?", instruction: "Listen for the hour after klockan.",
      clip: nine, label: "opening time", choices: ["At nine", "At six"], correct: 0,
      success: "Yes. Nio means nine.", hint: "Replay and listen for nio at the end.",
    },
    reply: {
      situation: "A friend suggests meeting at three. The time works for you. What could you say?",
      cue: three, label: "suggested time", choices: [opening, confirm], correct: 1, model: confirm,
      hint: "Use det passar bra to say a time works for you.", say: "Det passar bra.", sayInstruction: "Try confirming the time aloud.",
    },
    reviewTitle: "Opening hours and plans review",
    review: {
      title: "Can you go on Sunday?", instruction: "Listen for whether the shop is open.",
      clip: closed, label: "Sunday hours", choices: ["Yes, it’s open", "No, it’s closed"], correct: 1,
      success: "Yes. Stängt means closed.", hint: "Listen for nej at the beginning and stängt at the end.",
    },
    completion: { title: "You practised making a simple plan", phrase: "Det passar bra.", cue: "Use this to accept a suggested time.", action: "Try the opening-hours dialogue" },
  },
};

export const swedishCourseApplications = {
  greeting: { passage: "sv-hej" },
  repeat: { mission: "repair" },
  numbers: { passage: "sv-frukost" },
  cafe: { mission: "cafe" },
  directions: { mission: "station" },
  shopping: { mission: "shop" },
  plans: { passage: "sv-oppet" },
} as const;
