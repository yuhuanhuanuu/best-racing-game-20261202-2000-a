// Staged frames advance the same simulation used by the race.
import {auto,nearest,step} from './world.js';
export function stage(w,shot){
 if(!shot||shot==='start')return;
 w.screen='play';let captured=false;
 for(let i=0;i<24000&&w.screen==='play';i++){
  let c=w.cars[0],oldSpeed=c.speed;
  if(shot==='action'){
   let n=nearest(w,c.x,c.y),target=w.track[(n.index+7)%w.track.length];
   let angle=Math.atan2(target.y-c.y,target.x-c.x)-c.angle;
   let turn=Math.atan2(Math.sin(angle),Math.cos(angle));
   step(w,{up:c.speed<205,left:turn<-.05,right:turn>.05,drift:true},1/60);
  }else{
   let pace=shot!=='play'||c.lap<2||w.position>=3||c.speed<80;
   auto(w,1/60,false,pace);
  }
  let n=nearest(w,c.x,c.y),rival=Math.min(...w.cars.slice(1).map(r=>Math.hypot(r.x-c.x,r.y-c.y)));
  if(shot==='play'&&w.screen==='play'&&c.lap===2&&w.position===3&&c.speed*.72>100&&c.speed>oldSpeed&&rival<80&&n.distance<48&&n.index>=275){captured=true;break}
  if(shot==='action'&&w.screen==='play'&&n.index>=125&&n.index<=165&&n.distance<45&&c.wasDrift&&c.boost>0&&c.smoke.length>4){captured=true;break}
 }
 if((shot==='play'||shot==='action')&&(!captured||w.screen!=='play'))throw new Error(`Could not stage ${shot} in play`);
}
