import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const mm=gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)",()=>{
  const cleanups=[];
  const hero=document.querySelector(".hero-copy");
  const visual=document.querySelector(".hero-visual");
  if(hero){gsap.from(hero.children,{opacity:0,y:24,duration:.8,stagger:.12,ease:"power3.out"});}
  if(visual)gsap.from(visual,{opacity:0,scale:.96,duration:1,delay:.35,ease:"power3.out"});
  const reveal=(selector,vars={})=>{
    gsap.utils.toArray(selector).forEach(el=>{
      gsap.from(el,{opacity:0,y:28,duration:.7,ease:"power3.out",...vars,scrollTrigger:{trigger:el,start:"top 88%",once:true}});
    });
  };
  reveal(".stat-item");reveal(".path-card",{stagger:.12});reveal(".step-item",{stagger:.12});
  reveal(".about-image",{x:-30});reveal(".about-copy",{x:30});
  const counters=gsap.utils.toArray(".stat-number");
  counters.forEach(el=>{
    const raw=el.dataset.value||"",number=parseInt(raw.replace(/\D/g,""),10);
    if(!number)return;
    const suffix=raw.includes("+")?"+":"";
    const state={value:0};
    gsap.to(state,{value:number,duration:1.4,ease:"power1.out",scrollTrigger:{trigger:el,start:"top 90%",once:true},onUpdate:()=>{el.textContent=`${Math.round(state.value).toLocaleString()}${suffix}`;}});
  });
  return ()=>ScrollTrigger.getAll().forEach(t=>t.kill());
});
window.addEventListener("pagehide",()=>{mm.revert();ScrollTrigger.getAll().forEach(t=>t.kill());},{once:true});
