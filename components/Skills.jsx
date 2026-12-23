import { SiReact, SiNextdotjs, SiTypescript, SiNodedotjs, SiTailwindcss, SiJavascript, SiDocker, SiSupabase, SiMysql, SiMongodb, SiWordpress, SiFigma, SiGit, SiExpress, SiVercel, SiStripe } from "react-icons/si";
import { PanelsTopLeft, Database, Cloud, CreditCard, ShoppingBag, Braces } from "lucide-react";

const tools = [
  [[SiReact,"React","#0784a4"],[SiNextdotjs,"Next.js","#111"],[SiTypescript,"TypeScript","#3178c6"],[SiNodedotjs,"Node.js","#37833f"],[SiTailwindcss,"Tailwind CSS","#008eab"],[SiJavascript,"JavaScript","#cca400"],[SiWordpress,"WordPress","#20749b"],[SiFigma,"Figma","#ea5635"]],
  [[SiDocker,"Docker","#147ad1"],[SiSupabase,"Supabase","#20a16e"],[SiMysql,"MySQL","#246d95"],[SiMongodb,"MongoDB","#379548"],[SiGit,"Git","#ed5036"],[SiExpress,"Express","#121412"],[SiVercel,"Vercel","#111"],[SiStripe,"Stripe","#635bff"]]
];

const groups = [
 [PanelsTopLeft,"Frontend & mobile",["React","Next.js","React Native","TypeScript","JavaScript","Tailwind CSS","HTML5","CSS3"]],
 [Database,"Backend & data",["Node.js","Express.js","REST APIs","SQL","MySQL","MongoDB","Supabase","Firebase"]],
 [CreditCard,"Payments & integrations",["Stripe","Super Payments","Mintpay","payment.lk","Google Maps API","Flight, hotel & cruise APIs","Weather & Wiki APIs"]],
 [ShoppingBag,"CMS & e-commerce",["WordPress","WooCommerce","Elementor","Custom plugins","Webflow","Technical SEO","Core Web Vitals","Site migrations"]],
 [Cloud,"Deployment & infrastructure",["Docker","Coolify","Nginx","VPS","Git","GitHub Actions","GitLab CI","Vercel","Netlify"]],
 [Braces,"AI & design",["Codex","Claude Code","Cursor","Google Antigravity","OpenCode","Qwen","Local LLMs","Gemini API","AI shopping assistants","Figma"]]
];

export function ToolRails(){
 return <div className="rails" aria-hidden="true">{tools.map((row,i)=>
   <div key={i}>{[0,1,2].map(n=><div key={n}>{row.map(([Icon,label,color])=>
    <span key={label}><Icon color={color}/>{label}</span>)}</div>)}</div>)}</div>;
}

export function Skills(){
 return <section className="wrap part" id="stack">
   <h2>Tech stack</h2>
   <div className="groups">{groups.map(([Icon,title,items])=>
     <article key={title}><h3><Icon size={25}/>{title}</h3><ul>{items.map(item=><li key={item}>{item}</li>)}</ul></article>
   )}</div>
 </section>;
}
