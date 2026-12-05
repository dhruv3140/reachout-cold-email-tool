(function(){
const $=s=>document.querySelector(s), S=window.STARTUPS;
const KEY='reachout.v1';
let st=JSON.parse(localStorage.getItem(KEY)||'{"cv":"","facts":null,"track":{},"drafts":{},"me":""}');
const save=()=>localStorage.setItem(KEY,JSON.stringify(st));
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SAMPLE=`Sarvagya Singhal
B.Tech Computer Science, LNCT Bhopal, 2023-2027, CGPA 7.35
Skills: React, TypeScript, JavaScript, Node.js, Next.js, Python, FastAPI, PostgreSQL, Pinecone, LangChain, RAG
Experience: Full Stack Developer Intern at Khare Classes (Sep-Nov 2026). Built worksheet and notes PDF features in React, live for 10,000+ users. Converted 50+ books into vector docs with Gemini and Pinecone for semantic search.
Projects: VoxNote AI, a speech-to-text voice notes app (FastAPI, React, PostgreSQL). ResumeFit, a web app comparing a resume with a job description. A RAG based DSA doubt-solver for students.
Interests: AI products, edtech, hiring and career tech, developer tools. Based in Pune, open to relocate.`;
const SKILLS=["react","typescript","javascript","node","next.js","python","fastapi","postgresql","pinecone","langchain","rag","llm","genai","ai","nlp","android","mobile","backend","frontend","java","golang","devtools","api","edtech","hiring","career","saas","fintech","testing","chatbot","speech","video","ecommerce"];
const ALIAS={"node.js":"node","nextjs":"next.js","gemini":"genai","vector":"rag","semantic search":"rag","voice":"speech","speech-to-text":"speech","tutor":"edtech","students":"edtech","career tech":"hiring","hiring":"hiring","resume":"hiring","developer tools":"devtools","postgres":"postgresql","golang":"golang","go ":"golang"};
const CITIES=["bengaluru","bangalore","mumbai","pune","hyderabad","gurugram","gurgaon","noida","delhi","chennai","bhopal"];
function extract(t){
  const l=t.toLowerCase(), skills=new Set();
  SKILLS.forEach(k=>{if(l.includes(k))skills.add(k)});
  Object.keys(ALIAS).forEach(k=>{if(l.includes(k))skills.add(ALIAS[k])});
  const edu=(t.match(/(B\.?Tech|B\.?E\.?|M\.?Tech|BSc|MSc|MBA)[^\n.]*/i)||[""])[0].trim();
  const iit=/\biit\b/i.test(t), student=/(student|b\.?tech|intern|2027|2026)/i.test(t);
  const orgs=[...t.matchAll(/(?:intern(?:ship)? at|worked at|at)\s+([A-Z][\w&.]*(?:\s[A-Z][\w&.]*)*)/g)].map(m=>m[1]).filter((v,i,a)=>a.indexOf(v)===i&&!/^(The|A)$/.test(v));
  const projects=[...t.matchAll(/(?:Projects?:|\.)\s*([A-Z][A-Za-z]+(?:\s[A-Z][A-Za-z]+)*),?\s+(an?|the)\s+([^.]+)/g)].map(m=>({name:m[1],desc:m[2]+' '+m[3]}));
  const cities=CITIES.filter(c=>l.includes(c)).map(c=>c==="bangalore"?"bengaluru":c==="gurgaon"?"gurugram":c);
  return {skills:[...skills],edu,iit,student,orgs,projects,cities:[...new Set(cities)],
    interests:(t.match(/Interests?:\s*([^\n]+)/i)||["",""])[1]};
}
function score(co,f,fo){
  let s=0,why=[];
  const shared=co.tags.filter(t=>f.skills.includes(t));
  if(shared.length){s+=shared.length*3;why.push("You both work with "+shared.slice(0,4).join(", "))}
  const intr=(f.interests||"").toLowerCase();
  const sec=co.sector.toLowerCase();
  const hit=["edtech","hr","hiring","career","ai","developer","fintech","health"].find(k=>intr.includes(k)&&(sec.includes(k)||co.tags.includes(k)||(k==="hiring"&&co.tags.includes("hiring"))||(k==="developer"&&sec.includes("developer"))));
  if(hit){s+=3;why.push("Matches your interest in "+hit)}
  if(f.cities.includes(co.city.toLowerCase())){s+=1;why.push("Same city: "+co.city)}
  if(f.iit&&fo.tags.includes("iit")){s+=2;why.push("Shared IIT background")}
  if(f.student&&fo.tags.includes("student founder")){s+=3;why.push(fo.n.split(" ")[0]+" started while still a student")}
  if(co.id==="darwinbox"||co.id==="vedantu"||co.id==="pw"){/* domain notes come from tags */}
  s+=Math.min(2,fo.r.toLowerCase().includes("ceo")||fo.r.toLowerCase().includes("founder")?1:0);
  return {s,why,shared};
}
function ranked(){
  if(!st.facts)return[];
  const out=[];
  S.forEach(co=>co.founders.forEach(fo=>{const r=score(co,st.facts,fo);out.push({co,fo,...r,key:co.id+"|"+fo.n})}));
  return out.sort((a,b)=>b.s-a.s);
}
function show(n){document.querySelectorAll("main>section").forEach(s=>s.hidden=s.id!=="s"+n);
  document.querySelectorAll("#steps button").forEach(b=>b.classList.toggle("on",b.dataset.s==n));
  if(n==2)renderList();if(n==5)renderTrack();}
document.querySelectorAll("#steps button").forEach(b=>b.onclick=()=>show(b.dataset.s));
$("#cv").value=st.cv;
$("#sample").onclick=()=>{$("#cv").value=SAMPLE};
$("#file").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$("#cv").value=r.result};r.readAsText(f)};
$("#extract").onclick=()=>{
  st.cv=$("#cv").value.trim();if(!st.cv){alert("Add your background first.");return}
  st.facts=extract(st.cv);save();renderFacts();};
function renderFacts(){
  const f=st.facts;if(!f)return;const el=$("#facts");el.hidden=false;
  el.innerHTML=`<b>What the tool read from your text</b><p>Education: ${esc(f.edu||"not found")}</p><p>Skills: ${f.skills.map(x=>`<span class=chip>${esc(x)}</span>`).join("")||"none found"}</p>
  <p>Companies: ${f.orgs.map(x=>`<span class=chip>${esc(x)}</span>`).join("")||"none"}</p><p>Projects: ${f.projects.map(p=>`<span class=chip>${esc(p.name)}</span>`).join("")||"none"}</p>
  <p>Cities: ${f.cities.join(", ")||"none"} &nbsp; Interests: ${esc(f.interests||"none")}</p><p class=hint>Wrong? Edit the text above and extract again. Only these facts are used in emails.</p>
  <button class=primary id=go>Find people</button>`;
  $("#go").onclick=()=>show(2);}
function renderList(){
  const cs=[...new Set(S.map(c=>c.city))].sort(), ss=[...new Set(S.map(c=>c.sector))].sort();
  if($("#cityf").options.length==1){cs.forEach(c=>$("#cityf").add(new Option(c,c)));ss.forEach(c=>$("#sectf").add(new Option(c,c)))}
  if(!st.facts){$("#list").innerHTML="<p class=warn>Extract your background first.</p>";return}
  const cf=$("#cityf").value,sf=$("#sectf").value;
  $("#list").innerHTML=ranked().filter(r=>(!cf||r.co.city===cf)&&(!sf||r.co.sector===sf)).map(r=>`<div class=card><span class=score>${r.s}</span>
   <b>${esc(r.fo.n)}</b>, ${esc(r.fo.r)} at <b>${esc(r.co.name)}</b> <span class=hint>${esc(r.co.city)} · ${esc(r.co.sector)}</span>
   <div class=why>${r.why.length?esc(r.why.join(". "))+".":"Weak match. Listed for coverage."}</div>
   <button class=ghost data-k="${esc(r.key)}" data-a=p>Profile</button> <button class=primary data-k="${esc(r.key)}" data-a=e>Write email</button></div>`).join("");
  document.querySelectorAll("#list button").forEach(b=>b.onclick=()=>{cur=b.dataset.k;b.dataset.a==="p"?renderProf():renderMail()});}
$("#cityf").onchange=renderList;$("#sectf").onchange=renderList;
let cur=null;
const find=k=>ranked().find(r=>r.key===k);
function renderProf(){const r=find(cur);show(3);
  $("#prof").innerHTML=`<h2>${esc(r.fo.n)}</h2><div class=card><p>${esc(r.fo.r)} at <b>${esc(r.co.name)}</b> (${esc(r.co.city)}, founded ${r.co.year})</p>
  <p><b>Background:</b> ${esc(r.fo.bg)}</p><p><b>Company:</b> ${esc(r.co.why)}</p><p><b>Why they rank here:</b> ${esc(r.why.join(". ")||"weak match")}</p>
  <p>Source: <a href="${r.co.src}" target=_blank rel=noopener>${esc(r.co.src)}</a></p>
  <p class=hint>Email: not stored. Run mx_check.py to confirm ${esc(r.co.domain)} accepts mail, then verify an address by hand or with a checker.</p>
  <button class=primary id=wm>Write email</button></div>`;
  $("#wm").onclick=renderMail;}
function draft(r){
  const f=st.facts,first=r.fo.n.split(" ")[0];
  const name=(st.cv.split("\n")[0]||"").trim();
  const sk=r.shared.slice(0,3).join(", ");
  const proj=f.projects.find(p=>r.co.tags.some(t=>(p.name+" "+p.desc).toLowerCase().includes(t)))||f.projects[0];
  const hook=r.why[0]?r.why[0].replace(/^You both/,"I"):"";
  let b=`Hi ${first},\n\nI am ${name}${f.edu?", studying "+f.edu.replace(/\s*,?\s*20\d\d.*/,"").replace(/^B\.Tech\s+/i,"B.Tech in ")+"":""}`+`. `;
  b+=`I like what ${r.co.name} is doing. ${r.co.why}`;
  b+=`\n\n`;
  if(proj)b+=`Recently I built ${proj.name}, ${proj.desc}. `;
  if(sk)b+=`That is why I would like to work on ${sk} problems with a team like yours. `;
  if(r.why.some(w=>/student/.test(w)))b+=`I noticed you started ${r.co.name} as a student, which is why I am writing to you directly. `;
  b+=`\n\nWould you be open to a 15 minute call, or can I send a short note on how I could help? I can start immediately.\n\nThanks,\n${name}`;
  return {subject:`${name.split(" ")[0]} here: ${proj?proj.name:"a builder"} and ${r.co.name}`,body:b};
}
function renderMail(){const r=find(cur);show(4);
  const d=st.drafts[cur]||draft(r);const tr=st.track[cur]||{status:"Not contacted"};
  $("#mail").innerHTML=`<div class=card><b>To: ${esc(r.fo.n)}, ${esc(r.co.name)}</b> <span class=hint>(no founder address is stored, see the note)</span>
  <label>Subject<input id=sub value="${esc(d.subject)}"></label><label>Body<textarea id=body rows=14>${esc(d.body)}</textarea></label>
  <p class=warn>Check every line is true before using it. The tool only uses facts from your text and the cited source.</p>
  <div class=row><label>Send a test to yourself<input id=me type=email placeholder="you@example.com" value="${esc(st.me)}"></label>
  <button class=ghost id=reg>Regenerate</button><button class=primary id=tst>Test send to me</button></div>
  <div class=row><label>Status<select id=stt>${["Not contacted","Drafted","Test sent","Sent by me","Replied","No reply","Meeting booked"].map(x=>`<option${x===tr.status?" selected":""}>${x}</option>`).join("")}</select></label>
  <label>Notes<input id=note value="${esc(tr.note||"")}"></label><button class=ghost id=svd>Save</button></div></div>`;
  const keep=()=>{st.drafts[cur]={subject:$("#sub").value,body:$("#body").value};st.me=$("#me").value;
    st.track[cur]={...st.track[cur],status:$("#stt").value,note:$("#note").value,co:r.co.name,person:r.fo.n,at:new Date().toISOString()};save()};
  $("#svd").onclick=()=>{if(st.track[cur]===undefined||$("#stt").value==="Not contacted")$("#stt").value="Drafted";keep();alert("Saved")};
  $("#reg").onclick=()=>{delete st.drafts[cur];save();renderMail()};
  $("#tst").onclick=()=>{const me=$("#me").value.trim();if(!/^\S+@\S+\.\S+$/.test(me)){alert("Enter your own email for the test.");return}
    $("#stt").value="Test sent";keep();
    location.href="mailto:"+encodeURIComponent(me)+"?subject="+encodeURIComponent("[TEST] "+$("#sub").value)+"&body="+encodeURIComponent($("#body").value)};}
function renderTrack(){const rows=Object.entries(st.track);
  $("#trk").innerHTML="<tr><th>Person</th><th>Company</th><th>Status</th><th>Notes</th><th>Updated</th></tr>"+(rows.map(([k,v])=>`<tr><td>${esc(v.person||k)}</td><td>${esc(v.co||"")}</td><td>${esc(v.status)}</td><td>${esc(v.note||"")}</td><td>${esc((v.at||"").slice(0,10))}</td></tr>`).join("")||"<tr><td colspan=5 class=hint>Nothing tracked yet.</td></tr>");}
$("#csv").onclick=()=>{const rows=[["person","company","status","notes","updated"],...Object.values(st.track).map(v=>[v.person,v.co,v.status,v.note||"",v.at||""])];
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(c=>'"'+String(c||"").replace(/"/g,'""')+'"').join(",")).join("\n")],{type:"text/csv"}));a.download="outreach.csv";a.click()};
$("#reset").onclick=()=>{if(confirm("Clear tracker?")){st.track={};save();renderTrack()}};
if(st.facts)renderFacts();
})();
