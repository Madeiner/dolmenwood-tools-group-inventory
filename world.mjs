import {resourceAlias,changeFeed,types,canConsumeType,kinds} from './changes.mjs';
import {t,phrase} from './locale.mjs';
import {createHistory} from './history.mjs';
import {writeInventory} from './writes.mjs';

export const ID = 'dolmenwood-party-inventory';
export const metals = ['copper','silver','gold','pellucidium'];
const initialResources = [
  ['Torches',5,'',['Torch',1]],
  ['Lantern Hours',6,'h',['Oil Flask',4]],
  ['Rations',7,'',['Rations (Fresh)',1],['Rations (Preserved)',1]],
  ['Rope',8,'',['Rope (50 ft)',1]]
].map(([label,fallback,unit,...rules])=>({label,img:'auto',fallback,unit,rules,enabled:true}));
function resourceConfig(prefs) {
  return clone(prefs.resources??initialResources).map(r=>{
    const preset=initialResources.find(p=>p.label===r.label && p.rules[0][0]===r.rules?.[0]?.[0]);
    if(!r.iconChoice && preset && r.img===preset.fallback)r.img='auto';
    if(preset)r.defaultLabel=preset.label;
    r.fallback??=preset?.fallback??'box';
    return r;
  });
}
const clone = data => JSON.parse(JSON.stringify(data));
export const canRead = a => !!a && (a.isOwner || a.testUserPermission(game.user,'OBSERVER'));
export const owner = a => !!a && (a.type==='Party' ? game.user.isGM : a.isOwner);
export const config = party => party?.getFlag(ID,'inventory') ?? {};
function hiddenMembers(active){
  const ids=active&&game.settings.get(ID,'hiddenMemberTabs')?.[active.id];
  return Array.isArray(ids)?ids:[];
}
export function plainText(html) {
  const text=String(html??'');
  if(!/[<&]/.test(text))return text.trim();
  const template=document.createElement('template');
  template.innerHTML=text.replace(/<br\s*\/?>|<\/p>/gi,'\n');
  return template.content.textContent.trim();
}
function image(path) {
  if (!path) return;
  try {
    const url=new URL(path,document.baseURI);
    if (['http:','https:'].includes(url.protocol)) return {src:url.href};
  } catch {}
}
const descriptions=new WeakMap();
// Only replace Foundry's own placeholder in the inventory view.
function itemImage(path){
  const img=image(path);
  if(!img)return;
  const url=new URL(img.src);
  if(url.origin===location.origin&&url.pathname.endsWith('/icons/svg/item-bag.svg')){
    const base='icons/svg/item-bag.svg';
    const route=foundry.utils.getRoute?.(base)??base;
    if(url.pathname==='/'+base||url.pathname===new URL(route,document.baseURI).pathname)return;
  }
  return img;
}
function description(doc){
  const notes=doc.system.notes;
  if(!notes)return '';
  const cached=descriptions.get(doc);
  if(cached?.notes===notes)return cached.text;
  const text=plainText(notes);
  descriptions.set(doc,{notes,text});
  return text;
}
function inventoryItem(doc,actor,slots,brief){
  const s=doc.system,t=kinds.indexOf(doc.type),bag=doc.type==='Container';
  const reference=doc.flags?.[ID]?.unknownValue;
  const base={
    name:doc.name,resourceAlias:resourceAlias(doc),img:itemImage(doc.img)??'box',t,treasure:doc.flags?.[ID]?.treasure===true,
    unknown:!!reference,
    ...(reference?(game.user.isGM&&!brief?{appraisal:reference}:{}):
      {cost:s.cost??0,costDenomination:s.costDenomination||'gp'}),
    q:s.quantity??1,w:(slots?s.weightSlots:s.weightCoins)??0,stack:slots?(s.stackSize||1):1
  };
  if(brief)return base;
  const container=!bag&&s.containerId&&actor.items.get(s.containerId)?.type==='Container'?s.containerId:undefined;
  const protectedItem=doc.flags?.[ID]?.noDistribute===true;
  // Include the appraisal reference in the comparison so different hidden
  // prices can never be merged, even for items with identical names.
  // Compute a fresh native key for these items on both preview and validation.
  const mergeable=actor.type==='Adventurer'&&(reference||doc.type==='Treasure'||base.treasure)&&
    !bag&&!s.equipped&&!protectedItem&&base.q>0&&base.w>0&&!s.charges?.max;
  return {...base,uid:doc.id,magical:doc.flags?.[ID]?.magical===true,
    ...(game.user.isGM?{noteRef:doc.flags?.[ID]?.noteRef||null}:{}),
    protected:protectedItem,nativeEquipped:!!s.equipped,
    description:description(doc),notesHTML:s.notes,detail:t===0?s.damage||'':t===1?String(s.ac??''):'',bulk:s.bulk,
    charges:s.charges?.max>0?{value:s.charges.value??0,max:s.charges.max}:null,
    e:actor.type==='Adventurer'&&!bag&&!container&&!!s.equipped,containerId:container,
    ...(bag?{bagId:doc.id,capacitySlots:(slots?s.capacitySlots:s.capacityCoins)??0,
      infiniteCapacity:!!s.infiniteCapacity,ignoreEncumbrance:!!s.ignoreEncumbrance}:{}),
    stackKey:mergeable?stackKey(doc):undefined
  };
}
export function stackKey(doc) {
  const data=doc.toObject();
  for (const k of ['_id','_stats','sort','folder','ownership']) delete data[k];
  for (const k of ['quantity','containerId','equipped']) delete data.system[k];
  return JSON.stringify(data);
}
function row(actor, slots, brief, options={}) {
  const s=actor.system, load=s.encumbranceResult;
  return {
    uuid:actor.uuid, name:actor.name, type:actor.type, img:image(actor.img),
    editable:owner(actor), linked:true, hasCoins:!!s.coins, banked:s.bankedGold??0,
    c:metals.map(k=>s.coins?.[k]??0),
    items:actor.items.contents.filter(i=>kinds.includes(i.type)).map(i=>inventoryItem(i,actor,slots,brief)),
    baseSpeed:s.speed??40, adjustment:(s.final?.speed??load?.speed??0)-(s.final?.baseSpeed??load?.speed??0),
    load:!brief&&load?clone(load):null, speed:s.final?.speed??load?.speed??s.speed??0,
    ...options
  };
}
// Display order is independent of the roster indices used for transfers,
// party totals, permissions and the Stash. Filter only after ordering, so
// an observer who can't see every PC still sees the same relative order.
function tabLayout(actors,party,roster,prefs){
  const index=new Map(actors.flatMap((a,i)=>a.linked?[[a.uuid,i]]:[]));
  if(!party)return [...index.values()];
  const members=roster.map(a=>a.uuid),pcs=new Set(members);
  const extra=actors.filter(a=>a.linked&&!pcs.has(a.uuid)&&a.uuid!==party.uuid).map(a=>a.uuid);
  const normal=[...members,...extra,party.uuid];
  const saved=Array.isArray(prefs.tabs)?prefs.tabs:[];
  const order=[...new Set(saved.filter(id=>normal.includes(id)))];
  if(!order.length)return normal.filter(id=>index.has(id)).map(id=>index.get(id));
  // Keep the system's PC ordering until the GM deliberately reorders PCs.
  const missing=members.filter(id=>!order.includes(id));
  const last=order.findLastIndex(id=>pcs.has(id));
  order.splice(last+1,0,...missing);
  if(!prefs.customPCs){
    let k=0;
    for(let i=0;i<order.length;i++)if(pcs.has(order[i]))order[i]=members[k++];
  }
  if(!order.includes(party.uuid))order.push(party.uuid);
  order.splice(order.indexOf(party.uuid),0,...extra.filter(id=>!order.includes(id)));
  return order.filter(id=>index.has(id)).map(id=>index.get(id));
}
export class FoundryInventory {
  constructor(native) {
    this.native=native;
    this.listeners=new Set();
    this.history=createHistory(ID,canRead);
  }
  watch(show=()=>{}){
    const alerts=()=>game.settings.get(ID,'changeAlerts')!==false;
    this.feed=changeFeed(alerts,show);
    const notify=change=>{
      const {a,item}=change;
      if(!alerts()||a?.isToken||!a?.uuid||!canRead(a))return;
      const active=this.native.getActiveParty(),party=canRead(active)?active:null;
      const prefs=config(party);
      const member=a.type==='Adventurer'&&(party?this.native.memberActors(party).some(pc=>pc.uuid===a.uuid):a.hasPlayerOwner||a.isOwner);
      const extra=prefs.sections?.find(link=>link.uuid===a.uuid);
      if(!member&&a!==party&&!extra)return;
      const source=prefs.sources?.[a.id]??member;
      this.feed.collect(change,{member,source,resources:item&&source?resourceConfig(prefs):[],
        type:types[kinds.indexOf(item?.type)],label:a===party?t('Stash'):extra?.label??a.name});
    };
    this.hooks=[];
    const on=(name,fn)=>this.hooks.push([name,Hooks.on(name,fn)]);
    // No party reads on a native sheet render. Only changes affecting a
    // displayed inventory need to wake up the view and the planner.
    const relevant=a=>this.listeners.size&&a&&!a.isToken&&this.observed?.has(a.uuid);
    // A late chat attribution changes only the
    // history. A pending document refresh already includes the new entries.
    const refresh=a=>{
      if(!this.inventoryRefresh||!this.latest||this.logTimer||(a&&!relevant(a)))return;
      this.logTimer=setTimeout(()=>{
        this.logTimer=null;
        if(!this.inventoryRefresh||!this.latest)return;
        this.inventoryRefresh({...this.latest,log:this.history.list(this.latest.actors),coinLog:this.history.list(this.latest.actors,true)});
      },40);
    };
    this.history.register(refresh,on,notify);
    // Native price edits must not accidentally reveal an unidentified item.
    on('preUpdateItem',(item,patch)=>{
      if(!item.parent)return;
      const note=patch.flags?.[ID]?.noteRef??patch['flags.'+ID+'.noteRef'];
      if(!game.user.isGM&&note!==undefined&&note!==item.flags?.[ID]?.noteRef)return false;
      const hidden=item.flags?.[ID]?.unknownValue;
      const ref=patch.flags?.[ID]?.unknownValue??patch['flags.'+ID+'.unknownValue'];
      if(!game.user.isGM&&ref!==undefined&&ref!==hidden&&(ref||hidden))return false;
      if(!hidden||(ref===false&&game.user.isGM))return;
      const cost=patch.system?.cost??patch['system.cost'];
      const unit=patch.system?.costDenomination??patch['system.costDenomination'];
      if((cost!==undefined&&cost!==0)||(unit!==undefined&&unit!=='gp')){
        ui.notifications.warn(t('Only the GM can reveal this price in Party Inventory.'));
        return false;
      }
    });
    for(const action of ['create','update','delete']){
      on(action+'Item',(item,patch,options)=>{
        const context=(action==='delete'?patch:options)?.[ID];
        if(action!=='create'&&context?.cause==='consume'&&canConsumeType(item.type)&&item.parent&&alerts()){
          const text=canRead(item.parent)?phrase('{0} used {1}.',item.parent.name,item.name):t('An item was used.');
          show([{key:'consume',text,loss:true}]);
        }
        if(relevant(item.parent))this.changed();
      });
      on(action+'ActiveEffect',effect=>{
        const parent=effect.parent;
        if(relevant(parent)||relevant(parent?.parent))this.changed();
      });
      on(action+'Actor',(actor,patch)=>{
        if(!this.listeners.size||actor.isToken)return;
        if(relevant(actor)||actor.type==='Party'||(this.fallback&&actor.type==='Adventurer'&&
           (action!=='update'||patch?.ownership)))this.changed();
      });
    }
    on('updateUser',user=>{if(user.id===game.user.id)this.changed()});
    on('updateSetting',setting=>{
      if(setting.key?.startsWith('dolmenwood.')||setting.key===ID+'.hiddenMemberTabs')this.changed();
    });
    on('updateFolder',()=>this.changed());
  }
  destroy(){
    this.stopped=true;
    for(const [name,fn] of this.hooks)Hooks.off(name,fn);
    this.stopAccessCheck();
    clearTimeout(this.timer);
    clearTimeout(this.logTimer);
    this.listeners.clear();
    this.latest=undefined;
    this.feed.stop();
    this.history.stop();
  }
  changed(){
    // Coalesce bursts without postponing a refresh indefinitely.
    this.latest=undefined;
    if(this.stopped||!this.listeners.size||this.timer)return;
    this.timer=setTimeout(()=>{
      this.timer=null;
      // A local write already calls readScreen synchronously after saving.
      // Let the overlay reuse that same snapshot instead of reading it again.
      if(!this.latest)this.inventoryRefresh?.();
      for(const refresh of this.listeners)if(refresh!==this.inventoryRefresh)refresh();
    },100);
  }
  accessKey(){
    // Bulk ownership changes may be delivered without individual update hooks.
    // Compare only membership and effective permissions, never item contents.
    const active=this.native.getActiveParty();
    const party=canRead(active)?active:null;
    const actors=party?[party,...this.native.memberActors(party),
      ...(config(party).sections??[]).map(s=>typeof s?.uuid==='string'?game.actors.get(s.uuid.split('.').at(-1)):null)]:
      game.actors.contents.filter(a=>a.type==='Adventurer'&&(a.hasPlayerOwner||a.isOwner));
    return JSON.stringify([game.user.isGM,active?.uuid,hiddenMembers(active),actors.map(a=>a&&[a.uuid,canRead(a),owner(a)])]);
  }
  checkAccess(){
    if(!this.listeners.size||document.hidden)return;
    const key=this.accessKey();
    if(key!==this.lastAccess){this.lastAccess=key;this.changed()}
  }
  stopAccessCheck(){
    clearInterval(this.accessTimer);
    this.accessTimer=null;
    this.accessEvents?.abort();
  }
  startAccessCheck(){
    this.lastAccess=this.accessKey();
    this.accessEvents=new AbortController();
    const check=()=>this.checkAccess(),{signal}=this.accessEvents;
    window.addEventListener('focus',check,{signal});
    document.addEventListener('visibilitychange',check,{signal});
    this.accessTimer=setInterval(check,2000);
  }
  listen(fn,signal,inventory=false){
    if(inventory)this.inventoryRefresh=fn;
    this.listeners.add(fn);
    if(!this.accessTimer)this.startAccessCheck();
    signal.addEventListener('abort',()=>{
      this.listeners.delete(fn);
      if(this.inventoryRefresh===fn){this.inventoryRefresh=undefined;this.latest=undefined}
      if(!this.listeners.size)this.stopAccessCheck();
    },{once:true});
  }
  // Use the system helper with the quantity in the view (including proposed edits).
  itemWeight({q,w,stack},method){
    const key=method==='slots'?'weightSlots':'weightCoins';
    return this.native.calcItemWeight({system:{quantity:q,stackSize:stack,[key]:w}},key);
  }
  // Evaluate the native slot curve without altering a document. The
  // equipped count is fixed. Only stowed slots change between candidates.
  speedAt(a,stowed){
    const equipped=a.load?.equipped,st=a.load?.stowed;
    const adjustments={slotCapacity:{equipped:equipped?.adj||0,stowed:st?.adj||0}};
    const contents=[{type:'Item',system:{equipped:true,weightSlots:equipped?.current||0}},
      {type:'Item',system:{equipped:false,weightSlots:stowed}}];
    const {speed}=this.native.computeEncumbrance({items:{contents},system:{adjustments,coins:{}}});
    return Math.floor(a.baseSpeed*speed/40)+a.adjustment;
  }
  readScreen(){
    this.latest=this.read();
    return this.latest;
  }
  readOverlay(){
    return this.latest??this.read({brief:true});
  }
  // The character sheet needs only the actual roster, never the fallback
  // list of owned actors or the supplementary inventory sections.
  sheetMembers(){
    const party=this.native.getActiveParty();
    if(!party)return new Set();
    const hidden=new Set(hiddenMembers(party));
    return new Set(this.native.memberActors(party)
      .filter(a=>a.type==='Adventurer'&&!hidden.has(a.uuid)).map(a=>a.uuid));
  }
  // The potentially large world directory is needed only in Add section.
  sectionChoices(view){
    if(!game.user.isGM||!view.party)return [];
    const linked=new Set(view.actors.map(a=>a.uuid));
    return game.actors.contents.filter(a=>!linked.has(a.uuid)&&
      ['Adventurer','Horse','Vehicle','Creature'].includes(a.type))
      .map(({uuid,name,type})=>({uuid,name,type}));
  }
  read({brief=false,includeLog=true}={}){
    const {getActiveParty, memberActors}=this.native;
    const active=getActiveParty();
    const party=canRead(active)?active:null;
    const prefs=config(party);
    const method=game.settings.get('dolmenwood','encumbranceMethod');
    const slots=method==='slots', gm=game.user.isGM;
    const roster=party ? memberActors(party) : game.actors.contents.filter(a=>a.hasPlayerOwner||a.isOwner);
    const partyPCs=roster.filter(a=>a.type==='Adventurer');
    const pcs=partyPCs.filter(canRead);
    const hidden=new Set(hiddenMembers(active));
    const actors=pcs.map(a=>row(a,slots,brief,{counted:prefs.sources?.[a.id]??true,hiddenTab:hidden.has(a.uuid)}));
    const partyIndex=actors.length;
    actors.push(party?row(party,slots,brief,{label:t('Stash'),counted:prefs.sources?.[party.id]??false}):
      {linked:false,placeholder:true,name:'Stash',type:'Party',items:[],c:[0,0,0,0]});
    const seen=new Set(actors.map(a=>a.uuid));
    const partialParty=pcs.length!==partyPCs.length || !!active&&!party;
    let partial=partialParty;
    for(const entry of prefs.sections??[]){
      if(typeof entry?.uuid!=='string'||!entry.uuid){partial=true;continue}
      const a=game.actors.get(entry.uuid.split('.').at(-1));
      if(!canRead(a)||a.uuid!==entry.uuid){partial=true;continue}
      if(seen.has(a.uuid)||a.type==='Party')continue;
      seen.add(a.uuid);
      actors.push(row(a,slots,brief,{label:entry.label,counted:prefs.sources?.[a.id]??false,
        created:a.folder?.name==='Party Inventories'}));
    }
    this.fallback=!party;
    this.observed=new Set([active?.uuid,...partyPCs.map(a=>a.uuid),...(prefs.sections??[]).map(s=>s?.uuid)].filter(Boolean));
    const allTabs=brief?[]:tabLayout(actors,party,partyPCs,prefs);
    const tabs=allTabs.filter(i=>!actors[i].hiddenTab);
    const selected=tabs.find(i=>actors[i].uuid===game.user.character?.uuid);
    const first=tabs[0]??-1;
    return {
      actors, partyIndex, active:selected??first, party:party?.uuid, gm,
      tabs,allTabs,
      mode:game.user.name, identity:game.world.id+'-'+game.user.id, method, partial, partialParty,
      perSlot:game.settings.get('dolmenwood','coinsPerSlot')||100,
      locked:!party?.system.playersMayTake, resources:resourceConfig(prefs),
      coinLog:brief||!includeLog?[]:this.history.list(actors,true),
      log:brief||!includeLog?[]:this.history.list(actors), revision:JSON.stringify(prefs)
    };
  }
  async execute(action,data,view) {
    if(this.stopped||game.settings.get('dolmenwood','encumbranceMethod')!=='slots')throw new Error(t('Party Inventory is disabled. Choose Slots in Dolmenwood’s encumbrance settings, then reload the game.'));
    if(this.busy)throw new Error(t("Please wait for the previous inventory change."));
    this.busy=true;
    try{return await writeInventory(this,action,data,view)}
    finally{this.busy=false;this.changed()}
  }
}
