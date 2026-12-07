const assert=require("node:assert/strict"),fs=require("node:fs"),a=require("../Extension/core");
const rows=a.fixture().map(t=>({...t,...a.classify(t.title),health:a.status(t.code),summary:a.summarize(t.body,t.title)}));
assert.equal(rows.length,50);assert.equal(new Set(rows.map(r=>r.id)).size,50);
for(const t of rows){assert(t.summary.length);assert(t.scores.every(v=>Number.isFinite(v)&&v>=0&&v<=1));}
for(const code of [0,301,401,403,405,429,500,503])assert.equal(a.status(code),"Uncertain");
for(const code of [404,410])assert.equal(a.status(code),"Dead link");
assert.equal(a.classify("unrelated geology").label,"Unsorted");assert.equal(a.summarize("","title"),"Insufficient article text.");
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(rows,null,2));
console.log(JSON.stringify({correct:rows.filter(t=>t.expected===t.label).length,groups:[...new Set(rows.map(t=>t.label))],misses:rows.filter(t=>t.expected!==t.label).map(t=>[t.title,t.label]),dead:rows.filter(t=>t.health==="Dead link").length,uncertain:rows.filter(t=>t.health==="Uncertain").length}));
