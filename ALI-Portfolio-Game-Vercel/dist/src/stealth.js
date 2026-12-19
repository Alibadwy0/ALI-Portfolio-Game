// Pure helpers used by the school level (coordinates are in the floor's X/Z plane).
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rayBox(ox,oz,dx,dz,obstacle,maxDistance=Infinity){
  let lo=0,hi=maxDistance;
  for(const [origin,dir,center,half] of [[ox,dx,obstacle.x,obstacle.w/2],[oz,dz,obstacle.z,obstacle.d/2]]){
    if(Math.abs(dir)<1e-8){if(origin<center-half||origin>center+half)return Infinity;continue;}
    const a=(center-half-origin)/dir,b=(center+half-origin)/dir;
    lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
    if(lo>hi)return Infinity;
  }
  return lo;
}
export function rayLimit(ox,oz,dx,dz,obstacles,limit){
  let closest=limit;
  for(const o of obstacles)closest=Math.min(closest,rayBox(ox,oz,dx,dz,o,closest));
  return closest;
}
export function canSee(guard,target,obstacles,range=6.1,halfAngle=.53){
  const dx=target.x-guard.x,dz=target.z-guard.z,dist=Math.hypot(dx,dz);
  if(dist>range)return false;
  if(dist<.01)return true;
  const nx=dx/dist,nz=dz/dist;
  if(dist>1.0&&nx*guard.dx+nz*guard.dz<Math.cos(halfAngle))return false;
  return rayLimit(guard.x,guard.z,nx,nz,obstacles,dist)>=dist-.03;
}
