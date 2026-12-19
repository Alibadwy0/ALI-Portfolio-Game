// Pure rules for the court: a repeating power meter and five attempts.
export const SHOTS=5, GOAL=3, GREEN_MIN=.57, GREEN_MAX=.83, PERIOD=2.15;
export function powerAt(seconds){
 const phase=((seconds%PERIOD+PERIOD)%PERIOD)/PERIOD;
 return 1-Math.abs(phase*2-1);
}
export function isPerfect(power){return power>=GREEN_MIN&&power<=GREEN_MAX;}
export function evaluateShot(power){return isPerfect(power)?'made':power<GREEN_MIN?'short':'long';}
export function shotPoint(start,end,arc,t){
 t=Math.max(0,Math.min(1,t));
 return [start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t+4*arc*t*(1-t),start[2]+(end[2]-start[2])*t];
}
export function resultFor(makes,shots){return shots<SHOTS?'playing':makes>=GOAL?'won':'retry';}
