// Display references only in the open detail view. Keep the original text for editing.
export function descriptionLinks(box, text, actorUuid, itemId, t, signal) {
  const pattern = /(?:@UUID\[([^\]\r\n]+)\]|\[\[[ \t]*\/r(?:oll)?[ \t]+([^\r\n]+?)\]\](?!\]))(?:\{([^{}\r\n]*)\})?/gi;
  const unavailable = t("Document unavailable or access denied.");
  const resolve = async uuid => {
    const relative = uuid.startsWith(".")
      ? (await foundry.utils.fromUuid(actorUuid))?.items.get(itemId) : undefined;
    if (uuid.startsWith(".") && !relative) return;
    const doc = await foundry.utils.fromUuid(uuid, {relative});
    return doc?.testUserPermission(game.user, "OBSERVER") ? doc : undefined;
  };
  let start = 0;
  box.replaceChildren();
  for (const match of text.matchAll(pattern)) {
    box.append(text.slice(start, match.index));
    start = match.index + match[0].length;
    if (match[2]) {
      appendRoll(box, match[2].trim(), match[3]?.trim(), actorUuid, t, signal);
      continue;
    }
    const [uuid, anchor] = match[1].trim().split("#", 2);
    const link = document.createElement("button");
    link.type = "button";
    link.className = "document-link";
    link.textContent = match[3]?.trim() || t("Document");
    box.append(link);
    const active = () => !signal.aborted && link.closest("dialog")?.open && link.isConnected;
    const fail = () => {
      link.disabled = true;
      link.title = unavailable;
      const message = document.createElement("span");
      message.setAttribute("role", "status");
      message.textContent = " (" + unavailable + ")";
      link.after(message);
    };
    if (!match[3]?.trim()) {
      resolve(uuid).then(doc => {
        if (active() && doc?.name) link.textContent = doc.name;
      }).catch(() => {});
    }
    link.onclick = async () => {
      if (link.disabled) return;
      link.disabled = true;
      try {
        const doc = await resolve(uuid);
        if (!active()) return;
        if (!doc) return fail();
        const page = doc.documentName === "JournalEntryPage";
        const sheet = (page ? doc.parent : doc)?.sheet;
        if (!sheet) return fail();
        await sheet.render({force: true, ...(page ? {pageId: doc.id, anchor} : {})});
        if (!active()) return;
        if (!sheet.element?.isConnected) return fail();
        presentSheet(sheet, signal);
        link.disabled = false;
        if (page && sheet.goToPage) await sheet.goToPage(doc.id, {anchor});
      } catch (error) {
        console.warn("Party Inventory: could not open document", error);
        if (active()) fail();
      }
    };
  }
  box.append(text.slice(start));
}

// The inventory uses showModal(), which makes ordinary Foundry windows inert.
// Keep the original form and any unsaved edits underneath the native sheet.
function presentSheet(sheet, signal) {
  const el = sheet.element;
  if (el.closest("dialog:modal")) return;
  const parent = el.parentNode;
  const layer = document.createElement("dialog");
  layer.className = "dpi-document-layer";
  layer.setAttribute("closedby", "closerequest");
  document.body.append(layer);
  const cleanup = () => {
    observer.disconnect();
    signal.removeEventListener("abort", cleanup);
    if (el.parentNode === layer) parent.append(el);
    layer.remove();
  };
  const observer = new MutationObserver(() => {
    if (el.parentNode !== layer) cleanup();
  });
  layer.addEventListener("cancel", event => {
    event.preventDefault();
    sheet.close();
  });
  signal.addEventListener("abort", cleanup, {once:true});
  try {
    layer.append(el);
    observer.observe(layer, {childList:true});
    layer.showModal();
  } catch (error) {
    cleanup();
    throw error;
  }
}

// Roll only on an explicit click. The inventory shadow root stops Foundry's
// delegated click handlers, so use the configured dice and chat APIs directly.
function appendRoll(box, formula, label, actorUuid, t, signal) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'document-link dice-link';
  button.textContent = label || formula;
  button.title = t('Roll') + ' ' + formula;
  button.setAttribute('aria-label', label ? label + ' · ' + button.title : button.title);
  const output = document.createElement('span');
  output.setAttribute('role','status');
  box.append(button, output);
  button.onclick = async () => {
    if (button.disabled) return;
    button.disabled = true;
    output.textContent = '';
    try {
      const actor = await foundry.utils.fromUuid(actorUuid);
      if (signal.aborted || !button.isConnected || !button.closest('dialog')?.open) return;
      if (!actor?.testUserPermission(game.user, 'OBSERVER')) throw new Error(t('Document unavailable or access denied.'));
      const roll = foundry.dice.Roll.create(formula, actor.getRollData());
      await roll.evaluate();
      const speaker = foundry.documents.ChatMessage.getSpeaker({actor});
      await roll.toMessage({speaker});
      output.textContent = ' → ' + roll.total;
    } catch (error) {
      console.warn('Party Inventory: inline roll failed', error);
      output.textContent = ' (' + t('Could not roll the dice.') + ')';
    } finally {
      button.disabled = false;
    }
  };
}
