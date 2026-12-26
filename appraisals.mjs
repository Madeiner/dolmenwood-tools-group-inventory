import {t} from './locale.mjs';
import {ID} from './world.mjs';

// A PC owner can inspect the complete embedded Item, including all flags.
// Keep the real price off that document. The only shared data is a reference
// which Dolmenwood copies together with a moved or split stack.
const name='dpi-appraisals';
const ownership={PLAYER:'NONE',TRUSTED:'NONE',ASSISTANT:'OWNER',GAMEMASTER:'OWNER'};
const valid=data=>Number.isSafeInteger(data?.cost)&&data.cost>=0&&['gp','sp','cp','pp'].includes(data.costDenomination);
const privatePack=pack=>pack?.documentName==='JournalEntry'&&
  pack.ownership?.PLAYER==='NONE'&&pack.ownership?.TRUSTED==='NONE';
const blocked=()=>new Error(t('The GM price compendium is missing or not private. Check its permissions.'));

async function catalogue(create){
  if(!game.user.isGM)throw blocked();
  let pack=game.packs.get('world.'+name);
  if(!pack&&create){
    pack=await foundry.documents.collections.CompendiumCollection.createCompendium({
      name,type:'JournalEntry',label:t('Party Inventory · GM appraisals'),ownership:{...ownership}
    });
    if(pack&&!privatePack(pack))await pack.configure({ownership:{...ownership}});
  }
  if(!privatePack(pack))throw blocked();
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
