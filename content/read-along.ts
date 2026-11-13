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

export const worlds:ReadAlongWorld[]=[];
