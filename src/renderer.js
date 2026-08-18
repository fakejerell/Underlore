// Underlore canvas scene — animated, bottom-anchored CC0 sprites with layered dungeon depth.
import {TILE} from './data.js';
import {SPRITES, allSpritePaths} from './sprites.js';

const BASE = 16;
const SCALE = 3;
const CELL = BASE * SCALE;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const hash2 = (x, y, seed = 0) => {
  let h = Math.imul(x ^ seed, 374761393) + Math.imul(y ^ (seed >>> 8), 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};

export class CanvasRenderer {
  constructor(game, canvas) {
    this.game = game;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', {alpha: false});
    this.ctx.imageSmoothingEnabled = false;
    this.viewportW = 17;
    this.viewportH = 13;
    canvas.width = this.viewportW * CELL;
    canvas.height = this.viewportH * CELL;

    this.images = new Map();
    this.loaded = false;
    this.loadError = null;
    this.time = 0;
    this.lastTime = performance.now();
    this.cameraX = this.targetCameraX = game.player.x;
    this.cameraY = this.targetCameraY = game.player.y;
    this.shake = 0;
    this.particles = [];
    this.floaters = [];
    this.spriteFx = [];
    this.moveUntil = 0;
    this.lastPlayerHp = game.player.hp;
    this.previousMonsters = new Map(game.monsters.map(m => [m.id, {x:m.x, y:m.y, hp:m.hp}]));
    this.loadAssets();
  }

  async loadAssets() {
    try {
      await Promise.all(allSpritePaths().map(path => new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => { this.images.set(path, img); resolve(); };
        img.onerror = () => reject(new Error(`Failed to load ${path}`));
        img.src = path;
      })));
      this.loaded = true;
    } catch (err) {
      this.loadError = err;
      console.error(err);
    }
  }

  image(path) { return this.images.get(path); }
  frame(paths, fps = 5, phase = 0) {
    if (!Array.isArray(paths)) return paths;
    return paths[Math.floor(this.time * fps + phase) % paths.length];
  }

  // Called once per successful player turn. Captures action-local feedback accurately.
  notifyAction(result, before) {
    this.moveUntil = this.time + 0.16;
    const afterMonsters = new Map(this.game.monsters.map(m => [m.id, m]));
    for (const [id, old] of before.monsters) {
      const now = afterMonsters.get(id);
      if (!now) {
        this.spawnSpriteFx(old.x, old.y, SPRITES.fx.death, 11);
        this.spawnParticles(old.x, old.y, '#d2a35d', 18);
        this.shake = Math.max(this.shake, 5);
      } else if (now.hp < old.hp) {
        this.spawnSpriteFx(now.x, now.y, SPRITES.fx.slash, 16);
        this.spawnNumber(now.x, now.y, old.hp - now.hp, '#ffd279');
        this.spawnParticles(now.x, now.y, '#e04f46', 8);
        this.shake = Math.max(this.shake, 3);
      }
    }
    if (this.game.player.hp < before.hp) {
      const damage = before.hp - this.game.player.hp;
      this.spawnSpriteFx(this.game.player.x, this.game.player.y, SPRITES.fx.hit, 16);
      this.spawnNumber(this.game.player.x, this.game.player.y, damage, '#ff6b5f');
      this.spawnParticles(this.game.player.x, this.game.player.y, '#b94542', 12);
      this.shake = Math.max(this.shake, 8);
    }
    if (result?.type === 'descend') {
      this.cameraX = this.targetCameraX = this.game.player.x;
      this.cameraY = this.targetCameraY = this.game.player.y;
      this.spawnParticles(this.game.player.x, this.game.player.y, '#78a8bd', 30);
    }
    this.lastPlayerHp = this.game.player.hp;
    this.previousMonsters = afterMonsters;
  }

  render(now = performance.now()) {
    const dt = clamp((now - this.lastTime) / 1000, 0, .05);
    this.lastTime = now;
    this.time += dt;
    if (!this.loaded) { this.drawLoading(); return; }

    this.targetCameraX = this.game.player.x;
    this.targetCameraY = this.game.player.y;
    const camEase = 1 - Math.pow(.001, dt);
    this.cameraX += (this.targetCameraX - this.cameraX) * camEase;
    this.cameraY += (this.targetCameraY - this.cameraY) * camEase;
    this.updateEffects(dt);

    const ctx = this.ctx;
    const sx = this.shake > .1 ? (Math.random() - .5) * this.shake : 0;
    const sy = this.shake > .1 ? (Math.random() - .5) * this.shake : 0;
    this.shake *= Math.pow(.01, dt);
    ctx.save();
    ctx.translate(Math.round(sx), Math.round(sy));
    ctx.fillStyle = '#050407';
    ctx.fillRect(-12, -12, this.canvas.width + 24, this.canvas.height + 24);

    const start = this.viewStart();
    // Layer 1: terrain and ambient decoration.
    for (let vy = 0; vy < this.viewportH; vy++) for (let vx = 0; vx < this.viewportW; vx++) {
      const wx = start.x + vx, wy = start.y + vy, x = vx * CELL, y = vy * CELL;
      const key = `${wx},${wy}`;
      if (!this.game.explored.has(key)) { this.fillVoid(x, y); continue; }
      const visible = this.game.visible.has(key);
      this.drawTerrain(wx, wy, x, y, visible ? 1 : .26);
      if (visible) this.drawDecoration(wx, wy, x, y);
    }

    // Layer 2: entities sorted by feet position.
    const entities = [];
    for (const m of this.game.monsters) if (this.game.visible.has(`${m.x},${m.y}`)) entities.push({kind:'monster', y:m.y, value:m});
    for (const item of this.game.items) if (this.game.visible.has(`${item.x},${item.y}`)) entities.push({kind:'item', y:item.y, value:item});
    if (this.game.npc && this.game.visible.has(`${this.game.npc.x},${this.game.npc.y}`)) entities.push({kind:'npc', y:this.game.npc.y, value:this.game.npc});
    entities.push({kind:'player', y:this.game.player.y, value:this.game.player});
    entities.sort((a,b) => a.y - b.y || (a.kind === 'player' ? 1 : -1));
    for (const entity of entities) this.drawEntity(entity, start);

    this.drawLighting();
    this.drawEffects();
    this.drawVignette();
    ctx.restore();
  }

  drawLoading() {
    const ctx = this.ctx;
    ctx.fillStyle = '#080609'; ctx.fillRect(0,0,this.canvas.width,this.canvas.height);
    ctx.fillStyle = this.loadError ? '#e16b59' : '#bfa77f';
    ctx.font = '16px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(this.loadError ? 'The archive could not be illuminated.' : 'Lighting the archive…', this.canvas.width/2, this.canvas.height/2);
  }

  fillVoid(x,y) {
    const h = hash2(x/CELL, y/CELL, this.game.seed);
    this.ctx.fillStyle = h % 7 === 0 ? '#09070a' : '#060507';
    this.ctx.fillRect(x,y,CELL,CELL);
  }

  drawTerrain(wx, wy, x, y, alpha) {
    const tile = this.game.tile(wx, wy);
    let path;
    if (tile === TILE.WALL) path = this.wallSprite(wx, wy);
    else if (tile === TILE.DOOR) path = SPRITES.doorClosed;
    else if (tile === TILE.STAIRS_DOWN) path = SPRITES.stairs;
    else if (tile === TILE.STAIRS_UP) path = SPRITES.floorLadder;
    else if (tile === TILE.FOUNTAIN) path = this.frame(SPRITES.wall.fountain, 4, hash2(wx,wy)%3);
    else path = SPRITES.floors[hash2(wx, wy, this.game.seed) % SPRITES.floors.length];
    this.drawCell(path, x, y, alpha);
    // Altars get a subtle item-like relic on the floor.
    if (tile === TILE.ALTAR) this.drawAnchored(SPRITES.flasks[(wx + wy) & 7], x, y, alpha, .92);
  }

  wallSprite(x,y) {
    const wall = (dx,dy) => this.game.tile(x+dx,y+dy) === TILE.WALL;
    const up=wall(0,-1), down=wall(0,1), left=wall(-1,0), right=wall(1,0);
    if (!up && !left) return SPRITES.wall.top_left;
    if (!up && !right) return SPRITES.wall.top_right;
    if (!up) return SPRITES.wall.top_mid;
    if (!left) return SPRITES.wall.left;
    if (!right) return SPRITES.wall.right;
    if (!down && !left) return SPRITES.wall.edge_top_left;
    if (!down && !right) return SPRITES.wall.edge_top_right;
    return SPRITES.wall.mid;
  }

  drawDecoration(wx,wy,x,y) {
    if (this.game.tile(wx,wy) !== TILE.FLOOR) return;
    const h=hash2(wx,wy,this.game.seed ^ (this.game.depth*104729));
    // Sparse, deterministic, purely visual props. Center corridors stay readable.
    if (h % 173 === 0) this.drawAnchored(SPRITES.skull,x,y,.72,.7);
    else if (h % 211 === 0) this.drawAnchored(SPRITES.crate,x,y,.78,.82);
    else if (h % 257 === 0) this.drawAnchored(SPRITES.coin[(h>>>8)%4],x,y,.8,.65);
  }

  drawEntity(entity, start) {
    const v=entity.value, x=(v.x-start.x)*CELL, y=(v.y-start.y)*CELL;
    if (entity.kind === 'player') {
      const moving=this.time<this.moveUntil;
      const path=this.frame(moving?SPRITES.hero.run:SPRITES.hero.idle,moving?10:4);
      this.drawShadow(x,y,.62);
      this.drawAnchored(path,x,y,1,1.18, moving ? Math.sin(this.time*32)*1.5 : Math.sin(this.time*4)*.7);
      this.drawSelectionRing(x,y);
    } else if (entity.kind === 'monster') {
      const family=this.enemyFamily(v);
      const path=this.frame(family,4,hash2(v.x,v.y)%4);
      this.drawShadow(x,y,.52);
      this.drawAnchored(path,x,y,1,1.1,Math.sin(this.time*4+v.x)*.8);
      const maxHp=v.maxHp||v.hp;
      this.drawHealthBar(x,y,v.hp / Math.max(1,maxHp));
    } else if (entity.kind === 'npc') {
      const family=SPRITES.npcs[(this.game.depth-1)%SPRITES.npcs.length];
      this.drawShadow(x,y,.5);
      this.drawAnchored(this.frame(family,3),x,y,1,1.12,Math.sin(this.time*3)*.7);
      this.drawNpcMarker(x,y);
    } else {
      const path=this.itemPath(v);
      const bob=Math.sin(this.time*4+v.x)*2-2;
      this.drawGlow(x+CELL/2,y+CELL/2,'rgba(104,217,187,.22)',CELL*.65);
      this.drawAnchored(path,x,y,1,.9,bob);
    }
  }

  enemyFamily(m) {
    const id=Number(String(m.id).split('_').pop())||0;
    const tier=Math.floor((this.game.depth-1)/2);
    const index=clamp(tier*3 + (id%5),0,SPRITES.enemies.length-1);
    return SPRITES.enemies[index];
  }
  itemPath(item) {
    if (item.kind==='weapon') return SPRITES.weaponIcons[hash2(item.x,item.y,this.game.seed)%SPRITES.weaponIcons.length];
    if (item.kind==='consumable') return SPRITES.flasks[hash2(item.x,item.y,this.game.seed)%SPRITES.flasks.length];
    return SPRITES.item[item.kind] || SPRITES.item.artifact;
  }

  drawCell(path,x,y,alpha=1) {
    const img=this.image(path); if(!img)return;
    this.ctx.globalAlpha=alpha;
    this.ctx.drawImage(img,x,y,CELL,CELL);
    this.ctx.globalAlpha=1;
  }
  drawAnchored(path,x,y,alpha=1,scale=1,bob=0) {
    const img=this.image(path); if(!img)return;
    const w=img.naturalWidth*SCALE*scale, h=img.naturalHeight*SCALE*scale;
    const dx=Math.round(x+(CELL-w)/2), dy=Math.round(y+CELL-h+bob);
    this.ctx.globalAlpha=alpha;
    this.ctx.drawImage(img,dx,dy,w,h);
    this.ctx.globalAlpha=1;
  }
  drawShadow(x,y,size=.6) {
    const ctx=this.ctx; ctx.save(); ctx.globalAlpha=.42; ctx.fillStyle='#000';
    ctx.beginPath(); ctx.ellipse(x+CELL/2,y+CELL-5,CELL*size/2,5,0,0,Math.PI*2); ctx.fill(); ctx.restore();
  }
  drawSelectionRing(x,y) {
    const ctx=this.ctx; ctx.save(); ctx.globalAlpha=.45+Math.sin(this.time*4)*.12; ctx.strokeStyle='#efbb68'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(x+CELL/2,y+CELL-5,CELL*.34,7,0,0,Math.PI*2); ctx.stroke(); ctx.restore();
  }
  drawNpcMarker(x,y) {
    const ctx=this.ctx; ctx.save(); ctx.font='bold 16px Georgia';ctx.textAlign='center';ctx.fillStyle='#e2b96d';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.fillText('!',x+CELL/2,y-5+Math.sin(this.time*4)*2);ctx.restore();
  }
  drawHealthBar(x,y,pct) {
    const ctx=this.ctx,w=CELL*.72,bx=x+(CELL-w)/2,by=y+CELL-3;
    ctx.fillStyle='#16090b';ctx.fillRect(bx,by,w,4);ctx.fillStyle=pct>.5?'#72b99d':pct>.25?'#d3a85e':'#c74e48';ctx.fillRect(bx+1,by+1,(w-2)*clamp(pct,0,1),2);
  }
  drawGlow(cx,cy,color,r) {const g=this.ctx.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');this.ctx.fillStyle=g;this.ctx.fillRect(cx-r,cy-r,r*2,r*2);}

  spawnSpriteFx(wx,wy,frames,fps=12){this.spriteFx.push({wx,wy,frames,fps,age:0,duration:frames.length/fps});}
  spawnNumber(wx,wy,n,color){this.floaters.push({wx,wy,n,color,age:0});}
  spawnParticles(wx,wy,color,count){for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=30+Math.random()*90;this.particles.push({wx,wy,ox:CELL/2,oy:CELL/2,vx:Math.cos(a)*s,vy:Math.sin(a)*s-45,age:0,life:.35+Math.random()*.35,color,size:2+Math.random()*3});}}
  updateEffects(dt){for(const p of this.particles){p.age+=dt;p.ox+=p.vx*dt;p.oy+=p.vy*dt;p.vy+=180*dt;}this.particles=this.particles.filter(p=>p.age<p.life);for(const f of this.floaters)f.age+=dt;this.floaters=this.floaters.filter(f=>f.age<.8);for(const f of this.spriteFx)f.age+=dt;this.spriteFx=this.spriteFx.filter(f=>f.age<f.duration);}
  drawEffects(){
    const ctx=this.ctx,start=this.viewStart();
    for(const p of this.particles){const x=(p.wx-start.x)*CELL+p.ox,y=(p.wy-start.y)*CELL+p.oy;ctx.globalAlpha=1-p.age/p.life;ctx.fillStyle=p.color;ctx.fillRect(x,y,p.size,p.size);}
    for(const f of this.spriteFx){const x=(f.wx-start.x)*CELL,y=(f.wy-start.y)*CELL,index=Math.min(f.frames.length-1,Math.floor(f.age*f.fps));this.drawAnchored(f.frames[index],x,y,1,1.2);}
    ctx.font='bold 17px ui-sans-serif';ctx.textAlign='center';
    for(const f of this.floaters){const x=(f.wx-start.x)*CELL+CELL/2,y=(f.wy-start.y)*CELL+6-f.age*30;ctx.globalAlpha=1-f.age/.8;ctx.lineWidth=4;ctx.strokeStyle='#16090b';ctx.strokeText(`−${f.n}`,x,y);ctx.fillStyle=f.color;ctx.fillText(`−${f.n}`,x,y);}
    ctx.globalAlpha=1;
  }

  drawLighting() {
    const ctx=this.ctx,cx=this.canvas.width/2,cy=this.canvas.height/2,flicker=Math.sin(this.time*5.1)*5+Math.sin(this.time*8.3)*3,r=CELL*(5.9+flicker/48);
    const darkness=ctx.createRadialGradient(cx,cy,CELL*.7,cx,cy,r);darkness.addColorStop(0,'rgba(28,13,10,0)');darkness.addColorStop(.5,'rgba(9,6,10,.10)');darkness.addColorStop(1,'rgba(2,1,3,.78)');ctx.fillStyle=darkness;ctx.fillRect(0,0,this.canvas.width,this.canvas.height);
    this.drawGlow(cx,cy,'rgba(255,151,60,.11)',CELL*2.8+flicker);
  }
  drawVignette(){const ctx=this.ctx,g=ctx.createRadialGradient(this.canvas.width/2,this.canvas.height/2,this.canvas.height*.18,this.canvas.width/2,this.canvas.height/2,this.canvas.width*.68);g.addColorStop(.55,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.58)');ctx.fillStyle=g;ctx.fillRect(0,0,this.canvas.width,this.canvas.height);}
  viewStart(){return{x:Math.floor(this.cameraX-this.viewportW/2),y:Math.floor(this.cameraY-this.viewportH/2)};}
  worldToScreen(wx,wy){const s=this.viewStart();return{x:(wx-s.x)*CELL,y:(wy-s.y)*CELL};}
  screenToWorld(sx,sy){const s=this.viewStart();return{x:s.x+Math.floor(sx/CELL),y:s.y+Math.floor(sy/CELL)};}
}
