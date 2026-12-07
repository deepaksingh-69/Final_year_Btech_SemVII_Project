const $=id=>document.getElementById(id),ext=!!globalThis.chrome?.runtime?.id;
let tabs=[],sample=true,selected;
function node(tag,text){const e=document.createElement(tag);e.textContent=text;return e;}
function setMode(rows,isSample){
 tabs=rows.map(t=>({...t,...classify(t.title),health:isSample?status(t.code):"Unchecked"}));sample=isSample;selected=tabs[0];$("search").value="";$("filter").selectedIndex=0;
 $("mode").textContent=sample?"Synthetic session · link responses, ages and articles are supplied fixtures.":"Live session · current window. Link checks and article reads run when requested.";
 $("msg").textContent="";$("group").disabled=sample||!tabs.length;draw();inspect();
}
function draw(){
 const results=tabs.filter(t=>t.title.toLowerCase().includes($("search").value.toLowerCase())&&({"All tabs":true,"Forgotten (7+ days)":t.age!==null&&t.age>=7,"Dead links":t.health==="Dead link","Uncertain":t.health==="Uncertain"}[$("filter").value]));
 $("stats").textContent=tabs.length+" tabs  ·  "+new Set(tabs.map(t=>t.label)).size+" groups  ·  "+tabs.filter(t=>t.health==="Dead link").length+" dead links  ·  "+tabs.filter(t=>t.age!==null&&t.age>=7).length+" forgotten";
 const l=$("list");l.replaceChildren(node("h2","Intent groups"));if(!results.length)l.append(node("p","No matching tabs."));
 for(const label of [...new Set(results.map(t=>t.label))]){const rows=results.filter(t=>t.label===label);l.append(node("h3",label+" · "+rows.length));for(const t of rows){const b=node("button",t.title);b.className="row";b.append(node("small",t.health));b.onclick=()=>{selected=t;inspect();};l.append(b);}}
}
async function permission(t){return chrome.permissions.request({origins:[new URL(t.url).origin+"/*"]});}
async function current(t){const now=await chrome.tabs.get(t.id);if(now.url!==t.url)throw Error("Tab changed. Refresh the window.");}
function action(label,fn){const b=node("button",label);b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){$("msg").textContent=e.message;}finally{b.disabled=false;}};return b;}
function inspect(){const d=$("detail"),t=selected;d.replaceChildren();if(!t)return;
 d.append(node("h3",t.title),node("p",t.label+" · "+(t.age===null?"Age unavailable":t.age+" days since last visit")),node("p",t.url),node("p","Link status: "+t.health+(t.code?" · HTTP "+t.code:"")));
 d.append(action("Check link",async()=>{if(!sample){if(!await permission(t))throw Error("Site access declined.");await current(t);try{const r=await fetch(t.url,{method:"HEAD",credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",redirect:"manual",signal:AbortSignal.timeout(5500)});t.code=r.status;}catch{t.code=0;}}t.health=status(t.code);draw();inspect();}));
 d.append(action("Summarize article",async()=>{let body=t.body;if(!sample){if(!await permission(t))throw Error("Site access declined.");await current(t);const res=await chrome.scripting.executeScript({target:{tabId:t.id},func:()=>({url:location.href,text:(document.querySelector("article,main")||document.body).innerText.slice(0,24000)})});if(res[0]?.result?.url!==t.url)throw Error("Page changed. Refresh the window.");body=res[0].result.text;}t.summary=summarize(body,t.title);inspect();}));
 if(t.summary)d.append(node("h3","Article summary"),node("p",t.summary));
}
$("demo").onclick=()=>setMode(fixture(),true);
$("live").onclick=async()=>{if(!ext){$("msg").textContent="For real tabs, load the Extension folder in Chrome or Edge. This executable runs the offline demonstration.";return;}try{const rows=await chrome.tabs.query({currentWindow:true});setMode(rows.filter(t=>/^https?:\/\//i.test(t.url||"")).map(t=>({id:t.id,title:t.title||t.url,url:t.url,age:t.lastAccessed?Math.max(0,Math.floor((Date.now()-t.lastAccessed)/86400000)):null})),false);}catch(e){$("msg").textContent=e.message;}};
$("group").onclick=async()=>{if(sample)return;try{for(const label of new Set(tabs.map(t=>t.label))){const ids=tabs.filter(t=>t.label===label).map(t=>t.id);const gid=await chrome.tabs.group({tabIds:ids});await chrome.tabGroups.update(gid,{title:label});}$("msg").textContent="Browser groups applied.";}catch(e){$("msg").textContent="Some tabs changed. Refresh the window. "+e.message;}};
$("search").oninput=$("filter").onchange=draw;setMode(fixture(),true);
