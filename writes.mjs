import {formattedNotes} from './description.mjs';
import {canConsumeType,kinds} from './changes.mjs';
import {storeAppraisal,storeGMNote} from './appraisals.mjs';
import {t} from './locale.mjs';
import {settlement} from './planner.mjs';
import {ID, owner, canRead, config, metals, stackKey} from './world.mjs';

const check=(condition,message)=>{if(!condition)throw new Error(t(message))};
const stale="Inventory changed. Check the current values and try again.";
const denied="You do not have permission for this change.";
const positive=n=>Number.isSafeInteger(n)&&n>0;
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const validWeight=n=>Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER;
const fields=values=>Object.fromEntries(metals.map((key,i)=>[key,values[i]]));
const copy=value=>JSON.parse(JSON.stringify(value));
function worldActor(uuid){
  if(!uuid)return;
  const doc=game.actors.get(uuid.split('.').at(-1));
  return doc?.uuid===uuid?doc:null;
}
async function configure(action,p,view,party){
  check(game.user.isGM&&party&&view.party===party.uuid,denied);
  check(JSON.stringify(config(party))===view.revision,stale);
  const prefs=copy(config(party));
  prefs.sources??={};
  prefs.sections??=[];
  let focus;
  const tabs=view.allTabs.map(i=>view.actors[i].uuid);
  if(action==='memberTabs'){
    const members=new Set(view.actors.slice(0,view.partyIndex).map(a=>a.uuid));
    check(Array.isArray(p.hidden)&&p.hidden.every(uuid=>members.has(uuid)),stale);
    const groups=game.settings.get(ID,'hiddenMemberTabs')??{};
    const previous=(groups[party.id]??[]).filter(uuid=>members.has(uuid));
    check(view.actors.slice(0,view.partyIndex).every(a=>a.hiddenTab===previous.includes(a.uuid)),stale);
    await game.settings.set(ID,'hiddenMemberTabs',{...groups,[party.id]:[...new Set(p.hidden)]});
    return {message:t('Member tabs updated for everyone.')};
  }
  function position(uuid,before){
    prefs.tabs=tabs.filter(id=>id!==uuid);
    const at=before==null?prefs.tabs.length:prefs.tabs.indexOf(before);
    check(at>=0,stale);
    prefs.tabs.splice(at,0,uuid);
  }
  if(action==='tabOrder'){
    if(p.reset){
      prefs.tabs=[];prefs.customPCs=false;
    }else{
      check(tabs.includes(p.uuid),stale);
      position(p.uuid,p.before);
      const members=view.actors.slice(0,view.partyIndex).map(a=>a.uuid);
      prefs.customPCs=prefs.tabs.filter(id=>members.includes(id)).some((id,k)=>id!==members[k]);
    }
    await party.setFlag(ID,'inventory',prefs);
    return {message:t('Tab order saved.')};
  }
  if(action==='resources') prefs.resources=copy(p.resources);
  if(action==='sources'){
    for(const [index,value] of p.picks){
      const a=worldActor(view.actors[index]?.uuid);
      check(a&&view.actors[index].linked,stale);
      prefs.sources[a.id]=!!value;
    }
  }
  if(action==='unlink'){
    const a=worldActor(view.actors[p.index]?.uuid);
    check(a&&prefs.sections.some(s=>s.uuid===a.uuid),stale);
    prefs.sections=prefs.sections.filter(s=>s.uuid!==a.uuid);
    prefs.tabs=tabs.filter(id=>id!==a.uuid);
    prefs.sources[a.id]=false;
  }
  if(action==='section'){
    const label=p.title.trim();
    check(label&&label.length<=40,t("Enter a section name."));
    let a;
    if(!p.uuid){
      let folder=game.folders.find(f=>f.type==='Actor'&&!f.folder&&f.name==='Party Inventories');
      if(!folder)folder=await Folder.create({type:'Actor',name:'Party Inventories'});
      check(folder,t("Could not create the inventory folder."));
      a=await Actor.create({type:'Vehicle',folder:folder.id,name:label},{renderSheet:false});
    }else{
      a=worldActor(p.uuid);
      check(a&&['Adventurer','Horse','Vehicle','Creature'].includes(a.type),stale);
      const index=view.actors.findIndex(actor=>actor.uuid===a.uuid);
      check(p.editing?index>view.partyIndex:index===-1,stale);
    }
    check(a&&a.type!=='Party',stale);
    const link=prefs.sections.find(s=>s.uuid===a.uuid);
    if(link)link.label=label;
    else prefs.sections.push({uuid:a.uuid,label});
    if('before' in p)position(a.uuid,p.before);
    prefs.sources[a.id]=!!p.counted;
    focus=a.uuid;
  }
  await party.setFlag(ID,'inventory',prefs);
  return {focus};
}
function price(p){
  check(valid(p.cost)&&['cp','sp','gp','pp'].includes(p.costDenomination),t("Invalid price."));
  return {'system.cost':p.cost,'system.costDenomination':p.costDenomination};
}
function roomFor(native,a,id,it,q,slots){
  const bag=a.items.get(id);
  check(bag?.type==='Container'&&it.type!=='Container',t("Invalid container."));
  if(bag.system.infiniteCapacity)return;
  const key=slots?'weightSlots':'weightCoins';
  const weight=(s,n)=>native.calcItemWeight({system:{[key]:s[key],stackSize:s.stackSize,quantity:n}},key);
  const used=a.items.contents.filter(x=>(it.parent!==a||x.id!==it.id)&&x.system.containerId===id)
    .reduce((sum,x)=>sum+weight(x.system,x.system.quantity??1),0);
  check(used+weight(it.system,q)<=(slots?bag.system.capacitySlots:bag.system.capacityCoins)+1e-8,t("This container is full."));
}
async function updateItem(a,item,updates,options){
  check(await item.update(updates,options),t("The change was refused."));
}
// Build the new native Item before removing the old one. Keep the original
// untouched if the new schema, permissions or a system hook reject the change.
async function replaceType(actor,item,type,updates){
  const before=item.toObject();
  const data=copy(before);
  delete data._id;
  delete data._stats;
  data.type=type;
  for(const [path,value] of Object.entries(updates))foundry.utils.setProperty(data,path,value);
  if(type==='Container'||item.type==='Container'){
    Object.assign(data.system,{quantity:1,stackSize:1,equipped:false,containerId:''});
    for(const key of ['capacitySlots','capacityCoins','ignoreEncumbrance','infiniteCapacity'])delete data.system[key];
  }
  const context={cause:'retype',from:item.type,to:type};
  const [next]=await actor.createEmbeddedDocuments('Item',[data],{[ID]:context,renderSheet:false});
  check(next&&next.id!==item.id,'Item creation was refused.');
  try{
    check(next.type===type&&actor.items.get(next.id)===next,stale);
    check((next.system.quantity??1)===(data.system.quantity??1),stale);
    check(actor.items.get(item.id)===item&&JSON.stringify(item.toObject())===JSON.stringify(before),stale);
    check(!actor.items.contents.some(x=>x.system.containerId===item.id),stale);
    check(await item.delete({[ID]:{...context,name:next.name}}),'Item removal was refused.');
  }catch(error){
    if(actor.items.has(item.id)&&actor.items.has(next.id)){
      const undone=await next.delete({[ID]:{...context,rollback:true}}).catch(()=>false);
      check(undone,'Could not undo the type change. Check the inventory.');
    }
    throw error;
  }
}
function checkPair(from,to,party){
  check(from!==to&&canRead(from)&&canRead(to),denied);
  for(const a of [from,to]){
    check(a===party||owner(a),denied);
    if(a.type==='Party')check(a===party,denied);
  }
  if(from===party||to===party){
    check(game.user.isGM||game.users.activeGM,t("A GM must be connected to move items or coins through the Stash."));
    check(from!==party||game.user.isGM||party.system.playersMayTake,t("Stash withdrawals are locked."));
  }
}
async function transfer(native,from,to,it,quantity,party){
  checkPair(from,to,party);
  check(positive(quantity)&&quantity<=(it.system.quantity??1),stale);
  if(from!==party&&to!==party){
    check(await native.transferItem(from,to,it,{quantity}),t("Transfer was refused."));
    return;
  }
  const direction=from===party?'take':'deposit', other=from===party?to:from;
  // Same request and server-identified sender used by party-transfer.js.
  // The tablet already selected the amount. Avoid a second quantity dialog.
  const data={direction,itemId:it.id,quantity,placement:{}};
  if(game.user.isGM){
    const failure=await native.partyWrites(()=>native.performItemMove({party,other,user:game.user,...data}));
    check(!failure,t("The party refused this transfer."));
  }else{
    game.socket.emit('system.dolmenwood',{action:'partyItemMove',partyUuid:party.uuid,otherUuid:other.uuid,...data});
    return {message:t("Transfer requested from the GM.")};
  }
}
const coinContext=(cause,p)=>({cause,batch:foundry.utils.randomID(),
  reason:typeof p.reason==='string'?p.reason.trim().slice(0,160):''});
async function transferCoins(native,party,moves,commit,stash){
  const pending=new Map();
  function balance(a){
    check(a.system.coins,t("This actor has no coin purse."));
    if(!pending.has(a))pending.set(a,{coins:fields(metals.map(k=>a.system.coins[k]??0)),banked:a.system.bankedGold??0});
    return pending.get(a);
  }
  for(const {from,to,amounts} of moves){
    checkPair(from,to,party);
    const source=balance(from),target=balance(to),moved=fields(amounts);
    check(metals.every(k=>valid(moved[k])&&source.coins[k]>=moved[k]),stale);
    if(from===party||to===party){
      check(moves.length===1,t("Select a single Stash transaction."));
      const request=()=>native.requestPartyCoinMove({party,other:from===party?to:from,
        direction:from===party?'take':'deposit',coins:moved});
      const result=await stash(from,to,moved,request);
      check(!result,t("Coin transfer refused."));
      return game.user.isGM?undefined:{message:t("Transfer requested from the GM.")};
    }
    const banked=native.carryBanked({sourceCoins:source.coins,sourceBanked:source.banked,moved});
    source.banked=Math.max(0,source.banked-banked);target.banked+=banked;
    for(const k of metals){source.coins[k]-=moved[k];target.coins[k]+=moved[k]}
  }
  return commit(pending);
}

// Foundry may omit unchanged documents from a batch result. A share of
// zero is normal when there are more selected people than coins.
async function saveBalances(pending,context){
  const options=context?{[ID]:context}:{};
  const updates=[];
  for(const [a,{coins,banked}] of pending){
    const patch={_id:a.id};
    for(const k of metals){
      check(valid(coins[k]),t('Invalid balance.'));
      if(coins[k]!==(a.system.coins[k]??0))patch['system.coins.'+k]=coins[k];
    }
    if('bankedGold' in a.system&&banked!==(a.system.bankedGold??0)){
      check(Number.isFinite(banked)&&banked>=0,t('Invalid balance.'));
      patch['system.bankedGold']=banked;
    }
    if(Object.keys(patch).length>1)updates.push(patch);
  }
  check(updates.length,stale);
  if(updates.length===1){
    const [{_id,...patch}]=updates;
    const a=game.actors.get(_id);
    check(pending.has(a),stale);
    check(await a.update(patch,options),t("The change was refused."));
    return;
  }
  const ActorClass=globalThis.CONFIG?.Actor?.documentClass??Actor.implementation??Actor;
  const balances=new Map();
  for(const patch of updates){
    const actor=game.actors.get(patch._id);
    check(pending.has(actor),stale);
    balances.set(actor,{coins:fields(metals.map(k=>actor.system.coins[k]??0)),banked:actor.system.bankedGold});
  }
  const result=await ActorClass.updateDocuments(updates,options);
  const applied=new Set(result.map(doc=>doc.id??doc._id));
  if([...balances.keys()].every(a=>applied.has(a.id)))return;

  // A pre-update hook may accept one purse and reject another. Only restore
  // confirmed writes whose current values still match this operation.
  const matches=(a,b)=>metals.every(k=>(a.system.coins[k]??0)===b.coins[k])&&
    (!('bankedGold' in a.system)||a.system.bankedGold===b.banked);
  let recovered=true;
  for(const [a,old] of balances){
    if(matches(a,old))continue;
    if(!applied.has(a.id)||!owner(a)||worldActor(a.uuid)!==a||!matches(a,pending.get(a))){
      recovered=false;continue;
    }
    const restore={};
    for(const k of metals)if(old.coins[k]!==pending.get(a).coins[k])restore['system.coins.'+k]=old.coins[k];
    if('bankedGold' in a.system&&old.banked!==a.system.bankedGold)restore['system.bankedGold']=old.banked;
    try{
      const changed=await a.update(restore,{[ID]:{cause:'transfer',...context,rollback:true}});
      if(!changed||!matches(a,old))recovered=false;
    }catch(error){recovered=false;console.error(ID,'Balance rollback',error)}
  }
  check(recovered,'Some balances could not be updated. Check the affected inventories.');
  throw new Error(t('The transaction was refused. The original balances were preserved.'));
}
async function pay(native,p,resolve){
  check(game.user.isGM,denied);
  const balances=new Map();
  function purse(i){
    const a=resolve(i);
    check(owner(a)&&a.system.coins,denied);
    const c=metals.map(k=>a.system.coins[k]??0);
    check(c.every(valid),stale);
    balances.set(i,{a,c,banked:a.system.bankedGold??0});
    return c;
  }
  let plan;
  try{plan=settlement(p,purse)}catch(e){throw new Error(t(e.message))}
  const amount=c=>c.reduce((s,n,i)=>s+n*10**i,0);
  let carried=0;
  for(const x of plan.debit){
    if(x.i===-1||!x.out.some(Boolean))continue;
    const b=balances.get(x.i);
    const moved=x.out.map((n,d)=>n-x.back[d]);
    const banked=native.carryBanked({sourceCoins:fields(b.c),sourceBanked:b.banked,moved:fields(moved)});
    carried+=banked;
    b.banked=Math.max(0,b.banked-banked);
    b.c=b.c.map((n,d)=>n-moved[d]);
  }
  for(const x of plan.credit){
    if(x.i===-1||!x.in.some(Boolean))continue;
    purse(x.i);
    const b=balances.get(x.i);
    b.banked+=carried*amount(x.in)/amount(p.amounts);
    b.c=b.c.map((n,d)=>n+x.in[d]);
  }
  const pending=new Map();
  for(const {a,c,banked} of balances.values())pending.set(a,{coins:fields(c),banked});
  await saveBalances(pending,coinContext(p.give?'give':'pay',p));
  return {message:t('Payment completed.')};
}

// A packing can include simultaneous swaps. Validate the final state of
// each container before touching any document, including protected contents.
async function moveTreasures(native,p,resolve,verify,finish,context){
  const options=()=>({[ID]:{...context}});
  const rollback=()=>({[ID]:{...context,rollback:true}});
  const locked=it=>!!it?.flags?.[ID]?.noDistribute;
  const seen=new Set(),loads=new Map(),jobs=[],deletions=[];
  const snapshots=new Map();
  const snapshot=item=>({
    quantity:item.system.quantity,containerId:item.system.containerId,
    equipped:!!item.system.equipped,key:stackKey(item)
  });
  function unchanged(item,expected){
    const a=item.parent;
    check(owner(a)&&worldActor(a.uuid)===a&&a.items.get(item.id)===item,stale);
    const now=snapshot(item);
    check(Object.keys(now).every(field=>now[field]===expected[field]),stale);
  }
  const weightKey='weightSlots',changes=new Map();
  function load(a,bag,delta){
    if(!bag?.system.ignoreEncumbrance)changes.set(a,(changes.get(a)??0)+delta);
    if(!bag||bag.system.infiniteCapacity)return;
    if(!loads.has(bag))loads.set(bag,a.items.contents.filter(x=>x.system.containerId===bag.id)
      .reduce((n,x)=>n+native.calcItemWeight(x,weightKey),0));
    loads.set(bag,loads.get(bag)+delta);
  }
  function participant(i){
    check(p.ids.includes(i),denied);
    return resolve(i);
  }
  check(p.batches?.length,stale);
  for(const {sources,targets} of p.batches){
    check(sources.length&&targets.length,stale);
    const originals=sources.map(({from,uid,q})=>{
      const a=participant(from),item=a.items.get(uid),bag=a.items.get(item?.system.containerId);
      check(item&&!seen.has(item)&&item.type!=='Container'&&!item.system.equipped&&!locked(item)&&!locked(bag),denied);
      check(item.flags?.[ID]?.unknownValue||item.type==='Treasure'||item.flags?.[ID]?.treasure===true,stale);
      check(positive(q)&&q===item.system.quantity,stale);
      load(a,bag,-native.calcItemWeight(item,weightKey));
      seen.add(item);
      snapshots.set(item,snapshot(item));
      return item;
    });
    const first=originals[0],key=snapshots.get(first).key;
    check(originals.every(item=>snapshots.get(item).key===key),stale);
    if(first.system.charges?.max)check(sources.length===1&&targets.length===1,stale);
    check(sources.reduce((n,x)=>n+x.q,0)===targets.reduce((n,x)=>n+x.q,0),stale);
    for(const target of targets){
      const a=participant(target.to),bag=a.items.get(target.bag);
      check(positive(target.q)&&(!target.bag||bag?.type==='Container'&&!locked(bag)),stale);
      const qty=target.q,containerId=bag?.id??'';
      // Keep the ID of a stack moved intact between containers on the
      // same actor. Never consume a document reserved for another target.
      const idx=originals.findIndex(item=>item.parent===a&&(target.uid?item.id===target.uid:
        !targets.some(t=>t.to===target.to&&t.uid===item.id)));
      check(!target.uid||idx>=0,stale);
      const item=idx<0?null:originals.splice(idx,1)[0];
      const data=(item??first).toObject();
      delete data._id;
      Object.assign(data.system,{quantity:qty,containerId,equipped:false});
      load(a,bag,native.calcItemWeight(data,weightKey));
      jobs.push({a,item,data});
    }
    deletions.push(...originals);
  }
  for(const [bag,n] of loads)check(n<=bag.system.capacitySlots+1e-8,t('This container is full.'));
  verify(changes);
  // Preserve native IDs on the same actor. Delay removals until the receiving
  // documents have been created. Retain compensating edits for hook failures.
  const undo=[];
  try{
    for(const {a,item,data} of jobs){
      if(!item){
        const [created]=await a.createEmbeddedDocuments('Item',[data],options());
        check(created,stale);
        const saved=snapshot(created);
        undo.push(()=>{unchanged(created,saved);return created.delete(rollback())});
      }else{
        unchanged(item,snapshots.get(item));
        const patch={'system.quantity':data.system.quantity,'system.containerId':data.system.containerId};
        const old={'system.quantity':item.system.quantity,'system.containerId':item.system.containerId};
        await updateItem(a,item,patch,options());
        const saved=snapshot(item);
        undo.push(()=>{unchanged(item,saved);return item.update(old,rollback())});
      }
    }
    for(const item of deletions){
      unchanged(item,snapshots.get(item));
      const a=item.parent,old=item.toObject();
      check(await item.delete(options()),stale);
      undo.push(async()=>{
        check(!a.items.has(item.id),stale);
        const [restored]=await a.createEmbeddedDocuments('Item',[old],{keepId:true,...rollback()});
        return restored;
      });
    }
    // Keep compensating item edits available until the coin write succeeds.
    await finish();
  }catch(error){
    let restored=true;
    for(const revert of undo.reverse())try{check(await revert(),stale)}catch(e){restored=false;console.error(ID,e)}
    check(restored,'Could not undo every optimization change. Check the affected inventories and the activity log.');
    throw error;
  }
}

// Match Dolmenwood's bundle convention. Prefer the actual single item from
// the same pack to retain its native artwork, stack size and unit value.
async function droppedCopy(item,uuid){
  let data=item.toObject();
  if(data.type==='Container')data.system.quantity=1;
  const match=data.name.match(/\s*\((Bag of )?(\d+)\)\s*$/i);
  if(match&&data.type!=='Container'){
    const qty=Number(match[2])||1;
    check(positive(qty),t("Invalid quantity."));
    const baseName=data.name.slice(0,match.index).trim();
    const key=item.pack||uuid.match(/^Compendium\.([^.]+\.[^.]+)\./)?.[1];
    const pack=key&&game.packs.get(key);
    const index=pack?.index?.find(x=>x.name===baseName&&(!x.type||x.type===item.type));
    const base=index&&await pack.getDocument(index._id);
    if(base&&base.type===item.type)data=base.toObject();
    else{
      if(baseName)data.name=baseName;
      const s=data.system;
      if(qty>1){
        if(s.weightCoins&&(s.quantity||1)===1)s.weightCoins=+(s.weightCoins/qty).toFixed(2);
        if(s.cost){
          const rates={pp:1000,gp:100,sp:10,cp:1},unit=s.cost*(rates[s.costDenomination]||100)/qty;
          const denomination=Object.keys(rates).find(d=>Number.isInteger(unit/rates[d]))||'cp';
          s.costDenomination=denomination;s.cost=Math.round(unit/rates[denomination]);
        }
      }
    }
    data.system.quantity=qty;
  }
  delete data._id;
  delete data.folder;
  delete data.ownership;
  return data;
}
async function receiveDrop(world,p,view,resolve,party,slots){
  const {native}=world;
  const target=resolve(p.to);
  check(p.type==='Item'&&typeof p.uuid==='string'&&p.uuid,t('Drop an inventory item from Foundry.'));
  const item=await Item.implementation.fromDropData({type:'Item',uuid:p.uuid});
  check(item&&native.GEAR_TYPES.includes(item.type),t('Only Dolmenwood inventory items can be dropped here.'));
  const source=item.parent instanceof Actor?item.parent:null;
  const isContainer=item.type==='Container';
  const containerId=p.bag||'';
  check(!containerId||!isContainer,t('Containers cannot be nested.'));
  const equipped=!!p.e&&!containerId&&!isContainer&&target.type==='Adventurer';
  const placement={equipped,containerId};
  if(source&&source!==target){
    if(source===party||target===party)checkPair(source,target,party);
    else check(owner(target),denied);
    if(containerId)roomFor(native,target,containerId,item,item.system.quantity??1,slots);
    if(await native.takeFromItemPile(target,item,placement))return;
    checkPair(source,target,party);
    check(source.items.get(item.id)&&await native.moveFromOtherActor(target,item,placement),stale);
    return;
  }
  check(owner(target),denied);
  if(source===target){
    if(isContainer)return;
    const same=target.items.get(item.id);
    check(same,stale);
    if(containerId)roomFor(native,target,containerId,same,same.system.quantity??1,slots);
    return updateItem(target,same,{'system.equipped':equipped,'system.containerId':containerId});
  }
  check(!item.parent&&canRead(item),denied);
  const data=await droppedCopy(item,p.uuid);
  Object.assign(data.system,placement);
  check(owner(target)&&JSON.stringify(view.actors[p.to])===JSON.stringify(world.read({includeLog:false}).actors.find(a=>a.uuid===target.uuid)),stale);
  if(containerId)roomFor(native,target,containerId,data,data.system.quantity??1,slots);
  const [created]=await target.createEmbeddedDocuments('Item',[data]);
  check(created,t('Item creation was refused.'));
  return {message:target.name+' · '+created.name+' × '+(created.system.quantity??1)};
}


export async function writeInventory(world,action,p,view){
  const native=world.native,party=native.getActiveParty();
  const fresh=world.read({includeLog:false});
  check(view.party===fresh.party&&view.method===fresh.method&&view.perSlot===fresh.perSlot,stale);
  const slots=view.method==='slots';
  const docs=new Map();
  const resolve=i=>{
    if(docs.has(i))return docs.get(i);
    const before=view.actors[i],now=fresh.actors.find(x=>x.uuid===before?.uuid);
    check(before?.linked&&now?.linked&&JSON.stringify(now)===JSON.stringify(before),stale);
    const a=worldActor(before.uuid);
    check(canRead(a),denied);
    docs.set(i,a);
    return a;
  };
  if(['section','unlink','tabOrder','memberTabs'].includes(action)){
    check(JSON.stringify(view.allTabs.map(i=>view.actors[i].uuid))===JSON.stringify(fresh.allTabs.map(i=>fresh.actors[i].uuid)),stale);
  }
  if(['sources','resources','section','unlink','tabOrder','memberTabs'].includes(action))return configure(action,p,view,party);
  if(action==='drop')return receiveDrop(world,p,view,resolve,party,slots);
  if(action==='settle')return pay(native,p,resolve);
  if(action==='optimize'){
    const context={...coinContext('optimize',p),speed:p.speed,next:p.next};
    check(slots&&p.ids.length>=2&&p.moves.length>0&&new Set(p.ids).size===p.ids.length&&p.ids.every(i=>
      i>=0&&i<view.partyIndex&&fresh.actors.slice(0,fresh.partyIndex).some(a=>a.uuid===view.actors[i]?.uuid)),stale);
    for(const i of p.ids)check(resolve(i).type==='Adventurer'&&owner(resolve(i)),denied);
    check(p.moves.every(m=>p.ids.includes(m.from)&&p.ids.includes(m.to)),denied);
    // Unselected and read-only adventurers can still set the party's pace.
    // Recheck the whole party against the actual edits before either write.
    function verify(changes){
      check(!fresh.partialParty,stale);
      const pcs=fresh.actors.slice(0,fresh.partyIndex);
      const before=Math.min(...pcs.map(a=>a.speed));
      const after=Math.min(...pcs.map(a=>{
        const delta=changes.get(worldActor(a.uuid));
        if(!delta)return a.speed;
        return world.speedAt(a,Number((a.load.stowed.current+delta).toFixed(8)));
      }));
      check(after>before&&before===p.speed&&after===p.next,stale);
    }
    const coins=p.moves.filter(m=>m.amounts).map(m=>({from:resolve(m.from),to:resolve(m.to),amounts:m.amounts}));
    check(coins.length||p.batches?.length,stale);
    return transferCoins(native,party,coins,pending=>{
      const coinSlots=coins=>Math.ceil(metals.reduce((sum,k)=>sum+(coins[k]??0),0)/fresh.perSlot);
      function verifyCombined(changes){
        for(const [a,b] of pending){
          const delta=coinSlots(b.coins)-coinSlots(a.system.coins);
          changes.set(a,(changes.get(a)??0)+delta);
        }
        verify(changes);
      }
      if(!p.batches?.length){
        verifyCombined(new Map());
        return saveBalances(pending,context);
      }
      const original=new Map();
      for(const a of pending.keys())original.set(a,{coins:fields(metals.map(k=>a.system.coins[k])),banked:a.system.bankedGold});
      return moveTreasures(native,p,resolve,verifyCombined,()=>{
        if(!pending.size)return;
        // An item hook or a native sheet could have changed a purse in the meantime.
        for(const [a,b] of original){
          check(owner(a)&&worldActor(a.uuid)===a&&a.system.bankedGold===b.banked&&
            metals.every(k=>a.system.coins[k]===b.coins[k]),stale);
        }
        return saveBalances(pending,context);
      },context);
    });
  }
  const a=resolve(view.active),it=p.uid?a.items.get(p.uid):null;
  // The compendium save is asynchronous. Recheck the actor before committing
  // a price change, including the contents and capacity of the destination.
  async function privateRecord(save){
    check(game.user.isGM,denied);
    const ref=await save();
    const current=world.read({includeLog:false}).actors.find(row=>row.uuid===a.uuid);
    check(!world.stopped&&game.user.isGM&&owner(a)&&worldActor(a.uuid)===a&&
      JSON.stringify(current)===JSON.stringify(view.actors[view.active])&&
      (!it||a.items.get(it.id)===it),stale);
    return ref;
  }
  if(p.uid)check(it&&native.GEAR_TYPES.includes(it.type),stale);
  if(action==='move')return transfer(native,a,resolve(p.to),it,p.q,party);
  if(action==='money'){
    const context=coinContext('transfer',p);
    return transferCoins(native,party,[{from:a,to:resolve(p.to),amounts:metals.map((_,i)=>i===p.k?p.q:0)}],
      pending=>saveBalances(pending,context),
      (from,to,moved,request)=>world.history.stashTransfer(from,to,moved,context,request));
  }
  check(owner(a),denied);
  switch(action){
    case 'lock':
      check(a===party&&game.user.isGM,denied);
      return void await a.update({'system.playersMayTake':!a.system.playersMayTake});
    case 'balance':
      check(a.system.coins&&metals[p.k]&&valid(p.q),t("Invalid balance."));
      return void await a.update({['system.coins.'+metals[p.k]]:p.q},{[ID]:coinContext('balance',p)});
    case 'equip':
      check(it.type!=='Container'&&(!p.e||a.type==='Adventurer'),denied);
      if(p.bag)roomFor(native,a,p.bag,it,it.system.quantity,slots);
      if(p.e)a.warnIfIncompatibleSize?.(it);
      return updateItem(a,it,{'system.equipped':!!p.e&&!p.bag,'system.containerId':p.bag||''});
    case 'consume':{
      const q=it?.system.quantity;
      check(canConsumeType(it?.type)&&positive(q),stale);
      const options={[ID]:{cause:'consume'}};
      if(q>1)return updateItem(a,it,{'system.quantity':q-1},options);
      check(await it.delete(options),t("Item removal was refused."));
      return;
    }
    case 'quantity':{
      check(it&&it.type!=='Container'&&[1,-1].includes(p.delta)&&valid(it.system.quantity),stale);
      const q=it.system.quantity+p.delta;
      check(valid(q),t('Invalid quantity.'));
      if(p.delta>0&&it.system.containerId)roomFor(native,a,it.system.containerId,it,q,slots);
      return updateItem(a,it,{'system.quantity':q});
    }
    case 'edit':{
      const retype=p.type!==undefined&&p.type!==it.type;
      if(retype){
        check(kinds.includes(p.type)&&native.GEAR_TYPES.includes(p.type),t('Check item details.'));
        check(!a.items.contents.some(x=>x.system.containerId===it.id),'Empty this container before changing its type.');
        if(p.type==='Container')check(!it.system.containerId&&!it.system.equipped&&
          (it.system.quantity??1)===1&&p.q===1,'Only a single loose, stowed item can become a container.');
      }
      const previous=it.flags?.[ID]?.unknownValue;
      if(p.unknown!==undefined)check(game.user.isGM&&typeof p.unknown==='boolean',denied);
      if(previous&&!game.user.isGM)check(p.cost===undefined&&p.costDenomination===undefined,denied);
      // An ordinary quantity/notes edit must never clear a hidden price.
      const updates=previous&&p.unknown===undefined?{}:price(p);
      if(p.name!==undefined){
        check(typeof p.name==='string'&&p.name.trim()&&p.name.length<=160,t('Enter an item name.'));
        updates.name=p.name.trim();
      }
      if(p.description!==undefined){
        check(typeof p.description==='string'&&p.description.length<=30000,t('Check item details.'));
        updates['system.notes']=p.formatted ? formattedNotes(p.description) : foundry.utils.escapeHTML(p.description).replaceAll('\n','<br>');
      }
      if(slots&&p.weight!==undefined){
        check(validWeight(p.weight)&&positive(p.stack),t('Check slot weight and stack size.'));
        updates['system.weightSlots']=p.weight;
        updates['system.stackSize']=p.stack;
      }
      if(typeof p.protected==='boolean'&&!!it.flags?.[ID]?.noDistribute!==p.protected)
        updates['flags.'+ID+'.noDistribute']=p.protected;
      if(it.type!=='Treasure' && typeof p.treasure==='boolean' && !!it.flags?.[ID]?.treasure!==p.treasure) {
        updates['flags.'+ID+'.treasure']=p.treasure;
      }
      if(it.type==='Container'){
        check(valid(p.capacity),t("Invalid container capacity."));
        const key=slots?'weightSlots':'weightCoins';
        const used=a.items.contents.filter(x=>x.system.containerId===it.id).reduce((n,x)=>n+native.calcItemWeight(x,key),0);
        check(it.system.infiniteCapacity||used<=p.capacity+1e-8,t('This container is full.'));
        updates[slots?'system.capacitySlots':'system.capacityCoins']=p.capacity;
      }else{
        check(valid(p.q),t("Invalid quantity."));
        if(it.system.containerId){
          const system={quantity:p.q,weightCoins:it.system.weightCoins,
            weightSlots:updates['system.weightSlots']??it.system.weightSlots,stackSize:updates['system.stackSize']??it.system.stackSize};
          roomFor(native,a,it.system.containerId,{id:it.id,parent:a,system,type:it.type},p.q,slots);
        }
        updates['system.quantity']=p.q;
      }
      if(p.unknown){
        updates['flags.'+ID+'.unknownValue']=await privateRecord(()=>storeAppraisal(updates.name??it.name,p,previous));
        updates['system.cost']=0;
        updates['system.costDenomination']='gp';
      }else if(previous&&p.unknown===false)updates['flags.'+ID+'.unknownValue']=false;
      if(typeof p.magical==='boolean'&&!!it.flags?.[ID]?.magical!==p.magical)
        updates['flags.'+ID+'.magical']=p.magical;
      if(p.gmNote!==undefined)updates['flags.'+ID+'.noteRef']=await privateRecord(()=>storeGMNote(p.gmNote));
      if(retype)return replaceType(a,it,p.type,updates);
      return updateItem(a,it,updates);
    }
    case 'remove':{
      const children=a.items.contents.filter(x=>x.system.containerId===it.id);
      if(children.length){
        const result=await a.updateEmbeddedDocuments('Item',children.map(x=>({_id:x.id,'system.containerId':''})));
        check(result.length===children.length,t("Could not unpack this container."));
      }
      check(await it.delete(),t("Item removal was refused."));
      return;
    }
    case 'create':{
      const {name,type,q,description,weight,bag,e}=p;
      check(native.GEAR_TYPES.includes(type)&&(type!=='Container'||(!bag&&!e&&q===1))&&name.trim()&&positive(q)&&validWeight(weight)&&positive(p.stack??1),t("Check item details."));
      price(p);
      const system={quantity:type==='Container'?1:q,equipped:!!e&&!bag&&a.type==='Adventurer'&&type!=='Container',
        containerId:bag||'',cost:p.cost,costDenomination:p.costDenomination,stackSize:p.stack??1,
        notes:foundry.utils.escapeHTML(description).replaceAll('\n','<br>'),
        [slots?'weightSlots':'weightCoins']:weight};
      if(bag)roomFor(native,a,bag,{type,system},q,slots);
      const data={name:name.trim(),type,system};
      if(p.unknown){
        data.flags={[ID]:{unknownValue:await privateRecord(()=>storeAppraisal(data.name,p))}};
        system.cost=0;
        system.costDenomination='gp';
      }
      if(p.magical||p.gmNote!==undefined){
        data.flags??={[ID]:{}};
        if(p.magical===true)data.flags[ID].magical=true;
        if(p.gmNote!==undefined)data.flags[ID].noteRef=await privateRecord(()=>storeGMNote(p.gmNote));
      }
      const [created]=await a.createEmbeddedDocuments('Item',[data]);
      check(created,t("Item creation was refused."));
      return;
    }
    default:throw new Error(t("Unsupported inventory action."));
  }
}
