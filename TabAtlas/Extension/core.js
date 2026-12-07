"use strict";
const intents={
 "Plan travel":"travel train hotel flight trip ticket route hostel itinerary booking airport station journey rail fare luggage arrival departure",
 "Compare purchases":"shop price purchase buy discount warranty returns review comparison product delivery cart checkout seller refurbished refund offer",
 "Learn a skill":"learn tutorial course lesson exercise practice lecture study syllabus assignment revision quiz workshop textbook exam example",
 "Build software":"code debug compiler javascript python api database deploy repository build syntax function runtime patch test package integration",
 "Find work":"career interview resume job vacancy hiring salary application recruiter portfolio internship employer cover letter hiring shortlist"
};
const profiles=Object.entries(intents).map(([name,words])=>({name,v:new Set(words.split(" "))}));
const tokens=s=>[...new Set(s.toLowerCase().match(/[a-z]+/g)||[])];
function embed(title){
 const v=tokens(title);
 return profiles.map(p=>v.filter(t=>p.v.has(t)).length/Math.sqrt((v.length||1)*p.v.size));
}
function classify(title){
 const scores=embed(title),best=Math.max(...scores),ties=scores.filter(s=>Math.abs(best-s)<1e-12).length;
 return {scores,label:best<.075||ties>1?"Unsorted":profiles[scores.indexOf(best)].name};
}
function status(n){return [404,410].includes(n)?"Dead link":n>=200&&n<300?"Reachable":"Uncertain";}
function summarize(text,title){
 const sentences=(text.slice(0,24000).match(/[^.!?\n]+(?:[.!?]+|$)/g)||[]).map(s=>s.trim()).filter(s=>s.length>=18);
 if(!sentences.length)return "Insufficient article text.";
 const q=new Set(tokens(title)),stop=new Set("the a an and is are this to in of for on at from with by as be or".split(" "));
 const rows=sentences.map((s,i)=>({s,i,terms:tokens(s).filter(t=>!stop.has(t))})),df=new Map();
 for(const r of rows)for(const t of r.terms)df.set(t,(df.get(t)||0)+1);
 for(const r of rows)r.score=r.terms.reduce((v,t)=>v+(q.has(t)?3:0)+(df.get(t)||0)/rows.length,0)/Math.sqrt(r.terms.length||1);
 return rows.sort((a,b)=>b.score-a.score||a.i-b.i).filter((r,i,all)=>all.findIndex(x=>x.s===r.s)===i).slice(0,2).sort((a,b)=>a.i-b.i).map(r=>r.s).join(" ");
}
const titles=[
"Train fare comparison|Hotel booking checklist|Airport departure transfer|Rail ticket changes|Weekend trip itinerary|Hostel arrival guide|Flight luggage rules|Station route map|Travel insurance notes|Journey planning tips",
"Refurbished product warranty|Seller refund policy|Price comparison chart|Delivery discount codes|Checkout offer terms|Shop returns guide|Purchase review notes|Cart price tracker|Product warranty period|Buy refurbished monitors",
"Python course syllabus|Lecture revision notes|Practice quiz answers|Workshop lesson outline|Textbook exercise index|Exam study schedule|Tutorial practice notebook|Course assignment rubric|Learn algebra basics|Lecture study guide",
"Javascript runtime patch|Database integration test|Python package build|Compiler syntax error|API deploy guide|Repository test setup|Debug function calls|Database query example|Code review checklist|Build pipeline notes",
"Job application checklist|Interview practice guide|Resume portfolio tips|Internship vacancy list|Recruiter salary survey|Employer interview questions|Career shortlist template|Cover letter examples|Hiring application stages|Job offer comparison"];
function fixture(){return titles.flatMap((line,g)=>line.split("|").map((title,j)=>{
 const id=g*10+j+1;const detail=[
 "Check the ticket conditions before booking. Some routes require a separate reservation.",
 "Compare the written terms before making a purchase. Keep a copy of the seller's policy.",
 "Attempt the exercise before reading the worked solution. Record the steps that need more practice.",
 "Reproduce the observed behaviour in a small test first. Record the package versions with the result.",
 "Prepare one specific example for each requirement. Review the deadline before sending an application."
 ][g];
 return {id,title,url:"https://example.org/sample/"+id,age:(id*7)%31,expected:profiles[g].name,code:id%11===0?404:id%17===0?410:id%9===0?403:200,body:"This reading note covers "+title.toLowerCase()+". "+detail+" The original note includes a short checklist for the next session."};
}));}
if(typeof module!=="undefined")module.exports={classify,embed,status,summarize,fixture,profiles};
