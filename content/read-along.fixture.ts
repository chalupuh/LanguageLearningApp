import type {ReadAlongPassage,ReadAlongWorld} from "./read-along";

type DevFixture={passage:ReadAlongPassage;world:ReadAlongWorld};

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

const passage:ReadAlongPassage={
	id:"fixture-dev-01",
	worldId:"elden-ring",
	level:"B1",
	title:"Dev Fixture — L'aube du monde",
	audio:"/audio/read-along/elden-ring/er-b1-erdtree.mp3",
	durationMs:12000,
	sentences:[
		{text:"L'aube se levait doucement sur la vallée endormie.",startMs:0,endMs:3000},
		{text:"Un vent frais traversait les arbres anciens.",startMs:3000,endMs:5500},
		{text:"Le voyageur ajusta son sac et reprit la route.",startMs:5500,endMs:8000},
		{text:"Devant lui, le monde attendait, vaste et mystérieux.",startMs:8000,endMs:11000},
	],
	comprehensionPoints:["What did the traveler do?"],
};

export const devFixtures:DevFixture[]=[{passage,world}];
