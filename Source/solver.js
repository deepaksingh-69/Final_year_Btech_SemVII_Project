"use strict";
function plan(stock, kerf, parts, price) {
  if (!Number.isSafeInteger(stock) || stock < 1 || stock > 1000000) throw Error("Stock must be 1 to 1,000,000 whole mm.");
  if (!Number.isSafeInteger(kerf) || kerf < 0 || kerf > stock) throw Error("Enter a whole blade allowance between zero and stock length.");
  if (!Number.isFinite(price) || price < 0 || price > 10000000) throw Error("Enter a stock price between 0 and 10,000,000 INR.");
  if (!Array.isArray(parts) || parts.length < 1 || parts.length > 16) throw Error("Enter between 1 and 16 pieces.");
  if (parts.some(p => !Number.isSafeInteger(p) || p <= 0 || p + kerf > stock)) throw Error("Each piece must be positive whole mm and fit with its blade allowance.");
  const baseline = [];
  for (const part of [...parts].sort((a,b)=>b-a)) {
    let bar = baseline.find(b => b.load + part + kerf <= stock);
    if (!bar) { bar = {load:0,parts:[]}; baseline.push(bar); }
    bar.load += part + kerf;
    bar.parts.push(part);
  }
  // For a fixed subset fewer bars dominates; for equal counts a smaller open load dominates.
  const size = 1 << parts.length;
  const bars = new Uint8Array(size), load = new Int32Array(size), last = new Uint8Array(size);
  for (let mask=1; mask<size; mask++) {
    bars[mask] = 255;
    for (let i=0; i<parts.length; i++) {
      if (!(mask & (1<<i))) continue;
      const prev = mask ^ (1<<i), width = parts[i] + kerf;
      const fresh = !prev || load[prev] + width > stock;
      const count = bars[prev] + Number(fresh), newLoad = fresh ? width : load[prev]+width;
      if (count < bars[mask] || (count === bars[mask] && newLoad < load[mask])) {
        bars[mask]=count; load[mask]=newLoad; last[mask]=i;
      }
    }
  }
  const groups=[];
  for(let mask=size-1; mask;) {
    const i=last[mask], prev=mask^(1<<i);
    if(!groups.length) groups.push([]);
    groups[groups.length-1].push(parts[i]);
    if(prev && bars[mask]>bars[prev]) groups.push([]);
    mask=prev;
  }
  groups.reverse();
  const length=parts.reduce((a,b)=>a+b,0), loss=kerf*parts.length;
  return {groups,baseline,length,loss,offcut:stock*groups.length-length-loss,
    lower:Math.ceil((length+loss)/stock),saving:(baseline.length-groups.length)*price};
}
if(typeof module !== "undefined") module.exports=plan;
