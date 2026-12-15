// Adapt the owner's authorized, publicly served Canvas renderer to React lifecycle ownership.
import fs from 'node:fs'
import ts from 'typescript'
let source = fs.readFileSync('docs/fix05/painting.js.txt', 'utf8').trim()
function replace(from, to) {
  if (!source.includes(from)) throw new Error(`Missing source anchor: ${from.slice(0, 100)}`)
  source = source.replace(from, to)
}
replace('!function(){"use strict";const t=document.querySelector("[data-painting]");if(!t)return;', '')
source = source.slice(0, -4) // remove }();
replace('const n=document.currentScript?document.currentScript.src:location.href,e=t.querySelector("canvas"),o=e.getContext("2d"),a=t.querySelector("[data-painting-caption]"),r=t.querySelector("[data-painting-count]"),i=[{src:"art/t/06.jpg",name:"goldfish",y:1},{src:"art/t/24.jpg",name:"peacock feather",y:.33},{src:"art/t/02.jpg",name:"krishna, with his flute"},{src:"art/t/03.jpg",name:"moon and vines"}],l=1.18;',
  'const t=root,n=location.href,e=canvas,o=e.getContext("2d"),i=paintings.map((p,index)=>({src:p.image,name:p.title,y:[1,.33,.5,.5][index]})),l=1.18;if(!o)throw new Error("Canvas 2D is unavailable");')
replace('u="random"===t.dataset.start?Math.floor(Math.random()*i.length):0', 'u=initialIndex')
replace('const H=t.hasAttribute("data-bleed")', 'const H=true')
source = source.replaceAll('window.sound', 'audio')
replace('function at(){!A&&C&&', 'function at(){!disposed&&!A&&C&&')
replace('function Z(){V(o)', 'function Z(){if(import.meta.env.DEV){t.dataset.movingStrokes=String(k.size);t.dataset.idleSweep=String(Boolean(S))}V(o)')
replace('async function st(n,{animate:o=!0,over:h=!1}={}){const u=i[n];let f;try{f=await z(u.src)}catch(t){return}',
  'async function st(n,{animate:o=!0,over:h=!1}={}){const build=++generation;v="loading";t.dataset.paintingPhase=v;const u=i[n];let f;try{f=await z(u.src)}catch(error){if(!disposed&&build===generation)onError(u.src);return}if(disposed||build!==generation)return;')
replace('await new Promise(t=>setTimeout(t,0));const w=', 'await new Promise(t=>setTimeout(t,0));if(disposed||build!==generation)return;const w=')
replace('a&&(a.textContent=u.name),r&&(r.textContent=String(n+1).padStart(2,"0")+" / "+String(i.length).padStart(2,"0")),', 'onPaintingChange(n),t.dataset.strokeCount=String(d.length),t.dataset.buildMs=lt.toFixed(1),')
replace('"one of my paintings, "+u.name+", redrawn as brush strokes. move over it to ruffle the paint, click for another."', '"Interactive painting, "+u.name+", redrawn as brush strokes. Move over it to ruffle the paint; click for another."')
replace('if(lt=performance.now()-m,', 'if(lt=performance.now()-m,')
replace('v="painting",t.classList.remove', 'v="painting",t.dataset.paintingPhase=v,t.classList.remove')
replace('v="live",Z()', 'v="live",t.dataset.paintingPhase=v,Z()')
replace(',!o){for(const t of d)', ',(!o||reduced.matches)){for(const t of d)')
// Reduced motion retains the finished painterly artwork without automatic sweeps.
replace('if(S||t-T<5e3||t<F)return;', 'if(reduced.matches||S||t-T<5e3||t<F)return;')
replace('function ct(){return"painting"!==v&&', 'function ct(){return!disposed&&"live"===v&&')
replace('window.painting={', 'const controller={')
replace('return"painting"!==v&&', 'return!disposed&&"live"===v&&')
replace('get lastBuild(){return lt}};', 'get lastBuild(){return lt},dispose};')
source = source.replaceAll('e.addEventListener(', 'listen(e,')
replace('new IntersectionObserver(t=>', 'const intersection=new IntersectionObserver(t=>')
replace('}).observe(e),document.addEventListener("visibilitychange",wt);', '});intersection.observe(e);listen(document,"visibilitychange",wt);')
replace('new ResizeObserver(()=>', 'const resize=new ResizeObserver(()=>')
replace('}).observe(e);const yt=()=>setTimeout(()=>{it(),st(u)},350);document.documentElement.classList.contains("intro")?document.addEventListener("introdone",yt,{once:!0}):yt()',
  '});resize.observe(e);let started=false,initialTimer=0;const entrance=new MutationObserver(start);function start(){if(started||disposed)return;const state=document.documentElement.dataset.entrance;if(state==="pending"||state==="active")return;started=true;entrance.disconnect();initialTimer=setTimeout(()=>{if(!disposed){it();st(u)}},350)}entrance.observe(document.documentElement,{attributes:true,attributeFilter:["data-entrance"]});start();function dispose(){disposed=true;generation++;cancelAnimationFrame(A);clearTimeout(ot);clearTimeout(pt);clearTimeout(initialTimer);intersection.disconnect();resize.disconnect();entrance.disconnect();cleanups.forEach(fn=>fn());k.clear();L.clear();d=[];f=[];m=null;x=b=null;for(const offscreen of[w,M,X])offscreen.width=offscreen.height=0;}return controller;')
const header = `// @ts-nocheck
/** Canvas 2D brush engine adapted with permission from krishnagupta.web.app/painting.js.
 * Deterministic structure-tensor flow field, four tapered stroke passes and spring dynamics.
 * The algorithm is retained; ownership, sound routing and cleanup belong to this instance.
 */
import { paintings } from '../../data/artwork'
type Options = {
 root: HTMLElement; canvas: HTMLCanvasElement; initialIndex: number;
 onPaintingChange: (index: number) => void; onError: (src: string) => void;
 audio: { readonly ready: boolean; play: (event: string, options: { x: number; strength: number }) => void; ruffle: (strength: number, x: number) => void }
}
export function createPainterlyRenderer({root,canvas,initialIndex,onPaintingChange,onError,audio}:Options) {
 let disposed=false,generation=0;
 const cleanups:Array<()=>void>=[],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function listen(target:EventTarget,type:string,listener:EventListener){target.addEventListener(type,listener);cleanups.push(()=>target.removeEventListener(type,listener));}
`
const formatted = ts.createPrinter({newLine:ts.NewLineKind.LineFeed}).printFile(ts.createSourceFile('painterlyRenderer.ts', header + source + '\n}', ts.ScriptTarget.Latest, true, ts.ScriptKind.TS))
fs.writeFileSync('src/components/home/painterlyRenderer.ts', formatted)
