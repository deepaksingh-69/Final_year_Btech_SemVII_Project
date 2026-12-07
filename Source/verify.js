"use strict";
const assert=require("node:assert/strict"),plan=require("./solver");
let seed=9173;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
function oracle(parts,cap){
 const loads=[];let best=parts.length;
 function visit(i){
  if(i===parts.length){best=Math.min(best,loads.length);return;}
  if(loads.length>=best)return;
  for(let j=0;j<loads.length;j++){if(loads[j]+parts[i]>cap)continue;loads[j]+=parts[i];visit(i+1);loads[j]-=parts[i];}
  loads.push(parts[i]);visit(i+1);loads.pop();
 }visit(0);return best;
}
let wins=0,ties=0;
const records=[];
for(let t=0;t<500;t++){
 const k=rand(4),parts=Array.from({length:1+rand(9)},()=>1+rand(100-k));
 const r=plan(100,k,parts,850);
 assert.equal(r.groups.length,oracle(parts.map(x=>x+k),100));
 assert.deepEqual(r.groups.flat().sort((a,b)=>a-b),[...parts].sort((a,b)=>a-b));
 assert(r.groups.every(g=>g.reduce((a,b)=>a+b+k,0)<=100));
 assert.equal(r.length+r.loss+r.offcut,100*r.groups.length);
 if(r.groups.length<r.baseline.length)wins++;else ties++;
 records.push({id:t+1,k,parts,exact:r.groups.length,ffd:r.baseline.length,offcut:r.offcut});
}
const sample=[600,500,300,200,200,200];
for(const k of [0,1,3])console.log(JSON.stringify(plan(1000,k,sample,850)));
for(const args of [[0,0,[1],1],[100,-1,[1],1],[100,0,[],1],[100,2,[99],1],[100,0,[0],1],[100,0,[2.5],1],[100,0,Array(17).fill(1),1],[100,0,[1],-1]])assert.throws(()=>plan(...args));
assert.equal(plan(100,0,Array(16).fill(50),1).groups.length,8);
console.log(JSON.stringify({oracle_agreements:500,wins,ties,invalid_rejections:8,max_size_pass:true}));
if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],JSON.stringify(records,null,2));
