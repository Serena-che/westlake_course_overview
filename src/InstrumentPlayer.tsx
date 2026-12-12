import {useEffect,useRef,useState} from 'react';
import {instruments,type Instrument} from './orchestra';

const semitones=[0,2,4,5,7,9,11,12];
export const tunings={
 Violin:{labels:['G3','D4','A4','E5'],midi:[55,62,69,76]},
 Viola:{labels:['C3','G3','D4','A4'],midi:[48,55,62,69]},
 Cello:{labels:['C2','G2','D3','A3'],midi:[36,43,50,57]},
 'Double Bass':{labels:['E1','A1','D2','G2'],midi:[28,33,38,43]},
};
type BowVoice={source:AudioBufferSourceNode;gain:GainNode};
export function useInstrumentAudio(instrument:Instrument){
 const audio=useRef<AudioContext|null>(null);
 const [error,setError]=useState('');
 const selected=instruments.find(i=>i.name===instrument)!;
 const samples=useRef(new Map<number,Promise<AudioBuffer>>());
 const tuning=instrument==='Harp'?null:tunings[instrument];
 const bow=useRef<{voice:BowVoice|null;pending:boolean;speed:number;lastMove:number;session:number}>({voice:null,pending:false,speed:0,lastMove:0,session:0});
 function getAudio(){
  const ctx=audio.current??(audio.current=new AudioContext());
  if(ctx.state==='suspended')void ctx.resume().catch(()=>setError('Audio is unavailable.'));
  return ctx;
 }
 async function getSample(ctx:AudioContext,midi:number){
  const index=selected.roots.reduce((nearest,root,i)=>Math.abs(root-midi)<Math.abs(selected.roots[nearest]-midi)?i:nearest,0);
  let sample=samples.current.get(index);
  if(!sample){
   sample=fetch(import.meta.env.BASE_URL+'audio/orchestra/'+selected.sample+'-'+index+'.mp3')
    .then(response=>{if(!response.ok)throw new Error('Missing sample');return response.arrayBuffer();})
    .then(bytes=>ctx.decodeAudioData(bytes));
   samples.current.set(index,sample);
   sample.catch(()=>samples.current.delete(index));
  }
  return {buffer:await sample,rate:2**((midi-selected.roots[index])/12)};
 }
 function silence(){
  const state=bow.current;
  state.session++;
  state.pending=false;
  if(state.voice){
   const {source,gain}=state.voice,t=source.context.currentTime;
   gain.gain.cancelScheduledValues(t);
   gain.gain.setTargetAtTime(0,t,.025);
   source.stop(t+.12);
   state.voice=null;
  }
 }
 function shapeStroke({source,gain}:BowVoice,speed:number){
  const t=source.context.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setTargetAtTime(Math.min(.79,.23+speed*.7),t,.025);
  gain.gain.setTargetAtTime(0,t+.12,.045);
 }
 async function stroke(string:number,speed:number){
  if(!tuning)return;
  const state=bow.current;
  state.speed=speed;
  state.lastMove=performance.now();
  if(state.voice){shapeStroke(state.voice,speed);return;}
  if(state.pending)return;
  state.pending=true;
  const session=state.session;
  try{
   const ctx=getAudio();
   const {buffer,rate}=await getSample(ctx,tuning.midi[string]);
   if(audio.current!==ctx||session!==state.session||performance.now()-state.lastMove>200)return;
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=buffer;
   source.playbackRate.value=rate;
   source.loop=true;
   source.loopStart=Math.min(.28,buffer.duration*.24);
   source.loopEnd=Math.min(1.45,buffer.duration*.8);
   gain.gain.value=0;
   source.connect(gain).connect(ctx.destination);
   source.onended=()=>{source.disconnect();gain.disconnect();};
   state.voice={source,gain};
   shapeStroke(state.voice,state.speed);
   source.start();
  }catch{if(audio.current)setError('Audio is unavailable.');}
  finally{if(session===state.session)state.pending=false;}
 }
 async function playNote(midi:number,volume=.82){
  try{
   const ctx=getAudio();
   const {buffer,rate}=await getSample(ctx,midi);
   if(audio.current!==ctx)return;
   const voice=ctx.createBufferSource(),gain=ctx.createGain();
   voice.buffer=buffer;
   voice.playbackRate.value=rate;
   const t=ctx.currentTime,duration=Math.min(buffer.duration/rate,instrument==='Harp'?3:1.24);
   gain.gain.setValueAtTime(volume,t);
   gain.gain.setValueAtTime(volume,t+Math.max(0,duration-.24));
   gain.gain.linearRampToValueAtTime(0,t+duration);
   voice.connect(gain).connect(ctx.destination);
   voice.onended=()=>{voice.disconnect();gain.disconnect();};
   voice.start(t);voice.stop(t+duration);
  }catch{if(audio.current)setError('Audio is unavailable.');}
 }
 useEffect(()=>()=>{const ctx=audio.current;audio.current=null;if(ctx)void ctx.close();},[]);
 return {stroke,silence,error,pluck:(i:number)=>void playNote(36+Math.floor(i/7)*12+semitones[i%7],.28),
  playKey:(i:number)=>void playNote((selected.octave+1)*12+semitones[i])};
}
