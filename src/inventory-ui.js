export const BAG_COLUMNS=9;
export const BAG_ROWS=9;
export const BAG_SIZE=BAG_COLUMNS*BAG_ROWS;

export function moveBagSelection(index,key){
  const i=Math.max(0,Math.min(BAG_SIZE-1,index));
  const row=Math.floor(i/BAG_COLUMNS),col=i%BAG_COLUMNS;
  if(key==='ArrowRight')return row*BAG_COLUMNS+(col+1)%BAG_COLUMNS;
  if(key==='ArrowLeft')return row*BAG_COLUMNS+(col+BAG_COLUMNS-1)%BAG_COLUMNS;
  if(key==='ArrowDown')return ((row+1)%BAG_ROWS)*BAG_COLUMNS+col;
  if(key==='ArrowUp')return ((row+BAG_ROWS-1)%BAG_ROWS)*BAG_COLUMNS+col;
  if(key==='Home')return 0;
  if(key==='End')return BAG_SIZE-1;
  return i;
}

export function itemActionLabel(item){
  if(!item)return 'Select an item';
  if(item.kind==='consumable')return 'Use item';
  const slot=item.slot||(item.kind==='weapon'?'weapon':item.kind==='armor'?'body':null);
  return slot?`Equip ${slot}`:'Select another to combine';
}

export function itemStats(item){
  if(!item)return '';
  const bits=[`Tier ${item.tier||1}`];
  if(item.atk)bits.push(`+${item.atk} ATK`);
  if(item.def)bits.push(`+${item.def} DEF`);
  if(item.heal)bits.push(`Restores ${item.heal} HP`);
  return bits.join(' · ');
}

export function itemIcon(item){
  if(!item)return '';
  if(item.kind==='weapon')return 'weapon_regular_sword.png';
  if(item.slot==='head')return 'ui_heart_half.png';
  if(item.slot==='body')return 'weapon_knight_sword.png';
  if(item.slot==='hands')return 'weapon_knife.png';
  if(item.slot==='feet')return 'floor_ladder.png';
  if(item.slot==='charm'||item.kind==='artifact')return 'flask_big_blue.png';
  return 'flask_red.png';
}
