(() => {
  const socket = io({ autoConnect: false });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8eb5c3);
  scene.fog = new THREE.FogExp2(0x9bb6b7, 0.0027);
  const camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, 0.1, 900);
  const renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance' });
  renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  document.getElementById('game').appendChild(renderer.domElement);
  const hemi = new THREE.HemisphereLight(0xcde5ee,0x53634b,2.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe2b8,3.0); sun.position.set(-90,130,70); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-130;sun.shadow.camera.right=130;sun.shadow.camera.top=130;sun.shadow.camera.bottom=-130;scene.add(sun);
  const mat=(color,roughness=0.9,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const grass=mat(0x526a43), sand=mat(0xb5a477), concrete=mat(0x68736d), dark=mat(0x293832), olive=mat(0x485b3b), metal=mat(0x4a5550,.55,.65), tentMat=mat(0x7a8061), wood=mat(0x62533d), rock=mat(0x68756e);
  const islandRadius=155;
  function terrainHeight(x,z){const r=Math.hypot(x,z);return Math.max(-1.2, 2+Math.sin(x*.035)*2.2+Math.cos(z*.027)*2.4+Math.sin((x+z)*.06)*1.2 + Math.max(0,1-r/160)*10 - Math.max(0,(r-115)/40)*7);}
  const N=180, verts=[], inds=[], uvs=[];
  for(let iz=0;iz<=N;iz++)for(let ix=0;ix<=N;ix++){const x=(ix/N*2-1)*islandRadius,z=(iz/N*2-1)*islandRadius,r=Math.hypot(x,z);let y=terrainHeight(x,z);if(r>islandRadius*.86)y-=Math.pow((r-islandRadius*.86)/(islandRadius*.14),1.5)*13;verts.push(x,y,z);uvs.push(ix/N*8,iz/N*8);}
  for(let iz=0;iz<N;iz++)for(let ix=0;ix<N;ix++){let a=iz*(N+1)+ix,b=a+1,c=a+N+1,d=c+1;inds.push(a,c,b,b,c,d);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(inds);geo.computeVertexNormals();
  const groundMat=new THREE.MeshStandardMaterial({color:0x647b4c,roughness:1,vertexColors:false});const ground=new THREE.Mesh(geo,groundMat);ground.receiveShadow=true;scene.add(ground);
  const ocean=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),new THREE.MeshStandardMaterial({color:0x24596a,roughness:.32,metalness:.18}));ocean.rotation.x=-Math.PI/2;ocean.position.y=-5;scene.add(ocean);
  // shoreline rock ring
  for(let i=0;i<190;i++){const a=i/190*Math.PI*2,r=151+Math.sin(i*7)*2,x=Math.cos(a)*r,z=Math.sin(a)*r;const m=new THREE.Mesh(new THREE.DodecahedronGeometry(2.5+Math.random()*3,0),rock);m.position.set(x,-1+Math.random()*1.5,z);m.scale.y=.55;m.rotation.set(Math.random(),Math.random(),Math.random());m.castShadow=true;scene.add(m);}
  function box(x,y,z,sx,sy,sz,material,rot=0){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);o.position.set(x,y,z);o.rotation.y=rot;o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;}
  function cylinder(x,y,z,rt,rb,h,material,segments=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;}
  function building(x,z,w,d,h,material=concrete){let y=terrainHeight(x,z);box(x,y+h/2,z,w,h,d,material);box(x,y+h+.12,z,w+.6,.24,d+.6,dark);for(let i=-1;i<=1;i++)box(x+i*w*.28,y+h*.55,z-d/2-.04,w*.12,h*.28,.08,mat(0x263d42,.35));box(x,y+.12,z+d/2+.04,w*.18,.24,.12,dark);}
  // Military base central compound
  building(5,-10,28,20,7,mat(0x727a70));building(-25,-7,17,15,5,mat(0x656f68));building(34,-25,19,15,6,mat(0x626e68));
  // runway and taxi markings
  const runway=box(0,terrainHeight(0,48)+.12,48,19,.25,105,mat(0x3b4645));
  for(let z=2;z<96;z+=12)box(0,terrainHeight(0,z)+.27,z,0.45,.04,5,mat(0xc5c5a5));
  // Heli pad
  const padY=terrainHeight(-55,20)+.2; cylinder(-55,padY,20,13,13,.35,concrete,48); const ring=new THREE.Mesh(new THREE.TorusGeometry(10,.25,8,48),mat(0xe4d8ad));ring.rotation.x=Math.PI/2;ring.position.set(-55,padY+.25,20);scene.add(ring);box(-55,padY+.28,20,1,.08,13,mat(0xe4d8ad));box(-55,padY+.28,20,13,.08,1,mat(0xe4d8ad));
  // watchtowers
  function tower(x,z){let y=terrainHeight(x,z);for(const dx of [-2.5,2.5])for(const dz of [-2.5,2.5])cylinder(x+dx,y+5,z+dz,.18,.25,10,metal,8);box(x,y+10,z,7,.5,7,dark);box(x,y+13,z,6,5,6,olive);box(x,y+16,z,8,.35,8,metal);for(let i=-2;i<=2;i++)box(x+i*1.2,y+12,z-3.1,.75,1.5,.15,dark);}
  tower(-75,-52);tower(72,34);tower(66,-83);
  // tents and supply shelters
  function tent(x,z){let y=terrainHeight(x,z);const g=new THREE.BufferGeometry();const p=[-5,0,-4,5,0,-4,0,4,0,-5,0,4,5,0,4,0,4,0];g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex([0,1,2,3,5,4,0,2,3,1,4,2]);g.computeVertexNormals();const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x777d5d,side:THREE.DoubleSide,roughness:1}));mesh.position.set(x,y,z);mesh.castShadow=true;scene.add(mesh);box(x,y+1,z+4,.2,2,.2,wood);}
  tent(-42,-35);tent(-56,-48);tent(48,10);tent(55,0);
  // crates, barriers, sandbags, fuel tanks
  for(let i=0;i<24;i++){let x=-35+Math.random()*70,z=-50+Math.random()*45,y=terrainHeight(x,z);box(x,y+1,z,2,2,2,i%3?wood:olive,Math.random()*.5);}
  for(let i=0;i<18;i++){let x=-38+i*4.3,z=17,y=terrainHeight(x,z);box(x,y+.55,z,3,.9,1.1,mat(0x8c8a72),Math.sin(i)*.08);}
  for(let i=0;i<5;i++){let x=45+i*4,z=-40,y=terrainHeight(x,z);cylinder(x,y+2,z,1.8,1.8,4,mat(0x555e55),16);cylinder(x,y+4.1,z,.18,.18,.25,metal,12);}
  // forested hills around island
  function tree(x,z,scale=1){let y=terrainHeight(x,z);cylinder(x,y+2*scale,z,.22*scale,.35*scale,4*scale,wood,7);for(let j=0;j<3;j++){let c=new THREE.Mesh(new THREE.ConeGeometry((3.4-j*.65)*scale,4.6*scale,7),j===0?olive:grass);c.position.set(x,y+(4+j*1.9)*scale,z);c.castShadow=true;scene.add(c);}}
  for(let i=0;i<300;i++){let a=Math.random()*Math.PI*2,r=65+Math.random()*65,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z)<145 && !(x>-65&&x<65&&z>-55&&z<55))tree(x,z,.65+Math.random()*.75);}
  // roads around base
  const roadMat=mat(0x515b56);function road(x,z,w,d,rot=0){let y=terrainHeight(x,z)+.08;box(x,y,z,w,.16,d,roadMat,rot);}road(0,-42,8,100,.1);road(-20,5,85,7,.2);road(32,-24,65,6,-.5);road(-55,-15,6,60,0);
  // fence perimeter compound
  for(let i=0;i<50;i++){let x=-58+i*2.4,z=31,y=terrainHeight(x,z);cylinder(x,y+1.2,z,.07,.07,2.4,metal,6);if(i%2===0)box(x,y+1.8,z,.08,.08,.08,mat(0xd1c59a));}for(let z=-38;z<=31;z+=2.4){let y=terrainHeight(59,z);cylinder(59,y+1.2,z,.07,.07,2.4,metal,6);}
  // clouds / distant horizon simple atmosphere
  // player model, stylized realistic tactical silhouette
  function makeSoldier(color=0x4d6041){const group=new THREE.Group();const uniform=mat(color), vest=mat(0x313b32),skin=mat(0xb68c6b),boot=mat(0x202721),helmet=mat(0x343e34);const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.8,5,10),uniform);torso.position.y=1.55;torso.castShadow=true;group.add(torso);const plate=new THREE.Mesh(new THREE.BoxGeometry(.82,.72,.28),vest);plate.position.set(0,1.65,-.35);group.add(plate);const head=new THREE.Mesh(new THREE.SphereGeometry(.28,16,12),skin);head.position.y=2.42;head.castShadow=true;group.add(head);const helm=new THREE.Mesh(new THREE.SphereGeometry(.31,16,10,0,Math.PI*2,0,Math.PI*.58),helmet);helm.position.y=2.53;group.add(helm);const legs=[];for(let s of [-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.62,4,8),uniform);leg.position.set(s*.23,.62,0);group.add(leg);const shoe=new THREE.Mesh(new THREE.BoxGeometry(.32,.18,.48),boot);shoe.position.set(s*.23,.18,-.09);group.add(shoe);legs.push(leg);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.6,4,8),uniform);arm.position.set(s*.58,1.55,-.05);arm.rotation.z=s*.12;group.add(arm);}const gun=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.16,.18,1.05),metal);body.position.z=-.58;gun.add(body);const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.72,8),dark);barrel.rotation.x=Math.PI/2;barrel.position.z=-1.35;gun.add(barrel);gun.position.set(.36,1.65,-.4);group.add(gun);group.userData.legs=legs;return group;}
  const player=makeSoldier();player.position.set(0,terrainHeight(0,12),12);scene.add(player);
  const remotes=new Map();let myId=null, joined=false, yaw=0, pitch=-.12, firing=false, lastMove=0, moveVec=new THREE.Vector3();const keys={};
  const menu=document.getElementById('menu'),notice=document.getElementById('notice');
  function toast(s){const t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}
  document.getElementById('deploy').onclick=()=>{const name=document.getElementById('callsign').value.trim()||'Operator';const room=document.getElementById('room').value.trim()||'ISLAND-01';socket.connect();socket.emit('join',{name,room});joined=true;menu.style.display='none';notice.textContent='CLICK TO LOCK AIM';try{if(window.CrazyGames&&CrazyGames.SDK){CrazyGames.SDK.init().then(()=>CrazyGames.SDK.game.gameplayStart()).catch(()=>{});}}catch(e){}};
  socket.on('welcome',d=>{myId=d.id;d.players.forEach(p=>addRemote(p.id,p));updateCount();toast('LINK ESTABLISHED // '+d.players.length+' OTHER OPERATORS');});
  socket.on('playerJoined',p=>{toast(p.name+' JOINED THE ISLAND');updateCount();});
  socket.on('playerMove',d=>{let r=remotes.get(d.id);if(r){r.target.set(d.x,d.y||0,d.z);r.rot=d.rot;}});
  socket.on('playerLeft',id=>{let r=remotes.get(id);if(r){scene.remove(r.mesh);remotes.delete(id);}updateCount();toast('OPERATOR DISCONNECTED');});
  socket.on('remoteShot',d=>{makeTracer(new THREE.Vector3(d.x,d.y,d.z),new THREE.Vector3(d.tx,d.ty,d.tz),0xffd08a);});
  function addRemote(id,p){if(id===myId)return;const mesh=makeSoldier(0x596b4a);mesh.position.set(p.x||0,terrainHeight(p.x||0,p.z||0),p.z||0);scene.add(mesh);remotes.set(id,{mesh,target:new THREE.Vector3(mesh.position.x,mesh.position.y,mesh.position.z),rot:0});updateCount();}
  function updateCount(){document.getElementById('players').textContent=(1+remotes.size)+' / 2 OPERATORS';}
  const ray=new THREE.Raycaster();
  function makeTracer(a,b,color=0xffd08a){const dist=a.distanceTo(b);const line=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,dist,5),new THREE.MeshBasicMaterial({color}));line.position.copy(a).add(b).multiplyScalar(.5);line.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());scene.add(line);setTimeout(()=>scene.remove(line),90);}
  function fire(){if(!joined)return;const start=player.position.clone().add(new THREE.Vector3(0,1.7,0));const dir=new THREE.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));const end=start.clone().add(dir.multiplyScalar(180));makeTracer(start,end);socket.emit('shot',{x:start.x,y:start.y,z:start.z,tx:end.x,ty:end.y,tz:end.z});}
  addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='ShiftLeft'||e.code==='ShiftRight'){} });addEventListener('keyup',e=>keys[e.code]=false);
  renderer.domElement.addEventListener('click',()=>{if(joined&&!document.pointerLockElement)renderer.domElement.requestPointerLock();});
  addEventListener('mousedown',e=>{if(e.button===0&&joined&&document.pointerLockElement)fire();});
  addEventListener('mousemove',e=>{if(document.pointerLockElement){yaw-=e.movementX*.0022;pitch-=e.movementY*.0018;pitch=Math.max(-.85,Math.min(.45,pitch));}});
  addEventListener('contextmenu',e=>e.preventDefault());
  const clock=new THREE.Clock();
  function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(joined){const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);moveVec.set(-Math.sin(yaw)*forward+Math.cos(yaw)*side,0,-Math.cos(yaw)*forward-Math.sin(yaw)*side);if(moveVec.lengthSq()>0){moveVec.normalize().multiplyScalar((keys.ShiftLeft?12:7)*dt);player.position.add(moveVec);player.rotation.y=yaw;player.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(performance.now()*.012+i*Math.PI)*.55);}else player.userData.legs.forEach(l=>l.rotation.x*=.8);player.position.x=THREE.MathUtils.clamp(player.position.x,-137,137);player.position.z=THREE.MathUtils.clamp(player.position.z,-137,137);player.position.y=terrainHeight(player.position.x,player.position.z);if(performance.now()-lastMove>50){socket.emit('move',{x:player.position.x,y:player.position.y,z:player.position.z,rot:yaw});lastMove=performance.now();}}
    const target=player.position.clone().add(new THREE.Vector3(0,1.7,0));const dist=7.5;const camOffset=new THREE.Vector3(Math.sin(yaw)*dist*Math.cos(pitch),2.8-Math.sin(pitch)*dist,-Math.cos(yaw)*dist*Math.cos(pitch));camera.position.lerp(target.clone().add(camOffset),.16);camera.lookAt(target.clone().add(new THREE.Vector3(-Math.sin(yaw)*2,0,-Math.cos(yaw)*2)));
    remotes.forEach(r=>{r.mesh.position.lerp(r.target,.22);r.mesh.position.y=terrainHeight(r.mesh.position.x,r.mesh.position.z);r.mesh.rotation.y=r.rot;});renderer.render(scene,camera);
  }animate();
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
})();
