import test from 'node:test';
import assert from 'node:assert/strict';
import {RNG} from '../src/rng.js';
import {rollDice} from '../src/dice.js';
import {generateMap,MAP_W,MAP_H} from '../src/mapgen.js';
import {MONSTERS,ITEMS,FLOORS,FLAVOR_LINES,NPCS} from '../src/data.js';
import {Game,totalAtk,totalDef} from '../src/engine.js';

test('content thresholds',()=>{assert.ok(Object.keys(MONSTERS).length>=40);assert.ok(Object.keys(ITEMS).length>=60);assert.ok(FLOORS.length>=10);assert.ok(FLAVOR_LINES.length>=80);assert.ok(NPCS.length>=5);});
test('dice deterministic and bounded',()=>{const a=new RNG(42),b=new RNG(42);for(let i=0;i<100;i++){const x=rollDice(a,'2d6+1');assert.equal(x,rollDice(b,'2d6+1'));assert.ok(x>=3&&x<=13);}});
test('maps connected enough and feature stairs',()=>{for(let seed=0;seed<50;seed++){const m=generateMap(new RNG(seed));assert.equal(m.grid.length,MAP_W*MAP_H);assert.ok(m.floors.length>=40);assert.ok(m.stairs);}});
test('game deterministic',()=>{const a=new Game(123),b=new Game(123);for(const c of ['d','d','s','a','.']){a.command(c);b.command(c);}assert.deepEqual(a.snapshot(),b.snapshot());});
test('inventory equipment and consumable',()=>{const g=new Game(5);g.player.inventory=[{kind:'weapon',atk:4,name:'test blade'},{kind:'armor',def:3,name:'test mail'},{kind:'consumable',heal:9,name:'test vial'}];g.use(0);assert.equal(totalAtk(g.player),6);g.use(0);assert.equal(totalDef(g.player),4);g.player.hp=3;g.use(0);assert.equal(g.player.hp,12);});
test('npc choices apply consequences',()=>{const g=new Game(8);g.npc={...NPCS[0],x:g.player.x,y:g.player.y};const hp=g.player.maxHp;assert.ok(g.talk(0));assert.equal(g.player.maxHp,hp+3);assert.ok(g.flags.includes('sentence'));});
test('permadeath stops commands',()=>{const g=new Game(9);g.player.hp=0;g.status='dead';assert.equal(g.command('d').reason,'dead');});
test('healing random event never reports zero HP',()=>{const g=new Game(1);g.player.hp=g.player.maxHp;const originalChance=g.rng.chance;g.rng.chance=()=>true;g.rng.int=()=>1;g._randomEvent();assert.ok(!g.log[0].includes('restores 0 HP'));g.rng.chance=originalChance;});

test('six wearable slots equip, swap, and contribute to stats',()=>{const g=new Game(11);assert.deepEqual(Object.keys(g.player.equipment),['weapon','head','body','hands','feet','charm']);g.player.inventory=[{kind:'weapon',slot:'weapon',atk:4,name:'blade'},{kind:'armor',slot:'head',def:2,name:'helm'},{kind:'armor',slot:'body',def:3,name:'mail'},{kind:'armor',slot:'hands',atk:1,def:1,name:'gloves'},{kind:'armor',slot:'feet',def:1,name:'boots'},{kind:'artifact',slot:'charm',atk:1,def:1,name:'seal'}];for(let i=0;i<6;i++)assert.ok(g.use(0));assert.equal(totalAtk(g.player),8);assert.equal(totalDef(g.player),9);g.player.inventory=[{kind:'armor',slot:'head',def:4,name:'crown'}];assert.ok(g.use(0));assert.equal(g.player.equipment.head.name,'crown');assert.equal(g.player.inventory[0].name,'helm');});

test('inventory capacity is 81 and full bag leaves pickup on floor',()=>{const g=new Game(12);g.player.inventory=Array.from({length:81},(_,i)=>({kind:'artifact',name:`relic ${i}`}));const item={kind:'consumable',name:'overflow vial',x:g.player.x,y:g.player.y};g.items=[item];assert.equal(g.pickup(item),false);assert.equal(g.player.inventory.length,81);assert.equal(g.items[0],item);assert.match(g.log[0],/bag is full/i);});

test('compatible items combine with a displayed deterministic chance',()=>{const g=new Game(13);g.player.inventory=[{instanceId:'a',baseId:'weapon_1',kind:'weapon',slot:'weapon',name:'Ashen blade',atk:3,tier:1},{instanceId:'b',baseId:'weapon_1',kind:'weapon',slot:'weapon',name:'Patient blade',atk:4,tier:1}];assert.equal(g.combineChance(0,1),70);g.rng.chance=()=>true;const result=g.combineItems(0,1);assert.equal(result.ok,true);assert.equal(result.success,true);assert.equal(g.player.inventory.length,1);assert.equal(g.player.inventory[0].slot,'weapon');assert.ok(g.player.inventory[0].atk>4);});

test('combine failure consumes inputs and deterministic games match',()=>{const make=()=>{const g=new Game(14);g.player.inventory=[{instanceId:'x',baseId:'armor_1',kind:'armor',slot:'head',name:'helm',def:2,tier:1},{instanceId:'y',baseId:'armor_2',kind:'armor',slot:'head',name:'crown',def:3,tier:1}];return g;};const a=make(),b=make();const ra=a.combineItems(0,1),rb=b.combineItems(0,1);assert.deepEqual(ra,rb);assert.deepEqual(a.player.inventory,b.player.inventory);const c=make();c.rng.chance=()=>false;c.rng.int=()=>99;const failed=c.combineItems(0,1);assert.equal(failed.success,false);assert.equal(c.player.inventory.length,0);});

test('incompatible equipment slots cannot combine',()=>{const g=new Game(15);g.player.inventory=[{kind:'armor',slot:'head',name:'helm'},{kind:'armor',slot:'feet',name:'boots'}];assert.equal(g.combineChance(0,1),0);assert.equal(g.combineItems(0,1).ok,false);});

test('loot catalog provides every wearable slot and expanded choices',()=>{const all=Object.values(ITEMS),slots=new Set(all.map(i=>i.slot).filter(Boolean));for(const slot of ['weapon','head','body','hands','feet','charm'])assert.ok(slots.has(slot),`missing ${slot}`);assert.ok(all.filter(i=>i.kind==='weapon').length>=24);assert.ok(all.filter(i=>i.kind==='armor').length>=32);assert.ok(all.every(i=>Number.isInteger(i.tier)&&i.tier>=1));});
