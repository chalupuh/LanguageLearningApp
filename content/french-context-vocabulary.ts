import type { Passage } from "./passages";
import { sentenceForPhrase } from "../lib/phrase-context.ts";

type Form = { infinitive: string; description: string };
type Entry = { phrase: string; meaning: string; form?: Form; excerpt: number | readonly [number, number] };
type Recording = { file: string; turns: readonly { text: string; start: number; end: number }[] };
export type ContextWord = Omit<Entry, "excerpt"> & { sentence: string; start: number; end: number };

const pilot: Record<string, readonly Entry[]> = {
  "cafe-lait": [
    { phrase: "vient de finir", meaning: "has just finished. The server has just used the last bottle.", form: { infinitive: "venir de + infinitive", description: "third-person singular present. This construction expresses the recent past." }, excerpt: 1 },
    { phrase: "Il nous reste", meaning: "we still have some left. The server is listing the remaining options.", form: { infinitive: "rester", description: "third-person singular present in an impersonal construction." }, excerpt: 1 },
    { phrase: "ça me va", meaning: "that works for me. The customer accepts the soy milk.", form: { infinitive: "aller", description: "third-person singular present, used here to mean that something suits someone." }, excerpt: 2 },
    { phrase: "un supplément", meaning: "an extra charge. The customer is asking whether soy milk costs more.", excerpt: 2 },
  ],
  "matin-comptoir": [
    { phrase: "on pourrait avoir", meaning: "could we have. This softens the request for the bill.", form: { infinitive: "pouvoir", description: "third-person singular present conditional, with on meaning “we.”" }, excerpt: 0 },
    { phrase: "le règlement se fait", meaning: "payment is made. The server is explaining where customers pay.", form: { infinitive: "se faire", description: "third-person singular present, used with a passive meaning." }, excerpt: 1 },
    { phrase: "le plateau", meaning: "the tray the customer is offering to leave on the table.", excerpt: 2 },
    { phrase: "je m’en occupe", meaning: "I’ll take care of it. Here, en refers to dealing with the tray.", form: { infinitive: "s’occuper de", description: "first-person singular present, used for an immediate offer." }, excerpt: 3 },
  ],
  "diner-deplacer": [
    { phrase: "ça vous ennuierait de", meaning: "would you mind. The server uses this to ask the guests to move politely.", form: { infinitive: "ennuyer", description: "third-person singular present conditional, followed here by de and an infinitive." }, excerpt: 0 },
    { phrase: "rapprocher ces deux tables", meaning: "move these two tables closer together. The staff need them for a group.", form: { infinitive: "rapprocher", description: "infinitive after on doit, which expresses an obligation." }, excerpt: 2 },
    { phrase: "tant qu’on reste", meaning: "as long as we stay. The customer agrees on the condition that they remain indoors.", form: { infinitive: "rester", description: "third-person singular present after tant que." }, excerpt: 3 },
    { phrase: "on vous suit", meaning: "we’ll follow you. The guests are ready to move with the server.", form: { infinitive: "suivre", description: "third-person singular present, with on meaning “we.”" }, excerpt: 5 },
  ],
  "diner-rupture": [
    { phrase: "il n’y en a plus", meaning: "there’s none left. En refers to the fish dish.", form: { infinitive: "avoir (il y a)", description: "impersonal present with ne… plus, meaning “no longer.”" }, excerpt: 1 },
    { phrase: "au même prix", meaning: "at the same price. The chicken would cost the same as the fish.", excerpt: 1 },
    { phrase: "Il faudra compter", meaning: "you’ll need to allow. The server is giving an estimated wait.", form: { infinitive: "falloir", description: "impersonal simple future, followed here by compter." }, excerpt: 3 },
    { phrase: "fait à la commande", meaning: "made to order. The kitchen prepares the risotto after it’s ordered.", form: { infinitive: "faire", description: "past participle after est, forming a present passive." }, excerpt: 3 },
  ],
  "diner-paiement": [
    { phrase: "partager l’addition", meaning: "split the bill. The guests want to pay their shares separately.", form: { infinitive: "partager", description: "infinitive after on peut, which asks whether something is possible." }, excerpt: 0 },
    { phrase: "ne peut faire qu’un seul", meaning: "can make only one. The card terminal allows one card transaction for the table.", form: { infinitive: "pouvoir", description: "third-person singular present. Ne… que means “only.”" }, excerpt: 1 },
    { phrase: "Je déduis les espèces", meaning: "I’ll deduct the cash. The server subtracts it before charging the card.", form: { infinitive: "déduire", description: "first-person singular present, describing the next action." }, excerpt: 3 },
    { phrase: "règle le reste", meaning: "pays the balance. The friend covers what remains after the cash payment.", form: { infinitive: "régler", description: "third-person singular present, used here for paying a bill." }, excerpt: 4 },
  ],
  "avance-formation": [
    { phrase: "changer de métier", meaning: "change careers. This is why the narrator is considering the course.", form: { infinitive: "changer", description: "infinitive after pour, which introduces the purpose." }, excerpt: [0, 4.65] },
    { phrase: "m’obligerait à", meaning: "would force me to. The schedule would make the narrator cut back on work.", form: { infinitive: "obliger", description: "third-person singular present conditional, followed by à and an infinitive." }, excerpt: [9.75, 16.4] },
    { phrase: "un accompagnement", meaning: "ongoing support or guidance. The narrator wants to know if it continues after the course.", excerpt: [16.65, 26.05] },
    { phrase: "Le taux d’embauche", meaning: "the hiring rate. It says how many find work, with no details about how long those jobs last.", excerpt: [26.45, 34.44] },
  ],
};

const formationRecording = "/audio/passages/aligned-turns-v1/0b5b06d1b6c258479ae6ba3a.wav";

export function hasContextVocabulary(passage: { id: string; language?: string }) {
  return (passage.language ?? "fr") === "fr" && Object.hasOwn(pilot, passage.id);
}

export function contextVocabulary(passage: Passage, recording?: Recording) {
  if (!hasContextVocabulary(passage)) return null;

  const words = pilot[passage.id].map(({ excerpt, ...entry }): ContextWord => {
    const turn = typeof excerpt === "number" ? recording?.turns[excerpt] : null;
    const line = typeof excerpt === "number" ? passage.dialogue?.[excerpt]?.text : passage.text;
    const [start, end] = typeof excerpt === "number" ? [turn?.start ?? 0, turn?.end ?? 0] : excerpt;
    return { ...entry, sentence: sentenceForPhrase(line ?? passage.text, entry.phrase), start, end };
  });
  // The timed narration excerpts refer to this exact recording.
  const audioFile = passage.id === "avance-formation" && recording?.file !== formationRecording ? undefined : recording?.file;
  return { words, audioFile };
}
