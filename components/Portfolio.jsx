"use client";

import { Skills, ToolRails } from "./Skills";
import Sculpture from "./Sculpture";
import DotGrid from "./DotGrid";
import Loader from "./Loader";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, Download, Globe2, Plane, Asterisk, Menu, X, Check, Copy, Sparkles } from "lucide-react";
import EnquiryModal from "./dashboard/EnquiryModal";
import { profile, socials, services } from "@/lib/data";
import { withBasePath } from "@/lib/basePath";
import { flightSearch } from "@/lib/flightSearch.mjs";

function refreshFlightLink(link) {
  if (link) link.href = flightSearch();
}
const flightProps = {
  ref: refreshFlightLink,
  onClick: event => refreshFlightLink(event.currentTarget),
  onPointerDown: event => refreshFlightLink(event.currentTarget),
  onContextMenu: event => refreshFlightLink(event.currentTarget)
};

const projects = [
  ["World Pinoy Flights", "www.worldpinoyflights.com", "Flights", "Flight search · Redux", "I built the entire flight results frontend, from the interface and user interactions to state management with Redux."],
  ["Vibes Group UK", "vibesgroupuk.com", "Travel", "React · TypeScript · REST APIs", "I worked on flight and hotel booking flows, activities and online payments across all Vibes Group UK client sites."],
  ["InvoiceFlow", "tapinvoice.netlify.app", "SaaS", "Next.js · Supabase · Tailwind CSS", "I built a tax invoicing tool that calculates VAT and SSCL for Sri Lankan freelancers and businesses."],
  ["Ramboda Kahata", "rambodakahata.lk", "Commerce", "WordPress · Elementor · Mintpay · payment.lk", "I built a tea storefront with a cart, Mintpay and payment.lk integrations, instalment payments and cash on delivery."],
  ["Kavi", "kavi-kapruka.vercel.app", "AI", "Gemini API · Vercel", "I created a shopping assistant that helps Kapruka customers find gifts, restock groceries and explore tracking options."],
  ["Skyline Management Consultants", "skylinemanagementconsultants.com", "Immigration", "WordPress · Immigration consultancy", "I built a WordPress site for a Doha consultancy where visitors can explore visa options by destination and request an assessment."],
  ["Pulse24", "thepulse24.lk", "Agency", "WordPress · Web design agency", "I built a WordPress site where Sri Lankan businesses can browse previous work, compare website packages in LKR and request a proposal."]
];

const mobilePreviews = {
  Flights: ["worldpinoy", "World Pinoy Flights"],
  Commerce: ["ramboda", "Ramboda Kahata"],
  Immigration: ["skyline-hero", "Skyline Management Consultants"],
  Agency: ["pulse24", "Pulse24"]
};

function Artwork({ name }) {
  const mobile = mobilePreviews[name];
  if(mobile) return <div className={"art mobileShowcase mobileShowcase-"+name}>
    <div className="mobileCaption" aria-hidden="true"><small>RESPONSIVE WEBSITE</small><strong>{mobile[1]}</strong><span>Designed for every screen <ArrowUpRight/></span></div>
    <div className="phonePreview">
      <Image src={withBasePath("/assets/projects/"+mobile[0]+"-mobile.jpg")}
        alt={mobile[1]+" website on mobile"} width={390} height={844} sizes="(max-width: 850px) 40vw, 250px"/>
    </div>
  </div>;
  return <div className="art" aria-hidden="true">
    {name === "Flights" && <div className="flightCard">
      <small>WORLD PINOY FLIGHTS <span>ROUND TRIP</span></small>
      <strong>DXB <Plane/> MNL</strong>
      <small>DUBAI <span>MANILA</span></small>
      <small>1 ADULT · ECONOMY <span>8 NIGHTS</span></small>
    </div>}
    {name === "Travel" && <div className="ticket"><small>VIBES GROUP UK &nbsp; / &nbsp; BOARDING PASS</small><strong>LHR <Plane size={35}/> CMB</strong><small>LONDON <span>COLOMBO</span></small><i/></div>}
    {name === "SaaS" && <div className="invoice"><b>InvoiceFlow</b><span>INV–042</span><strong>Invoice</strong><hr/>Web development <span>85,000</span><hr/>Design <span>15,000</span><hr/><b>Subtotal</b><span>LKR 100,000</span></div>}
    {name === "Commerce" && <div className="tea"><small>PURE CEYLON TEA</small><strong>Ramboda<br/>Kahata</strong><small>BLACK TEA &nbsp; / &nbsp; 100 G</small></div>}
    {name === "AI" && <div className="chat"><Sparkles size={38}/> Kavi<p>Help me pick a gift</p><p>Who are you shopping for?</p></div>}
    {name === "Immigration" && <div className="skylineCover"><small>DOHA · QATAR</small><Globe2 strokeWidth={1}/><strong>Skyline</strong><small>MANAGEMENT CONSULTANTS</small></div>}
    {name === "Agency" && <div className="pulseCover"><small>WEB DESIGN <ArrowUpRight/></small><strong>Pulse<span>24</span></strong><svg viewBox="0 0 300 48" fill="none"><path d="M0 25H92L103 14L121 37L142 3L163 45L182 16L193 25H300" stroke="currentColor" strokeWidth="4"/></svg></div>}
  </div>;
}

export default function Portfolio() {
  const root = useRef(null);
  useEffect(()=>{
    const story=root.current.querySelector(".story");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    if(reduced.matches || !("IntersectionObserver" in window))return;
    const observer=new IntersectionObserver(([entry])=>{
      story.classList.toggle("story-visible",entry.isIntersecting);
    },{threshold:.15});
    story.classList.add("story-motion");
    observer.observe(story);
    return ()=>{
      observer.disconnect();
      story.classList.remove("story-motion","story-visible");
    };
  },[]);
  useEffect(()=>{
    const element=root.current;
    const glow=element.querySelector(".pointerGlow");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0, last=null;
    function track(e){
      if(reduced.matches || e.pointerType!=="mouse")return;
      const {clientX:x,clientY:y}=e;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        glow.style.transform="translate3d("+x+"px,"+y+"px,0)";
        glow.style.opacity="1";
        const target=e.target.closest(".pill,.cv,.projects a,#services button,.groups article,h2,.intro h1,nav a,.heroPortrait,dl>div,#experience article,.links a");
        glow.classList.toggle("active",Boolean(e.target.closest("a,button,.model,.rails span")));
        if(last && last!==target){
          last.style.removeProperty("--px");last.style.removeProperty("--py");
        }
        if(target){
          const rect=target.getBoundingClientRect();
          target.style.setProperty("--px",(x-rect.left)/rect.width-.5);
          target.style.setProperty("--py",(y-rect.top)/rect.height-.5);
        }
        last=target;
      });
    }
    function leave(){
      cancelAnimationFrame(frame);
      glow.style.opacity="0";
      if(last){last.style.removeProperty("--px");last.style.removeProperty("--py")}
    }
    element.addEventListener("pointermove",track);
    element.addEventListener("pointerleave",leave);
    return ()=>{leave();element.removeEventListener("pointermove",track);element.removeEventListener("pointerleave",leave)};
  },[]);
  const [menu, setMenu] = useState(false);
  const [enquiry, setEnquiry] = useState(null);
  const [copied, setCopied] = useState(false);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { window.location.href = "mailto:" + profile.email; }
  }
  return <div className="folio" ref={root} id="top">
    <Loader/>
    <div className="portfolioDotGrid" aria-hidden="true">
      <DotGrid dotSize={2} gap={39} baseColor="#f1ffec" activeColor="#ccfab2"
        returnDuration={1.05} tension={0.2} glow={0.95} swell={0.65} bounce={0.2}/>
    </div>
    <div className="pointerGlow" aria-hidden="true"/>
    <header className="wrap">
      <a href="#top" className="brand" aria-label="Aadhil Muhamed home"><Asterisk strokeWidth={3.5}/>AM</a>
      <nav className={menu ? "shown" : ""} onClick={()=>setMenu(false)}>
        <a href="#work">Projects</a><a href="#about">About</a><a href="#stack">Stack</a><a href="#services">Services</a>
      </nav>
      <button type="button" className="pill" onClick={()=>setEnquiry("")}>Contact me <ArrowUpRight size={18}/></button>
      <button className="toggle" aria-expanded={menu} aria-label="Toggle navigation" onClick={()=>setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
    </header>
    <main>
      <section className="wrap hero">
        <div className="intro">
          <div className="role"><i/>Full-stack software engineer</div>
          <h1 aria-label="Aadhil Muhamed">{["Aadhil","Muhamed"].map((name,row)=><span key={name} aria-hidden="true">{[...name].map((c,i)=><span key={i} style={{"--index":row*6+i}}>{c}</span>)}{row===1&&<em>.</em>}</span>)}</h1>
          <p>I build travel booking systems and online stores with React, Next.js and Node.js.</p>
          <div className="actions"><a className="pill" href="#work">View projects <ArrowDown size={17}/></a>
          <a className="cv" href={withBasePath(profile.cv)} download="Aadhil_Muhamed_CV.pdf"><Download size={17}/> Download CV</a></div>
        </div>
        <Sculpture/>
        <div className="location"><Globe2 size={15}/> Sri Lanka · UTC+5:30</div>
      </section>
      <section className="wrap part" id="work">
        <h2>Projects<sup>{String(projects.length).padStart(2,"0")}</sup></h2>
        <div className="projects">{projects.map(([title,url,type,stack,desc])=>
          <a href={"https://"+url} target="_blank" rel="noreferrer" key={title} {...(type==="Flights"?flightProps:{})}>
            <Artwork name={type}/><h3>{title}<span className="live">Live project <ArrowUpRight size={16}/></span></h3><small>{stack}</small><p>{desc}</p>
          </a>)}</div>
      </section>
      <section id="about" className="wrap part">
        <h2>About me</h2>
        <div className="bio"><Image src={withBasePath("/assets/adl.png")} width={797} height={928} alt="Aadhil Muhamed"/>
        <p className="story">{"I’m a software engineer based in Sri Lanka. At Scripterlab, I work on the steps between a traveller’s first flight search and their final payment.".split(" ").map((word,i)=><span key={i} style={{"--i":i}}>{word} </span>)}</p></div>
        <dl>{[["3+","Years in software"],["6","UK travel websites"],["6+","API integrations"],["5","Production environments"]].map(([n,label])=><div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}</dl>
      </section>
      <ToolRails/>
      <Skills/>
      <section className="wrap part" id="services"><h2>Services</h2>
        {services.map((s,i)=><button key={s.title} onClick={()=>setEnquiry(s.preset)}><b>0{i+1}</b><span>{s.title}<small>{s.desc}</small></span><ArrowUpRight/></button>)}
      </section>
      <section className="wrap part" id="experience"><h2>Experience</h2>
        <article><small>Feb 2024 — Present</small><div><h3>Software Engineer · Scripterlab</h3><p>On remote assignment with Techneapp, I work on booking interfaces, React components, REST endpoints and six third-party API integrations. I use Docker and GitLab, troubleshoot functional issues across client sites, and maintain WordPress websites.</p></div></article>
        <article><small>Apr 2023 — Feb 2024</small><div><h3>Associate Software Engineer · Techneapp</h3><p>I shipped more than ten customer-facing features using React and JavaScript.</p></div></article>
        <article><small>Education</small><div><h3>HND in Engineering · SLIATE</h3><p>Sri Lanka Institute of Advanced Technological Education, 2017–2021</p></div></article>
      </section>
    </main>
    <footer id="contact"><div className="wrap">
      <h2>Let’s talk<span>.</span></h2>
      <div className="actions"><a href={"mailto:"+profile.email}>{profile.email}</a><button aria-label="Copy email address" onClick={copyEmail}>{copied ? <Check/> : <Copy size={20}/>}</button></div>
      <button className="pill" onClick={()=>setEnquiry("")}>Start a project <ArrowUpRight size={18}/></button>
      <div className="links">{[...socials,{name:"WhatsApp",href:profile.whatsapp}].map(s=><a key={s.name} href={s.href}>{s.name}</a>)}<a href="#top" aria-label="Back to top"><ArrowUp/></a></div>
    </div></footer>
    <EnquiryModal open={enquiry!==null} preset={enquiry} onClose={()=>setEnquiry(null)}/>
  </div>;
}
