import {t,phrase,language} from './locale.mjs';

export const canConsumeType=type=>type==='Consumable'||type==='Foraged';
export const kinds=['Weapon','Armor','Item','Treasure','Container','Foraged','Consumable'];
export const types=['Weapon','Armour','Gear','Treasure','Container','Foraged','Consumable'];
export const resourceLabel=r=>r.defaultLabel===r.label?t(r.label):r.label;
// Babele 2.9 stores the source name on imported documents. Reading persisted
// metadata also works without the module and never requires a compendium lookup.
export function resourceAlias(doc){
  const original=doc.flags?.babele?.originalName ??
    (globalThis.game?.modules?.get?.('babele')?.active ? doc.originalName : undefined);
  return typeof original==='string'&&original.trim()&&original!==doc.name?original.trim():undefined;
}
export function resourceRule(item,type,resource){
  if(!item)return;
  const find=name=>{
    const normalized=name.trim().toLowerCase();
    return resource.rules.find(([match,,kind])=>(!kind||kind===type)&&match.trim().toLowerCase()===normalized);
  };
  return find(item.name)??(item.resourceAlias?find(item.resourceAlias):undefined);
}
export function resourceUnits(item,type,resource){
  const rule=resourceRule(item,type,resource);
  return rule?item.q*rule[1]:0;
}
const purse=c=>BigInt(c.copper??0)+10n*BigInt(c.silver??0)+100n*BigInt(c.gold??0)+1000n*BigInt(c.pellucidium??0);
const amount=cp=>{
  if(cp%100n===0n)return phrase(cp===100n?'1 gold piece':'{0} gold pieces',(cp/100n).toLocaleString(language()));
  const parts=[[cp/100n,'gp'],[cp/10n%10n,'sp'],[cp%10n,'cp']];
  return parts.filter(([n])=>n).map(([n,unit])=>n.toLocaleString(language())+' '+t(unit)).join(' ');
};
const signed=cp=>(cp<0n?'−':'+')+amount(cp<0n?-cp:cp);

// Accumulate both sides before showing an effect. Moving a torch between
// counted inventories leaves the total unchanged. A payment with change
// uses the real net purse value, even below one gold piece.
export function changeFeed(enabled,show){
  const events=new Map();
  let timer;
  function flush(){
    const changes=[];
    for(const entry of events.values()){
      const {key,delta,label,unit,incoming}=entry;
      if(key==='coins'){
        const moved=delta||incoming;
        if(!moved)continue;
        const text=delta?signed(delta):phrase('Internal transfer of {0}',amount(incoming));
        changes.push({key,text:label?label+' · '+text:text,loss:delta<0n});
      }else if(key==='treasure'){
        if(delta)changes.push({key,text:t('Party treasure')+' · '+signed(delta),loss:delta<0n});
      }else{
        const n=Number(delta.toFixed(4));
        if(n)changes.push({key,text:(n<0?'−':'+')+Math.abs(n).toLocaleString(language(),{maximumFractionDigits:4})+
          (unit?' '+unit:'')+' '+label,loss:n<0});
      }
    }
    events.clear();
    if(changes.length&&enabled())show(changes);
  }
  function add(id,key,delta,label,unit){
    if(!delta)return;
    const entry=events.get(id)??{key,label,unit,delta:typeof delta==='bigint'?0n:0,incoming:0n};
    entry.delta+=delta;
    if(key==='coins'&&delta>0n)entry.incoming+=delta;
    events.set(id,entry);
    clearTimeout(timer);
    timer=setTimeout(flush,310);
  }
  function collect(change,{member,source,resources,label,type}){
    const {item,before,after,coins,old,context}=change;
    if(coins){
      if(context.rollback){events.delete(context.batch);return}
      // A Stash deposit is a loss from the adventurers' purses. Only use
      // the storage side for payments that have no visible adventurer.
      const prior=events.get(context.batch);
      if(prior){
        if(!member&&!prior.label)return;
        if(member&&prior.label)events.delete(context.batch);
      }
      add(context.batch,'coins',purse(coins)-purse(old),member?null:label);
      return;
    }
    if(member){
      // A negative flash on concealment would disclose the hidden price.
      // Also cancel any queued addition of that same item.
      const prior=events.get('treasure');
      if(after?.unknown&&prior?.parts?.has(item.uuid)){
        prior.delta-=prior.parts.get(item.uuid);
        prior.parts.delete(item.uuid);
      }
      const value=x=>x&&!x.unknown&&(item.type==='Treasure'||x.treasure)?x.cp:0n;
      const delta=after?.unknown?0n:value(after)-value(before);
      if(delta){
        add('treasure','treasure',delta);
        const entry=events.get('treasure');
        entry.parts??=new Map();
        entry.parts.set(item.uuid,(entry.parts.get(item.uuid)??0n)+delta);
      }
    }
    if(source)resources.forEach((r,i)=>{
      if(!r.enabled)return;
      const delta=resourceUnits(after,type,r)-resourceUnits(before,type,r);
      add('res:'+i,'res:'+i,delta,resourceLabel(r),r.unit);
    });
  }
  return {collect,stop(){clearTimeout(timer);events.clear()}};
}

// Animate only transient nodes. Never install a frame loop or a page observer.
export function showChanges(changes,overlay,session){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flashed=new Set();
  const root=session?.root;
  const dialog=root?.getElementById('modal');
  const layer=dialog?.open?dialog:session?.host?.open?session.host:document.body;
  const resources=root?.getElementById('resources');
  const consumption=changes.some(change=>change.key==='consume');
  const anchor=consumption&&resources?.offsetHeight?resources:overlay?.bar??root?.getElementById('sticky');
  const top=anchor?.getBoundingClientRect().bottom??12;
  const stack=layer.querySelectorAll(':scope > [data-dpi-change]').length;
  const box=document.createElement('div');
  box.dataset.dpiChange='';
  box.setAttribute('role','status');
  box.style.cssText='all:initial;position:fixed;z-index:100000;display:flex;align-items:center;flex-direction:column;gap:4px;pointer-events:none;max-width:95vw;width:max-content';
  const bounds=anchor?.getBoundingClientRect();
  let center=consumption&&bounds?bounds.left+bounds.width/2:undefined;
  for(const {key,text,loss} of changes){
    const local=key==='coins'?'.purse':key==='treasure'?'.party-treasure':'[data-action="'+key+'"]';
    const target=key==='consume'?null:overlay?.target(key)??root?.querySelector(local);
    if(target&&target.offsetWidth&&!flashed.has(target)){
      flashed.add(target);
      const rect=target.getBoundingClientRect();
      center??=rect.left+rect.width/2;
      if(!reduced)target.animate([
        {backgroundColor:loss?'#bf5135':key==='party-load'?'#317349':'#a16a08',boxShadow:'inset 0 0 0 2px #ffe295'},
        {backgroundColor:'transparent',boxShadow:'inset 0 0 0 0 transparent'}
      ],{duration:900,easing:'ease-out'});
    }
    const label=document.createElement('div');
    label.textContent=text;
    label.style.cssText='padding:6px 13px;border-radius:6px;color:#fff4d9;border:1px solid #efca83;box-shadow:0 3px 10px #140b064d;font:700 18px/1.2 DPI-Hewitt,Georgia,serif;overflow-wrap:anywhere;max-width:85vw;text-align:center';
    label.style.background=loss?'#762b20':'#215039';
    box.append(label);
  }
  layer.append(box);
  const x=(center??innerWidth/2)-box.offsetWidth/2;
  box.style.left=Math.max(4,Math.min(innerWidth-box.offsetWidth-4,x))+'px';
  box.style.top=Math.max(4,Math.min(top+5+Math.min(stack,3)*40,innerHeight-box.offsetHeight-68))+'px';
  if(!reduced)box.animate([
    {opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'translateY(4px)',offset:.08},
    {opacity:1,transform:'translateY(32px)',offset:.72},{opacity:0,transform:'translateY(62px)'}
  ],{duration:2250,easing:'ease-out',fill:'forwards'});
  setTimeout(()=>box.remove(),2300);
}
