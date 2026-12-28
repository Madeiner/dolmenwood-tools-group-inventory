import {readAppraisal,readGMNote} from './appraisals.mjs';
import {showChanges} from './changes.mjs';
import {ID, FoundryInventory, canRead} from './world.mjs';
import {registerInventoryOnly, startInventoryOnly, stopInventoryOnly, userForm} from './inventory-only.mjs';
import {InventoryWindow, preferences, registerDisplay, createOverlay} from './display.mjs';
import {t,language,registerLanguages,syncLanguage} from './locale.mjs';

let session, world, only = false, removeOverlay, enabled=false;
const supportsSlots=()=>game.settings.get('dolmenwood','encumbranceMethod')==='slots';
const warnMethod=()=>ui.notifications.warn(t('Party Inventory is disabled. Choose Slots in Dolmenwood’s encumbrance settings, then reload the game.'),{permanent:true});
const settings = () => game.settings.get(ID, 'autoOpen');
const logOut = () => game.logOut();
const asset = name => {
  const url = new URL('./ui/' + name, import.meta.url);
  url.searchParams.set('v', game.modules.get(ID).version);
  return url.href;
};

async function resetPosition(which){
  if(which==='inventory'){
    await game.settings.set(ID,'inventoryPosition',{});
    await session?.app?.resetPosition();
  }else if(which==='bar'){
    await game.settings.set(ID,'barPosition',{});
    removeOverlay?.reset();
  }
}
let overlayStyle,overlayDock;
async function updateDisplay() {
  if (!world||!enabled) return;
  syncLanguage(ID);
  const prefs=preferences();
  session?.updatePreferences?.(prefs);
  const dock=session?.maximized&&session.live?session:null;
  const style=language()+'-'+prefs.overlayMode+'-'+(dock&&prefs.resources);
  if(style!==overlayStyle||dock!==overlayDock){
    removeOverlay?.();removeOverlay=undefined;overlayStyle=style;overlayDock=dock;
    for (const button of document.querySelectorAll('[data-party-inventory]')) button.lastChild.textContent=' '+t('Party Inventory');
    for(const button of document.querySelectorAll('[data-dpi-sheet]')){
      button.lastChild.textContent=' '+t('Open group inventory');
      button.setAttribute('aria-label',t('Open group inventory'));
    }
    const title=session?.app?.element?.querySelector('.window-title');
    if(title)title.textContent=t('Party Inventory');
  }
  if (only || (!dock&&!prefs.overlay)) {
    removeOverlay?.();
    removeOverlay=undefined;
  } else if (!removeOverlay) {
    try {
      const api=await import(asset('inventory.js'));
      if (enabled && !removeOverlay && overlayStyle===style && dock===overlayDock && (dock||preferences().overlay))
        removeOverlay=createOverlay(world,api,open,dock);
    } catch (error) {
      console.error(ID,'Could not display the party overlay',error);
      ui.notifications.error(t("Could not display the party overlay. See the browser console."));
    }
  }
  removeOverlay?.windowed(!!session?.desktop&&!dock);
}

function toggleWindow(current){
  if(current!==session||!current.desktop)return;
  current.maximized=!current.maximized;
  current.app.setFullScreen(current.maximized);
  current.surface.toggleAttribute('data-maximized',current.maximized);
  current.surface.toggleAttribute('data-windowed',!current.maximized);
  current.app.bringToFront();
  updateDisplay();
}

function cleanup(current) {
  if (session!==current) return;
  const {controller,host,previous,focus,viewport,original,app}=current;
  session = null;
  controller.abort();
  host.remove();
  if(overlayDock===current)updateDisplay();
  else removeOverlay?.windowed(false);
  if (!app) {
    if (previous) viewport.content = original;
    else viewport.remove();
  }
  focus?.focus?.({preventScroll:true});
}
function close() {
  if (only || !session) return;
  if (session.app?.rendered) return session.app.close({animate:false});
  cleanup(session);
}

function createView() {
  // Before the mobile viewport is installed, a phone may report a 980px layout.
  const phone = navigator.maxTouchPoints && (screen.width<=740 || screen.height<540 || innerHeight<540);
  const pc=!phone&&(!navigator.maxTouchPoints||matchMedia('(any-pointer: fine)').matches);
  const desktop = !only && pc;
  const maximized = desktop && preferences().startMaximized;
  const focus = document.activeElement;
  const previous = document.querySelector('meta[name=viewport]');
  const viewport = previous ?? document.createElement('meta');
  const original = viewport.content;
  if (!desktop) {
    viewport.name = 'viewport';
    viewport.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
    if (!previous) document.head.append(viewport);
  }

  // The inventory is part of the authenticated page. No iframe navigation,
  // frame load race, or HTML route for Foundry to serve.
  const host = document.createElement(only ? 'dialog' : 'div');
  host.id = ID;
  host.setAttribute('aria-label', t("Dolmenwood Tools: Party Inventory"));
  host.style.cssText = 'all:initial;display:block;flex:1 1 0;min-height:0;width:100%;height:100%;max-width:none;max-height:none;pointer-events:auto;background:#f7efdf;overflow:hidden';
  if (!desktop) Object.assign(host.style,{position:'fixed',inset:'0',zIndex:'99990'});
  const mount = document.createElement('div');
  mount.style.cssText = 'all:initial;display:block;position:relative;container:inventory / size;width:100%;height:100%;pointer-events:auto';
  const root = mount.attachShadow({mode:'open'});
  host.append(mount);
  const controller = new AbortController();
  const status = document.createElement('div');
  status.style.cssText = 'display:grid;align-content:center;justify-items:center;gap:16px;height:100%;padding:0 20px;color:#30231d;font:18px/1.4 Georgia,serif;text-align:center';
  status.setAttribute('role','status');
  status.textContent = t("Opening Party Inventory…");
  root.append(status);
  // Keep the native client from handling inventory keystrokes or gestures.
  for (const type of ['click','dblclick','pointerdown','pointerup','pointermove','wheel','keydown','keyup','submit']) {
    root.addEventListener(type, event => event.stopPropagation());
  }
  const current={controller,host,root,focus,previous,viewport,original,status,desktop,pc,maximized};
  if (desktop) {
    host.style.display='flex';
    host.style.flexDirection='column';
    mount.style.flex='1 1 0';
    mount.style.minHeight='0';
    current.app=new InventoryWindow(host,()=>cleanup(current));
    root.addEventListener('pointerdown',()=>current.app.bringToFront());
  } else document.body.append(host);
  if (only) {
    // The top-layer dialog also makes the underlying Foundry UI inert.
    host.addEventListener('cancel', event => event.preventDefault());
    host.showModal();
  }
  session = current;
  const timer = setTimeout(() => {
    if (session?.host === host && status.isConnected) showRecovery(t("Still waiting for Party Inventory."));
  }, 20000);
  controller.signal.addEventListener('abort', () => clearTimeout(timer), {once:true});
  return session;
}

function showRecovery(message) {
  const status = session.status;
  status.textContent = message;
  for (const [label,action] of [[t("Reload"), () => location.reload()], only ? [t("Log out"), logOut] : [t("Return to Foundry"), close]]) {
    const button = document.createElement('button');
    button.style.cssText = 'padding:12px 20px;border:0;border-radius:4px;background:#992f23;color:white;font:inherit;cursor:pointer';
    button.textContent = label;
    if(action===logOut){
      button.style.background='#28211d';
      button.onclick=()=>{if(window.confirm(t("Return to the Foundry login screen?")))logOut()};
    }else button.onclick = action;
    status.append(button);
  }
}

function failure(stage, error) {
  const message = `${t("Party Inventory could not")} ` + stage + t(". See the browser console for details.");
  console.error(ID, message, error);
  if (only && session) {
    session.controller.abort();
    session.root.replaceChildren(session.status);
    showRecovery(message);
  } else {
    close();
    ui.notifications.error(message);
  }
}

function stylesheet(root) {
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = asset('inventory.css');
    link.onload = resolve;
    link.onerror = () => reject(new Error('Cannot load ' + link.href));
    root.append(link);
  });
}

async function open(focusUuid,action) {
  if(!enabled||!supportsSlots())return warnMethod();
  if(typeof focusUuid!=='string')focusUuid=undefined;
  if (!world) return ui.notifications.warn(t("Party Inventory is waiting for Dolmenwood."));
  if (session?.started) {
    if (session.app?.minimized) await session.app.maximize();
    session?.app?.bringToFront();
    if(action==='coin-log')session?.live?.overlayAction(action);
    if(focusUuid)session?.live?.focusActor?.(focusUuid);
    return;
  }
  let stage = t("prepare the inventory window");
  let current;
  try {
    current = session ?? createView();
    current.started = true;
    const {root, controller:{signal}, status} = current;
    if (current.app) {
      await current.app.render({force:true});
      if (signal.aborted) return current.app.close({animate:false});
      current.app.setFullScreen(current.maximized);
    }
    stage = t("load ui/inventory.js");
    const {markup, mountInventory} = await import(asset('inventory.js'));
    if (signal.aborted) return;
    stage = t("load ui/inventory.css");
    await stylesheet(root);
    if (signal.aborted) return;
    const surface = document.createElement('div');
    surface.className = 'inventory-view';
    surface.dataset.foundry = 'true';
    current.surface=surface;
    if(current.maximized)surface.dataset.maximized='true';
    else if(current.app)surface.dataset.windowed='true';
    surface.lang = language();
    surface.tabIndex = -1;
    surface.innerHTML = markup;
    root.append(surface);
    status.remove();
    stage = t("start the inventory controls");
    const live = {
      only, desktop:current.desktop, pc:current.pc, get windowed(){return !!current.app&&!current.maximized},
      toggleWindow:()=>toggleWindow(current), close, logOut, userForm, autoOpen: settings,
      itemWeight:(it,method)=>world.itemWeight(it,method),
      speedAt:(...args)=>world.speedAt(...args),
      dropData:event=>foundry.applications.ux.TextEditor.implementation.getDragEventData(event),
      preferences,resetPosition,refresh:()=>world.changed(),focusUuid,
      readAppraisal,readGMNote,sectionChoices:view=>world.sectionChoices(view),
      setPreference:(key,value)=>game.settings.set(ID,key,value),
      setAutoOpen: checked => game.settings.set(ID, 'autoOpen', checked),
      execute: (action, data, view) => world.execute(action, data, view),
      listen: refresh => world.listen(snapshot => {
        if (signal.aborted) return;
        try { refresh(snapshot); }
        catch (error) { failure(t("refresh the inventory"), error); }
      },signal,true),
      read: () => {
        stage = t("read the Dolmenwood party and inventories");
        const state = world.readScreen();
        stage = t("display the inventory");
        return state;
      }
    };
    current.updatePreferences=mountInventory({root,surface,live,signal});
    current.live=live;
    if(action==='coin-log')live.overlayAction(action);
    if(current.desktop)await updateDisplay();
    surface.focus({preventScroll:true});
  } catch (error) {
    if (!current?.controller.signal.aborted) failure(stage, error);
  }
}

function launcher(_app, element) {
  if (only||!enabled) return;
  const root = element?.jquery ? element[0] : element;
  if (!root?.querySelector || root.querySelector('[data-party-inventory]')) return;
  const container = root.querySelector('.directory-header, .header-actions') ?? root;
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.partyInventory = '';
  button.innerHTML = `<i class="fa-solid fa-box-open" aria-hidden="true"></i> ${t("Party Inventory")}`;
  button.lastChild.textContent=' '+t('Party Inventory');
  button.addEventListener('click', open);
  container.prepend(button);
}
// The native sheet may replace its inventory part or just change tabs.
// Cache the roster separately so a tab switch never scans the world.
const sheets=new Map();
let sheetMembers;
function syncSheetButton(app,tab){
  const actor=app.actor??app.document;
  const existing=tab.querySelector('[data-dpi-sheet]');
  if(!world||!canRead(actor)||!(sheetMembers??=world.sheetMembers()).has(actor.uuid)){
    existing?.remove();
    return;
  }
  if(existing){
    // A read-only native form may disable its controls on each render.
    if(existing.disabled)existing.disabled=false;
    return;
  }
  const button=document.createElement('button');
  button.type='button';
  button.dataset.dpiSheet='';
  button.style.cssText='display:flex;align-items:center;justify-content:center;gap:6px;flex:none;width:100%;margin-top:8px;min-height:32px';
  button.innerHTML='<i class="fa-solid fa-box-open" aria-hidden="true"></i>';
  button.append(' '+t('Open group inventory'));
  button.addEventListener('click',event=>{
    event.stopPropagation();
    open(actor.uuid);
  });
  tab.append(button);
}
function sheetButton(app,element){
  if(!enabled||only)return;
  const actor=app.actor??app.document;
  if(actor?.type!=='Adventurer'||actor.isToken||actor.pack)return;
  const root=element?.jquery?element[0]:element;
  // Match the native panel, never the navigation link with the same data-tab.
  const selector='section[data-tab="inventory"], .tab-inventory, [data-application-part="inventory"]';
  const tab=root?.matches?.(selector)?root:root?.querySelector?.(selector)??app.element?.querySelector?.(selector);
  if(!tab)return;
  sheets.set(app,tab);
  syncSheetButton(app,tab);
}
function refreshSheetMembers(){
  sheetMembers=undefined;
  if(!enabled||only||!world)return;
  for(const [app,tab] of sheets){
    if(!tab.isConnected)sheets.delete(app);
    else syncSheetButton(app,tab);
  }
}
function disable(){
  enabled=false;
  sheets.clear();
  sheetMembers=undefined;
  only=false;
  stopInventoryOnly();
  removeOverlay?.();
  removeOverlay=overlayStyle=overlayDock=undefined;
  world?.destroy();
  world=undefined;
  close();
  document.querySelectorAll('[data-party-inventory],[data-dpi-sheet]').forEach(button=>button.remove());
  warnMethod();
}
Hooks.once('init', () => {
  if (game.system.id !== 'dolmenwood') return;
  game.settings.register(ID, 'autoOpen', {
    name: 'Open Party Inventory on join',
    hint: 'Use tablet mode automatically on this client.',
    scope:'client', config:true, type:Boolean, default:false
  });
  // The fallback view can see a user's own character even without Observer
  // access to the Party. Share the tab filter independently of that access.
  game.settings.register(ID,'hiddenMemberTabs',{
    scope:'world',config:false,restricted:true,type:Object,default:{},onChange:()=>{world?.changed();refreshSheetMembers()}
  });
  registerInventoryOnly();
  registerDisplay(updateDisplay,resetPosition);
  registerLanguages(ID,updateDisplay);
  game.keybindings.register(ID, 'open', {
    name:'Toggle Party Inventory', editable:[{key:'KeyI',modifiers:['Alt']}],
    onDown: () => { if(!enabled)return false; if (session) close(); else open(); return true; }
  });
  game.modules.get(ID).api = {open,close};

});

Hooks.once('setup', () => {
  if (game.system.id !== 'dolmenwood') return;
  syncLanguage(ID);
  enabled=supportsSlots();
  if(!enabled)return;
  Hooks.on('renderActorDirectory',launcher);
  for(const name of ['DolmenSheet','ActorSheetV2']){
    Hooks.on('render'+name,sheetButton);
    Hooks.on('close'+name,app=>{sheets.delete(app)});
  }
  only = startInventoryOnly();
  if (only) createView();
});

Hooks.once('ready', async () => {
  if (game.system.id !== 'dolmenwood') return;
  if(!enabled||!supportsSlots())return disable();
  Hooks.on('updateSetting',setting=>{
    if(enabled&&setting.key==='dolmenwood.encumbranceMethod'&&setting.value!=='slots')disable();
  });
  try {
    // Resolve against the served module so installations with a route prefix work.
    const system = new URL('../../systems/dolmenwood/module/', import.meta.url);
    const files = ['party/party','party/party-rules','party/party-transfer','sheet/inventory-actions','sheet/data-context','item-piles'];
    const parts = await Promise.all(files.map(file => import(new URL(file+'.js',system).href)));
    const native = Object.assign({}, ...parts);
    for (const fn of ['getActiveParty','memberActors','partyWrites','performItemMove','requestPartyCoinMove','transferItem','carryBanked','calcItemWeight','computeEncumbrance']) {
      if (typeof native[fn] !== 'function') throw new Error('Missing Dolmenwood API: '+fn);
    }
    if (!Array.isArray(native.GEAR_TYPES)) throw new Error('Missing Dolmenwood inventory types.');
    if(!enabled)return;
    world = new FoundryInventory(native);
    if(!only){
      refreshSheetMembers();
      for(const action of ['create','update','delete'])Hooks.on(action+'Actor',(actor,patch)=>{
        if(actor.isToken)return;
        const partyChange=actor.type==='Party'&&(action!=='update'||patch?.system?.members!==undefined||patch?.['system.members']!==undefined);
        const pcChange=actor.type==='Adventurer'&&(action!=='update'||patch?.ownership);
        if(partyChange||pcChange)refreshSheetMembers();
      });
      Hooks.on('updateSetting',setting=>{
        if(setting.key==='dolmenwood.activeParty')refreshSheetMembers();
      });
    }
    world.watch(changes=>showChanges(changes,removeOverlay,session));
    await updateDisplay();
    if (only || settings()) await open();
  } catch (error) {
    failure(t("load Dolmenwood’s inventory actions"), error);
  }
});
