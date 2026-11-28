import catalogue from "../docs/creative/read-along/catalogue.json" with {type:"json"};

export type NarratorArt={
 idle:string;
 mouth?:{closed:string;half:string;open:string};
};

export type ReadAlongNarrator={id:string;name:string;art:NarratorArt};

export type ReadAlongSentence={text:string;startMs:number;endMs:number};

export type ReadAlongPassage={
 id:string;
 worldId:string;
 narratorId:string;
 level:string;
 title:string;
 audio:string;
 durationMs:number;
 sentences:ReadAlongSentence[];
 comprehensionPoints:string[];
};

export type ReadAlongWorld={
 id:string;
 name:string;
 accent:string;
 backdrop:string;
 phoneBackdrop:string;
 narrators:ReadAlongNarrator[];
 passages:ReadAlongPassage[];
};

export const worlds:ReadAlongWorld[]=catalogue.worlds.map(world=>({
 id:world.id,
 name:world.name,
 accent:world.accent,
 backdrop:world.backdrop,
 phoneBackdrop:world.backdrop.replace(/\.webp$/,"-phone.webp"),
 narrators:world.narrators.map(({id,name,art})=>({id,name,art:{idle:art.idle,mouth:art.mouth}})),
 passages:world.passages.map(({id,worldId,narratorId,level,title,audio,durationMs,sentences,comprehensionPoints})=>({
  id,worldId,narratorId,level,title,audio,durationMs,sentences,comprehensionPoints,
 })),
}));
