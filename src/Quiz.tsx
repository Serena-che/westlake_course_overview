import {useEffect,useRef,useState} from 'react';
import bank from './quizBank.json';
import {subjects,sharedRoom,courseGroups,courseGroupLabels,type Subject} from './quizStations';

const quizLength=5;
const passingScore=4;
type Attempt={answers:number[];index:number;offset:number};
export function Quiz({subject,onCourse,onClose,onFail}:{onCourse:(s:Subject)=>void;subject:Subject|null;onClose:()=>void;onFail:(s:Subject)=>void}){
 const [attempts,save]=useState<Partial<Record<Subject,Attempt>>>({});
 const dialog=useRef<HTMLDialogElement>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(subject)dialog.current?.showModal();},[subject]);
 const attempt=subject&&attempts[subject]||{answers:[],index:0,offset:0};
 const {answers,index,offset}=attempt;
 useEffect(()=>{if(subject)heading.current?.focus();},[subject,index]);
 if(!subject)return null;
 const classroom=sharedRoom(subject);
 const pool=bank[subject];
 const questions=Array.from({length:quizLength},(_,i)=>pool[(offset+i)%pool.length]);
 const question=questions[index],choice=answers[index];
 const update=(next:Attempt)=>save(old=>({...old,[subject]:next}));
 const missed=questions.filter((q,i)=>answers[i]!==q.correct);
 const failed=!question&&questions.length-missed.length<passingScore;
 const restart=()=>update({answers:[],index:0,offset:(offset+quizLength)%pool.length});
 function leave(){if(failed&&subject){restart();onFail(subject);}onClose();}
 return <dialog ref={dialog} className="quiz" aria-labelledby="quiz-title" onClose={leave}>
  <button className="close" aria-label="Close quiz" onClick={()=>dialog.current?.close()}>×</button>
  {question&&classroom&&<label>{courseGroupLabels[classroom]} <select value={subject} onChange={e=>{const course=courseGroups[classroom].find(id=>id===e.target.value);if(course)onCourse(course);}}>
   {courseGroups[classroom].map(course=><option key={course} value={course}>{subjects[course]}</option>)}
  </select></label>}
  <p>{subjects[subject]} · {question?'Question '+(index+1)+' of '+questions.length:'Results'}</p>
  <h2 id="quiz-title" tabIndex={-1} ref={heading}>{question?question.prompt:'You scored '+(questions.length-missed.length)+' of '+questions.length}</h2>
  {question&&index===0&&<p>Pass with {passingScore} of {quizLength}. Below that, your teacher gives chase!</p>}
  {question?<><div className="quiz-options">{question.options.map((option,i)=>
   <button key={option} disabled={choice!==undefined} onClick={()=>update({offset,index,answers:[...answers,i]})}
    className={choice===undefined?'':i===question.correct?'correct':i===choice?'incorrect':''}>{option}</button>)}</div>
   {choice!==undefined&&<><p role="status"><strong>{choice===question.correct?'Correct. ':'Correct answer: '+question.options[question.correct]+'. '}</strong>{question.why}</p>
    <button className="primary" onClick={()=>update({offset,answers,index:index+1})}>{index+1===questions.length?'See results':'Next question'}</button></>}
  </>:<>{missed.length>0&&<details><summary>Review missed questions ({missed.length})</summary>{missed.map(q=><p key={q.prompt}><strong>{q.prompt}</strong><br/>{q.options[q.correct]}. {q.why}</p>)}</details>}
   {failed?<><p>You get a 3-second head start before your teacher gives chase. If caught, solve three practice problems to return to the tour.</p><button className="primary" onClick={()=>dialog.current?.close()}>Run!</button></>:<button className="primary" onClick={restart}>Try again</button>}</>}
 </dialog>;
}
