import italian from './italian.mjs';
let current='en';
export const language=()=>current;
export const t=text=>current==='it' && Object.hasOwn(italian,text)?italian[text]:text;
export const phrase=(text,...parts)=>t(text).replace(/\{(\d+)\}/g,(_,n)=>parts[n]??'');
export function registerLanguages(id,onChange){
  const choices={en:'English',it:'Italiano'};
  game.settings.register(id,'worldLanguage',{name:'World language',type:String,scope:'world',config:true,
    default:'en',restricted:true,choices,onChange});
  game.settings.register(id,'clientLanguage',{name:'This device',type:String,scope:'client',config:true,
    default:'default',choices:{default:'World default',...choices},onChange});
}
const originals=new WeakMap();
export function syncLanguage(id){
  const preference=game.settings.get(id,'clientLanguage');
  current=preference==='default'?game.settings.get(id,'worldLanguage'):preference;
  // Only translate our own settings and menus. Foundry owns document labels.
  for(const registry of [game.settings.settings,game.settings.menus,game.keybindings?.actions]){
    if(!registry?.entries)continue;
    for(const [key,entry] of registry.entries()){
      if(typeof key!=='string'||!key.startsWith(id+'.')||!entry||typeof entry!=='object'||Object.isFrozen(entry))continue;
      if(!originals.has(entry))originals.set(entry,{name:entry.name,hint:entry.hint,label:entry.label,choices:entry.choices});
      const original=originals.get(entry);
      for(const field of ['name','hint','label','choices']){
        if(!original[field])continue;
        const descriptor=Object.getOwnPropertyDescriptor(entry,field);
        if(!descriptor?.writable&&!descriptor?.set)continue;
        entry[field]=field==='choices'?Object.fromEntries(Object.entries(original.choices).map(([k,v])=>[k,t(v)])):t(original[field]);
      }
    }
  }
}
