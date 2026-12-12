import {useEffect,useRef,useState} from 'react';
import {subjects,type Subject} from './quizStations';

type Card=[prompt:string, answer:string, alternative:string, other:string, hint:string];
const practice:Record<Subject,Card[]>={
 apcsa:[
  ["What does 9 % 4 evaluate to in Java?", "1", "2", "4", "The percent operator returns the remainder."],
  ["How many times does for (int i = 0; i < 4; i++) repeat?", "4", "3", "5", "The starting values are 0, 1, 2 and 3."],
  ["Which method compares the text contents of Java strings?", "equals", "length", "substring", "The equals method checks whether the strings contain the same characters."]],
 apcsp:[
  ["What is binary 11 in decimal?", "3", "2", "11", "The two place values are 2 and 1."],
  ["Which value represents an on/off choice?", "Boolean", "Text paragraph", "Image", "A Boolean has two values, true and false."],
  ["Why break a long problem into smaller tasks?", "Each smaller task is easier to understand and test", "It eliminates all inputs", "It changes the goal automatically", "This process is called decomposition."]],
 cs2:[
  ["A stack receives A and then B. What does pop remove first?", "B", "A", "Both", "A stack removes the most recently added item first."],
  ["Which structure naturally represents folders within folders?", "Tree", "Scalar", "Boolean", "A tree represents parent and child relationships."],
  ["Which data structure is designed to keep unique values?", "Set", "Queue", "Stack", "Adding the same value twice does not add a second entry to a set."]],
 cs3:[
  ["Which test checks that two separately built modules exchange data correctly?", "Integration test", "Spelling check", "Color comparison", "Integration tests cover how components work together."],
  ["Which operation creates a new row in a SQL table?", "INSERT", "SELECT", "ORDER BY", "INSERT adds new data to a table."],
  ["Which game state value should determine whether a level has ended?", "A flag or rule based on the level objective", "The number of pixels in the window", "The screen brightness", "Game rules should define the conditions for ending a level."]],
 csStudy:[
  ["What is a useful acceptance criterion for a search project?", "Entering a title displays records with that title", "The app is good", "The logo is noticeable", "A clear criterion describes behavior that someone can test."],
  ["Why save project changes in version control?", "To track revisions and recover earlier work", "To replace all documentation", "To avoid ever reviewing changes", "Version control stores a history of changes."],
  ["What makes feedback useful during a prototype review?", "It identifies a specific task the user could not complete", "It only names the project", "It repeats the title screen", "Specific feedback points to a problem the next iteration can address."]],
 apCyber:[
  ["Which property concerns preventing unauthorized changes to data?", "Integrity", "Availability", "Compression", "Integrity means data stays accurate and changes only through authorized actions."],
  ["Which pair uses two different authentication factors?", "A password and a security key", "Two passwords", "Two PINs", "A password is something you know and a security key is something you have."],
  ["Which practice checks that a backup is usable?", "Perform a test restore", "Rename the backup folder", "Delete every earlier backup", "A restore test shows whether the copy can actually be recovered."]],
 math:[
  ['A line rises 12 units over a run of 4. What is its slope?','3','8','48','Slope is rise divided by run.'],
  ['Solve 5x + 3 = 38.','7','8','6','Subtract 3 from both sides, then divide by 5.'],
  ['A bike rental costs $4 plus $2 per hour. What does a 6-hour rental cost?','$16','$12','$24','Add the fixed fee to six hourly charges.']],
 algebra2:[
  ['Solve 2ˣ = 32.','5','4','16','Write 32 as a product of factors of 2.'],
  ['What is the vertex of y = (x − 4)² + 1?','(4, 1)','(−4, 1)','(4, −1)','Find the x-value that makes the squared term zero.'],
  ['Factor x² + 7x + 10.','(x + 2)(x + 5)','(x − 2)(x − 5)','(x + 1)(x + 10)','Find two numbers with sum 7 and product 10.']],
 geometry:[
  ['A right triangle has legs 6 and 8. Find its hypotenuse.','10','14','12','Add the squares of the legs and take the square root.'],
  ['A circle has radius 7 cm. What is its circumference?','14π cm','49π cm','7π cm','Multiply the diameter by π.'],
  ['Similar triangles have a side-length ratio of 2 to 5. A smaller side measures 6 m. How long is its corresponding larger side?','15 m','10 m','12 m','Multiply the smaller length by 5/2.']],
 precalculus:[
  ['Convert 225° to radians.','5π/4','3π/4','4π/5','Multiply the degrees by π/180.'],
  ['What is the period of sin(3x) in radians?','2π/3','3π','6π','Divide the standard sine period by the absolute coefficient of x.'],
  ['If f(x) = 2x and g(x) = x² − 1, find g(f(3)).','35','16','11','Apply f to 3 first, then square that result and subtract 1.']],
 science:[
  ['A cell needs to build an enzyme. Which structure assembles its amino acids?','Ribosome','Vacuole','Cell wall','An enzyme is usually a protein. Think about where proteins are made.'],
  ['A plant cell loses water and becomes limp. Which pressure dropped?','Turgor pressure','Air pressure outside the leaf','Atmospheric pressure above the soil','Water in the vacuole helps press the cell against its wall.'],
  ['In a Tt × tt cross, what proportion of offspring is expected to be tt?','One half','One quarter','All','The first parent can contribute T or t. The second always contributes t.']],
 chinese:[
  ['A classmate asks 你叫什么名字？(Nǐ jiào shénme míngzi?). Which answer gives your name?','我叫安娜。(Wǒ jiào Ānnà.)','我很好。(Wǒ hěn hǎo.)','我十六岁。(Wǒ shíliù suì.)','名字 (míngzi) means name. Use 我叫 (wǒ jiào) to introduce yourself.'],
  ['You order 三杯茶 (sān bēi chá). How many cups of tea did you order?','Three','Two','Four','Count up: 一 (yī), 二 (èr), 三 (sān).'],
  ['Your friend asks 你去哪儿？(Nǐ qù nǎr?). What kind of answer fits?','A destination','A time of day','A person’s age','去 (qù) means to go. 哪儿 (nǎr) asks where.']],
 humanGeography:[
  ['A town has 15,000 residents on 50 km² of land. Find its population density.','300 residents per km²','750 residents per km²','30 residents per km²','Divide residents by square kilometers of land.'],
  ['Someone moves to join family already living abroad. What term describes later migrants following those earlier connections?','Chain migration','Seasonal circulation','Daily commuting','Think about how one move creates a connection for the next person.'],
  ['Which map best reveals differences in unemployment rates within a city?','A map shaded by neighborhood unemployment rate','A map with a single citywide average','A map of neighborhood land areas','To see variation inside the city, compare rates across smaller areas.']],
 english:[
  ['“Nico checked the empty mailbox for the third time.” Which inference has the best support?','He is expecting something','He lost his keys','He delivers mail','Look for an inference supported by the repeated action.'],
  ['“The old clock scolded us with every tick.” Which device gives the clock a voice?','Personification','Simile','Alliteration','Scolding is a human action.'],
  ['Choose the revision that fixes the comma splice in “Rain fell, practice continued.”','Rain fell, but practice continued.','Rain, fell practice continued.','Rain fell practice, continued.','Join two independent clauses with a conjunction or suitable punctuation.']],
 robotics:[
  ['A 10-tooth driver turns a 40-tooth gear. How many driver rotations turn the larger gear once?','4','3','40','Divide the driven gear’s tooth count by the driver’s.'],
  ['A robot turns left when asked to go straight. What would be useful to compare first?','Left and right wheel speeds','The name of the program','The chassis color','A difference in wheel speeds can change a differential-drive robot’s direction.'],
  ['Which design uses feedback to approach a target?','Read distance and adjust speed repeatedly','Drive for exactly three seconds','Use a fixed motor power and ignore readings','Feedback uses measurements to update commands.']],
 design:[
  ['A model door is 4 cm wide at 1:20 scale. How wide is the real door?','80 cm','20 cm','5 cm','Multiply the model measurement by the scale factor.'],
  ['Which requirement can you test with a stopwatch?','Setup takes under 30 seconds','Setup feels elegant','The design looks friendly','A stopwatch tests a numerical time limit.'],
  ['Two handle shapes are being compared. What should stay the same?','The task users perform','The shape of both handles','Every user’s preference','Keep the test task consistent while changing the design variable.']],
 pe:[
  ['An open passing lane disappears. What can the receiver do?','Move to create a new passing angle','Stand behind the defender','Crowd the passer','Spacing gives the passer another line to the receiver.'],
  ['Five laps take ten minutes. What is the average lap time?','2 minutes','5 minutes','50 minutes','Divide total time by the number of laps.'],
  ['Increasing practice from two sessions to three per week changes what?','Frequency','Duration per session','Court dimensions','Frequency measures how often an activity happens.']],
 pac:[
  ['An actor faces the audience and moves to their own right. Which direction is that?','Stage right','Stage left','Upstage','Stage directions are relative to a performer facing the audience.'],
  ['A designer wants a less echoing space. Which addition would help?','Heavy fabric drapes','Polished stone panels','More flat glass','Soft porous surfaces absorb some reflected sound.'],
  ['An actor crosses to the window on a line of dialogue. What should record this movement?','Blocking notes','A seating chart','A ticket receipt','Blocking records performers’ planned positions and movements.']],
};
export function Practice({subject,onDone}:{subject:Subject;onDone:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),[index,next]=useState(0),[choice,choose]=useState<string|null>(null);
 useEffect(()=>{dialog.current?.showModal();},[]);
 const [prompt,answer,b,c,hint]=practice[subject][index],correct=choice===answer;
 const options=[answer,b,c];options.push(...options.splice(0,(index+1)%3));
 return <dialog ref={dialog} className="quiz" aria-labelledby="practice-title" onCancel={e=>e.preventDefault()}>
  <p>Caught! · {subjects[subject]} practice · {index+1} of 3</p>
  <h2 id="practice-title">{prompt}</h2>
  <div className="quiz-options">{options.map(option=><button key={option} disabled={correct} onClick={()=>choose(option)}>{option}</button>)}</div>
  {choice&&<p role="status">{correct?'Correct!':hint+' Try again.'}</p>}
  {correct&&<button className="primary" autoFocus onClick={()=>{if(index===2)onDone();else{next(index+1);choose(null);}}}>{index===2?'Return to tour':'Next problem'}</button>}
 </dialog>;
}
