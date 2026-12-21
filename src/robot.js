// Original articulated character. Local axes: X right, Y up, Z towards the viewer.
function robotModel(){
  const {sin,cos,PI,abs,pow,sign,atan2,hypot}=Math;
  const sq=(a,b)=>sign(a)*pow(abs(a),b);
  const rotate=(a=0,b=0,c=0)=>{
    const x=cos(a),X=sin(a),y=cos(b),Y=sin(b),z=cos(c),Z=sin(c);
    return [z*y,z*Y*X-Z*x,z*Y*x+Z*X,Z*y,Z*Y*X+z*x,Z*Y*x-z*X,-Y,y*X,y*x];
  };
  const mul=(r,x,y,z)=>[r[0]*x+r[1]*y+r[2]*z,r[3]*x+r[4]*y+r[5]*z,r[6]*x+r[7]*y+r[8]*z];
  function mat(parent,x,y,z,a=0,b=0,c=0){
    const R=rotate(a,b,c),p=[x,y,z];
    if(!parent)return {R,p};
    const M=parent.R;
    return {p:mul(M,x,y,z).map((v,j)=>v+parent.p[j]),R:R.map((_,j)=>{
      const i=3*Math.floor(j/3),k=j%3;
      return M[i]*R[k]+M[i+1]*R[k+3]+M[i+2]*R[k+6];
    })};
  }

  const groups=[];
  function part(){
    const m={verts:[],idx:[]};groups.push(m);return m;
  }
  const core=part(),head=part(),iris=part(),port=part(),starboard=part(),rotor=part();
  const white=0,carbon=1,glass=2,bronze=3,cyan=4,amber=5,titanium=6;

  function form(g,material,pos,size,e=1,rot=[0,0,0],n=24,m=14){
    const base=g.verts.length/7,R=rotate(...rot);
    for(let i=0;i<=m;i++){
      const v=PI*(i/m-.5),cv=cos(v),sv=sin(v);
      for(let j=0;j<=n;j++){
        const u=PI*2*j/n,cu=cos(u),su=sin(u);
        const point=mul(R,size[0]*sq(cv*cu,e),size[1]*sq(sv,e),size[2]*sq(cv*su,e));
        const normal=mul(R,sq(cv*cu,2-e)/size[0],sq(sv,2-e)/size[1],sq(cv*su,2-e)/size[2]);
        const l=hypot(...normal)||1;
        g.verts.push(...point.map((v,k)=>pos[k]+v),...normal.map(v=>v/l),material);
        if(i<m&&j<n){
          const k=base+i*(n+1)+j;
          g.idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2);
        }
      }
    }
  }
  // Geometry of the optical assembly, including recesses, retainer rings and iris.
  function cylinder(g,m,x,y,z,r,depth,axis=0,n=56){
    const R=rotate(axis===1?0:axis===2?PI/2:0,axis===1?PI/2:0,0);
    const base=g.verts.length/7;
    const curve=Math.min(depth*.6,r*.09);
    const rows=[[.0001,-depth,0,-1],[r-curve,-depth,0,-1],[r,-depth+curve,1,0],[r,depth-curve,1,0],[r-curve,depth,0,1],[.0001,depth,0,1]];
    rows.forEach(([radius,d,ns,nz],i)=>{
      for(let j=0;j<=n;j++){
        const a=j*2*PI/n,c=cos(a),s=sin(a);
        const pt=mul(R,c*radius,s*radius,d),normal=mul(R,c*ns,s*ns,nz);
        g.verts.push(x+pt[0],y+pt[1],z+pt[2],...normal,m);
        const k=base+i*(n+1)+j;
        if(i>0&&j<n)g.idx.push(k,k+1,k-n-1,k+1,k-n,k-n-1);
      }
    });
  }
  function ring(g,material,r,t,z,n=88,start=0,end=2*PI){
    const base=g.verts.length/7;
    for(let i=0;i<=n;i++){
      const a=start+(end-start)*i/n,u=cos(a),v=sin(a);
      for(let j=0;j<=10;j++){
        const b=PI*j/5,c=cos(b),s=sin(b);
        g.verts.push((r+c*t)*u,(r+c*t)*v,z+s*t,c*u,c*v,s,material);
        const k=base+i*11+j;
        if(i<n&&j<10)g.idx.push(k,k+1,k+11,k+11,k+1,k+12);
      }
    }
  }
  form(core,carbon,[0,0,-.08],[1.68,1.56,1.42],.9,[],72,42);
  form(core,titanium,[0,.02,-.31],[1.689,1.577,1.254],.87,[],64,40);
  // Upper and lower shells are separated from the gimbal by a shadow gap.
  for(const s of [-1,1]){
    form(core,carbon,[0,s*1.065,-.14],[1.48,.66,1.36],.69,[],60,32);
    form(core,white,[0,s*1.20,-.16],[1.452,.61,1.322],.69,[],60,32);
    form(core,carbon,[0,1.776*s,-.035],[.376,.057,.59],.54,[],22,14);
    for(let j=0;j<6;j++)form(core,titanium,[0,1.83*s,-.4+.135*j],[.24,.018,.026],.6,[],12,8);
    form(core,carbon,[0,s*1.48,1.066],[.472,.099,.063],.52);
    form(core,s>0?amber:cyan,[0,s*1.48,1.126],[.337,.026,.023],.51);
    for(const k of [-1,1]){
      form(core,titanium,[k*.927,s*1.247,1],[.048,.047,.015],1,[0,k*.46,0],14,8);
      form(core,carbon,[k*.64,s*1.47,1.041],[.12,.025,.02],.4,[0,k*.32,0],14,8);
    }
    cylinder(core,carbon,s*1.53,0,-.07,1.172,.22,1);
    cylinder(core,titanium,s*1.646,0,-.07,1.07,.2,1);
    cylinder(core,cyan,s*1.807,0,-.07,.954,.07,1);
    cylinder(core,carbon,s*1.908,0,-.07,.87,.17,1);
    const g=s<0?port:starboard;
    cylinder(g,titanium,0,0,0,.794,.32,1);
    cylinder(g,carbon,s*.28,0,0,.718,.11,1);
    cylinder(g,white,s*.37,0,0,.57,.084,1);
    cylinder(g,titanium,s*.47,0,0,.308,.064,1);
    cylinder(g,carbon,s*.505,0,0,.21,.057,1);
    cylinder(g,cyan,s*.532,0,0,.122,.043,1);
    // Articulated stabilizer pods.
    form(g,carbon,[s*.04,0,-.05],[.394,1.217,.686],.62,[.16,0,-s*.2],36,24);
    form(g,white,[s*.131,.033,.016],[.386,1.077,.635],.51,[.16,0,-s*.2],44,26);
    form(g,carbon,[s*.087,-.02,.629],[.203,.741,.079],.55,[.16,0,-s*.2]);
    for(let j=-2;j<4;j++)form(g,j<0?cyan:titanium,[s*(.083+j*.03),j*.153,.71+j*.025],[.136,.032,.031],.45,[.16,0,-s*.2],14,10);
    for(const k of [-1,1]){
      cylinder(g,carbon,s*(.059+.214*k),k*1.061,.077*k,.35,.077,2,24);
      cylinder(g,k<0?cyan:titanium,s*(.059+.214*k),k*1.154,.077*k,.29,.032,2,28);
      cylinder(g,carbon,s*(.059+.214*k),k*1.214,.077*k,.243,.047,2,24);
    }
  }
  cylinder(head,carbon,0,0,.86,1.393,.326);
  cylinder(head,titanium,0,0,1.15,1.337,.149);
  ring(head,.0,1.222,.093,1.277);
  cylinder(head,carbon,0,0,1.25,1.189,.127);
  ring(head,titanium,1.12,.042,1.378);
  for(let i=0;i<16;i++){
    const a=PI*i/8;
    cylinder(head,carbon,1.223*cos(a),1.223*sin(a),1.371,.046,.017,0,10);
    cylinder(head,titanium,1.223*cos(a),1.223*sin(a),1.386,.027,.014,0,10);
  }
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    ring(iris,i===1||i===5?amber:cyan,1.026,.018,1.388,14,a+.034,a+.75);
  }
  for(let i=0;i<64;i++){
    const a=i*PI/32,large=i%4===0;
    form(iris,large?white:titanium,[.941*cos(a),.941*sin(a),1.386],[large?.053:.027,.012,.014],.57,[0,0,a],8,6);
  }
  cylinder(iris,titanium,0,0,1.416,.846,.075);
  ring(iris,carbon,.79,.048,1.477);
  form(iris,glass,[0,0,1.51],[.744,.744,.442],1,[],72,42);
  ring(iris,cyan,.657,.017,1.724);
  ring(iris,titanium,.558,.029,1.798);
  ring(iris,glass,.459,.018,1.862);
  ring(iris,cyan,.386,.033,1.897);
  cylinder(iris,glass,0,0,1.944,.319,.047);
  ring(iris,cyan,.203,.016,2);
  form(iris,cyan,[0,0,1.996],[.139,.139,.034],1,[],32,18);
  // Short heatsink fins on the rotating collar.
  for(let i=0;i<44;i++){
    const a=i*PI/22;
    form(rotor,carbon,[1.382*cos(a),1.382*sin(a),1.045],[.061,.054,.143],.65,[0,0,a],10,8);
  }
  for(const g of groups){
    if(g.verts.length/7>65535)throw new Error('Mesh index capacity exceeded');
    g.verts=new Float32Array(g.verts);g.idx=new Uint16Array(g.idx);
  }
  function pose({pitch=.19,yaw=-.48,roll=-.075,lift=0,scan=0,turret=0,spin=0}={}){
    const root=mat(null,.08,lift,0,pitch*.68,yaw*.72,roll);
    const camera=mat(root,0,0,0,pitch*.32+scan*.045,yaw*.28+turret,0);
    const gimbal=mat(camera,0,0,scan*.038,0,0,spin);
    return [root,camera,gimbal,mat(root,-2.066,0,-.07,-.24*scan,0,.13*scan),
      mat(root,2.066,0,-.07,-.24*scan,0,-.13*scan),mat(camera,0,0,0,0,0,-spin*.35)];
  }
  return {groups,pose};
}


// Studio lighting shared by the GPU renderer and the offline poster.
function studio(){
  const dim=256, map=new Uint8Array(dim*dim*7*4);
  const clamp=x=>Math.max(0,Math.min(x,1));
  for(let j=0;j<dim;j++)for(let i=0;i<dim;i++){
    const x=i/127.5-1,y=j/127.5-1,z=Math.sqrt(Math.max(0,1-x*x-y*y));
    const key=clamp(-x*.49+y*.72+z*.51);
    const rim=Math.pow(1-z,2.1);
    const soft=Math.exp(-((x+.46)**2*4+(y-.53)**2*26));
    const right=Math.exp(-((x-.83)**2*115+(y-.14)**2*2));
    const sky=Math.exp(-((y-.9)**2*200));
    const glow=Math.exp(-((x+.91)**2*90+(y+.2)**2*1.9));
    const white=key*.73+soft*.36+sky*.54;
    const violet=clamp(.65*x+.1-y*.68);
    const edge=clamp(-y*.76+.1+x*.3);
    const band=Math.exp(-((y-.64-x*.11)**2*145))*clamp(-x+.17);
    const shell=[46+193*white+36*violet,59+190*white+40*violet,76+186*white+45*violet];
    const black=[6+key*15+soft*25,10+key*16+soft*28,15+key*21+soft*35];
    const glass=[2+soft*12+band*62,10+key*17+soft*57+band*104+67*edge*edge,15+key*21+soft*89+band*132+93*edge*edge];
    const accent=[98+95*white,52+62*white,18+32*white];
    const chrome=[14+48*white+band*117,19+52*white+band*134,24+61*white+band*151];
    [shell,black,glass,accent,[116,243,255],[255,145,47],chrome].forEach((col,k)=>{
      const p=((k*dim+j)*dim+i)*4;
      for(let d=0;d<3;d++){
        let v=col[d];
        if(k!==4&&k!==5)v+=rim*[49,67,86][d]+glow*[39,129,160][d]+right*[92,140,188][d];
        map[p+d]=Math.min(255,v);
      }
      map[p+3]=255;
    });
  }
  return map;
}
function makeRobot(canvas){
  const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});
  if(!gl)return null;
  const model=robotModel(),program=gl.createProgram();
  function compile(type,src){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
  }
  compile(gl.VERTEX_SHADER,`
    attribute vec3 position, normal;
    attribute float material;
    uniform mat3 rotation;
    uniform vec3 shift;
    varying mediump vec3 norm;
    varying mediump float slot;
    void main(){
      vec3 pos=position*rotation+shift;
      gl_Position=vec4(pos.xy/3.38,-pos.z/8.,1.);
      norm=normal*rotation;slot=material;
    }`);
  compile(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying mediump vec3 norm;
    varying mediump float slot;
    uniform sampler2D studioMap;
    void main(){
      vec2 uv=normalize(norm).xy*.4975+.5;
      gl_FragColor=texture2D(studioMap,vec2(uv.x,(slot+uv.y)/7.));
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256*7,0,gl.RGBA,gl.UNSIGNED_BYTE,studio());
  const attrs=['position','normal','material'].map(k=>gl.getAttribLocation(program,k));
  const R=gl.getUniformLocation(program,'rotation'),P=gl.getUniformLocation(program,'shift');
  gl.enable(gl.DEPTH_TEST);
  function buf(target,data){
    const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;
  }
  const meshes=model.groups.map(g=>[buf(gl.ARRAY_BUFFER,g.verts),buf(gl.ELEMENT_ARRAY_BUFFER,g.idx),g.idx.length]);
  return values=>{
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    model.pose(values).forEach(({R:r,p},i)=>{
      const [v,f,n]=meshes[i];
      gl.uniformMatrix3fv(R,false,r);gl.uniform3fv(P,p);
      gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f);
      attrs.forEach((a,j)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,j===2?1:3,gl.FLOAT,false,28,j*12)});
      gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);
    });
  };
}
