'use strict';
(() => {
 const byId=id=>document.getElementById(id), slots=[];
 function stopOthers(current){for(const slot of slots)if(slot!==current)slot.audio.pause()}
 for(let i=1;i<=3;i++){
  const input=byId('clip-file-'+i), audio=byId('clip-audio-'+i), play=byId('clip-play-'+i), stop=byId('clip-stop-'+i), state=byId('clip-status-'+i);
  const slot={audio,url:null,played:0,busy:false};slots.push(slot);
  function refresh(){play.disabled=!slot.url||slot.busy||slot.played>=2;stop.disabled=!slot.busy;state.textContent=slot.url?'Befejezett lejátszás: '+slot.played+'/2'+(slot.busy?' · folyamatban':''):'Nincs hangfájl.'}
  function clear(){audio.pause();audio.removeAttribute('src');audio.load();if(slot.url)URL.revokeObjectURL(slot.url);slot.url=null;slot.played=0;slot.busy=false;refresh()}
  input.onchange=()=>{clear();const f=input.files[0];if(!f)return;if(f.size>100*1024*1024){state.textContent='A hangfájl túl nagy (maximum 100 MB).';return}slot.url=URL.createObjectURL(f);audio.src=slot.url;refresh()};
  play.onclick=async()=>{if(!slot.url||slot.busy||slot.played>=2)return;stopOthers(slot);slot.busy=true;audio.currentTime=0;refresh();try{await audio.play()}catch{slot.busy=false;refresh();state.textContent='Nem sikerült lejátszani. Ellenőrizd a formátumot és a hangszórót.'}};
  audio.onended=()=>{if(slot.busy)slot.played++;slot.busy=false;refresh()};
  audio.onpause=()=>{if(audio.ended)return;slot.busy=false;refresh()};
  audio.onerror=()=>{slot.busy=false;refresh();state.textContent='A hangfájl nem olvasható ezen az eszközön.'};
  stop.onclick=()=>{audio.pause();slot.busy=false;audio.currentTime=0;refresh()};
  slot.clear=clear;slot.reset=()=>{audio.pause();audio.currentTime=0;slot.busy=false;slot.played=0;refresh()};refresh();
 }
 byId('clip-reset').onclick=()=>{if(confirm('Új tanulócsoporthoz nullázod a lejátszásszámlálókat?'))for(const s of slots)s.reset()};
 const safePassage='Hallgasd meg a tanár által lejátszott hanganyagot.';
 function validateListeningSource(source){
  const lines=source.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),start=lines.indexOf('DOLGOZAT KEZDETE'),end=lines.indexOf('DOLGOZAT VÉGE',start+1);
  if(start<0||end<0)return 'A dolgozat kezdő és záró jelölése hiányzik.';
  const inside=lines.slice(start+1,end),passages=inside.filter(x=>/^OLVASMÁNY:/.test(x)),questions=inside.filter(x=>/^FELADAT:/.test(x));
  if(passages.length!==1||passages[0].slice('OLVASMÁNY:'.length).trim()!==safePassage)return 'Az OLVASMÁNY mező pontosan ez legyen: '+safePassage+' A leiratot ne illeszd be.';
  if(!questions.length||questions.some(x=>!/^FELADAT:\s*H[A-Z0-9_-]*\s*\|/.test(x)))return 'Minden feladatazonosító H betűvel kezdődjön.';
  return '';
 }
 byId('preview-import').addEventListener('click',event=>{const message=validateListeningSource(byId('source').value);if(message){event.preventDefault();event.stopImmediatePropagation();byId('import-status').textContent=message;byId('approve').disabled=true;byId('paper').replaceChildren()}},true);
 const workspace=byId('workspace');new MutationObserver(()=>{if(workspace.hidden){for(const s of slots)s.clear();for(let i=1;i<=3;i++)byId('clip-file-'+i).value=''}}).observe(workspace,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('pagehide',()=>{for(const s of slots)s.clear()});
})();