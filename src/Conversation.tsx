import {useEffect,useRef,useState} from 'react';
import {ChevronRight,Send,X} from 'lucide-react';
import type {Board} from './Scene';

export type Speaker={id:string;role:'host'|'student'};
export type Turn={role:'user'|'assistant';content:string};

const openings:Record<string,string>={
 commons:'Hey, welcome to Westlake! What would you like to see?',
 stadium:'Hey! Are you here for football?',tennis:'Hey there. Do you play?',
 robotics:'Hey! Want to see how the drive base turns?',
 math:'Hi! What are you working on?',science:'Hey! What caught your eye in the lab?',
 english:'Hi there. What are you reading?',office:'Come on in. What’s on your mind?',
 pac:'Hi! Have you seen a show here before?',aquatics:'Hey, welcome to the pool.',
 corridor:'Hey! Looking for a class?',ninth:'Hey there. How’s the visit going?',
 gym:'Hey! What do you like to play?',pe:'Hey! What are you working on today?',wacc:'Welcome in. Have you played here before?',
};

function captionLines(text:string){
 const lines:string[]=[];
 // Keep each sentence together where it fits. Wrap unusually long replies at a word boundary.
 const sentences=text.trim().match(/[\s\S]+?(?:[.!?]+(?=\s|$)|\n+|$)/g)??[text];
 for(const sentence of sentences){
  let line='';
  for(const word of sentence.trim().split(/\s+/)){
   if(line&&line.length+word.length>90){lines.push(line);line='';}
   line=line?line+' '+word:word;
  }
  if(line)lines.push(line);
 }
 return lines;
}
type Props={speaker:Speaker;name:string;lesson:string;history:Turn[];onClose:()=>void;onReply:(question:string,answer:string,board:Board)=>void};
export function Conversation({speaker,name,lesson,history,onClose,onReply}:Props){
 const dialog=useRef<HTMLDialogElement>(null),request=useRef<AbortController|null>(null);
 const [draft,setDraft]=useState(''),[sent,setSent]=useState('');
 const [lines,setLines]=useState(()=>[history.length?'Hey again. Where were we?':speaker.role==='student'?'Hey! How’s it going?':openings[speaker.id]??'Hi! What’s on your mind?']);
 const [index,setIndex]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const more=index+1<lines.length;
 useEffect(()=>{
  const panel=dialog.current!;panel.showModal();
  return ()=>{request.current?.abort();panel.close();};
 },[]);
 useEffect(()=>{
  if(!more)return;
  const timer=window.setTimeout(()=>setIndex(i=>Math.min(i+1,lines.length-1)),Math.max(3000,lines[index].split(/\s+/).length*380+700));
  return ()=>clearTimeout(timer);
 },[lines,index,more]);
 async function send(value:string){
  const question=value.trim();
  if(!question||request.current)return;
  const controller=new AbortController();request.current=controller;
  setDraft('');setSent(question);setLines([]);setIndex(0);setBusy(true);setError('');
  try{
   const response=await fetch('./api/chat.php',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
    body:JSON.stringify({place:speaker.id,role:speaker.role,message:question,history:history.slice(-6)})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error??'Couldn’t send your question.');
   if(typeof data.answer!=='string'||!data.answer.trim())throw new Error('No reply came through. Try again.');
   if(controller.signal.aborted)return;
   onReply(question,data.answer,{note:data.note,points:data.points});
   setLines(captionLines(data.answer));setIndex(0);
  }catch(e){
   if(!controller.signal.aborted){setError(e instanceof Error?e.message:'Couldn’t send your question.');setDraft(old=>old||question);}
  }finally{
   request.current=null;if(!controller.signal.aborted)setBusy(false);
  }
 }
 return <dialog className="conversation" ref={dialog} aria-label={'Conversation with '+name} onCancel={e=>{e.preventDefault();onClose();}}>
  <button className="leave-talk" aria-label="End conversation" onClick={onClose}><X size={17}/></button>
  <div className="subtitles" aria-live="polite" aria-atomic="true">
   <strong>{lines.length?name:'You'}</strong>
   <p>{lines[index]??sent}</p>
  </div>
  {more&&<button className="next-caption" onClick={()=>setIndex(i=>Math.min(i+1,lines.length-1))}>Next <ChevronRight size={14}/></button>}
  {!history.length&&!sent&&<button className="topic" onClick={()=>void send('Can you tell me about '+lesson+'?')}>Ask about {lesson.toLowerCase()}</button>}
  {error&&<p className="chat-error" role="alert">{error}</p>}
  <form onSubmit={e=>{e.preventDefault();void send(draft);}}>
   <input autoFocus aria-label="Your question" placeholder={'Reply to '+name+'…'} maxLength={480} value={draft} onChange={e=>setDraft(e.target.value)}/>
   <button aria-label="Send question" disabled={busy||!draft.trim()}><Send size={17}/></button>
  </form>
 </dialog>;
}
