import test from 'node:test';
import assert from 'node:assert/strict';
import {brandCardTitle} from '../lib/brand-card-title.ts';

test('brand focus separates only existing Latin text and preserves every source character',()=>{
  for(const name of [
    'Гидрофильное масло для глубокого очищения пор Anua 200 мл',
    'Гель-пенка для умывания с янтарной кислотой Anua Heartleaf Succinic Moisture Cleansing Foam 150 мл',
    'Увлажняющий капсульный мист с ПДРН Anua PDRN Hyaluronic Acid Mist · 100 мл',
    'Тонер  Anua Heartleaf 77% Clear Pad 70 шт',
  ]){
    const parts=brandCardTitle(name);
    assert.ok(parts);
    assert.equal(parts.prefix+parts.suffix,name);
    assert.ok(parts.suffix.startsWith('Anua'));
  }
  assert.deepEqual(brandCardTitle('Масло Anua 200 мл'),{prefix:'Масло ',suffix:'Anua 200 мл'});
});

test('names without a Russian prefix and a Latin tail are left intact',()=>{
  for(const name of ['', 'Увлажняющий крем 50 мл', 'Anua Heartleaf Oil', 'Anua Масло 200 мл'])assert.equal(brandCardTitle(name),null);
});
