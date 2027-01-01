import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {LiquidGlass, glassPresets, defaultPreset, resolveMaterial, type GlassMaterial, type GlassPreset} from '../src';
import {generateJSX} from './code';
import './style.css';
import landscape from './assets/landscape.jpg';

const names: Record<GlassPreset,string> = {clear:'Clear',frosted:'Frosted',smoked:'Smoked',iridescent:'Iridescent'};
const materialNames = Object.keys(names) as GlassPreset[];
const basic = [
  ['radius','Radius',0,60,1,'px'], ['opacity','Tint opacity',0,.6,.01,''],
] as const;
const advanced = [
  ['distortion','Refraction',0,75,1,'px'], ['edge','Edge width',4,55,1,'px'],
  ['blur','Blur',0,24,1,'px'], ['saturation', 'Saturation', 0, 2, .01, '×'],,
  ['highlight','Highlights',0,1,.05,''], ['lightAngle','Light angle',0,360,5,'°'],
] as const;
type Position = {x:number;y:number};
type Control = typeof basic[number] | typeof advanced[number];

function App(){
  const [preset,setPreset] = useState<GlassPreset>(defaultPreset);
  const [settings,setSettings] = useState<GlassMaterial>(()=>resolveMaterial());
  const [scene, setScene] = useState('Photo');
  const [sample,setSample]=useState('Card');
  const [copyStatus,setCopyStatus]=useState('');
  const [clicks,setClicks]=useState(0);
  const [nav,setNav]=useState('Overview');
  const [menu,setMenu]=useState('Duplicate');
  const [position,setPosition]=useState<Position>({x:0,y:0});
  const [imageURL,setImageURL]=useState('');
  const [uploadError,setUploadError]=useState('');
  const [refraction,setRefraction]=useState(true);
  const [comparison,setComparison]=useState<'liquid'|'frost'>('liquid');
  const stage=useRef<HTMLDivElement>(null);
  const movable=useRef<HTMLDivElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const drag=useRef<{x:number;y:number;origin:Position}|null>(null);
  const codeRef=useRef<HTMLPreElement>(null);
  const copyTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const uploadSequence=useRef(0);
  useEffect(()=>()=>{if(imageURL) URL.revokeObjectURL(imageURL)},[imageURL]);
  useEffect(()=>()=>{if(copyTimer.current) clearTimeout(copyTimer.current); uploadSequence.current++},[]);
  const custom = Object.keys(settings).some(k=>settings[k as keyof GlassMaterial]!==glassPresets[preset][k as keyof GlassMaterial]) || !refraction;
  const code=generateJSX(preset,settings,refraction);
  function choosePreset(p:GlassPreset){setPreset(p);setSettings(resolveMaterial(p));setRefraction(true);setComparison('liquid')}
  function update<K extends keyof GlassMaterial>(key:K,value:GlassMaterial[K]){setSettings(s=>({...s,[key]:value}))}
  function bounded(p:Position):Position{
    const s=stage.current, m=movable.current;
    if(!s||!m) return p;
    const x=Math.max(0,(s.clientWidth-m.offsetWidth)/2-10);
    const y=Math.max(0,(s.clientHeight-m.offsetHeight)/2-10);
    return {x:Math.max(-x,Math.min(x,p.x)),y:Math.max(-y,Math.min(y,p.y))};
  }
  useEffect(()=>{
    if(!stage.current || !movable.current || !('ResizeObserver' in window)) return;
    const observer=new ResizeObserver(()=>setPosition(p=>{const next=bounded(p);return next.x===p.x&&next.y===p.y?p:next}));
    observer.observe(stage.current); observer.observe(movable.current);
    return ()=>observer.disconnect();
  },[]);
  function upload(file:File|undefined){
    if(!file) return;
    const sequence=++uploadSequence.current;
    setUploadError('');
    if(!file.type.startsWith('image/')||file.size>15*1024*1024){setUploadError('Choose an image under 15 MB.');return}
    const url=URL.createObjectURL(file);
    const test=new Image();
    test.onload=()=>{if(sequence!==uploadSequence.current){URL.revokeObjectURL(url);return}setImageURL(url);setScene('Image')};
    test.onerror=()=>{URL.revokeObjectURL(url);if(sequence===uploadSequence.current)setUploadError('This image could not be opened. Try a PNG, JPEG or WebP.')};
    test.src=url;
  }
  async function copy(){
    if(copyTimer.current) clearTimeout(copyTimer.current);
    try { await navigator.clipboard.writeText(code); setCopyStatus('Copied!'); }
    catch {
      if(codeRef.current){const range=document.createRange();range.selectNodeContents(codeRef.current);const selection=window.getSelection();selection?.removeAllRanges();selection?.addRange(range)}
      setCopyStatus('Selected — press Cmd/Ctrl+C');
    }
    copyTimer.current=setTimeout(()=>setCopyStatus(''),3000);
  }
  function field([key,label,min,max,step,unit]:Control){
    return <label className="field" key={key}><div><span>{label}</span><output>{settings[key]}{unit}</output></div><input type="range" min={min} max={max} step={step} value={settings[key]} onChange={ev=>update(key,Number(ev.target.value))}/></label>;
  }
  return <main>
    <header>
  <div className="brand">
    <span className="mark" />
    Refract
    <small>0.3</small>
  </div>

  <nav className="header-nav">
    <a href="#api">Documentation</a>
    <a
      href="https://github.com/Parth424-blip/Refractor"
      target="_blank"
      rel="noopener noreferrer"
    >
      GitHub ↗
    </a>
  </nav>
</header>
    <section className="intro"><div><h1>Shape the light.</h1><p>A refractive glass material for any React component.</p></div></section>
    <div className="layout">
      <section className="preview">
        <div className="toolbar">
          <div className="group" aria-label="Background">{['Spectrum','Photo','Grid','Midnight',...(imageURL?['Image']:[])].map(v=><button key={v} aria-pressed={scene===v} onClick={()=>setScene(v)}>{v}</button>)}</div>
          <div className="tools"><button className="secondary" onClick={()=>input.current?.click()}>Upload image</button><input ref={input} type="file" accept="image/*" hidden onChange={e=>{upload(e.target.files?.[0]);e.target.value=''}}/></div>
        </div>
        {uploadError&&<p className="error" role="alert">{uploadError}</p>}
        <div className={'canvas '+scene.toLowerCase()} style={scene==='Image'||scene==='Photo'?{backgroundImage:'url("'+(scene==='Photo'?landscape:imageURL)+'")'}:undefined}>
          <div className="shape one"/><div className="shape two"/><div className="shape three"/><div className="lines"/>
          <div className="stage" ref={stage}>
            <div ref={movable} className="movable" style={{transform:'translate('+position.x+'px,'+position.y+'px)'}}>
              <button className="grab" title="Drag preview or use arrow keys" aria-label="Move preview with arrow keys or drag" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,origin:position}}} onPointerMove={e=>{const d=drag.current;if(d)setPosition(bounded({x:d.origin.x+e.clientX-d.x,y:d.origin.y+e.clientY-d.y}))}} onLostPointerCapture={()=>{drag.current=null}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onKeyDown={e=>{const delta:Record<string,Position>={ArrowUp:{x:0,y:-10},ArrowDown:{x:0,y:10},ArrowLeft:{x:-10,y:0},ArrowRight:{x:10,y:0}};const d=delta[e.key];if(d){e.preventDefault();setPosition(p=>bounded({x:p.x+d.x,y:p.y+d.y}))}}}>⠿ Drag</button>
              <LiquidGlass preset={preset} {...settings} refraction={refraction&&comparison==='liquid'?'auto':'off'} style={{color:'white',maxWidth:'100%'}}>
                {sample==='Card'?<div className="glass-card"><div className="orb">✳</div><div><div className="card-title">A different kind of clear.</div><div className="card-copy">Refract the world behind you.</div></div><button onClick={()=>setClicks(c=>c+1)} className="inner-button">{clicks?'Clicked '+clicks+'×':'Explore'} <span>↗</span></button></div>:
                sample==='Button'?<button className="sample-button" onClick={()=>setClicks(c=>c+1)}>{clicks?'Clicked '+clicks+'×':'Get started'} <span>↗</span></button>:
                sample==='Navigation'?<nav className="sample-nav" aria-label="Example navigation">{['Overview','Activity','Settings'].map(n=><button key={n} aria-current={nav===n?'page':undefined} onClick={()=>setNav(n)}>{n}</button>)}</nav>:
                <div className="sample-menu" role="group" aria-label="Example menu">{['Duplicate','Share','Archive'].map((n,i)=><button key={n} aria-pressed={menu===n} onClick={()=>setMenu(n)}><span>{['▣','↗','▤'][i]} &nbsp;{n}</span><span>{menu===n?'✓':''}</span></button>)}</div>}
              </LiquidGlass>
            </div>
          </div>
          <button className="center-preview" onClick={()=>setPosition({x:0,y:0})}>Center preview</button>
        </div>
        <div className="under-preview"><div className="group" aria-label="Sample">{['Card','Button','Navigation','Menu'].map(v=><button key={v} aria-pressed={sample===v} onClick={()=>{setSample(v);setPosition({x:0,y:0})}}>{v}</button>)}</div><div className="group compare" aria-label="Compare effect"><button aria-pressed={comparison==='liquid'} onClick={()=>setComparison('liquid')}>Liquid glass</button><button aria-pressed={comparison==='frost'} onClick={()=>setComparison('frost')}>Frost only</button></div></div>
        <p className="comparison-note" aria-live="polite">{comparison==='frost'?'Comparison: standard blur and tint, without optical displacement. Your generated JSX is unchanged.':refraction?'Drag over the photo or grid to inspect how refraction bends the background.':'SVG refraction is disabled in Advanced settings.'}</p>
      </section>
      <aside className="panel">
        <div className="panel-heading"><h2>Material</h2><button className="reset" onClick={()=>choosePreset(defaultPreset)}>Reset all</button></div>
        <div className="preset-grid">{materialNames.map(p=><button key={p} className={'preset '+p} aria-pressed={preset===p&&!custom} onClick={()=>choosePreset(p)}><span className="swatch" aria-hidden="true"><LiquidGlass preset={p} radius={8} style={{width:30,height:23}}><span/></LiquidGlass></span><span>{names[p]}</span>{preset===p&&<span className="preset-check">{custom?'·':'✓'}</span>}</button>)}</div>
        {custom && (
  <div className="current-material">
    <span>Custom material</span>

    <button
      className="reset"
      onClick={() => choosePreset(preset)}
    >
      Restore {names[preset]}
    </button>
  </div>
)}
        <div className="basic-controls">{basic.map(field)}<label className="tint">Tint <span><code>{settings.tint}</code><input type="color" value={settings.tint} onChange={e=>update('tint',e.target.value)}/></span></label></div>
        <details className="advanced"><summary>Advanced settings</summary>{advanced.map(field)}<label className="toggle"><span>SVG refraction</span><input type="checkbox" checked={refraction} onChange={e=>{setRefraction(e.target.checked);setComparison('liquid')}}/></label><p className="small-note">Turn off to test the frosted fallback. SVG refraction is browser-dependent.</p></details>
      </aside>
    </div>
    <section className="code" id="api"><div className="panel-heading"><h2>React usage</h2><button onClick={copy}>{copyStatus||'Copy JSX'}</button></div><pre ref={codeRef}>{code}</pre><span className="sr-only" aria-live="polite">{copyStatus}</span></section>
 <section className="documentation">
  <h2>Getting started</h2>

  <p>
    Refract is a lightweight React component
    for creating customizable glass surfaces with
    optical distortion, blur, tint and directional
    highlights.
  </p>

  <h3>Try it locally</h3>

  <p>
    Clone the repository to experiment with
    the component in your own React project.
  </p>

  <pre>{`git clone https://github.com/Parth424-blip/Refractor.git
cd Refractor
npm install
npm run dev`}</pre>

  <h3>Basic usage</h3>

  <pre>{`import { LiquidGlass } from './src';

<LiquidGlass preset="clear">
  <button>Get started</button>
</LiquidGlass>`}</pre>

  <h3>How it works</h3>

  <p>
    Refract generates SVG displacement maps
    based on the component's dimensions to
    simulate optical refraction around its edges.
    The material combines backdrop filtering,
    transparency and directional highlights
    while keeping the content sharp and interactive.
  </p>

  <h3>Browser compatibility</h3>

  <p>
    Optical refraction depends on browser support
    for SVG backdrop filters. Unsupported browsers
    fall back to a basic glass material.
  </p>

  <h3>About this project</h3>

  <p>
    An AI-assisted experimental React library
    built by Parth Tiwari. The source code is
    available on GitHub, with npm publication
    planned for a future release.
  </p>
</section>

<footer className="site-footer">
  <span>Refract — Built by Parth Tiwari.</span>

  <a
    href="https://github.com/Parth424-blip/Refractor"
    target="_blank"
    rel="noopener noreferrer"
  >
    View source ↗
  </a>
</footer> </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
