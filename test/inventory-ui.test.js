import test from 'node:test';
import assert from 'node:assert/strict';
import {BAG_SIZE,moveBagSelection,itemActionLabel,itemStats} from '../src/inventory-ui.js';

test('bag is exactly a nine by nine grid',()=>{assert.equal(BAG_SIZE,81);});

test('grid keyboard navigation wraps within 81 slots',()=>{
  assert.equal(moveBagSelection(0,'ArrowRight'),1);
  assert.equal(moveBagSelection(8,'ArrowRight'),0);
  assert.equal(moveBagSelection(0,'ArrowLeft'),8);
  assert.equal(moveBagSelection(0,'ArrowDown'),9);
  assert.equal(moveBagSelection(80,'ArrowDown'),8);
  assert.equal(moveBagSelection(10,'Home'),0);
  assert.equal(moveBagSelection(10,'End'),80);
});

test('selected items expose plain contextual action labels',()=>{
  assert.equal(itemActionLabel(null),'Select an item');
  assert.equal(itemActionLabel({kind:'consumable'}),'Use item');
  assert.equal(itemActionLabel({kind:'weapon',slot:'weapon'}),'Equip weapon');
  assert.equal(itemActionLabel({kind:'armor',slot:'head'}),'Equip head');
  assert.equal(itemActionLabel({kind:'artifact',slot:'charm'}),'Equip charm');
});

test('item stat summaries stay readable for assistive text',()=>{
  assert.equal(itemStats({atk:3,def:2,heal:0,tier:2}),'Tier 2 · +3 ATK · +2 DEF');
  assert.equal(itemStats({heal:12,tier:1}),'Tier 1 · Restores 12 HP');
});
