// Orthographic projection of a trefoil. Each strand follows a moving normal frame.
function makeKnot(steps=1440,strands=85){
  const {sin,cos,PI,hypot}=Math, tau=2*PI;
  const norm=a=>a.map(v=>v/hypot(...a));
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const data=new Float32Array(steps*strands*9);
  let seed=76241;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  let i=0;
  for(let j=0;j<steps;j++){
    const t=j*tau/steps;
    const P=[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.29*sin(3*t)];
    const D=norm([cos(t)+4*cos(2*t),-sin(t)+4*sin(2*t),-3.87*cos(3*t)]);
    const A=norm(cross(D,[0,0,1])),B=cross(A,D);
    for(let k=0;k<strands;k++){
      const u=tau*k/strands;
      const a=u+2*t+.45*sin(t*3);
      const n=A.map((x,m)=>x*cos(a)+B[m]*sin(a));
      const dust=random()<.045;
      const r=.782+.064*cos(a*3+4*t)+(dust?random()**3*.83:0);
      for(let m=0;m<3;m++) data[i++]=P[m]+n[m]*r;
      for(let m=0;m<3;m++) data[i++]=n[m];
      data[i++]=(.62+.38*cos(u*12))*(dust?.42:1);
      data[i++]=cos(t*3+u);
      data[i++]=sin(t*3+u);
    }
  }
  let pixels;
  return function render(ctx,w,rx,ry,rz,time){
    const c=cos(rx),s=sin(rx),e=cos(ry),f=sin(ry),a=cos(rz),b=sin(rz),co=cos(time),si=sin(time);
    const scale=w/8.65;
    const buf=pixels??=ctx.createImageData(w,w),rgba=buf.data;
    rgba.fill(0);
    const brightness=Math.min(2.4,w*w/750000)*4.3;
    for(let i=0;i<data.length;i+=9){
      const vx=data[i],vy=data[i+1]*c-data[i+2]*s,vz=data[i+1]*s+data[i+2]*c;
      const x=vx*e+vz*f,y=vy,z=vz*e-vx*f;
      const px=w*.5+(x*a-y*b)*scale,py=w*.52+(x*b+y*a)*scale;
      const ix=px|0,iy=py|0;
      if(ix<1||ix>=w-2||iy<1||iy>=w-2)continue;
      const nx=data[i+3],ny=data[i+4],nz=data[i+5];
      const normal=(ny*s+nz*c)*e-nx*f;
      const face=Math.abs(normal);
      const glint=data[i+7]*co+data[i+8]*si;
      const power=(.09+.91*data[i+6])*(.57+.26*z)*(.5+.5*face)*(normal<0?.14:1)*(glint>.97?2.45:1);
      const mix=.5+.5*sin(x*.93+z*.4-y*.57);
      const u=px-ix,v=py-iy;
      const lum=brightness*power;
      const r=(65+48*mix)*lum,g=(208+32*mix)*lum,bl=290*lum;
      let p=(ix+iy*w)*4;
      for(let j=0;j<4;j++){
        const wgt=(j%2?u:1-u)*(j<2?1-v:v);
        rgba[p]+=r*wgt;rgba[p+1]+=g*wgt;rgba[p+2]+=bl*wgt;rgba[p+3]=255;
        p+=j===1?(w-1)*4:4;
      }
    }
    ctx.putImageData(buf,0,0);
  }
}
