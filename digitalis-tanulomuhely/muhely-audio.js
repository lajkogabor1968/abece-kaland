/* Local playback; no paid API requests from student devices. */
(() => {
  const base='https://lajkogabor1968.github.io/magyar-orosz/';
  const clean=t=>String(t).normalize('NFC').replace(/\s+/gu,' ').trim();
  let active=null, generation=0;
  const engine=window.speechSynthesis;
  function cancel(){generation++;if(active){active.pause();active=null;}engine?.cancel();}
  function clipFor(u){const clips=window.TanuloElevenLabsPilot?.clips;const phrase=clean(u.text);const path=clips?.[JSON.stringify(['female',phrase])]||(window.TanuloElevenLabsPilot?.voiceMode==='female-only'?clips?.[JSON.stringify(['male',phrase])]:null);return typeof path==='string'&&/^audio\/elevenlabs\/[a-f0-9]{32}\.mp3$/.test(path)?base+path:null;}
  function speak(u){cancel();const token=generation;const path=clipFor(u);const error=e=>{if(token===generation)u.onerror?.(e);};function fallback(){if(token!==generation)return;if(!engine||!window.SpeechSynthesisUtterance){error({error:'unavailable'});return;}const voice=engine.getVoices().find(v=>/^hu(?:[-_]|$)/i.test(v.lang));if(!voice){error({error:'language-unavailable'});return;}const n=new SpeechSynthesisUtterance(u.text);n.lang='hu-HU';n.voice=voice;n.rate=u.rate||.9;n.onstart=e=>{if(token===generation)u.onstart?.(e);};n.onend=e=>{if(token===generation)u.onend?.(e);};n.onerror=error;try{engine.speak(n);}catch(e){error(e);}}
  if(!path){error({error:'approved-recording-unavailable'});return;}const a=new Audio(path);active=a;a.playbackRate=u.rate||1;const fail=()=>{if(token!==generation||active!==a)return;active=null;a.pause();error({error:'approved-recording-load-failed'});};a.onplaying=e=>{if(token===generation)u.onstart?.(e);};a.onended=e=>{if(token===generation){active=null;u.onend?.(e);}};a.onerror=fail;a.play().catch(fail);}
  window.MuhelyAudio={speak,cancel,clipFor};window.addEventListener('pagehide',cancel);engine?.getVoices();
})();
