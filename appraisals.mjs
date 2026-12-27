import {t} from './locale.mjs';
import {ID} from './world.mjs';

// A PC owner can inspect the complete embedded Item, including all flags.
// Keep the real price off that document. The only shared data is a reference
// which Dolmenwood copies together with a moved or split stack.
const prices='dpi-appraisals',notes='dpi-gm-notes';
const ownership={PLAYER:'NONE',TRUSTED:'NONE',ASSISTANT:'OWNER',GAMEMASTER:'OWNER'};
const valid=data=>Number.isSafeInteger(data?.cost)&&data.cost>=0&&['gp','sp','cp','pp'].includes(data.costDenomination);
const privatePack=pack=>pack?.documentName==='JournalEntry'&&
  pack.ownership?.PLAYER==='NONE'&&pack.ownership?.TRUSTED==='NONE';
const blocked=()=>new Error(t('The GM price compendium is missing or not private. Check its permissions.'));

async function catalogue(create,name=prices){
  const unavailable=()=>name===notes?new Error(t('GM notes unavailable. Check the private compendium and its permissions.')):blocked();
  if(!game.user.isGM)throw unavailable();
  let pack=game.packs.get('world.'+name);
  if(!pack&&create){
    pack=await foundry.documents.collections.CompendiumCollection.createCompendium({
      name,type:'JournalEntry',label:t(name===notes?'Party Inventory · GM notes':'Party Inventory · GM appraisals'),ownership:{...ownership}
    });
    if(pack&&!privatePack(pack))await pack.configure({ownership:{...ownership}});
  }
  if(!privatePack(pack))throw unavailable();
  return pack;
}

export async function readAppraisal(reference){
  const pack=await catalogue(false);
  const entry=await pack.getDocument(reference);
  const data=entry?.flags?.[ID]?.price;
  if(!valid(data))throw new Error(t('The saved price is unavailable.'));
  return {cost:data.cost,costDenomination:data.costDenomination};
}

// Never overwrite an earlier appraisal. Other stacks may still use it.
export async function storeAppraisal(itemName,data,previous){
  if(!game.user.isGM||!valid(data))throw new Error(t('Invalid price.'));
  const pack=await catalogue(!previous);
  const {cost,costDenomination}=data;
  if(previous){
    const old=(await pack.getDocument(previous))?.flags?.[ID]?.price;
    if(old?.cost===cost&&old.costDenomination===costDenomination)return previous;
  }
  const entry=await pack.documentClass.create({
    name:itemName,ownership:{default:0},flags:{[ID]:{price:{cost,costDenomination}}}
  },{pack:pack.collection,renderSheet:false});
  const saved=entry?.flags?.[ID]?.price;
  if(!entry?.id||saved?.cost!==cost||saved.costDenomination!==costDenomination||!privatePack(pack))
    throw new Error(t('The saved price is unavailable.'));
  return entry.id;
}

// Only the opaque ID travels with the Item. Write a new record on changes
// because a split stack can retain the original reference.
export async function readGMNote(reference){
  const pack=await catalogue(false,notes);
  const entry=await pack.getDocument(reference);
  const text=entry?.flags?.[ID]?.gmNote;
  if(!privatePack(pack)||typeof text!=='string')throw new Error(t('GM notes unavailable. Check the private compendium and its permissions.'));
  return text;
}

export async function storeGMNote(text){
  if(!game.user.isGM||typeof text!=='string'||text.length>10000)throw new Error(t('Cannot save GM notes.'));
  if(!text.trim())return false;
  const pack=await catalogue(true,notes);
  const entry=await pack.documentClass.create({
    name:t('GM notes'),ownership:{default:0},flags:{[ID]:{gmNote:text}}
  },{pack:pack.collection,renderSheet:false});
  if(!entry?.id||entry.flags?.[ID]?.gmNote!==text||!privatePack(pack))throw new Error(t('Cannot save GM notes.'));
  return entry.id;
}
