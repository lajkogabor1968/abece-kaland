/* Ötödikes irodalom – önálló, fizetős API-hívás nélküli lejátszó. */
(() => {
 const engine=window.speechSynthesis;
 let current=null,serial=0;
 const knownFemale=v=>/^hu(?:[-_]|$)/i.test(v.lang)&&/(?:no[eé]mi|eszter|reka|réka|anna|zsofia|zsófia|female|női)/i.test(v.name);
 function stop(){serial++;const job=current;current=null;if(job?.audio){job.audio.pause();job.audio.onended=null;job.audio.onerror=null;}engine?.cancel();if(job?.status?.isConnected)job.status.textContent='Leállítva.';}
 function voice(){return engine?.getVoices().find(knownFemale)||null;}
 function pause(status){const j=current;if(!j||j.status!==status)return;if(j.audio){if(j.audio.paused){j.audio.play().then(()=>{if(current===j)status.textContent='Felolvasás folyamatban…'}).catch(()=>{if(current===j)status.textContent='Nem sikerült folytatni.'})}else{j.audio.pause();status.textContent='Szünetel.'}}else if(engine){if(engine.paused){engine.resume();status.textContent='Felolvasás folyamatban…'}else if(engine.speaking){engine.pause();status.textContent='Szünetel.'}}}
 function play(chunks,status,rate=1){stop();window.MuhelyAudio?.cancel();const list=chunks.map(x=>String(x).trim()).filter(Boolean),token=serial;const j={status,audio:null};current=j;let i=0;
 function fail(msg){if(current!==j)return;current=null;status.textContent=msg;}
 function next(){if(token!==serial||!status.isConnected)return;if(i===list.length){current=null;status.textContent='A felolvasás befejeződött.';return;}const phrase=list[i++];const path=window.MuhelyAudio?.clipFor({text:phrase});status.textContent='Felolvasás: '+i+' / '+list.length+' rész';
 if(path){const a=new Audio(path);j.audio=a;a.playbackRate=rate;a.onended=()=>{if(current===j){j.audio=null;next()}};a.onerror=()=>fail('A női hangfelvétel nem tölthető be.');a.play().catch(()=>fail('A lejátszás nem indult el. Próbáld újra!'));return;}
 const v=voice();if(!v||!window.SpeechSynthesisUtterance){fail('Ehhez a részhez még nincs ElevenLabs-felvétel, és ezen az eszközön nem található felismert magyar női beszédhang.');return;}
 const u=new SpeechSynthesisUtterance(phrase);u.voice=v;u.lang='hu-HU';u.rate=rate;u.onend=()=>{if(current===j)next()};u.onerror=()=>fail('A magyar női gépi hang nem indult el.');engine.speak(u);
 }next();}
 function controls(host,chunks,label='Az olvasmány meghallgatása'){const wrap=document.createElement('div');wrap.className='reading-controls';host.append(wrap);const title=document.createElement('strong');title.textContent=label;wrap.append(title);const sel=document.createElement('select');sel.setAttribute('aria-label','Felolvasás sebessége');for(const [v,t] of [[.75,'Lassú – 75%'],[.9,'Kényelmes – 90%'],[1,'Normál – 100%']]){const o=document.createElement('option');o.value=v;o.textContent=t;sel.append(o)}sel.value='1';wrap.append(sel);const status=document.createElement('p');status.className='small';status.setAttribute('role','status');const make=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;wrap.append(b);return b};make('🔊 Meghallgatom',()=>play(typeof chunks==='function'?chunks():chunks,status,+sel.value));make('⏸ Szünet / folytatás',()=>pause(status));make('⏹ Leállítás',stop);wrap.append(status);const note=document.createElement('p');note.className='small';note.textContent='Elsőként a kész női hangfelvétel szól. Ha még nincs ilyen, a felismert magyar női gépi hang olvas; férfi hangra nem vált át.';wrap.append(note);return wrap;}
 window.Iro5Audio={play,pause,stop,controls,voice};
 window.addEventListener('pagehide',stop);engine?.getVoices();
})();
