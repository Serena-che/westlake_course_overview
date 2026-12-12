// Reference-based styling for the tour's procedural character models.
export type StaffAppearance={
 skin:string;
 shade:string;
 hair:string;
 top:string;
 haircut:'short'|'swept'|'curly'|'bob'|'ponytail'|'cropped';
 glasses?:boolean;
 beard?:string;
 collar?:string;
 tie?:string;
 faceWidth?:number;
 stature?:number;
};

export const staffAppearance:Readonly<Record<string,StaffAppearance>>={
 // https://www.whsorchestra.org/directors
 'Josue Martinez':{skin:'#bb866b',shade:'#96614d',hair:'#211c1c',top:'#282932',haircut:'swept',collar:'#e5e3df',tie:'#2b2b35'},
 // https://sites.google.com/eanesisd.net/rendon/about-me
 'Isiana Rendon':{skin:'#d5a889',shade:'#b37e65',hair:'#3a302a',top:'#284a80',haircut:'curly',glasses:true},
 // https://sites.google.com/eanesisd.net/turpin/about-me
 'Thomas Turpin':{skin:'#d8a283',shade:'#b98165',hair:'#594431',top:'#244c9a',haircut:'short',beard:'#827164',collar:'#e7e3de',tie:'#a33549'},
};

const complexions=[
 ['#e2b59b','#b98571'],['#c99376','#9a644e'],['#ab7158','#80503e'],
 ['#885743','#603c30'],['#ecc6ac','#bd8e78'],['#6b4538','#4c2e25'],
];
const hairColors=['#241b1a','#664032','#a4774f','#929094','#482a24','#322d31'];
const clothes=['#2e5478','#73434c','#3f6759','#705344','#59507d','#a06a48','#384657','#a16c81','#4b6f78'];
const haircuts=['short','swept','curly','bob','ponytail','cropped'] as const;
const collars=['#e2d9c3','#cfd8e4','#bfa892','#eee1d3'];

export function guideAppearance(identity:string):StaffAppearance{
 const reference=staffAppearance[identity];
 if(reference)return reference;
 // Mix the full identity before picking independent visual features.
 let hash=2166136261;
 for(const char of identity)hash=Math.imul(hash^char.charCodeAt(0),16777619);
 hash^=hash>>>16;
 hash=Math.imul(hash,0x7feb352d);
 hash^=hash>>>15;
 const [skin,shade]=complexions[(hash&15)%complexions.length];
 const haircut=haircuts[((hash>>>4)&15)%haircuts.length];
 const hair=hairColors[((hash>>>8)&15)%hairColors.length];
 return {
  skin,shade,hair,haircut,
  top:clothes[((hash>>>12)&31)%clothes.length],
  glasses:((hash>>>17)&3)===1,
  beard:haircut==='short'&&((hash>>>19)&3)===2?hair:undefined,
  collar:collars[(hash>>>21)&3],
  faceWidth:.94+((hash>>>23)&7)*.017,
  stature:.95+((hash>>>26)&7)*.015,
 };
}
