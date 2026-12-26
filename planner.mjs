// Rows are interchangeable treasure stacks. Each
// character has one ordinary bin and may have weight-ignoring containers.
// Work in integer tenths of a slot for treasure and whole units for coins.
const used=(g,q)=>Math.ceil(q/g.stack)*g.weight;
const limit=(g,r)=>g.weight?Math.floor(r/g.weight)*g.stack:g.q;
const sum=xs=>xs.reduce((a,b)=>a+b,0);
function better(a,b){
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i];
  return false;
}
function maximum(n,allowed){
  if(!allowed(0))return -1;
  let lo=0,hi=Math.min(n,Number.MAX_SAFE_INTEGER);
  while(lo<hi){
    const mid=lo+Math.ceil((hi-lo)/2);
    if(mid===lo)break;
    if(allowed(mid))lo=mid;
    else hi=mid-1;
  }
  return lo;
}

// Speed feasibility needs only complete stacks and at most one partial
// stack per group. Splitting a stack further cannot reduce the required space.
function fit(groups,rooms,people,coinSlots){
  const dead=new Set();
  const order=groups.map((_,i)=>i).sort((a,b)=>groups[b].weight-groups[a].weight);
  const need=[...order.map(i=>used(groups[i],groups[i].q)),0];
  for(let i=order.length-1;i>=0;i--)need[i]+=need[i+1];
  let budget=180000;
  function place(k){
    // A purse needs whole ordinary slots. Magic bags only hold treasure.
    if(need[k]+10*coinSlots>sum(rooms))return false;
    if(coinSlots&&sum(rooms.slice(0,people).map(r=>Math.floor(r/10)))<coinSlots)return false;
    if(k===order.length)return true;
    const g=groups[order[k]];
    const key=k+'|'+rooms.slice(0,people).sort((a,b)=>b-a).join(',')+'|'+rooms.slice(people).sort((a,b)=>b-a).join(',');
    if(dead.has(key))return false;
    const bins=rooms.map((r,j)=>j).sort((a,b)=>rooms[b]-rooms[a]);
    const remaining=[...bins.map(bin=>limit(g,rooms[bin])),0];
    for(let i=bins.length-1;i>=0;i--)remaining[i]+=remaining[i+1];
    function take(j,n){
      if(--budget<0)throw new RangeError('packing');
      if(!n)return place(k+1);
      if(j===bins.length)return false;
      const bin=bins[j],rest=remaining[j+1];
      const hi=Math.min(n,limit(g,rooms[bin])),lo=Math.max(0,n-rest);
      for(let q=hi;q>=lo;q=q%g.stack?q-q%g.stack:q-g.stack){
        const w=used(g,q);
        rooms[bin]-=w;
        if(take(j+1,n-q))return true;
        rooms[bin]+=w;
      }
      return false;
    }
    if(take(0,g.q))return true;
    dead.add(key);
    return false;
  }
  return place(0);
}

// Assign identical units to the least wealthy recipient with free capacity.
// Binary search over the next marginal cost avoids iterating over large purses.
function equalUnits(count,unit,values,caps,preferred){
  if(sum(caps)<count)return null;
  if(!unit)unit=1;
  if(!count)return values.map(()=>0);
  const low=Math.min(...values);
  const level=low+maximum(Math.max(...values)-low+count*unit,x=>
    sum(values.map((v,i)=>Math.min(caps[i],Math.max(0,Math.ceil((low+x-v)/unit)))))<count);
  const amounts=values.map((v,i)=>Math.min(caps[i],Math.max(0,Math.ceil((level-v)/unit))));
  let left=count-sum(amounts);
  const ids=values.map((_,i)=>i).sort((i,j)=>
    (values[i]+amounts[i]*unit)-(values[j]+amounts[j]*unit)||
    Number(preferred[j]>amounts[j])-Number(preferred[i]>amounts[i]));
  for(const i of ids)if(left&&amounts[i]<caps[i]){amounts[i]++;left--}
  return amounts;
}
// The party can only go as fast as its slowest non-participant. Once
// that speed is reached, extra transfers serve no purpose.
function fasterRooms(bins,people,ceiling,feasible){
  const initial=Math.min(ceiling,...people.map(p=>p.current));
  const roomsAt=s=>bins.map(bin=>bin.magic?bin.space:maximum(bin.space,x=>people[bin.owner].speed(x)>=s));
  let lo=initial,hi=Math.min(ceiling,...people.map(p=>p.speed(0))),rooms;
  // Several speed targets often describe the very same slot band.
  // Never run the packing search twice for an identical capacity vector.
  const tried=new Map();
  while(hi>lo){
    const mid=lo+Math.ceil((hi-lo)/2),candidate=roomsAt(mid);
    const key=candidate.join(',');
    if(!tried.has(key))tried.set(key,candidate.every(r=>r>=0)&&feasible(candidate));
    if(tried.get(key)){lo=mid;rooms=candidate}
    else hi=mid-1;
  }
  return rooms;
}

// Every coin weighs the same. At the target speed each overfull purse
// must give up its exact excess. Never touch another payer or make change.
function distributeCoins(purses,totals,caps){
  const free=caps.map((cap,i)=>cap-totals[i]),moves=[];
  const donors=free.map((_,i)=>i).filter(i=>free[i]<0).sort((a,b)=>free[a]-free[b]);
  const choose=(values,need)=>values.reduce((best,n,i)=>{
    if(n<=0)return best;
    if(best<0)return i;
    const prev=values[best];
    return (prev<need?n>prev:n>=need&&n<prev)?i:best;
  },-1);
  for(const from of donors){
    // Choose denominations for the entire excess before splitting it
    // across recipients. Prefer one denomination and break ties by value.
    const purse=purses[from],left=purse.map(()=>0);
    let need=-free[from];
    while(need>0){
      const available=purse.map((n,d)=>n-left[d]);
      const single=available.findIndex(n=>n>=need);
      const d=single>=0?single:available.indexOf(Math.max(...available));
      const q=Math.min(need,available[d]);
      left[d]+=q;need-=q;
    }
    while(free[from]<0){
      const to=choose(free,-free[from]);
      let n=Math.min(-free[from],free[to]);
      const amounts=left.map(()=>0);
      free[from]+=n;free[to]-=n;
      while(n>0){
        const d=choose(left,n),q=Math.min(n,left[d]);
        amounts[d]+=q;left[d]-=q;n-=q;
      }
      moves.push({from,to,amounts});
    }
  }
  return moves;
}

// Keep native stacks separate during minimisation. A source may keep
// its exact place, even if other stacks with the same data must move.
// For a finite ordinary container, never take more space than before.
// Extra items may always go loose or into a weight-ignoring container.
function placements(g,bins){
  const cells=g.sources.map(s=>({
    bin:s.bin,source:s,initial:s.q/g.units,
    cap:s.it.containerId&&!bins[s.bin].magic?Math.ceil(s.q/g.units/g.stack)*g.stack:g.q
  }));
  for(let bin=0;bin<bins.length;bin++){
    if(!cells.some(c=>c.bin===bin&&c.cap>=g.q))cells.push({bin,initial:0,cap:g.q});
  }
  return cells;
}

export function planInventory(groups,bins,people,ceiling,purses,perSlot){
  const totals=purses.map(sum),total=sum(totals);
  const coinSlots=Math.ceil(total/perSlot);
  const room=fasterRooms(bins,people,ceiling,r=>fit(groups,r.slice(),people.length,coinSlots));
  if(!room)return;

  // For each treasure layout the minimum coin transfer is exactly the
  // excess over the remaining purse capacities. Count each unit once.
  // Break ties in favour of a single category, then fewer changes.
  const order=groups.map(g=>({g,cells:placements(g,bins)}))
    .sort((a,b)=>b.g.weight-a.g.weight);
  const demand=room.map((_,j)=>10*Math.ceil((totals[j]??0)/perSlot)),chosen=[],memo=new Map();
  for(const {g,cells} of order)for(const c of cells)demand[c.bin]+=used(g,c.initial);
  let budget=180000,best=[Infinity,Infinity,Infinity],result;
  function search(k,moved,edits){
    const caps=totals.map((_,i)=>Math.floor(room[i]/10)*perSlot);
    if(sum(caps)<total)return;
    const excess=sum(totals.map((n,i)=>Math.max(0,n-caps[i])));
    if(moved+excess>best[0])return;
    if(k===order.length){
      const coins=excess?distributeCoins(purses,totals,caps):[];
      const score=[moved+excess,Number(moved>0&&excess>0),edits+2*coins.length];
      if(!better(score,best))return;
      best=score;
      result={coins,changes:chosen.filter(row=>row.length).map(row=>row.map(c=>({...c})))};
      return;
    }
    const {g,cells}=order[k];
    // One unit can free at most one stack (or one slot for a coin).
    const extra=sum(room.map((r,j)=>Math.ceil(Math.max(0,demand[j]-r)/Math.max(10,g.weight))));
    if(!better([moved+extra,0,edits+(extra?2:0)],best))return;
    const key=k+'|'+room.join(','),seen=memo.get(key);
    if(seen&&!better([moved,edits],seen))return;
    memo.set(key,[moved,edits]);
    const row=chosen[k]=[];
    const rest=[...cells.map(c=>Math.min(c.cap,limit(g,room[c.bin]))),0];
    for(let i=cells.length-1;i>=0;i--){
      const c=cells[i];
      demand[c.bin]-=used(g,c.initial);
      rest[i]+=rest[i+1];
    }
    function assign(i,left,cost,count){
      if(--budget<0)throw new RangeError('packing');
      if(!better([cost,0,count],best))return;
      if(i===cells.length){
        if(!left)search(k+1,cost,count);
        return;
      }
      const c=cells[i],j=c.bin;
      const lo=Math.max(0,left-rest[i+1]),hi=Math.min(left,c.cap,limit(g,room[j]));
      if(lo>hi)return;
      const start=Math.min(hi,Math.max(lo,c.initial));
      function take(q){
        const w=used(g,q),changed=q!==c.initial;
        room[j]-=w;
        if(changed)row.push({g,...c,q});
        assign(i+1,left-q,cost+Math.max(0,c.initial-q)*g.units,count+Number(changed));
        if(changed)row.pop();
        room[j]+=w;
      }
      take(start);
      for(let q=start-1;q>=lo&&cost+(c.initial-q)*g.units<=best[0];q--)take(q);
      for(let q=start+1;q<=hi&&moved+(q-c.initial)*g.units<=best[0];q++)take(q);
    }
    assign(0,g.q,moved,edits);
    for(const c of cells)demand[c.bin]+=used(g,c.initial);
  }
  search(0,0,0);
  if(!result)throw new RangeError('packing');
  return result;
}

// Payments are previewed and then recomputed from fresh native purses on save.
// -1 denotes a reward from, or a payment to, somebody outside the party.
const rates=[1,10,100,1000];
const value=c=>sum(c.map((n,d)=>n*rates[d]));
const changeFor=n=>rates.map((r,d)=>d===3?Math.floor(n/r):Math.floor(n/r)%10);
function split(n,limits){
  if(sum(limits)<n)throw new Error('Insufficient funds.');
  if(!n)return limits.map(()=>0);
  return equalUnits(n,1,limits.map(()=>0),limits,limits.map(()=>0));
}
export function settlement({from,to,amounts,change},purse){
  if(!Array.isArray(amounts)||amounts.length!==4||!amounts.every(x=>Number.isSafeInteger(x)&&x>=0)
    ||!Number.isSafeInteger(value(amounts))||value(amounts)<=0)throw new Error('Enter a positive amount.');
  if(![from,to].every(xs=>Array.isArray(xs)&&xs.length&&(!xs.includes(-1)||xs.length===1))||
     new Set([...from,...to]).size!==from.length+to.length||from[0]===-1&&to[0]===-1)
    throw new Error('Choose separate payers and recipients.');
  const debit=from.map(i=>({i,out:[0,0,0,0],back:[0,0,0,0],coins:i===-1?amounts:purse(i)}));
  const credit=to.map(i=>({i,in:[0,0,0,0]}));
  if(change){
    const portions=split(value(amounts),debit.map(x=>value(x.coins)));
    debit.forEach((payer,k)=>{
      let left=portions[k];
      for(let d=3;d>=0;d--){
        payer.out[d]=Math.min(payer.coins[d],Math.floor(left/rates[d]));
        left-=payer.out[d]*rates[d];
      }
      if(left){
        const d=rates.findIndex((r,d)=>payer.coins[d]>payer.out[d]&&r>=left);
        // The larger coin covers the whole remainder. Keep smaller
        // coins in the purse instead of spending them and returning change.
        payer.out[d]++;
        payer.out.fill(0,0,d);
        payer.back=changeFor(value(payer.out)-portions[k]);
      }
    });
    const payouts=split(value(amounts),to.map(()=>value(amounts)));
    credit.forEach((x,k)=>x.in=changeFor(payouts[k]));
  }else{
    for(let d=3;d>=0;d--){
      const portions=split(amounts[d],debit.map(x=>x.coins[d]));
      debit.forEach((payer,k)=>payer.out[d]=portions[k]);
      const payouts=equalUnits(amounts[d],rates[d],credit.map(x=>value(x.in)),to.map(()=>amounts[d]),to.map(()=>0));
      credit.forEach((x,k)=>x.in[d]=payouts?.[k]??0);
    }
  }
  return {debit,credit};
}
