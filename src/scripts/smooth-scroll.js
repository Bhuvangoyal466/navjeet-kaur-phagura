import { site } from "../config/site.js";
if(site.enableSmoothScroll&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&!("ontouchstart"in window)){
  import("lenis").then(({default:Lenis})=>{
    const lenis=new Lenis({smoothWheel:true});
    let frame;
    const raf=time=>{lenis.raf(time);frame=requestAnimationFrame(raf);};
    frame=requestAnimationFrame(raf);
    window.addEventListener("pagehide",()=>{cancelAnimationFrame(frame);lenis.destroy();},{once:true});
  });
}
