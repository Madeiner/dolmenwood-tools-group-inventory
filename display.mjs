import {ID} from './world.mjs';
import {showChanges} from './changes.mjs';
import {t} from './locale.mjs';

const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function geometry(saved={}){
  const width=clamp(saved.width??Math.min(1024,Math.max(770,Math.round(innerWidth*.56))),320,innerWidth-24);
  const height=clamp(saved.height??Math.min(875,innerHeight-64),310,innerHeight-24);
  return {width,height,left:clamp(saved.left??16,0,innerWidth-width),top:clamp(saved.top??32,0,innerHeight-height)};
}

// A Foundry window participates in normal focus, stacking, resizing and closing.
// Use one mount throughout the window's life, including Foundry re-renders.
export class InventoryWindow extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS = {
    id: ID + '-window',
    window: {title:t("Party Inventory"), icon:'fa-solid fa-box-open', resizable:true, minimizable:true}
  };
  constructor(mount, cleanup) {
    super({window:{title:t('Party Inventory')},position:geometry(game.settings.get(ID,'inventoryPosition'))});
    this.mount = mount;
    this.cleanup = cleanup;
  }
  _renderHTML() { return this.mount; }
  _replaceHTML(node, content) {
    Object.assign(content.style, {padding:'0', overflow:'hidden', minHeight:'0', flex:'1 1 0'});
    if (node.parentNode !== content) content.replaceChildren(node);
  }
  _onRender(context, options) {
    this.element.style.minWidth = 'min(320px,100vw)';
    this.element.style.minHeight = 'min(310px,100vh)';
    return super._onRender(context, options);
  }
  setFullScreen(value){
    // Full screen is a presentation mode. The normal Foundry geometry
    // remains intact, including the last user resize and window position.
    this.element.classList.toggle('dpi-fullscreen',value);
  }
  _onClose(options) {
    const position=this.minimized?this.lastNormal:this.position;
    if(position&&Number.isFinite(position.width)&&Number.isFinite(position.height)){
      game.settings.set(ID,'inventoryPosition',geometry(position)).catch(error=>console.warn(ID,error));
    }
    this.cleanup();
    return super._onClose(options);
  }
  _onPosition(position){
    if(!this.minimized&&position.height>=300)this.lastNormal={...position};
    super._onPosition(position);
  }
  async resetPosition(){
    if(this.minimized)await this.maximize();
    this.setPosition(geometry());
  }
}

export const preferences = () => ({
  splitZero:game.settings.get(ID,'splitZero'),
  startMaximized:game.settings.get(ID,'startMaximized'),
  fontSize:game.settings.get(ID,'fontSize'),
  speedAlerts:game.settings.get(ID,'speedAlerts'),
  changeAlerts:game.settings.get(ID,'changeAlerts'),
  dragging:game.settings.get(ID,'dragging'),
  resources:game.settings.get(ID,'resources'),
  overlay:game.settings.get(ID,'overlay'),
  overlayMode:game.settings.get(ID,'overlayMode'),
  clientLanguage:game.settings.get(ID,'clientLanguage'),
  worldLanguage:game.settings.get(ID,'worldLanguage')
});

export function registerDisplay(onChange, reset) {
  for (const [key,name,hint,initial] of [
    ['splitZero',t('Separate weightless items'),t('Show items that occupy no slots in a separate section.'),false],
    ['startMaximized',t('Open inventory full screen'),t('Applies the next time you open the inventory on this desktop.'),false],
    ['changeAlerts',t('Coin, resource and consumable animations'),t('Flash counters and show changes below the party bar on this device.'),true],
    ['speedAlerts',t("Speed alerts"),t("Show changes to the slowest speed on the party bar and warn when a member slows down."),true],
    ['dragging',t("Enable item dragging"),t("Drag with a mouse or hold briefly on touchscreens."),true],
    ['resources',t("Show group resources in Party Inventory"),t("Include the Party treasure and supplies row in this inventory."),true],
    ['overlay',t("Show party overlay in Foundry"),t("A movable bar with the slowest speed, treasure and group supplies. For the standard Foundry interface."),true]
  ]) {
    game.settings.register(ID,key,{scope:'client',config:true,type:Boolean,default:initial,name,hint,onChange});
  }
  game.settings.register(ID,'fontSize',{scope:'client',config:true,type:String,default:'100',name:'Inventory text size',
    choices:{'100':'100%','115':'115%','130':'130%'},onChange});
  game.settings.register(ID,'barPosition',{scope:'client',config:false,type:Object,default:{}});
  game.settings.register(ID,'inventoryPosition',{scope:'client',config:false,type:Object,default:{}});
  game.settings.register(ID,'overlayMode',{scope:'client',config:true,type:String,default:'text',name:'Overlay labels',
    choices:{text:t("Text"),icons:t("Icons")},onChange});
  class PositionMenu extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS={id:ID+'-reset',window:{title:t("Party Inventory")},position:{width:350,height:'auto'}};
    get title(){return t('Reset position and size')}
    _renderHTML(){
      const wrap=document.createElement('div');
      wrap.style.cssText='display:grid;gap:12px';
      for(const [key,label] of [['inventory',t("Reset inventory window")],['bar',t("Reset party overlay")]]){
        const button=document.createElement('button');
        button.textContent=label;
        button.onclick=async()=>{await reset(key);this.close()};
        wrap.append(button);
      }
      return wrap;
    }
    _replaceHTML(node,content){content.replaceChildren(node)}
  }
  game.settings.registerMenu(ID,'positions',{name:'Window and overlay positions',label:'Reset position and size',
    type:PositionMenu,restricted:false,icon:'fa-solid fa-arrows-to-dot'});
}

// Isolated from the inventory window. Only aggregate values reach the TV.
export function createOverlay(world, {partySummary:summarize,partyDetails,markup},openInventory,dock=null) {
  const controller = new AbortController();
  const {signal} = controller;
  const host = document.createElement('div');
  host.id = ID+'-overlay';
  host.style.cssText = dock?'all:initial;display:block;flex:none;width:100%;min-width:0;pointer-events:auto':
    'all:initial;position:fixed;display:block;max-width:calc(100vw - 12px);z-index:99980;pointer-events:auto';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    *{box-sizing:border-box}
    .bar{display:flex;align-items:stretch;color:#fff4db;background:#271f1a;
      border:1px solid #c29a6e;border-radius:7px;box-shadow:0 3px 14px #150c0459;overflow:hidden;
      font:17px/1.1 DPI-Poly,Georgia,serif}
    button{display:grid;place-items:center;min-width:36px;border:0;padding:0;cursor:pointer;background:transparent;color:inherit}
    button:hover,button:focus-visible{background:#724435;outline-offset:-3px}
    .grip{cursor:grab;touch-action:none;background:#923326;color:#fff4dc;user-select:none}
    .grip:active{cursor:grabbing}
    svg{width:18px;height:20px;fill:currentColor;pointer-events:none}
    .data{display:flex;min-width:0;overflow:auto;scrollbar-width:thin;align-items:center;white-space:nowrap;overscroll-behavior:contain}
    .stat{display:flex;align-items:center;gap:8px;min-height:26px;margin:6px 0;padding:0 14px;font-variant-numeric:tabular-nums}
    .stat[data-stat]:hover{background:#533c2a}
    .breakdown{position:fixed;inset:auto;margin:0;padding:9px 12px;width:max-content;min-width:min(185px,90vw);max-width:min(360px,96vw);
      overflow:auto;overscroll-behavior:contain;color:#fff4db;background:#271f1a;border:1px solid #c29a6e;border-radius:6px;
      box-shadow:0 5px 16px #150c0459;font:16px/1.3 DPI-Poly,Georgia,serif;overflow-wrap:anywhere}
    .breakdown strong{display:block;color:#ffdc91;font:700 .82em/1.3 DPI-Hewitt,Arial,sans-serif;text-transform:uppercase;margin-bottom:5px}
    .breakdown div{display:flex;justify-content:space-between;gap:18px;padding:4px 0;border-top:1px solid #80604488}
    .breakdown b{font-size:1em;color:#ffdc91;text-align:right;font-variant-numeric:tabular-nums}
    .stat+.stat{border-left:1px solid #806044}
    .stat span{font:700 13px/1 DPI-Hewitt,Arial,sans-serif;letter-spacing:.03em;text-transform:uppercase;color:#f1ddbd}
    b{font:700 20px/1 DPI-Poly,Georgia,serif;color:#fff9ed}
    .speed b{color:#ffcb83;font-size:23px}
    .treasure b,.carried-coins b{color:#ffdc91}
    .partial span{color:#ffbd7c}
    small{color:#f3d9ae;font-size:15px}
    .minimize,.resize{font:22px Arial}
    .open-inventory{min-width:40px;border-left:1px solid #806044;color:#ffdc91}
    .open-inventory svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2}
    .resize{touch-action:none;cursor:nwse-resize;min-width:24px;color:#dabd91}
    .docked{box-shadow:none;border:0;border-bottom:1px solid #c29a6e;border-radius:0}
    .docked>button{display:none}
    .docked .data{width:100%;justify-content:safe center}
    .docked .stat{min-height:32px;flex:none;font:inherit}
    .compact>:not(.grip){display:none}
    .compact .grip{height:38px;cursor:pointer}
    .stat .symbol{height:25px;width:25px;flex:none;display:inline-grid;place-items:center}
    .symbol img,.symbol svg{width:100%;height:100%;object-fit:contain}
    .symbol svg{fill:none;stroke:currentColor;stroke-width:2}
    .symbol .art{width:100%;height:100%;display:block;background-size:400% 400%;border-radius:4px;background-color:#f5e6ca}
  </style>
  <div class="bar" role="region" aria-label="${t("Party resources")}">
    <button class="grip" aria-label="${t("Move party overlay")}" title="${t("Drag to move · Arrow keys to nudge")}">
      <svg viewBox="0 0 16 24" aria-hidden="true"><circle cx="4" cy="4" r="2"/><circle cx="4" cy="12" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="20" r="2"/></svg>
    </button>
    <div class="data"></div>
    <button class="open-inventory" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-backpack"/></svg></button>
    <button class="minimize">−</button>
    <button class="resize">◢</button>
  </div>`;
  const data = root.querySelector('.data'), grip = root.querySelector('.grip'), bar=root.querySelector('.bar');
  const resize=root.querySelector('.resize'),mini=root.querySelector('.minimize');
  const label=(el,text)=>{el.title=t(text);el.setAttribute('aria-label',el.title)};
  const launch=root.querySelector('.open-inventory');
  label(launch,t('Open Party Inventory'));
  launch.onclick=()=>openInventory();
  label(resize,t("Resize party overlay"));
  label(mini,t("Minimize party overlay"));
  label(bar,t("Party resources"));
  const iconMode=game.settings.get(ID,'overlayMode')==='icons';
  const symbols=document.createElement('template');
  symbols.innerHTML=markup;
  const defs=symbols.content.querySelector('svg');
  defs.style.display='none';
  root.append(defs);
  bar.classList.toggle('docked',!!dock);
  let position = {...game.settings.get(ID,'barPosition')};
  function place() {
    if(dock)return;
    bar.style.zoom=position.scale??1;
    bar.style.maxWidth=((innerWidth-12)/(position.scale??1))+'px';
    bar.classList.toggle('compact',!!position.compact);
    label(grip,position.compact?t("Restore party overlay"):t("Move party overlay"));
    const dx=Math.max(0,innerWidth-host.offsetWidth-12),dy=Math.max(0,innerHeight-host.offsetHeight-6);
    host.style.left=Math.round(6+dx*(position.x??0.5))+'px';
    host.style.top=Math.round(dy*(position.y??0))+'px';
  }
  function move(x,y) {
    const ratio=(n,max)=>Math.max(0,Math.min(1,(n-6)/Math.max(1,max-12)));
    position={...position,x:ratio(x,innerWidth-host.offsetWidth),y:clamp(y/Math.max(1,innerHeight-host.offsetHeight-6),0,1)};
    place();
  }
  function save() { return game.settings.set(ID,'barPosition',{...position}); }
  let drag,moved=false;
  grip.onpointerdown = e => {
    if (e.button!==0 || !e.isPrimary) return;
    moved=false;
    drag={id:e.pointerId,x:e.clientX-host.offsetLeft,y:e.clientY-host.offsetTop,startX:e.clientX,startY:e.clientY};
    grip.setPointerCapture(e.pointerId);
  };
  grip.onpointermove = e => {
    if (drag?.id!==e.pointerId)return;
    if(!moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<3)return;
    moved=true;
    move(e.clientX-drag.x,e.clientY-drag.y);
  };
  grip.onlostpointercapture=()=>{if(drag){drag=null;save()}};
  grip.onkeydown=e=>{
    const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
    if(!d)return;
    e.preventDefault();
    move(host.offsetLeft+d[0],host.offsetTop+d[1]);
    save();
  };
  function compact(value){
    const {offsetLeft:x,offsetTop:y}=host;
    position.compact=value;
    place();move(x,y);save();
  }
  mini.onclick=()=>compact(true);
  grip.onclick=e=>{if(position.compact&&(!moved||!e.detail))compact(false)};
  let sizing;
  resize.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    sizing={id:e.pointerId,x:e.clientX,y:e.clientY,scale:position.scale??1,width:host.offsetWidth,left:host.offsetLeft,top:host.offsetTop};
    resize.setPointerCapture(e.pointerId);
  };
  resize.onpointermove=e=>{
    if(e.pointerId!==sizing?.id)return;
    const delta=(e.clientX-sizing.x)/Math.max(sizing.width,120)+(e.clientY-sizing.y)/200;
    position.scale=clamp(sizing.scale*(1+delta),.75,2.5);
    place();move(sizing.left,sizing.top);
  };
  resize.onlostpointercapture=()=>{sizing=null;save()};
  resize.onkeydown=e=>{
    const delta={ArrowLeft:-.1,ArrowRight:.1,ArrowDown:.1,ArrowUp:-.1}[e.key];
    if(!delta)return;
    e.preventDefault();position.scale=clamp((position.scale??1)+delta,.75,2.5);place();save();
  };
  for (const type of ['pointerdown','pointermove','pointerup','click','dblclick','wheel','keydown','keyup']) {
    root.addEventListener(type,e=>e.stopPropagation());
  }
  // A top-layer popover avoids clipping by the scrolling bar and the Foundry window.
  const tip=document.createElement('div');
  tip.id='party-details';
  tip.className='breakdown';
  tip.popover='manual';
  tip.setAttribute('role','tooltip');
  root.append(tip);
  let snapshot,anchor,timer;
  const weightOf=(item,method)=>world.itemWeight(item,method);
  function hide(){
    clearTimeout(timer);
    anchor?.removeAttribute('aria-describedby');
    anchor=null;
    if(tip.matches(':popover-open'))tip.hidePopover();
  }
  function leave(){clearTimeout(timer);timer=setTimeout(hide,130)}
  function show(cell){
    clearTimeout(timer);timer=null;
    if(anchor!==cell)hide();
    anchor=cell;
    const rows=partyDetails(snapshot,cell.dataset.stat,weightOf);
    const title=document.createElement('strong');
    title.textContent=cell.dataset.label;
    tip.replaceChildren(title);
    if(!rows.length)tip.append('—');
    for(const [name,value] of rows){
      const line=document.createElement('div'),amount=document.createElement('b');
      amount.textContent=value;
      line.append(name,amount);
      tip.append(line);
    }
    const rect=cell.getBoundingClientRect();
    const below=innerHeight-rect.bottom-12,above=rect.top-12;
    const up=below<Math.min(300,rows.length*32+50)&&above>below;
    tip.style.maxHeight=Math.min(innerHeight*.6,up?above:below)+'px';
    tip.style.fontSize=16*(dock?1:position.scale??1)+'px';
    if(!tip.matches(':popover-open'))tip.showPopover();
    cell.setAttribute('aria-describedby',tip.id);
    tip.style.left=clamp(rect.left+(rect.width-tip.offsetWidth)/2,4,innerWidth-tip.offsetWidth-4)+'px';
    tip.style.top=(up?rect.top-tip.offsetHeight-6:rect.bottom+6)+'px';
  }
  tip.onpointerenter=()=>{clearTimeout(timer);timer=null};
  tip.onpointerleave=leave;
  data.onscroll=hide;
  bar.addEventListener('pointerdown',hide);
  window.addEventListener('resize',hide,{signal});
  window.addEventListener('blur',hide,{signal});
  window.addEventListener('keydown',e=>{if(e.key==='Escape')hide()},{signal,capture:true});
  function add(label,value,cls='',detail,img,action) {
    const interactive=(dock&&action)||action==='coin-log';
    const cell=document.createElement(interactive?'button':'div');
    if(interactive){
      cell.type='button';
      cell.onclick=()=>dock?dock.live.overlayAction(action):openInventory(undefined,action);
    }
    cell.className='stat '+cls;
    if(action){
      cell.dataset.stat=action;
      cell.dataset.label=label;
      cell.onpointerenter=e=>{if(e.pointerType!=='touch'&&!drag&&!sizing)show(cell)};
      cell.onpointerleave=leave;
      cell.onfocus=()=>{if(cell.matches(':focus-visible'))show(cell)};
      cell.onblur=hide;
      cell.addEventListener('click',hide,{capture:true});
    }
    for (const [tag,part] of [['span',label],['b',value],['small',detail]]) {
      if (part==null) continue;
      const el=document.createElement(tag);
      if(tag==='span'&&iconMode&&img!=null){
        el.className='symbol';
        if(!action)cell.title=label;
        el.setAttribute('aria-label',label);
        el.setAttribute('role','img');
        if(img?.src){
          const image=document.createElement('img');
          image.onerror=()=>{
            const fallback=/^[a-z-]+$/.test(img.fallback)?img.fallback:'box';
            el.innerHTML='<svg viewBox="0 0 24 24"><use href="#i-'+fallback+'"/></svg>';
          };
          image.src=img.src;image.alt='';el.append(image);
        }else if(Number.isInteger(img)){
          const sprite=document.createElement('i');sprite.className='art';
          sprite.style.backgroundImage='url("'+new URL('./ui/asset-3.png',import.meta.url).href+'")';
          sprite.style.backgroundPosition=(img%4*100/3)+'% '+(Math.floor(img/4)*100/3)+'%';
          el.append(sprite);
        }else if(img==='footprints'){
          el.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 17a10 10 0 1 1 18 0M12 14l5-6M5 10l2 1m5-7v2m7 4-1 1M5 19h14"/><circle cx="12" cy="14" r="1"/></svg>';
        }else{
          const id=typeof img==='string'&&/^[a-z-]+$/.test(img)&&root.getElementById('i-'+img)?img:'box';
          el.innerHTML='<svg viewBox="0 0 24 24"><use href="#i-'+id+'"/></svg>';
        }
      }else el.textContent=String(part);
      cell.append(el);
    }
    data.append(cell);
  }
  // Compare settled values so that a multi-document transfer does not
  // announce an intermediate speed. Mounting the bar only sets a baseline.
  let previous,previousSpeed,previousParty,speedTimer;
  function trackSpeed(speed,party){
    clearTimeout(speedTimer);
    const before=previousSpeed;
    if(party!==previousParty||!Number.isFinite(before)||!Number.isFinite(speed)||
       !game.settings.get(ID,'speedAlerts')){
      previousParty=party;
      previousSpeed=speed;
      return;
    }
    if(speed===before)return;
    speedTimer=setTimeout(()=>{
      previousSpeed=speed;
      if(!game.settings.get(ID,'speedAlerts'))return;
      showChanges([{key:'party-load',text:t('Slowest speed')+' · '+before+' → '+speed,
        loss:speed<before}],dispose,dock);
    },250);
  }
  function refresh() {
    try {
      const state=world.readOverlay();
      snapshot=state;
      const row=summarize(state,weightOf);
      const key=JSON.stringify(row);
      if (key===previous&&state.party===previousParty){
        if(anchor&&!timer)show(anchor);
        return;
      }
      hide();
      previous=key;
      const left=data.scrollLeft;
      data.replaceChildren();
      if (!row.available) add(t("No accessible inventory"));
      else {
        if (row.partial) add(t("Partial"),null,'partial');
        add(t('Slowest speed'),row.speed,'speed',null,'footprints','party-load');
        add(t('Coins'),row.coinValue,'carried-coins',row.coinWeight,'coins','coin-log');
        if(!dock||preferences().resources){
          add(t('Party treasure'),row.value,'treasure',row.weight,4,'party-treasure');
          for (const [name,value,img,index] of row.resources) add(name,value,'',null,img,'res:'+index);
        }
      }
      trackSpeed(row.available?row.speed:undefined,state.party);
      data.scrollLeft=left;
      place();
    } catch (error) {
      hide();
      previous=null;
      trackSpeed(undefined,undefined);
      data.replaceChildren();
      add(t("Party data unavailable"));
      console.error(ID,'Could not refresh the party overlay',error);
    }
  }
  if(dock){
    dock.host.prepend(host);
    dock.surface.dataset.docked='true';
  }else document.body.append(host);
  const observer=new ResizeObserver(place);
  observer.observe(host);
  window.addEventListener('resize',place,{signal});
  const dispose=()=>{
    hide();
    clearTimeout(speedTimer);
    controller.abort();observer.disconnect();host.remove();
    if(dock)delete dock.surface.dataset.docked;
  };
  dispose.bar=bar;
  dispose.target=key=>{
    if(bar.classList.contains('compact'))return grip;
    const selector=key==='coins'?'.carried-coins':key==='treasure'?'.treasure':'[data-stat="'+key+'"]';
    return data.querySelector(selector);
  };
  dispose.windowed=value=>{
    if(!dock)host.style.zIndex=value?'calc(var(--z-index-app, 100) - 1)':'99980';
  };
  dispose.reset=()=>{position={};place()};
  world.listen(refresh,signal);
  refresh();
  return dispose;
}
