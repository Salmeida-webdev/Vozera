// Device speech is optional. Never silently select a voice in another language.
let active=false, generation=0;
export function stopReading(){
 generation++;active=false;
 if('speechSynthesis' in window)window.speechSynthesis.cancel();
}
export function readPortuguese(segments,onState=()=>{}){
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))throw Error('Leitura por voz indisponível neste navegador.');
 let synth=window.speechSynthesis;
 let voice=synth.getVoices().find(v=>/^pt[-_]BR$/i.test(v.lang)&&v.localService);
 if(!voice)throw Error('Instale uma voz local de português do Brasil no dispositivo e tente novamente.');
 stopReading();let run=++generation;active=true;onState(true);
 function speak(i){
  if(!active||generation!==run)return;
  if(i>=segments.length){active=false;onState(false);return}
  let u=new SpeechSynthesisUtterance(segments[i].text);
  u.lang='pt-BR';u.voice=voice;u.rate=1;
  u.pitch=segments[i].speaker==='Cliente'?1.08:1;
  u.onend=()=>speak(i+1);u.onerror=()=>{if(generation===run){active=false;onState(false)}};
  synth.speak(u);
 }
 speak(0);
}
