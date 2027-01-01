import React from 'react';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderToString} from 'react-dom/server';
import {LiquidGlass} from '../src';
import {displacementMap} from '../src/displacement';
test('is SSR safe and renders arbitrary children',()=>{const markup=renderToString(<LiquidGlass><button>Action</button></LiquidGlass>);assert.match(markup,/<button>Action<\/button>/);assert.match(markup,/backdrop-filter:blur/);});
test('map stays neutral in the center and bends inward at the left edge',()=>{const m=displacementMap(100,80,20,18);const c=(40*m.width+50)*4;const l=(40*m.width)*4;assert.equal(m.data[c],128);assert.equal(m.data[c+1],128);assert.ok(m.data[l]>200);assert.equal(m.data[l+3],255);});
test('map size bounded for large surfaces',()=>{const m=displacementMap(2000,1000,30,20);assert.equal(m.width,400);assert.equal(m.height,200);});

import {glassPresets, resolveMaterial} from '../src';
import {generateJSX} from '../playground/code';
test('preset defaults and explicit override precedence',()=> {
  assert.deepEqual(resolveMaterial('clear'),glassPresets.clear);
  assert.equal(resolveMaterial('smoked',{radius:14,blur:0}).radius,14);
  assert.equal(resolveMaterial('smoked',{blur:0}).blur,0);
  assert.equal(resolveMaterial('smoked',{tint:undefined}).tint,glassPresets.smoked.tint);
});
test('generated JSX includes only overrides, including false refraction',()=>{
  assert.equal(generateJSX('clear',resolveMaterial('clear'),true),'<LiquidGlass preset="clear">\n  <YourContent />\n</LiquidGlass>');
  const code=generateJSX('clear',resolveMaterial('clear',{radius:32,opacity:0}),false);
  assert.match(code,/radius=\{32\}/); assert.match(code,/opacity=\{0\}/);
  assert.match(code,/refraction="off"/);assert.doesNotMatch(code,/blur=/);
});
test('oversized edge band maintains neutral center on narrow pill',()=>{
  const m=displacementMap(180,44,22,55);
  const i=(22*m.width+90)*4;
  assert.equal(m.data[i],128);assert.equal(m.data[i+1],128);
});
test('explicit frost fallback is SSR-safe',()=>{
  const html=renderToString(<LiquidGlass preset="smoked" refraction="off"><button>Action</button></LiquidGlass>);
  assert.match(html,/blur\(5px\)/);assert.match(html,/#171c2b/);
  assert.doesNotMatch(html,/feDisplacementMap/);
});
