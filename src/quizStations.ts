export const subjects={math:'Algebra I',algebra2:'Algebra II',geometry:'Geometry',precalculus:'Precalculus',science:'Biology I',english:'English I',humanGeography:'Human Geography',chinese:'Chinese',robotics:'Robotics',pe:'Physical Education',pac:'Theatre Arts',design:'Design Lab',apcsa:'AP Computer Science A',apcsp:'AP Computer Science Principles',cs2:'Computer Science II',cs3:'Computer Science III',csStudy:'Computer Science Independent Study',apCyber:'AP Cybersecurity'};
export type Subject=keyof typeof subjects;
export const courseGroups={
 math:['math','algebra2','geometry','precalculus'],
 english:['english','humanGeography','chinese'],
 csLab:['apcsa','apcsp','cs2','cs3','csStudy','apCyber'],
} as const satisfies Record<string,readonly Subject[]>;
export const courseGroupLabels={math:'Math course',english:'Humanities course',csLab:'Computer science course'} as const;
type CourseClassroom=keyof typeof courseGroups;
export function isCourseClassroom(room:string):room is CourseClassroom{
 return Object.hasOwn(courseGroups,room);
}
export function sharedRoom(course:string){
 return (Object.keys(courseGroups) as CourseClassroom[]).find(room=>courseGroups[room].some(id=>id===course));
}
type Station={subject:Subject;x:number;y:number;z:number;cart?:boolean};
export const stations:Record<string,Station>={
 corridor:{subject:'design',x:-3,y:.824,z:-19.15},
 ninth:{subject:'pac',x:4.8,y:8.94,z:-17.4,cart:true},
 math:{subject:'math',x:0,y:1.05,z:1.3},
 science:{subject:'science',x:0,y:1.05,z:1.3},
 english:{subject:'english',x:0,y:1.05,z:1.3},
 csLab:{subject:'apcsa',x:0,y:1.05,z:1.3},
 robotics:{subject:'robotics',x:-3,y:.824,z:1.85},
 pe:{subject:'pe',x:2,y:.94,z:5,cart:true},
 gym:{subject:'pe',x:2,y:.94,z:5,cart:true},
 wacc:{subject:'pe',x:-13,y:.94,z:18,cart:true},
 aquatics:{subject:'pe',x:-11,y:.94,z:10,cart:true},
 pac:{subject:'pac',x:5.7,y:3.09,z:15.3,cart:true},
};
