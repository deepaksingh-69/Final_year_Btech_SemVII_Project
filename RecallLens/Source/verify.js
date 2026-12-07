const assert=require("node:assert/strict");
const {catalog,sites,lots,events,candidates,trace,parseLedger}=require("./engine");
const cases=[],queries=[];let top=0,exact=0;
for(const p of catalog){
 const words=p.name.toLowerCase().split(" ");
 const variants=[p.name,words.slice().reverse().join(" "),p.name.replace(/(.)/,"$1x"),p.name.replace(/\s+/g,"-")];
 for(const q of variants){const a=candidates(q);assert(a.length);top+=Number(a[0].id===p.id);exact+=Number(q.toLowerCase()===p.name.toLowerCase());queries.push({q,id:p.id,found:a[0].id,score:a[0].score});}
 for(const lot of lots)for(let day=1;day<=9;day++){
  const r=trace(p.id,lot,day),rows=events.filter(e=>e.sku===p.id&&e.lot===lot&&e.day<=day);
  const sum=rows=>rows.reduce((a,b)=>a+b.qty,0);
  for(const s of sites){assert.equal(r.stock[s],sum(rows.filter(e=>e.to===s))-sum(rows.filter(e=>e.from===s)));assert.equal(r.soldAt[s],sum(rows.filter(e=>e.from===s&&e.to==="Sold")));}
  assert.equal(r.received,sum(rows.filter(e=>e.from==="Supplier")));assert.equal(r.sold,sum(rows.filter(e=>e.to==="Sold")));assert.equal(r.received,r.onHand+r.sold);cases.push({sku:p.id,lot,day,...r,rows:undefined});
 }
}
const hdr="id,sku,lot,day,from,to,qty\n",receipt="R1,P01,B41,1,Supplier,Central depot,40";
const examples=[receipt+"\n"+receipt,receipt+"\nT1,P01,B41,2,Central depot,Thane store,50",receipt.replace("P01","P00"),receipt.replace("B41","X"),receipt.replace(",1,",",0,"),receipt.replace("40","-2"),receipt.replace("Central depot","Mystery"),receipt.replace("Central depot","Sold")];
for(const invalid of examples)assert.throws(()=>parseLedger(hdr+invalid));assert.equal(parseLedger(hdr+receipt).length,1);
assert.deepEqual(candidates("   "),[]);assert.throws(()=>trace("P01","b41",9));assert.throws(()=>trace("P01","B41",10));
console.log(JSON.stringify({snapshots:cases.length,locations:cases.length*sites.length,queries:queries.length,top,exact,invalidLedgers:examples.length,events:events.length}));
if(process.argv[2])require("node:fs").writeFileSync(process.argv[2],JSON.stringify({catalog,sites,lots,events,cases,queries,top,exact},null,2));
