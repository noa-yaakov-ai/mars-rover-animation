import {createTimeline} from './anime-4.2.2.js';
const root=document.documentElement, media=matchMedia('(prefers-reduced-motion: reduce)');
const buttons=[...document.querySelectorAll('[data-action]')], tabs=[...document.querySelectorAll('[data-choice]')], panels=[...document.querySelectorAll('[data-mode]')];
const status=document.querySelector('[data-status]'), statusLabels=JSON.parse(document.querySelector('#status-labels').textContent);
const cells=panels.map(panel=>{const svg=panel.querySelector('svg'),rover=svg.querySelector('[data-wheelhouse]');return{mode:panel.dataset.mode,rover,arm:rover.querySelector('[data-arm]'),vial:rover.querySelector('[data-vial]'),beam:svg.querySelector('[data-beam]'),stops:[...panel.querySelectorAll('.stops li')],markers:[...svg.querySelectorAll('[data-marker]')],drop:svg.querySelector('[data-drop]')};});
const stops=[55,98,190,258,325], mark=[0,1,2,2,3];
const duration=4200, sampling=1480, goBack=2480, delivered=3770;
let phase=0, frame=0, timeline, active=false;
function writePose(c,x,a=0,o=0,beam=0){c.rover.setAttribute('transform',`translate(${x} 0)`);c.arm.setAttribute('transform',`rotate(${a} 16 113)`);c.vial.setAttribute('opacity',o);c.beam.setAttribute('opacity',beam);}
function render(p){phase=p; status.textContent=statusLabels[p];status.dataset.phase=p;
 for (const c of cells){const station=mark[p];
  for(const [i,el] of c.stops.entries()){if(i+1===station)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');}
  for(const [i,el] of c.markers.entries())el.setAttribute('fill',i+1===station?'#f6c673':'#202e36');
  c.drop.setAttribute('fill',p===4?'#a3ead7':'#263640');
  if(!active||c.mode==='still') writePose(c,stops[p],c.mode==='anime'&&p===2?43:0,c.mode==='anime'&&(p===2||p===3)?1:0);
 }
}
function stop(){cancelAnimationFrame(frame);frame=0;timeline?.cancel();timeline=undefined;active=false;cells[1].rover.classList.remove('css-moving');}
function play(){stop();render(0);active=!media.matches;
 if(active){const css=cells[1], c=cells[2], drive={x:55}, arm={a:0}, vial={v:0}, beam={b:0};
  void css.rover.getBoundingClientRect();css.rover.classList.add('css-moving');
  const paint=()=>writePose(c,drive.x,arm.a,vial.v,beam.b);
  timeline=createTimeline({autoplay:false,onUpdate:paint})
    .add(drive,{x:190,duration:sampling,ease:'inOutSine'},0)
    .add(arm,{a:43,duration:310,ease:'outQuad'},sampling+30)
    .add(beam,{b:0.8,duration:200,ease:'outQuad'},sampling+270)
    .add(vial,{v:1,duration:160,ease:'linear'},sampling+490)
    .add(beam,{b:0,duration:190,ease:'linear'},sampling+570)
    .add(arm,{a:0,duration:285,ease:'inQuad'},sampling+665)
    .add(drive,{x:325,duration:1290,ease:'inOutSine'},goBack)
    .add(vial,{v:0,duration:200,ease:'outQuad'},delivered)
    .add({tail:0},{tail:1,duration:230,ease:'linear'},3970).play();
 }
 const start=performance.now();
 const tick=(now)=>{const t=now-start,p=t>=delivered?4:t>=goBack?3:t>=sampling?2:t>=5?1:0;if(p!==phase)render(p);if(t<duration)frame=requestAnimationFrame(tick);else{stop();render(4);}};
 frame=requestAnimationFrame(tick);
}
buttons[0].addEventListener('click',play);buttons[1].addEventListener('click',()=>{stop();render((phase+1)%statusLabels.length);});buttons[2].addEventListener('click',()=>{stop();render(0);});
for(const button of tabs)button.addEventListener('click',()=>{for(const t of tabs)t.setAttribute('aria-pressed',String(t===button));for(const p of panels)p.classList.toggle('chosen',p.dataset.mode===button.dataset.choice);});
media.addEventListener('change',()=>{stop();render(phase);});root.classList.add('has-js');buttons.forEach(b=>b.disabled=false);render(0);
