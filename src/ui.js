import {Game,totalAtk,totalDef,EQUIPMENT_SLOTS,MAX_INVENTORY} from './engine.js';
import {FLOORS} from './data.js';
import {CanvasRenderer} from './renderer.js';
import {AudioManager} from './audio.js';
import {BAG_SIZE,moveBagSelection,itemActionLabel,itemStats,itemIcon} from './inventory-ui.js';

let game;
let renderer;
let animationStarted=false;
let selectedSlot=0;
let combineFirst=null;
const audio=new AudioManager();
const $=selector=>document.querySelector(selector);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slotLabels={weapon:'Weapon',head:'Head',body:'Body',hands:'Hands',feet:'Feet',charm:'Charm'};

function scores(){try{return JSON.parse(localStorage.getItem('underloreScores')||'[]')}catch{return[]}}
function saveScore(){const list=scores();list.push({score:game.score,depth:game.depth,seed:game.seed,status:game.status});list.sort((a,b)=>b.score-a.score);localStorage.setItem('underloreScores',JSON.stringify(list.slice(0,8)));}

function start(){
  game=new Game(Date.now()>>>0);
  renderer=new CanvasRenderer(game,$('#game-canvas'));
  selectedSlot=0;
  combineFirst=null;
  $('#end').close?.();
  $('#bag-dialog').close?.();
  renderUI();
  if(!animationStarted){animationStarted=true;animate();}
}

function animate(){if(game.status==='playing')renderer.render();requestAnimationFrame(animate);}

function act(command){
  const oldLog=game.log[0],oldHp=game.player.hp,oldCount=game.monsters.length,oldStatus=game.status;
  const before={hp:oldHp,monsters:new Map(game.monsters.map(m=>[m.uid,{x:m.x,y:m.y,hp:m.hp}]))};
  const result=game.command(command);
  if(result?.ok)renderer.notifyAction(result,before);
  const latest=game.log[0]||'';
  if(game.player.hp<oldHp){floatText(`−${oldHp-game.player.hp} HP`,'hurt');audio.hit();}
  else if(game.monsters.length<oldCount)audio.hit();
  else if(/pickup|gained|collect|found/i.test(latest))audio.pickup();
  else if(/restore|heal/i.test(latest))audio.heal();
  else if(/descend/i.test(latest))audio.descend();
  else if(latest!==oldLog){floatText(latest.slice(0,52),'event');audio.footstep();}
  else if(result?.ok)audio.footstep();
  if(oldStatus==='playing'&&game.status!=='playing'){
    saveScore();
    if(game.status==='won')audio.victory();else audio.death();
    $('#end-title').textContent=game.status==='won'?'The First Word is Yours':'Your Record Closes';
    $('#end-body').textContent=`Depth ${game.depth} · Score ${game.score} · Seed ${game.seed}`;
    $('#end').showModal();
  }
  renderUI();
}

function floatText(text,type){
  const node=$('#float-text');
  node.textContent=text;
  node.className=type;
  node.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-18px)'}],{duration:1400,easing:'ease-out'});
}

function gearIcon(item){return `assets/dungeon-tileset-ii/frames/${itemIcon(item)||'flask_big_blue.png'}`;}

function renderHUD(){
  const player=game.player;
  const hpPercent=Math.max(0,100*player.hp/player.maxHp);
  $('#hud-hp-val').textContent=player.hp;
  $('#hud-hp-max').textContent=player.maxHp;
  $('#hud-health-fill').style.width=`${hpPercent}%`;
  $('#hud-level').textContent=`Level ${1+Math.floor(game.score/100)}`;
  $('#hud-renown').textContent=`${game.score} renown`;
  $('#hud-atk').textContent=totalAtk(player);
  $('#hud-def').textContent=totalDef(player);
  $('#hud-depth').textContent=game.depth;
  $('#bag-count').textContent=`${player.inventory.length}/${MAX_INVENTORY}`;
  $('#bag-button').setAttribute('aria-label',`Open bag, ${player.inventory.length} of ${MAX_INVENTORY} slots used`);
  const gear=$('#hud-equipment');
  gear.innerHTML='';
  for(const slot of EQUIPMENT_SLOTS){
    const item=player.equipment[slot];
    const node=document.createElement('span');
    node.className=item?'hud-gear-slot filled':'hud-gear-slot';
    node.title=item?`${slotLabels[slot]}: ${item.name}`:`Empty ${slotLabels[slot]} slot`;
    node.setAttribute('aria-label',node.title);
    if(item)node.style.backgroundImage=`url('${gearIcon(item)}')`;
    else node.textContent=slotLabels[slot][0];
    gear.append(node);
  }
}

function renderUI(){
  const floor=FLOORS[game.depth-1];
  $('#floor').innerHTML=`<div><small>ARCHIVE ${String(game.depth).padStart(2,'0')}</small><h2>${esc(floor.name)}</h2><p>${esc(floor.desc)}</p></div><div class="seed">SEED<br><b>${game.seed}</b></div>`;
  renderHUD();
  $('#depth-track').innerHTML=FLOORS.map((_,i)=>`<i class="${i+1<game.depth?'done':i+1===game.depth?'current':''}">${i+1}</i>`).join('');
  const encounter=$('#npc');encounter.hidden=!game.npc;
  if(game.npc){
    $('#npc-name').textContent=game.npc.name;$('#npc-prompt').textContent=game.npc.prompt;
    const choices=$('#npc-choices');choices.innerHTML='';
    game.npc.choices.forEach((choice,index)=>{const button=document.createElement('button');button.textContent=choice.text;button.onclick=()=>{game.talk(index);renderUI()};choices.append(button);});
  }
  $('#log').innerHTML=game.log.map((entry,i)=>`<li class="${i===0?'latest':''}"><span>${game.turn-i>0?game.turn-i:'·'}</span>${esc(entry)}</li>`).join('');
  $('#scores').innerHTML=scores().map((entry,i)=>`<li><b>${i+1}</b><span>${entry.score} renown</span><em>Archive ${entry.depth}</em></li>`).join('')||'<li class="empty">No fallen readers yet.</li>';
  if($('#bag-dialog').open)renderBag();
}

function openBag(focusIndex=selectedSlot){
  selectedSlot=Math.max(0,Math.min(BAG_SIZE-1,focusIndex));
  combineFirst=null;
  const dialog=$('#bag-dialog');
  if(!dialog.open)dialog.showModal();
  $('#bag-button').setAttribute('aria-expanded','true');
  renderBag();
  renderInspector();
  requestAnimationFrame(()=>{focusBagCell(selectedSlot);renderInspector();});
}

function closeBag(){
  const dialog=$('#bag-dialog');
  if(dialog.open)dialog.close();
  combineFirst=null;
  $('#bag-button').setAttribute('aria-expanded','false');
  $('#bag-button').focus();
}

function focusBagCell(index){const cell=$(`#bag-slot-${index}`);cell?.focus();}

function selectBagSlot(index,{focus=true}={}){
  selectedSlot=Math.max(0,Math.min(BAG_SIZE-1,index));
  renderBag();
  if(focus)requestAnimationFrame(()=>focusBagCell(selectedSlot));
}

function bagCellLabel(index,item){
  if(!item)return `Slot ${index+1}, empty`;
  return `Slot ${index+1}, ${item.name}, ${itemStats(item)}`;
}

function renderBag(){
  const inventory=game.player.inventory;
  if(selectedSlot>=BAG_SIZE)selectedSlot=BAG_SIZE-1;
  const grid=$('#bag-grid');grid.innerHTML='';
  for(let index=0;index<BAG_SIZE;index++){
    const item=inventory[index];
    const cell=document.createElement('button');
    cell.type='button';cell.id=`bag-slot-${index}`;cell.className='bag-slot';cell.dataset.index=index;
    cell.setAttribute('role','gridcell');cell.setAttribute('aria-label',bagCellLabel(index,item));cell.setAttribute('aria-selected',String(index===selectedSlot));cell.tabIndex=index===selectedSlot?0:-1;
    if(index===selectedSlot)cell.classList.add('selected');
    if(index===combineFirst)cell.classList.add('combine-source');
    if(item){cell.classList.add(`kind-${item.kind}`);cell.innerHTML=`<img src="${gearIcon(item)}" alt=""><span>${item.tier||1}</span>`;cell.title=`${item.name} — ${itemStats(item)}`;}
    else cell.innerHTML='<span class="empty-mark">·</span>';
    cell.onclick=()=>selectBagSlot(index,{focus:false});
    cell.onfocus=()=>{if(index!==selectedSlot){selectedSlot=index;renderInspector();}};
    grid.append(cell);
  }
  $('#bag-capacity').textContent=`${inventory.length} of ${MAX_INVENTORY} slots`;
  renderInspector();
  renderWorn();
}

function renderInspector(){
  const item=game.player.inventory[selectedSlot];
  const icon=$('#selected-icon');
  icon.style.backgroundImage=item?`url('${gearIcon(item)}')`:'';
  $('#selected-kind').textContent=item?`${item.slot||item.kind} · tier ${item.tier||1}`:'SELECT A SLOT';
  $('#selected-name').textContent=item?.name||'Empty slot';
  $('#selected-stats').textContent=item?itemStats(item):'Choose an item to inspect it.';
  $('#selected-desc').textContent=item?.desc||'';
  const action=$('#item-action');action.textContent=itemActionLabel(item);action.disabled=!item;
  const combine=$('#combine-action'),cancel=$('#combine-cancel'),help=$('#combine-help');
  if(combineFirst===null){combine.textContent='Combine';combine.disabled=!item;cancel.hidden=true;help.textContent='Combine compatible items for a chance to create stronger gear.';}
  else if(selectedSlot===combineFirst){combine.textContent='Choose a second item';combine.disabled=true;cancel.hidden=false;help.textContent=`First item: ${game.player.inventory[combineFirst]?.name||'missing'}. Select another slot.`;}
  else{
    const chance=game.combineChance(combineFirst,selectedSlot);combine.textContent=chance?`Combine · ${chance}% chance`:'Items are incompatible';combine.disabled=!chance;cancel.hidden=false;help.textContent=chance?'Failure consumes both items; it may leave binding fragments.':'Choose the same gear slot or compatible item type.';
  }
}

function renderWorn(){
  const worn=$('#worn-grid');worn.innerHTML='';
  for(const slot of EQUIPMENT_SLOTS){
    const item=game.player.equipment[slot];
    const button=document.createElement('button');button.type='button';button.className=item?'worn-slot filled':'worn-slot';
    button.innerHTML=`<span class="worn-icon" ${item?`style="background-image:url('${gearIcon(item)}')"`:''}>${item?'':slotLabels[slot][0]}</span><span><small>${slotLabels[slot]}</small><b>${esc(item?.name||'Empty')}</b></span>`;
    button.disabled=!item;button.title=item?'Unequip to bag':`Empty ${slotLabels[slot]} slot`;
    button.onclick=()=>{if(game.unequip(slot)){selectedSlot=game.player.inventory.length-1;renderUI();renderBag();audio.pickup();}};
    worn.append(button);
  }
}

function applySelectedItem(){
  const item=game.player.inventory[selectedSlot];if(!item)return;
  const name=item.name,ok=game.use(selectedSlot);
  if(ok){floatText(item.kind==='consumable'?`Used ${name}`:`Equipped ${name}`,'event');item.kind==='consumable'?audio.heal():audio.pickup();selectedSlot=Math.min(selectedSlot,Math.max(0,game.player.inventory.length-1));combineFirst=null;renderUI();renderBag();}
}

function combineSelected(){
  const item=game.player.inventory[selectedSlot];if(!item)return;
  if(combineFirst===null){combineFirst=selectedSlot;renderBag();requestAnimationFrame(()=>focusBagCell(selectedSlot));return;}
  if(selectedSlot===combineFirst)return;
  const result=game.combineItems(combineFirst,selectedSlot);
  if(!result.ok)return;
  floatText(result.success?'Fusion succeeded!':result.fragments?'Fragments remain':'Fusion failed',result.success?'event':'hurt');
  result.success?audio.pickup():audio.hit();
  combineFirst=null;selectedSlot=Math.min(selectedSlot,Math.max(0,game.player.inventory.length-1));renderUI();renderBag();
}

window.addEventListener('keydown',event=>{
  const bag=$('#bag-dialog');
  if(bag.open){
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();selectBagSlot(moveBagSelection(selectedSlot,event.key));return;}
    if(event.key==='Enter'||event.key===' '){if(document.activeElement?.classList.contains('bag-slot')){event.preventDefault();applySelectedItem();return;}}
    return;
  }
  if(event.key.toLowerCase()==='b'&&!document.querySelector('dialog[open]')){event.preventDefault();openBag();return;}
  const key=event.key.toLowerCase();
  if(['w','a','s','d','.','arrowup','arrowdown','arrowleft','arrowright'].includes(key)&&!document.querySelector('dialog[open]')){event.preventDefault();act(key);}
});

document.querySelectorAll('[data-move]').forEach(button=>button.onclick=()=>act(button.dataset.move));
const drawer=$('.game-drawer');
document.querySelectorAll('[data-panel]').forEach(button=>button.onclick=()=>{drawer.classList.add('open');drawer.querySelectorAll('section').forEach(section=>section.classList.remove('panel-active'));$('#'+button.dataset.panel)?.classList.add('panel-active');});
$('.drawer-close').onclick=()=>drawer.classList.remove('open');
$('#game-canvas').onclick=event=>{const rect=event.currentTarget.getBoundingClientRect(),sx=(event.clientX-rect.left)*event.currentTarget.width/rect.width,sy=(event.clientY-rect.top)*event.currentTarget.height/rect.height,target=renderer.screenToWorld(sx,sy),dx=target.x-game.player.x,dy=target.y-game.player.y;if(Math.abs(dx)+Math.abs(dy)===1)act(dx===1?'d':dx===-1?'a':dy===1?'s':'w');};
$('#bag-button').onclick=()=>openBag();
$('#bag-dialog').addEventListener('close',()=>{$('#bag-button').setAttribute('aria-expanded','false');combineFirst=null;});
$('#item-action').onclick=applySelectedItem;
$('#combine-action').onclick=combineSelected;
$('#combine-cancel').onclick=()=>{combineFirst=null;renderBag();};
$('#new').onclick=$('#again').onclick=start;
$('#sound').onclick=()=>{audio.enabled=!audio.enabled;$('#sound').textContent=audio.enabled?'Sound on':'Sound off';$('#sound').setAttribute('aria-pressed',String(audio.enabled));};
$('#help').onclick=()=>$('#intro').showModal();
$('#enter').onclick=()=>$('#intro').close();
start();
if(!localStorage.getItem('underloreWelcomedV11')){$('#intro').showModal();localStorage.setItem('underloreWelcomedV11','1');}
