import {ExternalLink} from 'lucide-react';

type Credit={name:string;title?:string;source:string};

export function StaffCredit({credit}:{credit:Credit}){
 return <span className="teacher-credit">
  <span>{credit.title??'Westlake staff'}</span>
  <a href={credit.source} target="_blank" rel="noreferrer">{credit.name} <ExternalLink size={12} aria-hidden="true"/></a>
 </span>;
}
