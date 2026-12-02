import test from 'node:test';
import assert from 'node:assert/strict';
import {restoreAccountFocus} from '../lib/account-focus.ts';

function target(visible=true){
 const calls=[];
 return {visible,calls,getClientRects(){return this.visible?[{}]:[];},focus(options){calls.push(options);}};
}

test('homepage account restores focus to its visible upper or lower opener',()=>{
 for(const source of ['upper','lower']){
  const opener=target();
  restoreAccountFocus(opener,true,()=>assert.fail(source+': fallback must not replace a visible opener'));
  assert.deepEqual(opener.calls,[{preventScroll:true}]);
 }
});

test('same homepage account opener hidden after 760 to 761 transition yields focus to visible logo',()=>{
 const opener=target(),logo=target();
 opener.visible=false;
 restoreAccountFocus(opener,true,()=>logo);
 assert.deepEqual(opener.calls,[],'hidden control must not receive focus');
 assert.deepEqual(logo.calls,[{preventScroll:true}]);
});

test('other routes retain their original opener behavior without querying the homepage fallback',()=>{
 const opener=target(false);
 restoreAccountFocus(opener,false,()=>assert.fail('non-homepage fallback must not run'));
 assert.deepEqual(opener.calls,[{preventScroll:true}]);
});

test('missing opener is safe and a hidden fallback is never focused',()=>{
 const hiddenLogo=target(false);
 restoreAccountFocus(null,true,()=>hiddenLogo);
 restoreAccountFocus(null,true,()=>null);
 restoreAccountFocus(null,false,()=>assert.fail('non-homepage fallback must not run'));
 assert.deepEqual(hiddenLogo.calls,[]);
});
