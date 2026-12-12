import {useState} from 'react';
import {ArrowRight,ExternalLink} from 'lucide-react';
import catalog from '../public/course-catalog.json';
import {StaffCredit} from './StaffCredit';
import places from '../public/places.json';

const departments={english:'English',math:'Math',science:'Science',history:'History & Social Studies',cs:'Computer Science'} as const;
export type CatalogCourse=(typeof catalog)[number];
type Department=keyof typeof departments;
export const catalogRooms={english:'english',math:'math',science:'science',history:'english',cs:'csLab'} as const;
const sourceRoot='https://whs.eanesisd.net/coursecatalog/courses/';

function matchesGrade(course:CatalogCourse,grade:string){
 if(!grade||!course.grade)return true;
 const [first,last=first]=course.grade.split('-').map(Number);
 return Number(grade)>=first&&Number(grade)<=last;
}

export function CourseDirectory({selected,onVisit,onChinese}:{selected?:CatalogCourse;onVisit:(course:CatalogCourse)=>void;onChinese:()=>void}){
 const [search,setSearch]=useState(selected?.code??'');
 const [grade,setGrade]=useState('');
 const [department,setDepartment]=useState('');
 const query=search.trim().toLowerCase();
 const shown=catalog.filter(course=>(!department||department===course.department)&&matchesGrade(course,grade)&&
  (course.title+' '+course.code).toLowerCase().includes(query));
 const chineseTeacher=places.find(place=>place.id==='chinese')?.teacher;
 const showChinese=!department&&!grade&&'chinese'.includes(query);
 return <>
  <div className="course-filters">
   <label>Find a course <input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Course name or code"/></label>
   <label>Subject <select value={department} onChange={e=>setDepartment(e.target.value)}>
    <option value="">All subjects</option>
    {Object.entries(departments).map(([id,label])=><option key={id} value={id}>{label}</option>)}
   </select></label>
   <label>Grade <select value={grade} onChange={e=>setGrade(e.target.value)}>
    <option value="">Grades 9–12</option>
    {[9,10,11,12].map(n=><option key={n} value={n}>{n}</option>)}
   </select></label>
  </div>
  <p className="course-count" aria-live="polite">{shown.length+Number(showChinese)} courses{grade?' · Includes courses with no grade specified in the catalog.':''}</p>
  <div className="course-list">
   {Object.entries(departments).map(([id,label])=>{
    const courses=shown.filter(c=>c.department===id);
    if(!courses.length)return null;
    return <section key={id} aria-label={label}>
     <h3>{label}</h3>
     {courses.map(course=>{
      const teacher=course.teacher??places.find(p=>p.id===course.tour)?.teacher;
      return <article key={course.code}>
       <h4>{course.title}</h4>
       <p className="course-meta">{departments[course.department as Department]} · {course.code} · {course.grade?'Grade '+course.grade.replace('-','–'):'Grade varies by sequence'} · {course.credit} {course.credit==='1'?'credit':'credits'}</p>
       <p>{course.overview}</p>
       {course.prerequisite&&<p className="course-meta">Prerequisite · {course.prerequisite}</p>}
       {teacher&&<StaffCredit credit={teacher}/>}
       <div><a href={sourceRoot+course.source} target="_blank" rel="noreferrer">Official catalog <ExternalLink size={14}/></a>
        <button onClick={()=>onVisit(course)}>{course.tour?'Visit classroom':'Preview classroom'} <ArrowRight size={14}/></button></div>
      </article>;
     })}
    </section>;
   })}
   {showChinese&&<section aria-label="World Languages"><h3>World Languages</h3><article>
    <h4>Chinese</h4><p>Practice beginner Mandarin with simplified characters and tone-marked pinyin.</p>
    {chineseTeacher&&<StaffCredit credit={chineseTeacher}/>}
    <div><a href={'https://whs.eanesisd.net/coursecatalog'} target="_blank" rel="noreferrer">Official catalog <ExternalLink size={14}/></a><button onClick={onChinese}>Visit classroom <ArrowRight size={14}/></button></div>
   </article></section>}
   {!shown.length&&!showChinese&&<p>No courses match these filters.</p>}
  </div>
 </>;
}
