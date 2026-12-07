"use strict";
const catalog=[
 ["P01","Aster Steel Flask 750 ml"],["P02","Aster Steel Flask 500 ml"],["P03","Aster Glass Flask 750 ml"],
 ["P04","Kite Desk Lamp Mini"],["P05","Kite Desk Lamp Pro"],["P06","Orbit Travel Mug 350 ml"],
 ["P07","Orbit Travel Mug 500 ml"],["P08","Luma Lunch Box Duo"]
].map(([id,name])=>({id,name}));
const sites=["Central depot","Dadar store","Powai store","Thane store"];
const lots=["B41","B42","B43"];
// Each independently labelled fixture represents a traceable source lot.
const events=[];
for(const [index,p] of catalog.entries())for(const [j,lot] of lots.entries()){
 const scale=index+1;
 const order=[sites[1+j%3],sites[1+(j+1)%3],sites[1+(j+2)%3]];
 const rows=[
 [1,"Supplier",sites[0],120*scale+20*j],
 [2,sites[0],order[0],50*scale],
 [3,sites[0],order[1],40*scale],
 [4,order[0],"Sold",18*scale],
 [5,order[1],"Sold",12*scale],
 [6,order[0],order[1],8*scale],
 [7,order[1],"Sold",5*scale],
 [8,sites[0],order[2],j===0?0:10*scale],
 [9,order[2],"Sold",j===0?0:2*scale]
 ];
 for(const [day,from,to,qty] of rows)if(qty)events.push({id:p.id+"-"+lot+"-"+day,sku:p.id,lot,day,from,to,qty});
}
function normalize(s){return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/([0-9])\s+(ml)\b/g,"$1$2").replace(/[^a-z0-9]+/g," ").trim();}
function grams(s){const out=new Set();for(const t of s.split(" ").filter(Boolean)){const padded="  "+t+" ";for(let i=0;i+3<=padded.length;i++)out.add(padded.slice(i,i+3));}return out;}
function jaccard(a,b){let both=0;for(const t of a)if(b.has(t))both++;return both/(a.size+b.size-both||1);}
function candidates(q){const query=normalize(q);if(!query)return [];
 const qTokens=new Set(query.split(" ")),qGrams=grams(query);
 return catalog.map(p=>{const v=normalize(p.name),tokens=jaccard(qTokens,new Set(v.split(" "))),tri=jaccard(qGrams,grams(v));return {...p,tokens,tri,score:.65*tri+.35*tokens};}).filter(p=>p.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));}
function trace(sku,lot,day,ledger=events){
 if(!catalog.some(p=>p.id===sku)||!lots.includes(lot)||!Number.isInteger(day)||day<1||day>9)throw Error("Choose a listed SKU, batch and day.");
 const rows=ledger.filter(e=>e.sku===sku&&e.lot===lot&&e.day<=day).sort((a,b)=>a.day-b.day);
 const stock=Object.fromEntries(sites.map(s=>[s,0])),soldAt={...stock},seen=new Set();let received=0,sold=0;
 for(const e of rows){
  if(seen.has(e.id)||!Number.isInteger(e.qty)||e.qty<=0||!Number.isInteger(e.day)||e.day<1||(!sites.includes(e.from)&&e.from!=="Supplier")||(!sites.includes(e.to)&&e.to!=="Sold")||e.from===e.to||(e.from==="Supplier"&&e.to==="Sold"))throw Error("Invalid event: "+e.id);
  seen.add(e.id);
  if(e.from==="Supplier")received+=e.qty;else{if(stock[e.from]<e.qty)throw Error("Insufficient lot balance: "+e.id);stock[e.from]-=e.qty;}
  if(e.to==="Sold"){sold+=e.qty;soldAt[e.from]+=e.qty;}else stock[e.to]+=e.qty;
 }
 const onHand=Object.values(stock).reduce((a,b)=>a+b,0);return {received,sold,onHand,stock,soldAt,rows};
}
function parseLedger(text){
 const lines=text.trim().split(/\r?\n/);
 if(lines.shift()?.trim()!=="id,sku,lot,day,from,to,qty"||!lines.length||lines.length>5000)throw Error("Use the displayed header and 1–5000 event rows.");
 const ids=new Set(),batches=new Map();
 const records=lines.map((line,index)=>{
  const cells=line.split(",").map(v=>v.trim());
  if(cells.length!==7)throw Error("Expected seven fields on line "+(index+2));
  const [id,sku,lot,d,from,to,q]=cells,day=Number(d),qty=Number(q);
  if(!id||ids.has(id)||!catalog.some(p=>p.id===sku)||!lots.includes(lot)||!Number.isInteger(day)||day<1||day>9||!Number.isSafeInteger(qty)||qty<1||qty>1000000)throw Error("Invalid identifier, day or quantity on line "+(index+2));
  ids.add(id);batches.set(sku+"/"+lot,[sku,lot]);return {id,sku,lot,day,from,to,qty};
 });
 for(const [sku,lot] of batches.values())trace(sku,lot,9,records);
 return records;
}
if(typeof module!=="undefined")module.exports={catalog,sites,lots,events,normalize,candidates,trace,parseLedger};
