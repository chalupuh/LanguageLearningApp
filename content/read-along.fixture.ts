import type {ReadAlongPassage,ReadAlongWorld} from "./read-along";

export type DevFixture={passage:ReadAlongPassage;world:ReadAlongWorld};

const world:ReadAlongWorld={
	id:"elden-ring",
	name:"Development Fixture",
	accent:"#64748B",
	backdrop:"/images/read-along/elden-ring/backdrop.webp",
	narrator:{
		idle:"/images/read-along/elden-ring/melina-idle.webp",
		mouth:{
			closed:"/images/read-along/elden-ring/melina-closed.webp",
			half:"/images/read-along/elden-ring/melina-half.webp",
			open:"/images/read-along/elden-ring/melina-open.webp",
		},
		alt:"Illustrated narrator",
	},
	passages:[],
};

// Mirrors er-b1-erdtree so local highlighting remains faithful to its audio.
const passage:ReadAlongPassage={
	id:"fixture-dev-01",
	worldId:"elden-ring",
	level:"B1",
	title:"L'Arbre-Monde",
	audio:"/audio/read-along/elden-ring/er-b1-erdtree.mp3",
	durationMs:38056,
	sentences:[
		{text:"Je m'appelle Melina, et je vais vous parler du royaume des Terres Intermédiaires.",startMs:400,endMs:4313},
		{text:"Au centre de ce pays, un immense arbre d'or monte vers le ciel.",startMs:4563,endMs:8117},
		{text:"On l'appelle l'Arbre-Monde, et sa lumière protégeait autrefois tous les habitants.",startMs:8367,endMs:12440},
		{text:"Cette lumière s'appelle la grâce, et on la voyait briller dans leurs yeux.",startMs:12690,endMs:16255},
		{text:"Mais certains ont perdu la grâce, et le royaume les a chassés très loin.",startMs:16505,endMs:20292},
		{text:"On les appelle les Sans-éclat, parce que leurs yeux ne brillent plus.",startMs:20542,endMs:23505},
		{text:"Un jour, la grâce s'est remise à guider ces exilés et leur a demandé de revenir.",startMs:23755,endMs:28343},
		{text:"Alors ils ont traversé la mer de brume pour retrouver la terre de leurs ancêtres.",startMs:28593,endMs:32796},
		{text:"Moi, je les accompagne jusqu'au pied de l'arbre, car chaque voyageur a besoin d'un guide.",startMs:33046,endMs:37656},
	],
	comprehensionPoints:["The Erdtree's grace guides the Tarnished home."],
};

export const devFixtures:DevFixture[]=[{passage,world}];
