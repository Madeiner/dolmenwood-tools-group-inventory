import {t} from './locale.mjs';
import {ID} from './world.mjs';

const key = 'inventoryOnlyUsers';
const selected = () => game.settings.get(ID, key) ?? [];
const players = () => game.users.contents.filter(user => !user.isGM);

export function registerInventoryOnly() {
  game.settings.register(ID, key, {
    name: 'Inventory-only users', scope: 'world', config: false, type: Array, default: []
  });
  // Also available if there is no active Party or the inventory cannot open.
  class UserMenu extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS = {
      id: ID + '-users', window: {title: t("Inventory-only users"), icon: 'fa-solid fa-box-open'},
      position: {width: 440, height: 'auto'}
    };
    get title(){return t("Inventory-only users")}
    async _renderHTML() { return userForm(() => this.close()); }
    _replaceHTML(form, content) { content.replaceChildren(form); }
  }
  game.settings.registerMenu(ID, 'inventoryOnly', {
    name: 'Inventory-only users', label: 'Choose users', icon: 'fa-solid fa-box-open',
    hint: 'Open only Party Inventory for selected players on their next login.',
    type: UserMenu, restricted: true
  });
}

// Share the picker between Configure Settings and the GM's inventory.
export function userForm(done) {
  if (!game.user.isGM) throw new Error(t("Only a GM can change inventory-only users."));
  const form = document.createElement('form');
  form.className = 'inventory-users';
  form.innerHTML = `<p>${t("Selected players open Party Inventory on every device. The map is disabled for their session. Changes take effect on the next login or reload.")}</p>
    <p class="note">${t("For a shared tablet, select a dedicated player account. Foundry permissions still apply. GMs always keep the full interface.")}</p>
    <div class="user-list" style="max-height:40vh;overflow:auto"></div>
    <p role="alert" hidden></p>
    <button type="submit" class="btn primary spaced">${t("Save changes")}</button>`;
  const list = form.querySelector('.user-list');
  const current = new Set(selected());
  for (const user of players().sort((a,b) => a.name.localeCompare(b.name))) {
    const row = document.createElement('label');
    row.className = 'include-row';
    row.style.cssText = 'display:flex;align-items:center;gap:10px;min-height:44px;overflow-wrap:anywhere;cursor:pointer';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.name = 'user';
    box.value = user.id;
    box.checked = current.has(user.id);
    row.append(box, document.createTextNode(user.name));
    list.append(row);
  }
  const save = form.querySelector('button');
  if (!list.childElementCount) {
    list.textContent = t("Create a player account in Foundry to use inventory-only mode.");
    save.disabled = true;
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (!game.user.isGM || save.disabled) return;
    save.disabled = true;
    try {
      const checked = new Set(new FormData(form).getAll('user'));
      const ids = players().filter(user => checked.has(user.id)).map(user => user.id);
      await game.settings.set(ID, key, ids);
      done();
    } catch (error) {
      console.error(ID, 'Could not save inventory-only users', error);
      const message = form.querySelector('[role=alert]');
      message.textContent = t("Could not save your selection. Please try again.");
      message.hidden = false;
      save.disabled = false;
    }
  };
  return form;
}

let restoreCanvasPreference;
export function stopInventoryOnly(){
  restoreCanvasPreference?.();
  restoreCanvasPreference=undefined;
}
export function startInventoryOnly() {
  // At setup the User and the world settings exist, before initializeCanvas.
  if (!game.user || game.user.isGM || !selected().includes(game.user.id)) return false;
  try {
    const settings = game.settings;
    if (!settings.get('core', 'noCanvas')) {
      // A settings.set would also disable the map for the next person using
      // this browser. Scope the core preference to this page's client only.
      const get = settings.get;
      let active=true;
      const override=settings.get = function(namespace, name, ...args) {
        if (active && namespace === 'core' && name === 'noCanvas') return true;
        return get.call(this, namespace, name, ...args);
      };
      restoreCanvasPreference=()=>{active=false;if(settings.get===override)settings.get=get};
    }
  } catch (error) {
    console.warn(ID, 'Could not disable the canvas. Inventory-only mode will still hide the map.', error);
  }
  return true;
}
