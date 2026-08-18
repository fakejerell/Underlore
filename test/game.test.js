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
