import {Component,useEffect,useMemo,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowRight,BookOpen,Camera,Compass,ExternalLink,Footprints,Info,LocateFixed,Mouse,Plane,X} from 'lucide-react';
import places from '../public/places.json';
import Scene,{quickVisit} from './Scene';
import type {Action,Board,Chaser,Jump} from './Scene';
import {landmarks} from './campus';
import {Conversation} from './Conversation';
import type {Speaker,Turn} from './Conversation';
import {tunings} from './InstrumentPlayer';
import type {Instrument} from './orchestra';
import {StaffCredit} from './StaffCredit';
import {Practice} from './Practice';
import {CourseDirectory,catalogRooms,type CatalogCourse} from './CourseDirectory';
import {Quiz} from './Quiz';
import {courseGroups,isCourseClassroom,sharedRoom,type Subject} from './quizStations';
import './style.css';

const initialNotes:Record<string,string>={
 apcsa:'Trace Java code one step at a time. for (int i = 0; i < 4; i++) visits 0, 1, 2, 3.',
 apcsp:'Data and algorithms. In binary, the place values in 1010 are 8, 4, 2 and 1. Adding the marked values gives 10.',
 cs2:'Stacks remove the newest item first. Queues remove the oldest item first.',
 cs3:'Keep game state and rendering separate so you can test the rules without drawing the screen.',
 csStudy:'Define a small prototype, test it with a user, and revise one feature at a time.',
 apCyber:'Protect data and systems by giving each account only the permissions its work requires.',

 math:'y = 2x + 1. A step of 1 to the right raises y by 2.',
 algebra2:'Factor x² − 7x + 12. Which two numbers multiply to 12 and add to −7?',
 geometry:'Similar figures with side lengths in a ratio of 2 to 3 have areas in a ratio of 4 to 9.',
 precalculus:'On the unit circle, the point at angle θ has coordinates (cos θ, sin θ).',
 science:'Chloroplasts capture light energy. The cell wall supports the plant cell.',
 chinese:'你好！(Nǐ hǎo!) Hello!  我叫… (Wǒ jiào…) My name is…',
 humanGeography:'Two regions can have the same population but different densities. Divide residents by land area to compare them.',
 english:'“She folded the letter twice before opening it.” What detail suggests hesitation?',
 office:'Start with a subject you enjoy and explore its course description.',
 ninth:'Explore the Algebra I, Biology I and English I classrooms from the tour corridor.',
};
const mathPoints=[[-2,-3],[-1,-1],[0,1],[1,3],[2,5]];
const sources=[
 ['Westlake tennis court photograph','https://playtennis.usta.com/westlakehighschool'],
 ['BEC Austin · Community center courts and turf','https://becaustin.com/project/church-civic/westlake-athletic-and-community-center/'],
 ['Colorado Time Systems · Aquatics photographs','https://coloradotime.com/project-gallery/eanes-isd-westlake-high-school'],
 ['Eanes Bond · Learning spaces','https://eanesbond.weebly.com/home/category/westlake-hs'],
 ['WHS Technical Entertainment Crew','https://www.whstec.com/facility'],
 ['Westlake Nation facilities','https://www.westlakenation.com/info/facilities'],
 ['Chaparral Stadium','https://www.westlakenation.com/info/facilities/stadium'],
 ['Eanes ISD campus photos','https://resources.finalsite.net/images/v1664229282/eanesisdnet/ealpvzzo78aktnnags3s/GuideforProspectiveEmployees.pdf#page=4'],
 ['Guerra Engineering · Ninth Grade Center','https://guerra.com/guerraprojects/westlake-high-school-9th-grade-center-austin-texas/'],
 ['Eanes ISD · Aquatics Center features','https://www.eanesisd.net/aquatics/about'],
 ['Dunaway · Aquatics, robotics and wrestling','https://dunaway.com/project/westlake-high-school-extracurricular-facilities/'],
];
class SceneBoundary extends Component<{children:ReactNode},{error:boolean}>{
 state={error:false};
 static getDerivedStateFromError(){return {error:true};}
 render(){return this.state.error?<p className="fallback">The 3D scene could not load. Check that WebGL 2 is enabled, then reload.</p>:this.props.children;}
}

function App(){
 const [location,setLocation]=useState(()=>({...quickVisit('commons'),serial:0}));
 const [zone,setZone]=useState('Westbank Drive');
 const [action,setAction]=useState<Action|null>(null);
 const [locked,setLocked]=useState(false);
 const [started,setStarted]=useState(false);
 const [flying,setFlying]=useState(false);
 const [thirdPerson,setThirdPerson]=useState(false);
 const [panel,setPanel]=useState<'places'|'courses'|'about'>('places');
 const directory=useRef<HTMLDialogElement>(null);
 const world=useRef<HTMLDivElement>(null);
 const [chase,setChase]=useState<{subject:Subject;teacher:Chaser}|null>(null);
 const [instrument,setInstrument]=useState<Instrument|null>(null);
 const [bowString,setBowString]=useState(1);
 const [instrumentError,setInstrumentError]=useState('');
 const [practice,setPractice]=useState<Subject|null>(null);
 const [courses,setCourses]=useState<Record<keyof typeof courseGroups,Subject>>({math:'math',english:'english',csLab:'apcsa'});
 function selectCourse(id:Subject){const classroom=sharedRoom(id);if(classroom)setCourses(old=>({...old,[classroom]:id}));}
 const [preview,setPreview]=useState<CatalogCourse|null>(null);
 const [directorySelection,setDirectorySelection]=useState<CatalogCourse>();
 const [quiz,setQuiz]=useState<Subject|null>(null);
 const [npc,setNpc]=useState<(Speaker&{name:string})|null>(null);
 const [logs,setLogs]=useState<Record<string,Turn[]>>({});
 const [boards,setBoards]=useState<Record<string,Board>>({});
 const room=location.room??'';
 const boardId=preview?.code??(isCourseClassroom(room)?courses[room]:room);
 const board=useMemo(()=>boards[boardId]??{note:preview?.overview??initialNotes[boardId]??'',points:boardId==='math'?mathPoints:[]},[boards,boardId,preview]);
 const staff=preview?preview.teacher:places.find(place=>place.id===boardId)?.teacher;
 const person=places.find(p=>p.id===(npc?.id===preview?.code?room:npc?.id));
 const key=npc?npc.id+'/'+npc.role:null;
 const release=()=>{if(document.pointerLockElement)document.exitPointerLock();};
 useEffect(()=>{
  const menu=(event:KeyboardEvent)=>{
   if(event.repeat||event.metaKey||event.ctrlKey||event.altKey||document.querySelector('dialog[open]'))return;
   if(instrument){if(event.code==='Escape'||event.code==='KeyE'){event.preventDefault();setInstrument(null);}return;}
   if(event.code==='KeyF'&&started){event.preventDefault();setFlying(active=>!active);return;}
   if(event.code==='KeyV'&&started){event.preventDefault();setThirdPerson(active=>!active);return;}
   if(event.code!=='KeyM')return;
   release();setPanel('places');directory.current?.showModal();
  };
  window.addEventListener('keydown',menu);
  return ()=>window.removeEventListener('keydown',menu);
 },[started,instrument]);

 function jump(next:Jump){
  setFlying(false);setNpc(null);setAction(null);setInstrument(null);setPreview(null);
  setLocation(old=>({...next,serial:old.serial+1}));
 }
 function visit(id:string){
  directory.current?.close();setStarted(true);const classroom=sharedRoom(id);
  if(classroom){const course=courseGroups[classroom].find(course=>course===id);if(course)selectCourse(course);}
  jump(quickVisit(classroom??id));
 }
 function visitCourse(course:CatalogCourse){
  if(course.tour){visit(course.tour);return;}
  directory.current?.close();
  setStarted(true);
  jump(quickVisit(catalogRooms[course.department as keyof typeof catalogRooms]));
  setPreview(course);
 }
 function openPanel(next:typeof panel,course?:CatalogCourse){
  release();setDirectorySelection(course);setPanel(next);directory.current?.showModal();
 }
 function talk(id:string,role:Speaker['role'],name:string){
  release();setNpc({id:preview?.code??(isCourseClassroom(id)?courses[id]:id),role,name});
 }
 function enterTour(){
  setStarted(true);
  const canvas=world.current?.querySelector('canvas');
  try{void canvas?.requestPointerLock?.()?.catch(()=>undefined);}catch{/* The canvas also supports drag look. */}
 }
 function remember(question:string,answer:string,update:Board){
  if(!key||!npc)return;
  setLogs(old=>({...old,[key]:[...(old[key]??[]),{role:'user',content:question},{role:'assistant',content:answer}]}));
  if(npc.role==='host'&&(update.note||update.points?.length))setBoards(old=>({...old,[npc.id]:update}));
 }
 function startChase(subject:Subject,guideId:string,name?:string){
  const guide=places.find(place=>place.id===guideId);
  setChase({subject,teacher:{guideId,name:name??guide?.host??'Your teacher'}});
 }
 function touchMove(e:React.PointerEvent<HTMLButtonElement>,code:string,pressed:boolean){
  if(pressed)e.currentTarget.setPointerCapture(e.pointerId);
  window.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code}));
 }
 return (
  <main className="experience">
   <div ref={world} className="world" aria-label={thirdPerson?'Third-person campus tour':'First-person campus tour'}>
    <SceneBoundary><Scene {...location} started={started} flying={flying} thirdPerson={thirdPerson} speaker={npc?(npc.id===preview?.code?room:sharedRoom(npc.id)??npc.id)+'/'+npc.role:null} board={board} course={boardId} staffName={staff?.name} coursePreview={preview?.title} lesson={preview?.title??places.find(p=>p.id===boardId)?.lesson} onRoom={jump} heldInstrument={instrument} bowString={bowString} onInstrumentAudioError={setInstrumentError} onInstrument={name=>{if(chase)return;release();setBowString(1);setInstrumentError('');setInstrument(name);}} chaser={chase?.teacher??null} onCatch={()=>{if(chase){release();setPractice(chase.subject);setChase(null);}}} onQuiz={subject=>{if(!chase){if(preview){openPanel('courses',preview);return;}release();setQuiz(isCourseClassroom(room)?courses[room]:subject);}}} onTalk={talk} onAction={setAction} onPlace={setZone} onLock={active=>{setLocked(active);if(active)setStarted(true)}}/></SceneBoundary>
   </div>
   <header className="toolbar">
    <div className="brand"><span className="crest">W</span><div><strong>Courses Overview</strong><span>Westlake High School</span></div></div>
    <nav aria-label="Tour tools">
     {started&&<button aria-label="Flight mode" aria-pressed={flying} aria-keyshortcuts="F" title="Toggle flight (F)" onClick={()=>setFlying(active=>!active)}><Plane size={17}/><span>{flying?'Land':'Fly'}</span></button>}
     {started&&<button aria-label="Third-person view" aria-pressed={thirdPerson} aria-keyshortcuts="V" title="Toggle third-person view (V)" onClick={()=>setThirdPerson(active=>!active)}><Camera size={17}/><span>Third person</span></button>}
     <button onClick={()=>openPanel('places')}><Compass size={17}/> <span>Places</span></button>
     <button onClick={()=>openPanel('courses')}><BookOpen size={17}/> <span>Courses</span></button>
     <button aria-label="About this tour" onClick={()=>openPanel('about')}><Info size={17}/></button>
    </nav>
   </header>
   {!started&&<section className="welcome">
    <p className="address">4100 WESTBANK DRIVE · AUSTIN, TX</p>
    <h1>Courses Overview</h1>
    <p>Walk the campus and visit the performing arts center and stadium. Click or tap a door to enter or a character to talk.</p>
    <button className="primary" onClick={enterTour}><Footprints size={18}/> Start walking <ArrowRight size={17}/></button>
   </section>}
   {started&&!npc&&!instrument&&<span aria-hidden="true" className="reticle"/>}
   {started&&!npc&&!instrument&&action&&<button className="interaction" onClick={action.run}><kbd>E</kbd> {action.label}</button>}
   {started&&!npc&&!instrument&&<div className="zone"><LocateFixed size={19}/><div><small>{location.room?'INDOORS':'ON CAMPUS'}</small><strong>{zone}</strong>{staff&&<StaffCredit credit={staff}/>}</div></div>}
   {started&&!npc&&!instrument&&<div className="controls">
    <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</span>
    <span><Mouse size={16}/> {locked?'Look':'Click to look'}</span>
    <span><kbd>Space</kbd> {flying?'Rise':'Jump'}</span>{flying&&<span><kbd>Q</kbd> Descend</span>}<span><kbd>Shift</kbd> {flying?'Boost':'Run'}</span><span><kbd>M</kbd> Places</span>
    {locked&&<span><kbd>Esc</kbd> Release mouse</span>}
   </div>}
   {started&&!npc&&!instrument&&<div className="touch-controls" aria-label="Touch movement">
    {[['KeyW','↑','Forward'],['KeyA','←','Left'],['KeyS','↓','Back'],['KeyD','→','Right']].map(([code,label,aria])=>
     <button key={code} aria-label={aria} onPointerDown={e=>touchMove(e,code,true)} onLostPointerCapture={e=>touchMove(e,code,false)}>{label}</button>
    )}
    {flying?['Rise','Descend'].map((label,i)=><button key={label} className="jump-button" onPointerDown={e=>touchMove(e,i?'KeyQ':'Space',true)} onLostPointerCapture={e=>touchMove(e,i?'KeyQ':'Space',false)}>{label}</button>):<button className="jump-button" onClick={()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))}>Jump</button>}
   </div>}
   <dialog ref={directory} aria-labelledby="panel-title">
    <button className="close" aria-label="Close" onClick={()=>directory.current?.close()}><X size={20}/></button>
    <h2 id="panel-title">{panel==='places'?'Campus places':panel==='courses'?'Course guide':'About the tour'}</h2>
    {panel==='places'&&<>
     <p>Walk between locations or jump directly to a stop.</p>
     <div className="place-list">{landmarks.map(site=><button key={site.id} onClick={()=>visit(site.id)}>{site.label}<ArrowRight size={16}/></button>)}<button onClick={()=>visit('commonsBalcony')}>Commons balcony<ArrowRight size={16}/></button>{['orchestra','band','choir','csLab'].map(id=><button key={id} onClick={()=>visit(id)}>{places.find(place=>place.id===id)?.name}<ArrowRight size={16}/></button>)}</div>
    </>}
    {panel==='courses'&&<CourseDirectory key={directorySelection?.code??'all'} selected={directorySelection} onVisit={visitCourse} onChinese={()=>visit('chinese')}/>}
    {panel==='about'&&<>
     <p>The annotated campus map and satellite view inform the entrance frontages, street curves, parking areas and tree cover. Public photographs inform the PAC auditorium, stadium and other venues. Guerra Engineering documents a three-story Ninth Grade Center with a library and black box theater. Hallway layouts, furnishings and gardens are artistic reconstructions. Classrooms and course listings credit Westlake staff using the school directory and published course pages. Staff names appear above matching virtual guides. Some guide models use public portraits as reference. Dialogue and flying chases use fictional characters.</p>
     <p><a href="https://whs.eanesisd.net/directory" target="_blank" rel="noreferrer">Westlake staff directory <ExternalLink size={14}/></a></p>
   <ul className="sources">{sources.map(([title,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{title} <ExternalLink size={13}/></a></li>)}</ul>
    </>}
   </dialog>
   {chase&&<div className="chase-alert" role="status">The virtual guide, {chase.teacher.name}, is flying after you!</div>}
   {instrument&&<section className="instrument-hud" aria-label={instrument+' controls'}>
    <span>{instrument==='Harp'?'Click or sweep across the strings':'Drag the bow to play'}</span>
    {instrument!=='Harp'&&<div className="bow-strings" aria-label="Open strings" role="group">
     {tunings[instrument].labels.map((note,i)=><button key={note} aria-pressed={i===bowString} onClick={()=>setBowString(i)}>{note}</button>)}
    </div>}
    <button onClick={()=>setInstrument(null)}><kbd>Esc</kbd> Put instrument back</button>
    {instrumentError&&<span role="status">{instrumentError}</span>}
   </section>}
   {practice&&<Practice subject={practice} onDone={()=>setPractice(null)}/>}
   <Quiz subject={quiz} onCourse={course=>{selectCourse(course);setQuiz(course);}} onFail={subject=>startChase(subject,room,staff?.name)} onClose={()=>setQuiz(null)}/>
   {npc&&person&&key&&<Conversation key={key} speaker={npc} name={npc.name}
    lesson={preview?.title??person.lesson} history={logs[key]??[]} onReply={remember} onClose={()=>setNpc(null)}/>}
  </main>
 );
}
createRoot(document.getElementById('root')!).render(<App/>);
