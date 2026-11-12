export type ReadAlongLevel="B1"|"B2";

export type NarratorArt={
 idle:string;
 mouth?:{closed:string;half:string;open:string};
 alt:string;
};

export type ReadAlongSentence={text:string;startMs:number;endMs:number};

export type ReadAlongPassage={
 id:string;
 worldId:ReadAlongWorldId;
 level:ReadAlongLevel;
 title:string;
 audio:string;
 durationMs:number;
 sentences:ReadAlongSentence[];
 comprehensionPoints:string[];
 gloss?:string;
};

export type ReadAlongWorldId="elden-ring"|"dark-souls"|"tainted-grail";

export type ReadAlongWorld={
 id:ReadAlongWorldId;
 name:string;
 accent:string;
 backdrop:string;
 narrator:NarratorArt;
 passages:ReadAlongPassage[];
};

// Fixture catalogue — placeholder paths until upstream assets land.
// validateCatalogue() requires 2 B1 + 2 B2 per world; real audio/image
// files will be dropped alongside these entries.

const eldenRingPassages:ReadAlongPassage[]=[
 {id:"er-b1-1",worldId:"elden-ring",level:"B1",title:"Le voyageur arrive",audio:"/audio/read-along/elden-ring/er-b1-1.mp3",durationMs:30000,sentences:[{text:"Un voyageur marche vers les montagnes.",startMs:0,endMs:5000},{text:"Le vent souffle fort.",startMs:5000,endMs:10000}],comprehensionPoints:["Le voyageur va où ?","Que fait le vent ?"]},
 {id:"er-b1-2",worldId:"elden-ring",level:"B1",title:"La première rencontre",audio:"/audio/read-along/elden-ring/er-b1-2.mp3",durationMs:30000,sentences:[{text:"Il rencontre une vieille femme.",startMs:0,endMs:6000},{text:"Elle lui donne un conseil.",startMs:6000,endMs:12000}],comprehensionPoints:["Qui rencontre-t-il ?","Qu'est-ce qu'elle fait ?"]},
 {id:"er-b2-1",worldId:"elden-ring",level:"B2",title:"Les ombres du château",audio:"/audio/read-along/elden-ring/er-b2-1.mp3",durationMs:45000,sentences:[{text:"Le château semble abandonné, mais des bruits viennent du sous-sol.",startMs:0,endMs:7000},{text:"Le voyageur descend prudemment les escaliers en pierre.",startMs:7000,endMs:14000}],comprehensionPoints:["Pourquoi le château est-il mystérieux ?","Comment descend le voyageur ?"]},
 {id:"er-b2-2",worldId:"elden-ring",level:"B2",title:"Le gardien silencieux",audio:"/audio/read-along/elden-ring/er-b2-2.mp3",durationMs:45000,sentences:[{text:"Une armure immobile surveille l'entrée de la crypte.",startMs:0,endMs:8000},{text:"Seuls ses yeux brillent dans l'obscurité.",startMs:8000,endMs:16000}],comprehensionPoints:["Que fait l'armure ?","Qu'est-ce qui brille ?"]},
];

const darkSoulsPassages:ReadAlongPassage[]=[
 {id:"ds-b1-1",worldId:"dark-souls",level:"B1",title:"La tombe",audio:"/audio/read-along/dark-souls/ds-b1-1.mp3",durationMs:30000,sentences:[{text:"Il se réveille dans un lieu sombre.",startMs:0,endMs:5000},{text:"Un brasier brûle au centre.",startMs:5000,endMs:10000}],comprehensionPoints:["Où se réveille-t-il ?","Qu'y a-t-il au centre ?"]},
 {id:"ds-b1-2",worldId:"dark-souls",level:"B1",title:"Le premier combat",audio:"/audio/read-along/dark-souls/ds-b1-2.mp3",durationMs:30000,sentences:[{text:"Un chevalier blessé l'attend à la sortie.",startMs:0,endMs:6000},{text:"Il doit le protéger.",startMs:6000,endMs:12000}],comprehensionPoints:["Qui l'attend ?","Que doit-il faire ?"]},
 {id:"ds-b2-1",worldId:"dark-souls",level:"B2",title:"La légende du feu",audio:"/audio/read-along/dark-souls/ds-b2-1.mp3",durationMs:45000,sentences:[{text:"Depuis des siècles, le brasier maintient la lumière contre le froid éternel.",startMs:0,endMs:8000},{text:"Maintenant, ses flammes faiblissent et le monde tremble.",startMs:8000,endMs:16000}],comprehensionPoints:["Que fait le brasier ?","Pourquoi le monde tremble-t-il ?"]},
 {id:"ds-b2-2",worldId:"dark-souls",level:"B2",title:"Le choix du successeur",audio:"/audio/read-along/dark-souls/ds-b2-2.mp3",durationMs:45000,sentences:[{text:"Il peut link le feu et prolonger l'âge de flamme, ou le laisser mourir.",startMs:0,endMs:9000},{text:"Chaque choix transforme l'avenir pour toujours.",startMs:9000,endMs:18000}],comprehensionPoints:["Quels sont les deux choix ?","Que signifie chaque choix ?"]},
];

const taintedGrailPassages:ReadAlongPassage[]=[
 {id:"tg-b1-1",worldId:"tainted-grail",level:"B1",title:"Le pèlerin part",audio:"/audio/read-along/tainted-grail/tg-b1-1.mp3",durationMs:30000,sentences:[{text:"Un chevalier quitte son village pour le saint calice.",startMs:0,endMs:6000},{text:"La forêt semble tranquille ce matin.",startMs:6000,endMs:12000}],comprehensionPoints:["Pourquoi le chevalier part-il ?","Comment est la forêt ?"]},
 {id:"tg-b1-2",worldId:"tainted-grail",level:"B1",title:"Le pont enchanté",audio:"/audio/read-along/tainted-grail/tg-b1-2.mp3",durationMs:30000,sentences:[{text:"Un pont de pierre traverse la rivière.",startMs:0,endMs:5000},{text:"Des lumières dansent au-dessus de l'eau.",startMs:5000,endMs:10000}],comprehensionPoints:["Que traverse le pont ?","Que font les lumières ?"]},
 {id:"tg-b2-1",worldId:"tainted-grail",level:"B2",title:"L'épreuve de vérité",audio:"/audio/read-along/tainted-grail/tg-b2-1.mp3",durationMs:45000,sentences:[{text:"Un miroir ancien reflète non son visage mais ses regrets les plus profonds.",startMs:0,endMs:9000},{text:"Le chevalier doit accepter son passé avant d'avancer.",startMs:9000,endMs:18000}],comprehensionPoints:["Que montre le miroir ?","Que doit faire le chevalier ?"]},
 {id:"tg-b2-2",worldId:"tainted-grail",level:"B2",title:"Le calice maudit",audio:"/audio/read-along/tainted-grail/tg-b2-2.mp3",durationMs:45000,sentences:[{text:"Le calice promet la guérison mais exige un sacrifice terrible.",startMs:0,endMs:8000},{text:"Chaque goutte d'eau guérit un corps mais affaiblit un autre.",startMs:8000,endMs:16000}],comprehensionPoints:["Que promet le calice ?","Quel est le prix à payer ?"]},
];

export const worlds:ReadAlongWorld[]=[
 {id:"elden-ring",name:"Elden Ring",accent:"#c4a35a",backdrop:"/images/read-along/elden-ring/backdrop.webp",narrator:{idle:"/images/read-along/elden-ring/narrator-idle.webp",alt:"Narrator in a traveller's cloak"},passages:eldenRingPassages},
 {id:"dark-souls",name:"Dark Souls",accent:"#8b4513",backdrop:"/images/read-along/dark-souls/backdrop.webp",narrator:{idle:"/images/read-along/dark-souls/narrator-idle.webp",alt:"Narrator beside the bonfire"},passages:darkSoulsPassages},
 {id:"tainted-grail",name:"Tainted Grail",accent:"#556b2f",backdrop:"/images/read-along/tainted-grail/backdrop.webp",narrator:{idle:"/images/read-along/tainted-grail/narrator-idle.webp",alt:"Narrator in a weathered tunic"},passages:taintedGrailPassages},
];
