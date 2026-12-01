import type { Announcement, ListeningDetail, ListeningQuestion } from "./announcements";

type AdvancedQuestion = ListeningQuestion & { challenge: ListeningDetail };

type Scenario = {
  id: string;
  level: "B2" | "C1";
  title: string;
  variants: [string, string];
  prompt: string;
  modelReply: string;
  questions: [AdvancedQuestion, AdvancedQuestion, AdvancedQuestion];
};

function question(
  skill: string, prompt: string, correct: string, standardWrong: [string, string],
  closeWrong: [string, string], writtenPrompt: string, accepted: string[], explanation: string,
): AdvancedQuestion {
  return {
    skill, prompt, options: [correct, ...standardWrong], answer: 0, explanation,
    challenge: { wrong: closeWrong, gap: writtenPrompt, accepted },
  };
}

const scenarios: Scenario[] = [
  {
    id: "deposit", level: "B2", title: "A deposit with conditions",
    variants: [
      "Pour bloquer la grande table, on vous demande un acompte de trente euros. Il sera déduit de l’addition si vous venez. Si vous annulez avant jeudi midi, on vous le rend. Après, on le garde, même si on arrive à relouer la table.",
      "On confirme la réservation avec trente euros d’acompte. Le soir même, cette somme viendra en moins sur la note. Si vos projets changent, prévenez-nous d’ici jeudi midi pour récupérer l’acompte. Passé ce délai, il reste acquis au restaurant, même si la table est reprise.",
    ],
    prompt: "Est-ce que je confirme la réservation avec l’acompte ?",
    modelReply: "Oui, confirmez-la, s’il vous plaît. Si on doit annuler, je vous préviendrai avant jeudi midi.",
    questions: [
      question("Detail", "What is the deposit?", "Thirty euros", ["Ten euros", "Sixty euros"], ["Thirteen euros", "Thirty euros per guest"], "How much is the deposit? Give the amount.", ["30", "30 euros", "thirty euros", "trente euros"], "The total deposit is thirty euros for the table."),
      question("Condition", "When must you cancel for a refund?", "Before noon on Thursday", ["Before Sunday evening", "Any time on the day"], ["Before Thursday evening", "Before noon on Friday"], "What is the cancellation deadline? Include the day and time.", ["Thursday noon", "Thursday at noon", "noon on Thursday", "before noon on Thursday", "jeudi midi", "avant jeudi midi"], "The refund deadline is Thursday at noon."),
      question("Consequence", "You attend as booked. What happens to the deposit?", "It is deducted from the bill", ["It becomes a tip", "It is charged a second time"], ["It is refunded after you pay the full bill", "It is applied only if another table is free"], "If you attend, what happens to the deposit?", ["deducted from the bill", "it is deducted from the bill", "taken off the bill", "subtracted from the bill", "déduit de l’addition", "déduit de la note"], "The deposit goes toward the bill when you attend."),
    ],
  },
  {
    id: "substitution", level: "B2", title: "A substitution at a different price",
    variants: [
      "On vient de servir le dernier saumon de la formule. Je peux vous proposer la truite à la place, avec un supplément de quatre euros. Les lentilles, elles, restent au prix annoncé. Dans les deux cas, vous gardez le dessert de la formule.",
      "Il ne nous reste plus de saumon pour le menu. Si vous préférez rester sur du poisson, il y a de la truite, mais comptez quatre euros de plus. Le plat de lentilles est au même prix que le menu de départ. Le dessert est toujours compris, quel que soit votre choix.",
    ],
    prompt: "Vous préférez la truite avec le supplément ou les lentilles au prix de la formule ?",
    modelReply: "Je vais prendre les lentilles, merci. Je préfère rester au prix de la formule.",
    questions: [
      question("Detail", "Which dish has run out?", "Salmon", ["Lentils", "Trout"], ["Smoked trout", "The dessert"], "Which fish has run out?", ["salmon", "saumon"], "The original salmon dish is unavailable."),
      question("Price", "How much extra is the trout?", "Four euros", ["Eight euros", "There is no supplement"], ["Fourteen euros", "Four euros less than the menu"], "What is the trout supplement?", ["4", "4 euros", "four euros", "quatre euros"], "The server quotes a four-euro supplement."),
      question("Conditions", "What stays included with either replacement?", "Dessert", ["A second main course", "A drink"], ["Dessert only with the lentils", "Dessert only with the trout"], "What stays included whichever replacement you choose?", ["dessert", "le dessert"], "Either replacement keeps the dessert from the set menu."),
    ],
  },
  {
    id: "hold", level: "B2", title: "How long can they hold the table?",
    variants: [
      "Votre table est prévue pour vingt heures, mais je peux la garder jusqu’à vingt heures quinze. Après, je la donne aux personnes qui attendent. Si vous êtes encore en route à ce moment-là, appelez-moi et je vérifierai s’il reste une autre table.",
      "On conserve les réservations un quart d’heure. Pour la vôtre, qui est à vingt heures, ça veut dire jusqu’à vingt heures quinze. Ensuite, la table peut être attribuée à quelqu’un d’autre. En cas de retard, téléphonez : je regarderai si j’ai une autre place à vous proposer.",
    ],
    prompt: "Vous pensez pouvoir arriver avant vingt heures quinze ?",
    modelReply: "On risque de dépasser un peu. Je vous rappellerai avant vingt heures quinze pour voir ce qui est possible.",
    questions: [
      question("Time", "How late will they hold your original table?", "Until 8:15 p.m.", ["Until 8:30 p.m.", "They will release it at 8 p.m."], ["Until 8:05 p.m.", "Until 8:50 p.m."], "Give the latest time the table is held, including the minutes.", ["20 h 15", "20:15", "8:15 pm", "8:15", "vingt heures quinze", "eight fifteen"], "The booking is at eight. The restaurant allows fifteen more minutes."),
      question("Action", "What should you do if you are running late?", "Call the restaurant", ["Cancel and book online for tomorrow", "Ask another guest to keep the table"], ["Go straight there without calling", "Text once the kitchen has closed"], "How should you contact the restaurant if you are delayed?", ["call", "call the restaurant", "phone", "phone the restaurant", "appeler", "téléphoner"], "The server asks you to call so they can check availability."),
      question("Guarantee", "Is a replacement table guaranteed?", "No, the server will check availability", ["Yes, a replacement is already booked", "Yes, they always keep a spare table"], ["Yes, if you call before arriving", "Only if everyone in your party calls"], "Is a replacement table guaranteed? Answer yes or no.", ["no", "non"], "The promise is to check availability. The replacement is uncertain."),
    ],
  },
  {
    id: "terrace", level: "C1", title: "A politely indirect refusal",
    variants: [
      "J’aimerais pouvoir vous installer dehors. Seulement, avec le vent qui se lève, si je vous dressais une table, mes collègues devraient aussitôt tout rentrer. En revanche, je peux vous mettre près de la baie vitrée sans vous faire attendre.",
      "La terrasse aurait été idéale, je vous l’accorde. Cela dit, le vent a déjà emporté deux nappes et l’équipe est en train de tout ranger. J’ai justement une table qui se libère contre la vitre. Vous aurez la vue et on vous servira tout de suite.",
    ],
    prompt: "Est-ce que la table près de la vitre vous conviendrait ?",
    modelReply: "Oui, merci. Si on peut avoir la vue sans attendre, ça nous convient très bien.",
    questions: [
      question("Implied meaning", "What is the server implying about a terrace table?", "It cannot be offered right now", ["It costs more", "It is reserved for a private event"], ["It is offered if the guests help set up", "It can be used after a short wait"], "Can you actually sit on the terrace now? Answer yes or no.", ["no", "non"], "The server expresses willingness before making it clear that setting a table outside is impractical."),
      question("Reason", "What makes terrace service impractical?", "The wind", ["The kitchen is closed", "The terrace is full"], ["A shower is due later", "The sun has set"], "What weather condition makes terrace service impractical?", ["wind", "strong wind", "vent", "le vent"], "The wind is why the staff are bringing everything inside."),
      question("Offer", "What is the server offering instead?", "An indoor table by the window now", ["A terrace table next week", "A table in the kitchen"], ["A window table later that evening", "An immediate indoor table away from the window"], "Where is the available indoor table?", ["by the window", "near the window", "next to the window", "près de la fenêtre", "près de la baie vitrée", "contre la vitre", "près de la vitre"], "The window table offers a similar view without the wait."),
    ],
  },
  {
    id: "gesture", level: "C1", title: "What does the goodwill gesture cover?",
    variants: [
      "Je comprends que quarante minutes pour deux plats, ça fasse long. Pour le geste, je parlais des cafés : ils seront pour nous. En ce qui concerne le plat renvoyé en cuisine, je dois encore voir avec la responsable. À ce stade, il figure toujours sur la note.",
      "Vous avez raison de trouver l’attente excessive. On vous offre les cafés, ça je peux vous le confirmer. Si vous pensiez au plat que vous avez fait repartir, c’est une autre question : il est encore compté et je n’ai pas le feu vert de la responsable pour le retirer.",
    ],
    prompt: "Je vous apporte la note maintenant, ou vous préférez que je voie d’abord avec la responsable ?",
    modelReply: "Je veux bien que vous voyiez avec la responsable avant de nous apporter la note. Merci pour les cafés.",
    questions: [
      question("Implied meaning", "What does “pour nous” mean in this exchange?", "The restaurant covers the coffees", ["The coffees are for the staff to drink", "The coffees are counted twice"], ["Only one coffee is complimentary", "The coffees will be deducted only if the manager agrees"], "What does the restaurant already agree to cover?", ["coffee", "coffees", "the coffees", "cafés", "les cafés"], "The server can confirm that the coffees are complimentary."),
      question("Distinction", "What is the current status of the returned dish?", "It is still on the bill", ["It was removed immediately", "It is on a different table’s bill"], ["It has been removed provisionally", "It is marked as complimentary but still listed"], "Is the returned dish still charged? Answer yes or no.", ["yes", "oui"], "Removing the dish is a separate decision awaiting approval."),
      question("Register", "What is the most tactful next step if you want the dish removed?", "Ask the server to check with the manager before paying", ["Assume the entire meal is free", "Leave without discussing the bill"], ["Ask the server to contradict the manager", "Pay and assume the dish will be refunded automatically"], "Whose approval is needed to remove the dish?", ["manager", "the manager", "la responsable", "responsable", "la gérante", "gérante"], "The server needs the manager’s approval. Asking them to check fits the situation."),
    ],
  },
  {
    id: "group", level: "C1", title: "A group booking with a trade-off",
    variants: [
      "À dix, on peut vous garder tous ensemble, à condition de partir sur un menu unique. Si chacun tient à choisir à la carte, je peux vous répartir sur deux tables. Elles seront proches, mais je ne peux pas vous promettre que les plats sortiront en même temps.",
      "Je peux réunir deux tables pour que vous soyez tous les dix ensemble, pourvu que le groupe prenne le même menu. Pour des commandes à la carte, il faudrait vous séparer sur deux tables voisines. Dans ce cas, il se peut que l’une soit servie avant l’autre.",
    ],
    prompt: "Qu’est-ce qui compte le plus pour votre groupe, être tous ensemble ou laisser chacun choisir à la carte ?",
    modelReply: "Être tous ensemble, surtout. Est-ce que je peux vérifier le menu avec le groupe avant de confirmer ?",
    questions: [
      question("Condition", "What is required to seat the whole group together?", "The group orders the same menu", ["Everyone orders à la carte", "The group pays for two additional seats"], ["Only the starters must be identical", "The group can choose any two menus"], "What must the group order to sit together?", ["same menu", "the same menu", "one set menu", "un menu unique", "le même menu", "même menu"], "A single menu for the group is the condition for seating everyone together."),
      question("Trade-off", "How is the group seated if they order à la carte?", "At two nearby tables", ["At one long table", "At the bar"], ["At two tables in separate rooms", "At one table if they prepay"], "How many tables will the group use if they order à la carte?", ["two", "2", "deux", "two tables", "deux tables"], "The à la carte option splits the group between nearby tables."),
      question("Qualification", "What is uncertain with the two-table option?", "Whether the tables will be served at the same time", ["Whether the restaurant will serve any food", "Whether the tables can order drinks"], ["Whether both tables can order à la carte", "Whether there is a supplement for the adjacent table"], "Is simultaneous service guaranteed? Answer yes or no.", ["no", "non"], "One table may receive its dishes before the other."),
    ],
  },
];

const audioDirectory = "/audio/server-situations/v1";

export const advancedServerSituations: Announcement[] = scenarios.flatMap(scenario =>
  scenario.variants.map((text, variant) => {
    const id = `situation-${scenario.id}-${variant + 1}`;
    return {
      id, text, title: `${scenario.title} · ${variant + 1}`, level: scenario.level, language: "fr", category: "situations",
      audioFile: `${audioDirectory}/${id}.mp3`,
      customerPrompt: { text: scenario.prompt, audioFile: `${audioDirectory}/${scenario.id}-prompt.mp3` },
      modelReply: scenario.modelReply,
      questions: scenario.questions.map(({ skill, prompt, options, answer, explanation }, index) => {
        const offset = (variant + index + scenario.id.length) % options.length;
        return { skill, prompt, explanation, options: [...options.slice(offset), ...options.slice(0, offset)], answer: (answer - offset + options.length) % options.length };
      }),
      challenge: scenario.questions.map(item => item.challenge),
    };
  }),
);
