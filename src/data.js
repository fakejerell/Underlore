// Underlore structured content. Offline and deterministic.
export const TILE={WALL:0,FLOOR:1,DOOR:2,STAIRS_DOWN:3,STAIRS_UP:4,FOUNTAIN:5,ALTAR:6};
export const TILE_GLYPH={0:'#',1:'.',2:'+',3:'>',4:'<',5:'{',6:'_'};

const floorRows=[
['Sunken Narthex','A flooded chapel where drowned bells rehearse the first warning.','water'],
['Hall of Hushed Names','Obituaries wallpaper halls that erase each reader in turn.','dust'],
['Whisper Vault','The dungeon stores stolen voices in jars of black glass.','echo'],
['Cyst of Copyists','Blind scribes reproduce worlds they have never entered.','ink'],
['Basilica of Margins','Annotations have overgrown the scripture they once served.','thorn'],
['Index of Teeth','Every corridor points elsewhere; every sign has learned to bite.','bone'],
['Ashen Scriptorium','Burned books continue dictating to empty desks.','ash'],
['Archive of Unpersons','Shelves hold biographies of people history refused to permit.','void'],
['The Binding Engine','Iron grammar stitches the lower world to its cover.','iron'],
['The First Page','The blank beneath all stories waits to choose an ending.','origin'],
];
export const FLOORS=floorRows.map((r,i)=>({depth:i+1,name:`The ${r[0]}`,desc:r[1],theme:r[2],lore:`Fragment ${i+1}: ${r[1]} The Librarian claims this layer was built to protect the First Word; the margins insist it was built to imprison it.`}));
export const PLAYER_START={hp:32,maxHp:32,atk:2,def:1,sight:7};

const monsterNames=['ink mite','gloss wisp','lemma hound','footnote leech','comma swarm','vellum bat','index spider','marginal widow','palimpsest knight','redaction reaper','errata wyrm','citation ghost','binder golem','syntax hag','paragraph ooze','chapter mimic','apostrophe thief','metaphor stag','proofreader imp','dust cantor','archive rat','semicolon serpent','illuminated moth','rubric sentinel','plagiarist shade','codex crab','lexicon wolf','epigraph raven','printer devil','folio giant','canon sphinx','bookmark assassin','thesaurus hydra','editor lich','blank-page horror','first-draft revenant','pagination worm','copyright basilisk','translation djinn','memory moth','catalogue angel','Loric the First Librarian'];
const abilities=['bleed','blur','pounce','drain','split','swoop','web','curse','guard','fear','burn','phase','slam','confuse','corrode','mimic','steal','charge','correct','chant','gnaw','coil','dazzle','judge','copy','pinch','hunt','omen','smudge','crush','riddle','ambush','synonymize','revise','erase','return','burrow','claim','transpose','forget','redact'];
export const MONSTERS=Object.fromEntries(monsterNames.map((name,i)=>{const depth=Math.min(10,1+Math.floor(i/4));return [`monster_${i+1}`,{id:`monster_${i+1}`,name,glyph:i===41?'L':String.fromCharCode(97+i%26),hp:5+depth*3+(i%3),atk:1+Math.ceil(depth/2),def:Math.floor(depth/3),xp:2+depth*3,minDepth:Math.max(1,depth-1),maxDepth:Math.min(10,depth+2),ability:abilities[i],flavor:`The ${name} practices ${abilities[i]} on any sentence reckless enough to move.`}]}));
export const BOSS=MONSTERS.monster_42;

const weaponNames=['bone stylus','margin razors','glib pen','citation spear','binder hammer','serif sabre','quill rapier','index axe','editorial scissors','thesis mace','red pencil','grammar flail','footnote dagger','chapter bow','canon breaker','first-word shard','palimpsest cleaver','librarian mace','vellum katana','syntax waraxe','proofreader bow','redaction knife','chapter hammer','binding spear'];
const gearNames={
 head:['author mask','errata helm','archive crown','rubric hood','index circlet','reader cowl','folio helm','redaction visor'],
 body:['gloss rags','binder vest','vellum coat','index mail','citation plate','spine cuirass','margin cloak','blank-page robe'],
 hands:['reader gloves','editor gauntlets','binder grips','inkstained wraps','citation claws','proof mitts','margin bracers','scribe hands'],
 feet:['folio boots','quiet slippers','archive greaves','index sandals','binder sabatons','dustwalk boots','margin shoes','red-line treads']
};
const charmNames=['Living Bookmark','Librarian Eye','Silent Bell','Reader Key','Last Footnote','Unwritten Name','Mirror Edition','Ashen Alphabet','Orphan Chapter','False Canon','Original Error','Final Draft'];
const consumableNames=['minor vial','scholar draught','red-line elixir','ink antidote','memory cordial','revision tonic','bookmark biscuit','proof tea','ash ampoule','echo salt','chapter key','comma bomb','gloss candle','binding thread','eraser dust','author seal'];
const artifactNames=['First Word','Infinite Index','Borrowed Ending','Redacted Crown'];
const lore=i=>`${['rescued from a censored shelf','still warm from its previous owner','annotated by an unreliable saint','made for a reader who never arrived'][i%4]}.`;
function mkItems(names,kind,base,slot=null,prefix=kind){return names.map((name,i)=>({id:`${prefix}_${i+1}`,kind,slot:slot||(kind==='weapon'?'weapon':null),tier:1+Math.floor(i/6),combinable:true,name,glyph:kind==='weapon'?')':kind==='armor'?'[':kind==='consumable'?'!':'*',desc:`${name}: ${lore(i)}`,...(kind==='weapon'?{atk:base+i%5}:kind==='armor'?{def:base+i%4,atk:slot==='hands'&&i%3===0?1:0}:kind==='consumable'?{heal:6+(i%6)*3}:{value:20+i*5})}));}
const armorItems=Object.entries(gearNames).flatMap(([slot,names])=>mkItems(names,'armor',1,slot,`armor_${slot}`));
const charmItems=mkItems(charmNames,'artifact',0,'charm','charm').map((x,i)=>({...x,atk:i%4===0?1:0,def:i%3===0?1:0}));
export const ITEMS=Object.fromEntries([...mkItems(weaponNames,'weapon',2),...armorItems,...charmItems,...mkItems(consumableNames,'consumable',0),...mkItems(artifactNames,'artifact',0)].map(x=>[x.id,x]));
export const AFFIXES=[{name:'Ashen',atk:1},{name:'Patient',def:1},{name:'Redacted',atk:2,def:-1},{name:'Illuminated',def:2},{name:'Hungry',atk:2},{name:'Remembered',hp:4},{name:'Unbound',atk:1,def:1},{name:'First-Edition',atk:2,def:2}];
export function affixItem(item,rng){const a=rng.pick(AFFIXES);return {...item,instanceId:`${item.id}-${rng.int(1,1e9)}`,name:`${a.name} ${item.name}`,...a,baseId:item.id};}
export function monsterPoolFor(d){return Object.values(MONSTERS).filter(m=>d>=m.minDepth&&d<=m.maxDepth);}
export function itemPoolFor(d){const all=Object.values(ITEMS);return all.filter(x=>x.kind==='consumable'||x.kind==='artifact'||(x.atk||x.def)<=2+Math.ceil(d/2));}

export const NPCS=[
{id:'scribe',name:'The Unfinished Scribe',prompt:'Will you carry my forbidden sentence?',choices:[{text:'Carry it',effect:{maxHp:3,flag:'sentence'},result:'A sentence coils behind your ribs.'},{text:'Burn it',effect:{atk:1,flag:'ash'},result:'Its smoke sharpens your hands.'}]},
{id:'widow',name:'The Margin Widow',prompt:'Which loss should the book remember?',choices:[{text:'Mine',effect:{heal:12,flag:'confessed'},result:'She takes one memory and leaves the wound closed.'},{text:'Yours',effect:{def:1,flag:'defiant'},result:'She laughs and teaches your skin to harden.'}]},
{id:'child',name:'The Index Child',prompt:'Point me toward a future.',choices:[{text:'Upward',effect:{score:50,flag:'hope'},result:'The child draws a staircase where none existed.'},{text:'Deeper',effect:{atk:2,flag:'truth'},result:'The child names the dark. It answers to you.'}]},
{id:'editor',name:'The Last Editor',prompt:'May I remove your weakest paragraph?',choices:[{text:'Edit me',effect:{maxHp:-4,atk:3,flag:'edited'},result:'Painful brevity makes every strike clearer.'},{text:'No revision',effect:{maxHp:2,flag:'whole'},result:'Imperfection becomes a kind of armor.'}]},
{id:'reader',name:'The Reader Below',prompt:'Do you believe the ending is yours?',choices:[{text:'Yes',effect:{score:100,flag:'author'},result:'The dungeon briefly mistakes confidence for authority.'},{text:'No',effect:{def:2,flag:'witness'},result:'A witness survives what an author must answer for.'}]},
];

const eventSubjects=['wall','stair','fountain','altar','shadow','shelf','page','bell','door','dust','ink','margin','name','memory','sentence','silence','candle','chain','key','book'];
const eventVerbs=['remembers you','leans closer','refuses its footnote','whispers a correction','pretends to sleep'];
export const FLAVOR_LINES=eventSubjects.flatMap((s,i)=>eventVerbs.map((v,j)=>`The ${s} ${v}${(i+j)%2?'.':'; proceed carefully.'}`));
export const ECHO_LINES={welcome:FLAVOR_LINES.slice(0,5),move:FLAVOR_LINES.slice(5,20),attack:FLAVOR_LINES.slice(20,35),kill:FLAVOR_LINES.slice(35,50),hurt:FLAVOR_LINES.slice(50,65),pickup:FLAVOR_LINES.slice(65,80),descend:FLAVOR_LINES.slice(80,90),event:FLAVOR_LINES.slice(90),death:['Your record closes without an index.'],victory:['You speak the First Word. Every locked ending opens.']};
