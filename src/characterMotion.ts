import * as T from 'three';
import {shoeToe,shoeHeel} from './footwear';

export type Limb={side:number;hip:T.Group;knee:T.Group;ankle:T.Group;shoulder:T.Group;elbow:T.Group};

export function animateCharacter(limbs:Limb[],chest:T.Group,head:T.Group,eyes:T.Group,hips:T.Group,
 phase:number,weight:number,run:number,time:number,conversation:number){
 const wave=Math.cos(phase),idle=1-weight,breath=Math.sin(time*1.65);
 const bounce=(.5-.5*Math.cos(phase*2))*(.026+.029*run);
 hips.position.y=(-.066-.039*run+bounce)*weight;
 hips.position.x=.016*Math.sin(phase)*weight+.004*Math.sin(time*.83)*idle;
 chest.rotation.set(.014*breath*idle+.14*run*weight,-wave*.095*weight,.021*Math.sin(phase)*weight);
 head.rotation.set(-chest.rotation.x*.65+.014*breath+.028*Math.sin(time*3.5)*conversation,
  -chest.rotation.y*.7+.042*Math.sin(time*.92)*idle,.018*Math.sin(time*.71)*idle);
 const blinkTime=time%(3.65+.4*Math.sin(Math.floor(time/17)));
 eyes.scale.y=1-.97*Math.max(0,1-Math.abs(blinkTime-.13)/.105);
 for(const {side,hip,knee,ankle,shoulder,elbow} of limbs){
  // Move the planted ankle backward at walking speed. Lift and recover on the other half-cycle.
  const t=(phase/(2*Math.PI)+(side>0?.5:0))%1;
  const contact=.60-.14*run,swing=T.MathUtils.clamp((t-contact)/(1-contact),0,1);
  const halfStep=.30+.10*run;
  const reach=t<contact?halfStep*(1-2*t/contact):halfStep*(2*T.MathUtils.smootherstep(swing,0,1)-1);
  const lift=Math.sin(swing*Math.PI)*(.105+.115*run);
  const forward=reach*weight;
  const toeOff=t<contact?T.MathUtils.smoothstep(t,contact*.65,contact):1-T.MathUtils.smoothstep(swing,0,.45);
  const heelStrike=t<contact?1-T.MathUtils.smoothstep(t,0,.14):T.MathUtils.smoothstep(swing,.76,1);
  const soleAngle=(.38*toeOff-.18*heelStrike)*weight;
  // Keep the rolling sole in contact with the floor as the heel or toes lift.
  const rollLift=Math.max((shoeToe-.025)*Math.sin(soleAngle),-shoeHeel*Math.sin(soleAngle))-.10*(1-Math.cos(soleAngle));
  const down=.794+hips.position.y-lift*weight-rollLift;
  const upper=.405,lower=.39;
  const length=T.MathUtils.clamp(Math.hypot(forward,down),.15,upper+lower-.0001);
  const hipBend=Math.acos(T.MathUtils.clamp((upper*upper+length*length-lower*lower)/(2*upper*length),-1,1));
  hip.rotation.x=-Math.atan2(forward,down)-hipBend;
  knee.rotation.x=Math.PI-Math.acos(T.MathUtils.clamp((upper*upper+lower*lower-length*length)/(2*upper*lower),-1,1));
  ankle.rotation.x=soleAngle-hip.rotation.x-knee.rotation.x;
  shoulder.rotation.x=side*-wave*(.28+.29*run)*weight-.035;
  shoulder.rotation.z=side*(.035+.015*breath*idle);
  elbow.rotation.x=-.13-(.13+.10*side*wave)*weight-.65*run*weight;
  if(side===1){
   shoulder.rotation.x-=conversation*(.12+.08*Math.sin(time*2.1));
   elbow.rotation.x-=conversation*(.30+.14*Math.sin(time*2.1+.45));
  }
 }
}
