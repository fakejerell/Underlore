// Canvas renderer for Underlore — replaces DOM tile grid
import {TILE, TILE_GLYPH} from './data.js';

const TILE_SIZE = 16; // base sprite size
const SCALE = 3;      // render scale (48px tiles)
const SCALED_TILE = TILE_SIZE * SCALE;

export class CanvasRenderer {
  constructor(game, canvasElement) {
    this.game = game;
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d', {alpha: false});
    this.ctx.imageSmoothingEnabled = false; // crisp pixels
    
    this.viewportW = 17;
    this.viewportH = 13;
    this.canvas.width = this.viewportW * SCALED_TILE;
    this.canvas.height = this.viewportH * SCALED_TILE;
    
    // Asset loading
    this.tiles = {};
    this.loadQueue = [];
    this.loaded = false;
    
    // Animation state
    this.frame = 0;
    this.animSpeed = 8; // frames per animation step
    
    // Camera
    this.cameraX = game.player.x;
    this.cameraY = game.player.y;
    this.targetCameraX = game.player.x;
    this.targetCameraY = game.player.y;
    
    // Visual effects
    this.particles = [];
    this.damageNumbers = [];
    this.shakeAmount = 0;
    this.lastPlayerHp = game.player.hp;
    this.lastMonsterCount = game.monsters.length;
    this.time = 0;
    
    this.loadAssets();
  }
  
  loadAssets() {
    const assetPath = 'assets/kenney-tiny-dungeon/tiles/';
    const tileMap = {
      // Terrain
      [TILE.WALL]: 36,
      [TILE.FLOOR]: 48,
      [TILE.DOOR]: 46,
      [TILE.STAIRS_DOWN]: 79,
      [TILE.STAIRS_UP]: 78,
      [TILE.FOUNTAIN]: 66,
      [TILE.ALTAR]: 56,
      // Entities (will expand with animation frames)
      hero: [6],
      monsters: [12, 14, 18, 19, 20, 29, 41, 69, 83, 9, 10],
      weapon: 62,
      armor: 32,
      consumable: 66,
      artifact: 54,
    };
    
    const loadImage = (key, index) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve({key, index, img});
        img.onerror = reject;
        img.src = `${assetPath}tile_${String(index).padStart(4, '0')}.png`;
      });
    };
    
    // Load all terrain tiles
    const promises = [];
    for (const [tileType, index] of Object.entries(tileMap)) {
      if (Array.isArray(index)) {
        index.forEach(idx => promises.push(loadImage(tileType, idx)));
      } else {
        promises.push(loadImage(tileType, index));
      }
    }
    
    Promise.all(promises).then(results => {
      results.forEach(({key, index, img}) => {
        // hero/monsters are sprite collections; terrain/items are single images
        if (key === 'hero' || key === 'monsters') {
          if (!this.tiles[key]) this.tiles[key] = [];
          this.tiles[key].push(img);
        } else {
          this.tiles[key] = img;
        }
      });
      this.loaded = true;
      console.log('Canvas assets loaded:', Object.keys(this.tiles).length, 'types');
    }).catch(err => {
      console.error('Failed to load canvas assets:', err);
    });
  }
  
  render() {
    if (!this.loaded) return;
    
    this.frame++;
    this.time += 0.016;
    this.updateCamera();
    this.updateEffects();
    this.detectCombatEffects();
    
    const {ctx, viewportW, viewportH} = this;
    const player = this.game.player;
    
    // Center camera on player
    this.targetCameraX = player.x;
    this.targetCameraY = player.y;
    
    // Screen shake
    const shakeX = this.shakeAmount > 0 ? (Math.random() - 0.5) * this.shakeAmount : 0;
    const shakeY = this.shakeAmount > 0 ? (Math.random() - 0.5) * this.shakeAmount : 0;
    this.shakeAmount *= 0.88;
    if (this.shakeAmount < 0.1) this.shakeAmount = 0;
    
    ctx.save();
    ctx.translate(shakeX, shakeY);
    
    // Clear with atmospheric gradient
    const bg = ctx.createRadialGradient(
      this.canvas.width / 2, this.canvas.height / 2, 0,
      this.canvas.width / 2, this.canvas.height / 2, this.canvas.width * 0.7
    );
    bg.addColorStop(0, '#1a1318');
    bg.addColorStop(1, '#060507');
    ctx.fillStyle = bg;
    ctx.fillRect(-10, -10, this.canvas.width + 20, this.canvas.height + 20);
    
    // Calculate visible tile range
    const startX = Math.floor(this.cameraX - viewportW / 2);
    const startY = Math.floor(this.cameraY - viewportH / 2);
    
    // Render tiles
    for (let vy = 0; vy < viewportH; vy++) {
      for (let vx = 0; vx < viewportW; vx++) {
        const worldX = startX + vx;
        const worldY = startY + vy;
        const key = `${worldX},${worldY}`;
        
        const screenX = vx * SCALED_TILE;
        const screenY = vy * SCALED_TILE;
        
        const visible = this.game.visible.has(key);
        const explored = this.game.explored.has(key);
        
        if (!explored) {
          // Unseen
          ctx.fillStyle = '#080708';
          ctx.fillRect(screenX, screenY, SCALED_TILE, SCALED_TILE);
          continue;
        }
        
        // Render terrain
        const terrain = this.game.tile(worldX, worldY);
        this.drawTile(terrain, screenX, screenY, visible ? 1.0 : 0.3);
        
        if (!visible) continue;
        
        // Render entities
        if (worldX === player.x && worldY === player.y) {
          this.drawSprite(this.tiles.hero[0], screenX, screenY);
        } else {
          const monster = this.game.monsters.find(m => m.x === worldX && m.y === worldY);
          if (monster) {
            const monsterIndex = Number(monster.id.split('_')[1]) % this.tiles.monsters.length;
            this.drawSprite(this.tiles.monsters[monsterIndex], screenX, screenY);
            
            // Health bar
            const hpPct = monster.hp / (5 + this.game.depth * 3);
            this.drawHealthBar(screenX, screenY, hpPct);
          } else {
            const item = this.game.items.find(i => i.x === worldX && i.y === worldY);
            if (item) {
              const itemSprite = this.tiles[item.kind] || this.tiles.artifact;
              this.drawSprite(itemSprite, screenX, screenY);
            } else if (this.game.npc?.x === worldX && this.game.npc?.y === worldY) {
              this.drawSprite(this.tiles.monsters[1], screenX, screenY); // NPC placeholder
            }
          }
        }
      }
    }
    
    // Atmospheric lighting overlay
    this.drawLighting();
    
    // Draw particles and damage numbers on top
    this.drawEffects();
    
    ctx.restore();
  }
  
  detectCombatEffects() {
    // Player took damage
    if (this.game.player.hp < this.lastPlayerHp) {
      const dmg = this.lastPlayerHp - this.game.player.hp;
      this.spawnDamage(this.game.player.x, this.game.player.y, dmg, '#ff6b5f');
      this.spawnParticles(this.game.player.x, this.game.player.y, '#b94542', 12);
      this.shakeAmount = 8;
    }
    this.lastPlayerHp = this.game.player.hp;
    
    // Monster died
    if (this.game.monsters.length < this.lastMonsterCount) {
      this.spawnParticles(this.game.player.x, this.game.player.y, '#d3a85e', 20);
      this.shakeAmount = 5;
    }
    this.lastMonsterCount = this.game.monsters.length;
  }
  
  spawnParticles(worldX, worldY, color, count = 10) {
    const pos = this.worldToScreen(worldX, worldY);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      this.particles.push({
        x: pos.x + SCALED_TILE / 2,
        y: pos.y + SCALED_TILE / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 1,
        color,
        size: 2 + Math.random() * 4,
      });
    }
  }
  
  spawnDamage(worldX, worldY, amount, color) {
    const pos = this.worldToScreen(worldX, worldY);
    this.damageNumbers.push({
      x: pos.x + SCALED_TILE / 2,
      y: pos.y + 10,
      amount,
      color,
      life: 1,
    });
  }
  
  updateEffects() {
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 0.025;
    }
    this.particles = this.particles.filter(p => p.life > 0);
    
    for (const d of this.damageNumbers) {
      d.y -= 0.7;
      d.life -= 0.018;
    }
    this.damageNumbers = this.damageNumbers.filter(d => d.life > 0);
  }
  
  drawEffects() {
    const ctx = this.ctx;
    for (const p of this.particles) {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px ui-sans-serif';
    for (const d of this.damageNumbers) {
      ctx.globalAlpha = d.life;
      ctx.strokeStyle = '#1a0a0a';
      ctx.lineWidth = 3;
      ctx.strokeText(`−${d.amount}`, d.x, d.y);
      ctx.fillStyle = d.color;
      ctx.fillText(`−${d.amount}`, d.x, d.y);
    }
    ctx.globalAlpha = 1;
  }
  
  drawLighting() {
    const ctx = this.ctx;
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    const radius = SCALED_TILE * 7;
    
    const gradient = ctx.createRadialGradient(centerX, centerY, radius * 0.25, centerX, centerY, radius);
    gradient.addColorStop(0, 'rgba(255, 190, 100, 0.04)');
    gradient.addColorStop(0.55, 'rgba(20, 12, 18, 0.08)');
    gradient.addColorStop(1, 'rgba(3, 2, 4, 0.72)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Flickering torch glow around player
    const flicker = Math.sin(this.time * 4.7) * 8 + Math.sin(this.time * 7.3) * 4;
    const glow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, SCALED_TILE * 2.5 + flicker);
    glow.addColorStop(0, 'rgba(255, 165, 75, 0.12)');
    glow.addColorStop(1, 'rgba(255, 120, 50, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
  
  drawTile(tileType, x, y, alpha = 1.0) {
    const sprite = this.tiles[tileType];
    if (!sprite) return;
    
    this.ctx.globalAlpha = alpha;
    this.ctx.drawImage(sprite, x, y, SCALED_TILE, SCALED_TILE);
    this.ctx.globalAlpha = 1.0;
  }
  
  drawSprite(img, x, y) {
    if (!img) return;
    this.ctx.drawImage(img, x, y, SCALED_TILE, SCALED_TILE);
  }
  
  drawHealthBar(x, y, pct) {
    const barW = SCALED_TILE * 0.8;
    const barH = 4;
    const barX = x + (SCALED_TILE - barW) / 2;
    const barY = y + SCALED_TILE - 6;
    
    this.ctx.fillStyle = '#2b1a1a';
    this.ctx.fillRect(barX, barY, barW, barH);
    
    this.ctx.fillStyle = pct > 0.5 ? '#72b99d' : pct > 0.25 ? '#d3a85e' : '#b94542';
    this.ctx.fillRect(barX, barY, barW * Math.max(0, Math.min(1, pct)), barH);
  }
  
  updateCamera() {
    // Smooth lerp
    const lerp = 0.15;
    this.cameraX += (this.targetCameraX - this.cameraX) * lerp;
    this.cameraY += (this.targetCameraY - this.cameraY) * lerp;
  }
  
  worldToScreen(worldX, worldY) {
    const startX = Math.floor(this.cameraX - this.viewportW / 2);
    const startY = Math.floor(this.cameraY - this.viewportH / 2);
    return {
      x: (worldX - startX) * SCALED_TILE,
      y: (worldY - startY) * SCALED_TILE,
    };
  }

  screenToWorld(screenX, screenY) {
    const startX = Math.floor(this.cameraX - this.viewportW / 2);
    const startY = Math.floor(this.cameraY - this.viewportH / 2);
    return {
      x: startX + Math.floor(screenX / SCALED_TILE),
      y: startY + Math.floor(screenY / SCALED_TILE),
    };
  }
}
