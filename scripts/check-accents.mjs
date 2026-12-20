import {readFileSync,readdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import vm from 'node:vm';
const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const template=readFileSync(new URL('../template.html',import.meta.url),'utf8');
const songs=JSON.parse(index.match(/const SONGS=(\[.*?\]);\nconst SONG_AUDIO=/s)[1]);
const songFolder=new URL('../songs/',import.meta.url);
const sourceSongs=readdirSync(songFolder).filter(n=>n.endsWith('.json')).flatMap(n=>{const d=JSON.parse(readFileSync(new URL(n,songFolder),'utf8'));return d.songs||[d]});
function el(tag,cls,content){return {tag,cls,content,children:[],style:{},attrs:{},appendChild(x){this.children.push(x)},append(...x){this.children.push(...x)},setAttribute(k,v){this.attrs[k]=v}}}
function context(html){
 const functions=html.match(/function sub\(\)[\s\S]*?(?=function sections\()/)[0]+html.match(/function resolvedStrum\(sec\)[\s\S]*?(?=\n\n\n\/\/)/)[0];
 const ctx={cur:null,strum:'auto',el,ARW:{d:'↓',u:'↑',x:'✕',b:'Ⓑ','.':'·'}};
 vm.createContext(ctx);
 vm.runInContext(functions+';function bpb(){return cur.beatsPerBar} function slots(){return bpb()*sub()} globalThis.api={accentedStrum,isAccent,strumGlyph,patternGrid,patFor,accentDetail};',ctx);
 return ctx;
}
let checks=0;
for(const html of [index,template]){
 const ctx=context(html);
 assert.equal(ctx.api.accentedStrum('DUDU'),'dudu','plain all-uppercase directions are not all strong');
 assert.equal(ctx.api.accentedStrum('DduD'),'DduD','legacy mixed-case accents are retained');
 assert.match(html,/\.ccard \.st i\.acc::after/);
 assert.match(html,/b\.pat\.forEach\(p=>stt\.appendChild\(strumGlyph\(p\)\)\)/);
 for(const song of songs){
  ctx.cur=song;
  const source=sourceSongs.find(s=>s.id===song.id);
  assert.ok(source,'source file for '+song.id);
  assert.deepEqual(source.strums,song.strums);
  assert.deepEqual(source.patterns,song.patterns);
  for(const [p,i] of [...song.strums,...Object.values(song.patterns)].map((p,i)=>[p,i])){
   const {slots,kind,label}=p.accent;
   assert.ok(['documented','suggested'].includes(kind)&&label.length>0);
   assert.ok(slots.length>0&&new Set(slots).size===slots.length);
   for(const slot of slots)assert.match(p.s[slot],/^[DUBX]$/i);
   const expected=p.s.toLowerCase().split('').map((ch,k)=>slots.includes(k)?ch.toUpperCase():ch).join('');
   const resolved=ctx.api.accentedStrum(p);
   assert.equal(resolved,expected);
   assert.equal(resolved.toLowerCase(),p.s.toLowerCase());
   const grid=ctx.api.patternGrid(p);
   const glyphs=grid.children.filter(x=>x.tag==='i');
   assert.equal(glyphs.length,p.s.length);
   assert.equal(grid.children.filter(x=>x.tag==='small').length,p.s.length);
   assert.deepEqual(glyphs.map((g,k)=>g.cls==='acc'?k:-1).filter(k=>k!==-1),slots);
   assert.ok(glyphs.filter(g=>g.cls==='acc').every(g=>g.attrs['aria-label'].includes('accent')));
   assert.ok(ctx.api.accentDetail(p));
   if(i<song.strums.length){ctx.strum=String(i);assert.equal(ctx.api.patFor({feel:'full'}),expected);}
   checks++;
  }
  ctx.strum='auto';for(const [feel,p] of Object.entries(song.patterns))assert.equal(ctx.api.patFor({feel}),ctx.api.accentedStrum(p));
 }
}
console.log('Passed '+checks+' pattern checks across '+songs.length+' songs in both live HTML and build template.');
