import {resourceAlias,canConsumeType,kinds,types} from './changes.mjs';
import {t,language,phrase} from './locale.mjs';

// Capture the two clocks at the hook, before the delay for Party chat cards.
function timestamp(){
  const at=Date.now(),seconds=game.time?.worldTime;
  if(Number.isFinite(seconds))try{
    const date=game.dolmenwood?.worldTimeToCalendar?.(seconds);
    if(date)return {at,date,seconds};
    const c=game.time.calendar?.timeToComponents?.(seconds);
    if(c)return {at,seconds,date:{year:c.year+(game.time.calendar.years?.yearZero??0),day:c.dayOfMonth+1,
      monthIndex:c.month,hour:c.hour,minute:c.minute}};
  }catch(error){console.warn('Party Inventory calendar',error)}
  return {at,seconds};
}
function worldDate(date){
  if(!date)return '';
  const key='DOLMEN.Months.'+date.monthKey;
  const month=date.monthKey?game.i18n.localize(key):null;
  const pad=x=>String(x??0).padStart(2,'0');
  const name=month&&month!==key?month:date.monthKey??pad(date.monthIndex+1);
  return `${date.day} ${name} ${date.year} · ${pad(date.hour)}:${pad(date.minute)}`;
}
function colorOf(user){
  const color=String(user?.color?.css??user?.color??'');
  return /^#[a-f0-9]{6}$/i.test(color)?color:'#634435';
}
function describe([key,...values]){
  return t(key).replace(/\{(\d)\}/g,(_,n)=>{
    const value=values[n]??'';
    const price=key==='Value {0} → {1}'||(key==='Added {0} × {1} · {2} each'&&n==='2');
    return price?String(value).replace(/\b([gcsp]p)$/,unit=>t(unit)):value;
  });
}
// Keep the event keys in local storage so old entries can also be read
// as sentences, in the language selected when the log is opened.
const priceText=value=>String(value).replace(/\b([gcsp]p)$/,unit=>t(unit));
const quoted=name=>language()==='it'?'«'+name+'»':'“'+name+'”';
const stack=(name,q)=>q!=null&&q!==1?q+' × '+quoted(name):quoted(name);
function activity(actor,message){
  if(!Array.isArray(message))return actor+' · '+message;
  const [head,...details]=message;
  const [type]=head;
  if(type==='retype')return phrase('{0} changed the type of {1} from {2} to {3}.',actor,quoted(head[1]),t(head[2]),t(head[3]));
  if(type==='consume'){
    const [,name,left]=head;
    if(!left)return phrase('{0} used the last unit of {1}.',actor,quoted(name));
    if(left===1)return phrase('{0} used one unit of {1}. One left.',actor,quoted(name));
    return phrase('{0} used one unit of {1}. {2} left.',actor,quoted(name),left);
  }
  if(type==='Added {0} × {1}')return phrase('{0} received {1}.',actor,stack(head[2],head[1]));
  if(type==='Added {0} × {1} · {2} each'||type==='Removed {0} × {1}'){
    const [,q,name,price]=head;
    return type==='Removed {0} × {1}'?phrase('{0} removed {1} from the inventory.',actor,stack(name,q)):
      phrase('{0} received {1} at {2} each.',actor,stack(name,q),priceText(price));
  }
  if(type==='Coins'){
    const units={copper:'cp',silver:'sp',gold:'gp',pellucidium:'pp'};
    const totals=index=>new Intl.ListFormat(language()).format(details.map(part=>{
      const metal=part[0].split(' ')[0];
      return part[index]+' '+t(units[metal]??metal);
    }));
    return phrase('The balance for {0} changed from {1} to {2}.',actor,totals(1),totals(2));
  }
  if(type!=='{0}')return actor+' · '+message.map(describe).join(' · ');
  const [,name,q]=head;
  const subject=quoted(name),item=stack(name,q);
  const packed=details.some(([key])=>key==='Packed in {0}');
  const equipped=details.some(([key])=>key==='Equipped');
  return details.map(([key,x,y])=>{
    switch(key){
      case 'Packed in {0}':return y?phrase('{0} moved {1} from {2} to {3}.',actor,item,quoted(y),quoted(x)):
        phrase('{0} put {1} in {2}.',actor,item,quoted(x));
      case 'Unpacked':return equipped?'':x?phrase('{0} took {1} out of {2}.',actor,item,quoted(x)):phrase('{0} unpacked {1}.',actor,item);
      case 'Equipped':return phrase('{0} equipped {1}.',actor,item);
      case 'Stowed':return packed?'':phrase('{0} stowed {1}.',actor,item);
      case 'Quantity {0} → {1}':return x===y?phrase('{0} changed the quantity of {1} and restored it to {2}.',actor,subject,y):phrase('{0} changed the quantity of {1} from {2} to {3}.',actor,subject,x,y);
      case 'Renamed from {0}':return phrase('{0} renamed {1} to {2}.',actor,quoted(x),subject);
      case 'Description updated':return phrase('{0} updated the description of {1}.',actor,subject);
      case 'Slot weight {0} → {1}':return phrase('{0} changed the slot weight of {1} from {2} to {3}.',actor,subject,x,y);
      case 'Stack size {0} → {1}':return phrase('{0} changed the stack size of {1} from {2} to {3}.',actor,subject,x,y);
      case 'Price edited':return phrase('The unit price of {0} in {1}’s inventory changed.',subject,actor);
      case 'Value hidden':return phrase('The GM hid the value of {0} in {1}’s inventory.',subject,actor);
      case 'Value revealed':return phrase('The GM revealed the unit price of {0} in {1}’s inventory as {2}.',subject,actor,priceText(x));
      case 'Value {0} → {1}':return phrase('{0} changed the unit price of {1} from {2} to {3}.',actor,subject,priceText(x),priceText(y));
      case 'Marked as treasure':return phrase('{0} marked {1} as treasure.',actor,subject);
      case 'Treasure mark removed':return phrase('{0} removed the treasure mark from {1}.',actor,subject);
      case 'Excluded from distribution':return phrase('{0} excluded {1} from automatic transfers.',actor,subject);
      case 'Included in distribution':return phrase('{0} allowed automatic transfers of {1}.',actor,subject);
      case 'Capacity changed':return phrase('{0} changed the capacity of {1}.',actor,subject);
      default:return describe([key,x,y]);
    }
  }).filter(Boolean).join(' ');
}
export const LOG_LIMIT=400;
const burstMs=3000;
const clockFormat=new Map();
function localTime(entry){
  if(!entry.at)return entry.time??'';
  const lang=language();
  if(!clockFormat.has(lang))clockFormat.set(lang,new Intl.DateTimeFormat(lang==='it'?'it-IT':'en-GB',
    {year:'numeric',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'}));
  return clockFormat.get(lang).format(entry.at);
}
function causeText(context){
  if(!context)return '';
  if(context.cause==='optimize'){
    const title=context.rollback?t('Optimization rollback'):t('Optimization');
    return title+' #'+context.batch+' · '+context.speed+' → '+context.next;
  }
  if(context.rollback)return t('Transaction rollback');
  return ['give','pay'].includes(context.cause)?t('Monetary transaction'):'';
}
function eventContext(options,id){
  const data=options?.[id];
  if(!['optimize','give','pay','transfer','balance'].includes(data?.cause))return;
  return {cause:data.cause,reason:typeof data.reason==='string'?data.reason.trim().slice(0,160):'',
    batch:data.batch,speed:data.speed,next:data.next,rollback:!!data.rollback};
}
const quantityKey='Quantity {0} → {1}';
// Capture changes even while the inventory is closed. Newest events come first.
export function createHistory(id,canRead){
  const key=[id,game.world.id,game.user.id,'history'].join('.');
  let entries=[],stopped=false,storageWarning=false;
  try{entries=JSON.parse(localStorage.getItem(key))||[]}catch{}
  entries=Array.isArray(entries)?entries.filter(e=>typeof e?.actor==='string'):[];
  const monetary=e=>e.message?.[0]?.[0]==='Coins';
  const batch=e=>e.context?.batch&&JSON.stringify([e.userId,e.context.cause,e.context.batch,!!e.context.rollback]);
  // Keep the last twenty operations even when item activity fills the main log.
  const coinKey=key+'.coins';
  let recent=[];
  try{recent=JSON.parse(localStorage.getItem(coinKey))||[]}catch{}
  if(!Array.isArray(recent)||!recent.length)recent=entries.filter(monetary);
  function trimCoins(){
    const keys=new Set();
    recent=recent.filter(e=>{
      if(!e?.actor||!monetary(e))return false;
      const key=batch(e)||e;
      if(keys.size>=20&&!keys.has(key))return false;
      keys.add(key);
      return true;
    });
  }
  trimCoins();
  // Remove earlier public prices from the players' recent event list.
  const hidden=new Map();
  function conceal(item){
    hidden.set(item.uuid,item.name);
    for(const entry of entries){
      if(entry.actor!==item.parent.uuid||!Array.isArray(entry.message))continue;
      const [head,...details]=entry.message;
      const uid=entry.itemId??entry.addition?.uid;
      if(uid?uid!==item.id:![head[1],head[2]].includes(item.name))continue;
      if(head[0]==='Added {0} × {1} · {2} each')entry.message=[['Added {0} × {1}',head[1],head[2]]];
      else if(head[0]==='{0}'&&details.some(([k])=>k==='Value {0} → {1}'||k==='Value revealed')){
        entry.message=[head,...details.filter(([k])=>k!=='Value {0} → {1}'&&k!=='Value revealed')];
        if(entry.message.length===1)entry.message.push(['Price edited']);
      }else continue;
      formatted.delete(entry);
      scheduleSave();
    }
  }
  const items=new Map(),balances=new Map(),pending=new Set(),formatted=new WeakMap();
  // Local storage is synchronous. Coalesce bursts from one native operation
  // but flush pending entries before page teardown.
  let saveTimer;
  function scheduleSave(){
    saveTimer??=setTimeout(persist,80);
  }
  function flush(){
    if(saveTimer!=null)persist();
  }
  function persist(){
    clearTimeout(saveTimer);
    saveTimer=undefined;
    try{localStorage.setItem(key,JSON.stringify(entries));localStorage.setItem(coinKey,JSON.stringify(recent))}
    catch(error){
      if(!storageWarning)ui.notifications.warn(t('The activity log could not be saved on this device. Recent entries may be lost when you close the game.'));
      storageWarning=true;
    }
  }
  // The same cap applies to previously stored logs and new events, after
  // grouping quantity changes and ordering delayed Party chat events.
  function trimLog(){
    if(entries.length>LOG_LIMIT)entries.length=LOG_LIMIT;
  }
  if(entries.length>LOG_LIMIT){
    trimLog();
    scheduleSave();
  }
  function stop(){
    stopped=true;
    window.removeEventListener('pagehide',flush);
    flush();
    for(const event of pending)clearTimeout(event.timer);
    pending.clear();
  }
  const price=s=>String(s.cost??0)+' '+(s.costDenomination||'gp');
  const value=s=>BigInt(s.quantity??1)*BigInt(s.cost??0)*({cp:1n,sp:10n,gp:100n,pp:1000n}[s.costDenomination]??100n);
  const state=item=>{
    const unknown=!!item.flags?.[id]?.unknownValue;
    if(unknown&&!game.user.isGM){
      if(hidden.get(item.uuid)!==item.name)conceal(item);
    }else hidden.delete(item.uuid);
    return {unknown,cp:unknown?0n:value(item.system),q:item.system.quantity??1,e:item.system.equipped,bag:item.system.containerId,treasure:!!item.flags?.[id]?.treasure,
      name:item.name,resourceAlias:resourceAlias(item),notes:item.system.notes,weight:item.system.weightSlots??0,stack:item.system.stackSize??1,
      protected:!!item.flags?.[id]?.noDistribute,price:unknown?null:price(item.system),capacity:[item.system.capacitySlots,item.system.capacityCoins].join('/')};
  };
  function consumption(item,remaining,userId){
    // Identical supplies can be split between the pack and equipped gear.
    for(const other of item.parent.items.contents){
      if(other.id!==item.id&&other.type===item.type&&other.name===item.name)
        remaining+=other.system.quantity??1;
    }
    record(item.parent,userId,[['consume',item.name,remaining]],null,{itemId:item.id});
  }
  function receipt(item,data){
    return data.unknown||item.flags?.[id]?.unknownValue?[['Added {0} × {1}',data.q,item.name]]:
      [['Added {0} × {1} · {2} each',data.q,item.name,data.price]];
  }
  function record(actor,userId,message,delivery,{stamp=timestamp(),context,itemId}={}){
    if(stopped||!actor?.uuid||actor.isToken||!canRead(actor))return;
    const user=userId&&game.users.get(userId);
    const event={actor:actor.uuid,actorName:actor.name,itemId,who:user?.name??'Foundry',userId,color:colorOf(user),...stamp,message,context};
    const last=entries[0];
    if(itemId&&message.length===2&&message[1][0]===quantityKey){
      event.quantityItem=itemId;
      if(last?.quantityItem===itemId&&last.actor===event.actor&&last.userId===userId&&
         last.context?.cause===context?.cause&&last.context?.batch===context?.batch&&
         last.context?.rollback===context?.rollback&&last.message[1][2]===message[1][1]&&
         stamp.at>=last.at&&stamp.at-last.at<=burstMs){
        message[1][1]=last.message[1][1];
        entries.shift();
        const q=message[1][2]-message[1][1];
        delivery=q>0?{uid:itemId,name:message[0][1],q,id:last.addition?.id}:null;
      }
    }
    if(user?.isGM&&delivery&&!context?.rollback)event.addition={...delivery,id:delivery.id??foundry.utils.randomID()};
    // A native Party request may be attributed by a chat card after
    // subsequent edits. Preserve the actual time order.
    if(last?.at>event.at){
      const at=entries.findIndex(e=>!(e.at>event.at));
      entries.splice(at<0?entries.length:at,0,event);
    }else entries.unshift(event);
    if(monetary(event)){recent.unshift(event);trimCoins()}
    trimLog();
    scheduleSave();
  }
  function list(actors,money=false){
    const byId=new Map(actors.map((a,i)=>[a.uuid,i]));
    // If a member left the party, fill gaps from older visible log entries.
    let source=entries;
    if(money){
      const fingerprint=e=>JSON.stringify([e.actor,e.userId,e.at,e.message,batch(e)]);
      const known=new Set(recent.map(fingerprint));
      source=[...recent,...entries.filter(e=>monetary(e)&&!known.has(fingerprint(e)))];
    }
    return source.flatMap(e=>{
      const to=byId.get(e.actor),a=actors[to];
      if(!a?.linked)return [];
      const name=a.label||a.name;
      let cached=formatted.get(e);
      if(!cached||cached.name!==name||cached.lang!==language()){
        cached={name,lang:language(),row:{time:localTime(e),worldDate:worldDate(e.date),color:e.color??'#634435',
          who:e.who,cause:causeText(e.context),msg:activity(name,e.message),
          ...(monetary(e)?{batch:batch(e),reason:e.context?.reason}:{})}};
        formatted.set(e,cached);
      }
      return [{...cached.row,ids:[to],addition:e.addition?{...e.addition,to}:undefined}];
    });
  }
  // The native Stash request accepts no document options. Match only
  // the two exact expected balance changes, never an arbitrary next edit.
  const requests=new Set();
  async function stashTransfer(from,to,moved,context,request){
    const changes=new Map([from,to].map(a=>[a.uuid,Object.entries(moved).filter(([,n])=>n)
      .map(([k,n])=>[k,a.system.coins[k]??0,(a.system.coins[k]??0)+(a===from?-n:n)])]));
    const ticket={changes,context};
    requests.add(ticket);
    const expire=()=>requests.delete(ticket);
    try{
      const result=await request();
      if(result||game.user.isGM)expire();
      else if(requests.has(ticket))setTimeout(expire,8000);
      return result;
    }catch(error){expire();throw error}
  }
  function match(a,old,coins){
    for(const ticket of requests){
      const expected=ticket.changes.get(a.uuid);
      if(!expected||!expected.every(([k,x,y])=>(old[k]??0)===x&&coins[k]===y))continue;
      if(Object.keys(coins).some(k=>coins[k]!==old[k]&&!expected.some(([m])=>m===k)))continue;
      return ticket;
    }
  }
  function register(refresh,on=Hooks.on.bind(Hooks),notify=()=>{}){
    window.addEventListener('pagehide',flush);
    function baseline(a){
      if(!canRead(a)||a.isToken)return;
      for(const item of a.items.contents)if('weightSlots' in item.system)items.set(item.uuid,state(item));
      balances.set(a.uuid,{...a.system.coins});
    }
    function forget(a){
      balances.delete(a.uuid);
      for(const item of a.items.contents)items.delete(item.uuid);
      for(const event of pending)if(event.a===a){clearTimeout(event.timer);pending.delete(event)}
    }
    for(const a of game.actors.contents)baseline(a);
    on('createActor',baseline);
    on('deleteActor',forget);
    on('updateActor',(a,patch)=>{
      if(!patch?.ownership&&!Object.keys(patch??{}).some(k=>k.startsWith('ownership.')))return;
      if(!canRead(a))forget(a);
      else if(!balances.has(a.uuid))baseline(a);
    });
    function created(item,options,userId){
      const a=item.parent;
      if(!canRead(a)||!('quantity' in item.system)||!('weightSlots' in item.system))return;
      const data=state(item);
      items.set(item.uuid,data);
      notify({a,item,after:data});
      if(options?.[id]?.cause==='retype')return;
      const event={a,item,itemId:item.id,userId,q:data.q,stamp:timestamp(),context:eventContext(options,id)};
      if(event.context?.cause==='optimize'){
        record(a,userId,receipt(item,data),
          data.q>0?{uid:item.id,name:item.name,q:data.q}:null,event);
        return;
      }
      // A Party request is written by the GM. Allow its native chat card
      // to identify the requesting player before issuing a GM notice.
      pending.add(event);
      event.timer=setTimeout(()=>{
        pending.delete(event);
        if(!a.items.get(item.id))return;
        record(a,event.userId,receipt(item,data),
          data.q>0&&!event.child?{uid:item.id,name:item.name,q:data.q}:null,event);
        refresh(a);
      },650);
      if(data.bag&&Array.from(pending).some(e=>e.a===a&&e.item.id===data.bag))event.child=true;
    }
    function attribute(message){
      if(!pending.size)return;
      const info=message.flags?.dolmenwood?.partyMove;
      if(!info)return;
      const line=info.lines.at(-1)??'';
      for(const event of pending){
        if(!game.users.get(event.userId)?.isGM)continue;
        if((event.a.type==='Party')!==(info.kind==='deposit'))continue;
        if(line.includes(foundry.utils.escapeHTML(event.item.name)))event.userId=info.userId;
      }
    }
    on('createChatMessage',attribute);
    on('updateChatMessage',attribute);
    on('createItem',created);
    on('updateItem',(item,changes,options,userId)=>{
      const a=item.parent;
      if(!canRead(a)||!('weightSlots' in item.system))return;
      const before=items.get(item.uuid),now=state(item),details=[];
      items.set(item.uuid,now);
      if(!before)return;
      if(before.q!==now.q||before.name!==now.name||before.resourceAlias!==now.resourceAlias||before.cp!==now.cp||before.unknown!==now.unknown||before.treasure!==now.treasure)notify({a,item,before,after:now});
      if(options?.[id]?.cause==='consume'&&canConsumeType(item.type)&&now.q===before.q-1){
        consumption(item,now.q,userId);
        return;
      }
      if(before.q!==now.q)details.push(['Quantity {0} → {1}',before.q,now.q]);
      if(before.name!==now.name)details.push(['Renamed from {0}',before.name]);
      if(before.notes!==now.notes)details.push(['Description updated']);
      if(before.weight!==now.weight)details.push(['Slot weight {0} → {1}',before.weight,now.weight]);
      if(before.stack!==now.stack)details.push(['Stack size {0} → {1}',before.stack,now.stack]);
      if(before.unknown!==now.unknown)details.push(now.unknown?['Value hidden']:['Value revealed',now.price]);
      else if(!now.unknown&&before.price!==now.price)details.push(['Value {0} → {1}',before.price,now.price]);
      if(before.e!==now.e)details.push([now.e?'Equipped':'Stowed']);
      if(before.bag!==now.bag){
        const previous=before.bag?a.items.get(before.bag)?.name:null;
        details.push(now.bag?['Packed in {0}',a.items.get(now.bag)?.name??'—',previous]:['Unpacked',previous]);
      }
      if(before.treasure!==now.treasure)details.push([now.treasure?'Marked as treasure':'Treasure mark removed']);
      if(before.protected!==now.protected)details.push([now.protected?'Excluded from distribution':'Included in distribution']);
      if(before.capacity!==now.capacity)details.push(['Capacity changed']);
      if(details.length)record(a,userId,[['{0}',item.name,now.q],...details],
        now.q>before.q?{uid:item.id,name:item.name,q:now.q-before.q}:null,{itemId:item.id,context:eventContext(options,id)});
    });
    on('deleteItem',(item,options,userId)=>{
      items.delete(item.uuid);
      if(!('weightSlots' in item.system)||!canRead(item.parent))return;
      notify({a:item.parent,item,before:state(item)});
      const conversion=options?.[id];
      if(conversion?.cause==='retype'){
        if(!conversion.rollback)record(item.parent,userId,[['retype',conversion.name,
          types[kinds.indexOf(item.type)],types[kinds.indexOf(conversion.to)]]]);
        return;
      }
      if(options?.[id]?.cause==='consume'&&canConsumeType(item.type)&&item.system.quantity===1){
        consumption(item,0,userId);
        return;
      }
      record(item.parent,userId,[['Removed {0} × {1}',item.system.quantity??1,item.name]],null,{context:eventContext(options,id)});
    });
    on('preUpdateActor',(a,changes,options)=>{
      if(!game.user.isGM||!requests.size||!a.system.coins||options[id])return;
      const old=a.system.coins,coins={...old,...changes.system?.coins};
      for(const k of Object.keys(old))coins[k]=changes['system.coins.'+k]??coins[k];
      const ticket=match(a,old,coins);
      if(ticket)options[id]=ticket.context;
    });
    on('updateActor',(a,changes,options,userId)=>{
      if(!a.system.coins||!canRead(a)||a.isToken)return;
      if(!balances.has(a.uuid)){baseline(a);return}
      if(!changes.system?.coins&&!Object.keys(changes).some(k=>k.startsWith('system.coins')))return;
      const old=balances.get(a.uuid),coins={...a.system.coins};
      balances.set(a.uuid,coins);
      if(!old)return;
      const delta=Object.keys(coins).filter(k=>old[k]!==coins[k]).map(k=>[k+' {0} → {1}',old[k],coins[k]]);
      if(!delta.length)return;
      let context=eventContext(options,id);
      if(requests.size&&game.users.get(userId)?.isGM){
        const ticket=match(a,old,coins);
        if(ticket&&(!context||context.batch===ticket.context.batch)){
          context=ticket.context;
          ticket.changes.delete(a.uuid);
          if(!ticket.changes.size)requests.delete(ticket);
        }
      }
      if((context?.cause==='give'||context?.cause==='pay')&&game.users.get(userId)?.isGM)notify({a,coins,old,context});
      record(a,userId,[['Coins'],...delta],null,{context});
    });
  }
  return {register,list,stop,stashTransfer};
}
