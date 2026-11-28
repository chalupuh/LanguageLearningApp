export const swedishFoundations = [
  {id:"start",number:"01",title:"Meet someone",canDo:"Say hello, give your name, and ask where someone is from.",lessonIds:["sv-hej"],accent:"Hej!"},
  {id:"fika",number:"02",title:"Order and make plans",canDo:"Order a drink and arrange a simple fika.",lessonIds:["sv-kaffe","sv-dagen"],accent:"En kaffe, tack."},
  {id:"table",number:"03",title:"Eat out",canDo:"Ask about breakfast, request a table, and handle an unavailable item.",lessonIds:["sv-frukost","sv-middag","sv-slut"],accent:"Kan vi få vatten?"},
  {id:"pay",number:"04",title:"Prices and payment",canDo:"Ask a price, understand a total, and pay by card.",lessonIds:["sv-priset"],accent:"Vad kostar det?"},
  {id:"move",number:"05",title:"Find your way",canDo:"Ask for a place and understand a short route or bus instruction.",lessonIds:["sv-vagen","sv-bussen"],accent:"Var ligger stationen?"},
  {id:"errands",number:"06",title:"Everyday errands",canDo:"Find an item and ask when a place opens or closes.",lessonIds:["sv-affaren","sv-oppet"],accent:"När öppnar ni?"},
  {id:"repair",number:"07",title:"Keep the conversation going",canDo:"Say you do not understand and ask someone to repeat.",lessonIds:["sv-hjalp"],accent:"Kan du säga det igen?"},
] as const;

export const swedishSentences = [
  {id:"starter-name",prompt:"My name is Anna.",tokens:["Jag","heter","Anna"],answers:[["Jag","heter","Anna"]],note:"Start with Jag heter, then add your name."},
  {id:"starter-coffee",prompt:"I would like a coffee.",tokens:["Jag","vill ha","en kaffe"],answers:[["Jag","vill ha","en kaffe"]],note:"Keep vill ha together here. Put what you want after it."},
  {id:"starter-repeat",prompt:"Can you say it again?",tokens:["Kan","du","säga det","igen"],answers:[["Kan","du","säga det","igen"]],note:"Start with Kan du, then add what you want the person to do."},
  {id:"negation",prompt:"I do not understand.",tokens:["Jag","förstår","inte"],answers:[["Jag","förstår","inte"]],note:"Put inte after förstår to say you don’t understand."},
  {id:"question-name",prompt:"What is your name?",tokens:["Vad","heter","du"],answers:[["Vad","heter","du"]],note:"Vad asks what. Follow it with heter and then du."},
  {id:"question-cost",prompt:"How much does it cost?",tokens:["Vad","kostar","det"],answers:[["Vad","kostar","det"]],note:"Start the question with Vad, followed by kostar and then det."},
  {id:"location",prompt:"The station is over there.",tokens:["Stationen","ligger","där","borta"],answers:[["Stationen","ligger","där","borta"]],note:"Keep där borta together at the end to say over there."},
  {id:"request",prompt:"Can we have water?",tokens:["Kan","vi","få","vatten"],answers:[["Kan","vi","få","vatten"]],note:"Start with Kan vi få, then add what you’re asking for."},
  {id:"v2-idag",prompt:"I work today.",tokens:["I dag","jobbar","jag"],answers:[["I dag","jobbar","jag"]],note:"When time comes first, the verb still stays second."},
  {id:"v2-imorgon",prompt:"Tomorrow I drink coffee.",tokens:["I morgon","dricker","jag","kaffe"],answers:[["I morgon","dricker","jag","kaffe"]],note:"Swedish main clauses usually keep the verb in position two."},
  {id:"fika-plan",prompt:"Would you like to have a fika after work?",tokens:["Vill","du","ta","en","fika","efter","jobbet"],answers:[["Vill","du","ta","en","fika","efter","jobbet"]],note:"Vill du…? makes an invitation or asks what someone wants."},
] as const;

export const swedishNouns = [
  {id:"bulle",article:"en",noun:"bulle",definite:"bullen",plural:"bullar",meaning:"bun",group:"Café",example:"En bulle, tack.",translation:"A bun, please."},
  {id:"bord",article:"ett",noun:"bord",definite:"bordet",plural:"bord",meaning:"table",group:"Café",example:"Ett bord för två, tack.",translation:"A table for two, please."},
  {id:"meny",article:"en",noun:"meny",definite:"menyn",plural:"menyer",meaning:"menu",group:"Café",example:"Kan jag få en meny?",translation:"Can I have a menu?"},
  {id:"kaffe",article:"ett",noun:"kaffe",definite:"kaffet",plural:"kaffen",meaning:"coffee",group:"Café",example:"En kaffe, tack.",translation:"A coffee, please.",context:"Use en kaffe to order one cup. The word kaffe itself is ett in the sense of the drink or a type of coffee."},
  {id:"station",article:"en",noun:"station",definite:"stationen",plural:"stationer",meaning:"station",group:"Travel",example:"Finns det en station här?",translation:"Is there a station here?"},
  {id:"buss",article:"en",noun:"buss",definite:"bussen",plural:"bussar",meaning:"bus",group:"Travel",example:"Jag väntar på en buss.",translation:"I’m waiting for a bus."},
  {id:"rum",article:"ett",noun:"rum",definite:"rummet",plural:"rum",meaning:"room",group:"Travel",example:"Jag behöver ett rum.",translation:"I need a room."},
  {id:"gata",article:"en",noun:"gata",definite:"gatan",plural:"gator",meaning:"street",group:"Travel",example:"Det är en liten gata.",translation:"It’s a small street."},
  {id:"äpple",article:"ett",noun:"äpple",definite:"äpplet",plural:"äpplen",meaning:"apple",group:"Everyday",example:"Jag tar ett äpple.",translation:"I’ll take an apple."},
  {id:"påse",article:"en",noun:"påse",definite:"påsen",plural:"påsar",meaning:"bag",group:"Everyday",example:"Kan jag få en påse?",translation:"Can I have a bag?"},
  {id:"kort",article:"ett",noun:"kort",definite:"kortet",plural:"kort",meaning:"card",group:"Everyday",example:"Har du ett kort?",translation:"Do you have a card?"},
  {id:"affär",article:"en",noun:"affär",definite:"affären",plural:"affärer",meaning:"shop",group:"Everyday",example:"Finns det en affär här?",translation:"Is there a shop here?"},
] as const;

export const swedishSounds = [
  {id:"long-short",focus:"Long and short vowels",examples:[{word:"glas",meaning:"glass"},{word:"glass",meaning:"ice cream"}],tip:"Listen for the longer vowel in glas and the longer s in glass."},
  {id:"i-y",focus:"i and y",examples:[{word:"sil",meaning:"strainer"},{word:"syl",meaning:"awl"}],tip:"The tongue stays forward in both words. Notice the rounded lips for y."},
  {id:"u-o",focus:"u and o",examples:[{word:"mus",meaning:"mouse"},{word:"mos",meaning:"mash"}],tip:"Both vowels are rounded. Listen to the middle of each word."},
  {id:"a-a",focus:"a and å",examples:[{word:"mal",meaning:"moth"},{word:"mål",meaning:"goal"}],tip:"Listen for the more rounded vowel in mål."},
  {id:"a-e",focus:"ä and e",examples:[{word:"häl",meaning:"heel"},{word:"hel",meaning:"whole"}],tip:"Listen for the more open vowel in häl."},
  {id:"sj",focus:"sj and sn",examples:[{word:"sjö",meaning:"lake"},{word:"snö",meaning:"snow"}],tip:"Listen to the start of each word. Snö has an audible n before the vowel."},
  {id:"tj",focus:"tj and sj sounds",examples:[{word:"kär",meaning:"in love"},{word:"skär",meaning:"cuts"}],tip:"The first sound in kär is made farther forward in the mouth. The sound in skär can vary by speaker."},
  {id:"stress",focus:"An extra syllable",examples:[{word:"banan",meaning:"banana"},{word:"bananen",meaning:"the banana"}],tip:"Both words stress the second syllable. Listen for the extra syllable at the end of bananen."},
] as const;

export const swedishListeningLadders = [
  {id:"ladder-kaffe",audio:"Jag tar en kaffe med lite mjölk.",hint:"Jag t___ en k___ med l___ mjölk.",translation:"I’ll have a coffee with a little milk."},
  {id:"ladder-buss",audio:"Bussen kommer om tio minuter.",hint:"B___ kommer om t___ minuter.",translation:"The bus comes in ten minutes."},
  {id:"ladder-oppet",audio:"På söndag har vi stängt.",hint:"På s___ har vi s___.",translation:"On Sunday we are closed."},
  {id:"ladder-vagen",audio:"Gå rakt fram och sväng vänster.",hint:"Gå r___ fram och s___ vänster.",translation:"Go straight ahead and turn left."},
] as const;

export const swedishDictations = [
  {id:"dict-hej",text:"Hej, jag heter Nikki.",meaning:"Hi, my name is Nikki."},
  {id:"dict-kaffe",text:"En kaffe med mjölk, tack.",meaning:"A coffee with milk, please."},
  {id:"dict-buss",text:"När kommer bussen?",meaning:"When does the bus arrive?"},
  {id:"dict-stangt",text:"Affären är stängd.",meaning:"The shop is closed."},
  {id:"dict-forstar",text:"Förlåt, jag förstår inte.",meaning:"Sorry, I do not understand."},
  {id:"dict-vader",text:"Det är vackert väder i dag.",meaning:"The weather is beautiful today."},
] as const;

function missionTurn(input: {
  line: string;
  meaning: string;
  goal: string;
  answer: string;
  answerMeaning: string;
  alternatives: readonly [string, string];
  feedback: string;
  hint: string;
}) {
  return input;
}

export const swedishMissions = [
  { id: "cafe", unit: "cafe", icon: "☕", title: "The fika order", setting: "A café in Stockholm",
    goal: "Order coffee, respond about milk, and choose takeaway.",
    steps: [
      missionTurn({ line:"Hej! Vad får det lov att vara?", meaning:"Hello! What would you like?", goal:"Order one coffee.",
        answer:"En kaffe, tack.", answerMeaning:"A coffee, please.", alternatives:["Ett glas vatten, tack.","En bulle, tack."],
        feedback:"Your coffee order is in. The server asks about milk.", hint:"Kaffe is the drink you want. Add tack to make it polite." }),
      missionTurn({ line:"Vill du ha mjölk?", meaning:"Would you like milk?", goal:"Ask for a little milk.",
        answer:"Ja, lite mjölk, tack.", answerMeaning:"Yes, a little milk, please.", alternatives:["Nej, tack.","Ja, lite socker, tack."],
        feedback:"The server will add a little milk.", hint:"Start with ja to accept. Mjölk is milk and socker is sugar." }),
      missionTurn({ line:"Vill du sitta här eller ta med?", meaning:"Would you like to sit here or take it away?", goal:"Take your coffee with you.",
        answer:"Jag tar med.", answerMeaning:"I’ll take it away.", alternatives:["Jag sitter här.","Kan jag få en meny?"],
        feedback:"Your coffee will be ready to take away.", hint:"Ta med means to take something with you." }),
    ],
    variation: missionTurn({ line:"Vill du ha mjölk?", meaning:"Would you like milk?", goal:"This time you want your coffee without milk.",
      answer:"Nej, tack.", answerMeaning:"No, thank you.", alternatives:["Ja, lite mjölk, tack.","Ja, med havremjölk."],
      feedback:"Your coffee will come without milk.", hint:"Use nej to turn the offer down politely." }),
  },
  { id: "station", unit: "directions", icon: "🚉", title: "Find the station", setting: "A street near the centre",
    goal: "Ask for the station and confirm the direction.",
    steps: [
      missionTurn({ line:"Hej! Behöver du hjälp?", meaning:"Hi! Do you need help?", goal:"Find the train station.",
        answer:"Ja, var ligger stationen?", answerMeaning:"Yes, where is the station?", alternatives:["Ja, var är hållplatsen?","Ja, var är kaféet?"],
        feedback:"They point you toward the station.", hint:"Stationen is the station. Hållplatsen is the stop." }),
      missionTurn({ line:"Gå rakt fram och sväng vänster.", meaning:"Go straight and turn left.", goal:"Confirm the turn.",
        answer:"Till vänster?", answerMeaning:"To the left?", alternatives:["Till höger?","Ska jag gå tillbaka?"],
        feedback:"They confirm the left turn.", hint:"Vänster is left. Höger is right." }),
      missionTurn({ line:"Det tar ungefär fem minuter.", meaning:"It takes about five minutes.", goal:"Thank the person for their help.",
        answer:"Tack för hjälpen!", answerMeaning:"Thanks for the help!", alternatives:["Kan du säga det igen?","Är det långt?"],
        feedback:"You have the directions and thanked the person.", hint:"Tack is the word you need when you’re ready to thank someone." }),
    ],
    variation: missionTurn({ line:"Gå rakt fram och sväng höger.", meaning:"Go straight and turn right.", goal:"Confirm the new turn.",
      answer:"Till höger?", answerMeaning:"To the right?", alternatives:["Till vänster?","Ska jag gå tillbaka?"],
      feedback:"This time the turn is to the right.", hint:"Listen for höger at the end of the line." }),
  },
  { id: "shop", unit: "shopping", icon: "🛍", title: "Pay at the shop", setting: "A neighbourhood bakery",
    goal: "Ask the price of a bun, choose a quantity, and pay by card.",
    steps: [
      missionTurn({ line:"Kan jag hjälpa dig?", meaning:"Can I help you?", goal:"Ask how much the bun costs.",
        answer:"Vad kostar den här bullen?", answerMeaning:"How much is this bun?", alternatives:["Vad kostar kaffet?","Kan jag få en påse?"],
        feedback:"The shopkeeper gives you the price.", hint:"Vad kostar asks the price. Bullen is the bun." }),
      missionTurn({ line:"Den kostar trettio kronor.", meaning:"It costs thirty kronor.", goal:"Tell the shopkeeper you want two.",
        answer:"Jag tar två, tack.", answerMeaning:"I’ll take two, please.", alternatives:["Jag tar en, tack.","Jag tar tre, tack."],
        feedback:"Two buns will cost sixty kronor.", hint:"Två is two. En is one and tre is three." }),
      missionTurn({ line:"Det blir sextio kronor.", meaning:"That comes to sixty kronor.", goal:"Ask to pay by card.",
        answer:"Kan jag betala med kort?", answerMeaning:"Can I pay by card?", alternatives:["Kan jag betala kontant?","Kan jag få en påse?"],
        feedback:"The shopkeeper accepts your card.", hint:"Med kort means by card. Kontant means in cash." }),
    ],
    variation: missionTurn({ line:"Den kostar trettio kronor.", meaning:"It costs thirty kronor.", goal:"This time you want only one bun.",
      answer:"Jag tar en, tack.", answerMeaning:"I’ll take one, please.", alternatives:["Jag tar två, tack.","Jag tar tre, tack."],
      feedback:"One bun costs thirty kronor.", hint:"Use en here to order one of the buns." }),
  },
  { id: "repair", unit: "repeat", icon: "↻", title: "Ask for help", setting: "A hotel corridor",
    goal: "Keep the conversation going when a room number is unclear.",
    steps: [
      missionTurn({ line:"Du ska gå till rum femton.", meaning:"You should go to room fifteen.", goal:"Apologize and say you didn’t understand.",
        answer:"Förlåt, jag förstår inte.", answerMeaning:"Sorry, I don’t understand.", alternatives:["Ja, jag förstår.","Tack för hjälpen!"],
        feedback:"They give you another chance to listen.", hint:"Start with förlåt, then use inte to say you didn’t understand." }),
      missionTurn({ line:"Inga problem.", meaning:"No problem.", goal:"Ask them to repeat the number.",
        answer:"Kan du säga det igen?", answerMeaning:"Can you say that again?", alternatives:["Var ligger stationen?","När öppnar ni?"],
        feedback:"They repeat the room number and say each digit.", hint:"Listen for igen in the phrase that asks for another try." }),
      missionTurn({ line:"Rum femton. Ett, fem.", meaning:"Room fifteen. One, five.", goal:"Confirm the number you heard.",
        answer:"Femton?", answerMeaning:"Fifteen?", alternatives:["Femtio?","Fem?"],
        feedback:"You’ve confirmed room fifteen.", hint:"Ett, fem means one, five. Femton is fifteen, and femtio is fifty." }),
    ],
    variation: missionTurn({ line:"Rum femtio. Fem, noll.", meaning:"Room fifty. Five, zero.", goal:"Confirm the new room number.",
      answer:"Femtio?", answerMeaning:"Fifty?", alternatives:["Femton?","Fem?"],
      feedback:"This time the room is fifty.", hint:"Fem, noll means five, zero. Listen for femtio." }),
  },
] as const;
export type SwedishMissionId = typeof swedishMissions[number]["id"];

export const swedishDailyMinutes = [
  {id:"minute-hej",text:"Hej! Jag heter Nikki. Vad heter du?",meaning:"Hi! My name is Nikki. What is your name?",prompt:"Say it once, then replace Nikki with another name."},
  {id:"minute-kaffe",text:"En kaffe med lite mjölk, tack.",meaning:"A coffee with a little milk, please.",prompt:"Say the order, then change the drink or milk."},
  {id:"minute-fika",text:"Vill du ta en fika efter jobbet?",meaning:"Would you like to have a fika after work?",prompt:"Change efter jobbet to a time that suits you."},
  {id:"minute-pris",text:"Vad kostar den här bullen?",meaning:"How much does this bun cost?",prompt:"Point to an imaginary item and ask the question."},
  {id:"minute-buss",text:"När kommer bussen?",meaning:"When does the bus arrive?",prompt:"Swap bussen for tåget, the train."},
  {id:"minute-vag",text:"Gå rakt fram och sväng vänster.",meaning:"Go straight ahead and turn left.",prompt:"Say it again with höger, right."},
  {id:"minute-oppet",text:"När öppnar ni i morgon?",meaning:"When do you open tomorrow?",prompt:"Ask again using stänger, close."},
  {id:"minute-repair",text:"Förlåt, kan du säga det igen?",meaning:"Sorry, can you say that again?",prompt:"Say it slowly enough that you could use it under pressure."},
] as const;
