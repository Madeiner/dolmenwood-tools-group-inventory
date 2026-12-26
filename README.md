# Dolmenwood Tools: Party Inventory 0.6.3

A desktop, tablet and phone view for Foundry VTT 14 with Dolmenwood 2.7.1. It reads and changes the world's Actor and embedded Item documents. The GM can continue using normal system sheets on the PC.

## Installation

In Foundry Setup, open **Add-on Modules → Install Module**, paste the following address into **Manifest URL** and select **Install**.

```text
https://raw.githubusercontent.com/Madeiner/dolmenwood-tools-group-inventory/main/module.json
```

For manual installation, download the [source ZIP](https://github.com/Madeiner/dolmenwood-tools-group-inventory/archive/refs/heads/main.zip) and rename the extracted folder to `dolmenwood-party-inventory`. The module ID is unchanged so existing worlds retain their settings and item flags.

1. Back up the world. Try this build on a copy of the world first.
2. With Foundry stopped, extract the ZIP into the Foundry user data folder under `Data/modules/`. Check that the manifest is at `Data/modules/dolmenwood-party-inventory/module.json`.
3. Restart Foundry. In the copy of the world, enable **Dolmenwood Tools: Party Inventory** in **Manage Modules**.
4. Choose the active Party in Dolmenwood. **Slots is required** as the world's encumbrance method. Other methods suspend Party Inventory and display a warning. The module leaves the world rules unchanged. After selecting Slots, reload the game. This check also runs before inventory-only mode starts.
5. Click **Open group inventory** at the bottom of the native **Inventory** tab for a readable active-party adventurer whose tab is visible. This opens that character’s inventory. You can also choose **Party Inventory** in the Actors sidebar or press **Alt+I**. A script macro can also call `game.modules.get("dolmenwood-party-inventory").api.open()`.
6. On the tablet, open the normal Foundry game URL and join as a player. For optional automatic opening on this browser, enable **Open Party Inventory on join**. Use **×** to return to Foundry.

## Desktop and phone

On a new desktop client the inventory opens in a resizable window and the party overlay is visible. Explicitly saved client preferences still apply. The button next to **Refresh inventory** switches between full screen and a resizable Foundry window immediately, keeping the selected tab. In full screen, the party bar is part of the top of the inventory. In window mode, drag the title bar and resize from the corner. You can keep a native character sheet open alongside it. Edits from either view update the same native Actor and Items. Phones and inventory-only users keep the full-screen layout.

The desktop window saves its position and size when you close it. Use **Reset inventory window** or **Reset party overlay** in the gear menu to restore defaults. If either is out of sight, open **Configure Settings → Dolmenwood Tools: Party Inventory → Reset position and size** from Foundry.

On narrow screens the character tabs scroll out of view, keeping group resources, character speed and the purse within reach. Select a coin denomination to check its balance or transfer coins. Tabs reappear during a drag. When the Stowed Items section is below the screen, tap the bottom bar to jump there, or drop an equipped item on the bar to stow it.

## Tab order and manual inventories

The GM can drag any inventory tab, including the Stash and extra sections. On touchscreens, hold for 320 ms and then move the tab. With keyboard focus on a tab, use Alt + Left or Right. When creating or editing a section, choose **Tab position** to put it before another tab or at the end. New sections default to immediately before the Stash. Existing sections from older versions also appear before the Stash until the GM arranges the tabs.

The order is saved on the active Party and shared with players, filtered by each user's permissions. Moving a tab leaves the native roster, inventory contents, resource inclusion and optimization eligibility unchanged. Adventurers follow the native Party order until the GM explicitly rearranges them relative to each other in Party Inventory. **Settings → Reset tab order** restores the native adventurer order, followed by extra sections and the Stash.

The GM can open **Settings → Member tabs**, uncheck a name and click **Save for everyone**. Check the name again to restore the tab. This world setting applies separately to each active Party. Open clients refresh automatically. If a selected tab disappears, the client selects an available tab. Foundry permissions still determine which inventories each user can read or edit.

Hiding a tab leaves the native party roster, items, purse and tab order intact. Hidden members still contribute to party speed, coin value, treasure and any enabled supply totals. They are excluded from the optimizer, the member tabs in the encumbrance dialog and the inventory's transfer menus. Changing the tab order or resetting it keeps the visibility selection.

## Dragging in from Foundry

In the resizable desktop window, drag a gear item from Foundry's Items directory or a compendium onto an open inventory. Drop on **Equipped Items**, **Stowed Items**, a container or an inventory tab. Dropping on a tab or elsewhere in the view defaults to stowed. Containers cannot be nested. Imports copy the item into the destination actor, leaving the original available. For bundles such as `Torch (6)`, the module looks for the single item in the same compendium and applies the bundle quantity.

Dragging from an owned actor sheet moves the original stack or the chosen quantity using Dolmenwood's transfer functions. Dropping within the same actor changes placement. The module checks permissions and capacity. A drop into a container with too little space for the full source stack is rejected before the quantity prompt. The native Party controls Stash transfers. Players can deposit owned gear, while direct creation in the Stash requires a GM.

## Editing an item

On desktop, use **−** and **+** on editable item rows to change the native quantity by one. Containers are separate Items. Each new container is created individually, with no quantity buttons. Reducing a stack to zero keeps the Item and disables **−**. Increasing a stack inside a container checks available space.

On desktop, tablet or phone, select an item to edit its unit price, currency, quantity, slot weight and stack size. Slot weight is the cost of one stack and may be zero or fractional in tenths. **Total slots** updates as you type. The module checks capacity using the new quantity, weight and stack size together. Containers have separate fields for their own weight and capacity.

Choose **+** to create Gear, Weapon, Armour, Treasure, Foraged, Consumable or Container items. Containers can only be created in the stowed or shared inventory. Choose **Add item** in the container details to add an item inside it.

Open **Edit name and description** for optional text changes. Editing the description replaces existing formatting with plain text. Saving other fields preserves the original notes. Resource matching uses the item's name, so update name rules after renaming a tracked item. Changes are written to the native Item and recorded in the local activity log.

## Unknown values

The GM can check **Unknown value** when creating or editing an item. If the players should never see a price before appraisal, create the item with this option already checked. Use the same option on an existing item before moving it to a PC. A question mark replaces the price. Players can still move or use the item according to their normal permissions. Its weight counts toward encumbrance. It contributes neither value nor slots to treasure summaries. An unknown item can still be distributed by the optimizer, even when it is ordinary gear. Check **Do not distribute** to keep it with the owner. The GM can open the item to see or change the saved unit price. Clear **Unknown value** and save to reveal it. The native type and the **Mark as treasure** setting determine whether it then counts as treasure.

On first use the module creates the private world compendium **Party Inventory · GM appraisals** (`world.dpi-appraisals`). The compendium holds the price and denomination in Journal Entry flags. The shared native Item holds a reference and a temporary price of zero in gold. The module checks the pack permissions before storing a price. The item stays unchanged if that save fails. Split stacks can share an appraisal, so the module keeps those records when a stack is revealed. Keep the pack private and include it in world backups. Reveal outstanding prices before removing the module or migrating items to another world without the pack.

Hiding a price excludes it from player-facing totals, notifications and new receipt entries. Previously recorded prices may remain in the GM’s log. Do not write a secret price into the shared item name or description.

## Client preferences and shared displays

Open the inventory gear menu or **Configure Settings → Dolmenwood Tools: Party Inventory**. The GM chooses **World language** (English by default, or Italiano). Each client can follow that choice or override it under **This device**. The module leaves names, descriptions, resource matching rules and other world content unchanged.

These preferences apply to this browser.

- **Inventory text size** offers 100%, 115% and 130% and applies immediately. **Open inventory full screen** controls the next desktop opening. The desktop window retains its saved size and position.

- **Enable item dragging** is on by default. Mouse dragging starts immediately at the point where you grabbed the item. On touchscreens, hold for 320 ms until the card lifts. Swipe before it lifts to scroll. Turn dragging off to use the item buttons and transfer dialog.
- **Coin and resource animations** is on by default for each client. The counter flashes and a signed change floats down from the bar when the GM pays someone or gives coins, or when a tracked supply or party treasure changes. Internal transfers with no purse value change are identified as transfers. Without a visible bar, the module shows a short notice. The reduced-motion preference keeps the text static.
- **Show group resources in Party Inventory** controls the entire supplies row, including Party treasure. Hiding it also hides those resources in the integrated bar. The counting rules and the floating TV bar are unchanged.
- **Show party overlay in Foundry** is on by default for standard Foundry clients. Select **Text** or **Icons** under **Overlay labels**. The bar updates independently of the inventory window. Move it by its dotted grip and resize it from the triangular handle on the right. You can also focus a handle and use the arrow keys. Press **−** to minimize the bar to the grip, then click the grip to restore it. Position, scale and minimized state are saved. Uncheck the overlay setting to hide the floating bar. Full screen always includes a single integrated bar. Restoring the window also restores your floating bar preference.

The bar shows the slowest current speed among readable active party adventurers, including a speed of zero. **Coins** shows the combined gold value of their purses in yellow, rounded down to whole gold pieces, and the total slots occupied. Rounding applies only to this display. Transactions and item values keep their full precision. Each purse rounds up separately using the world's coins per slot. **Party treasure** shows item value and weight separately. These figures exclude the Stash and extra sections. The backpack button on the floating bar opens Party Inventory. In full screen, choose speed, treasure or a supply in the bar for details. Supply totals follow the GM's selected resource sources. **Partial** indicates limited visibility. For complete results, give the TV account Observer access to the Party and intended Actors. Inventory-only accounts already have the inventory screen and do not display a separate overlay.

## Inventory-only users

1. As GM, open **Party Inventory → Settings → Inventory-only users**. You can also use **Configure Settings → Dolmenwood Tools: Party Inventory → Choose users** in Foundry.
2. Select player accounts and click **Save changes**. For a tablet passed around the table, select a dedicated player account with the appropriate Actor permissions. The selection applies to every device that uses that account in this world. GMs always retain access to Foundry.
3. Selected players join or reload the game to open only the inventory. Use **Close** to dismiss settings or **Log out** and confirm to change accounts. To restore normal access, clear the checkbox as GM, save, and have the player reload.

The module requests Foundry's **Disable Canvas** option at setup for the selected session. It overrides only the client read of `core.noCanvas` for that page and leaves the saved preference intact. This is intended to avoid rendering the scene. The authenticated game client, documents, system, networking and other enabled modules still load. The mode controls the interface. Use Foundry permissions to restrict data access.

## Updating from an earlier version

Stop Foundry completely and extract the update into `Data/modules/`. The module no longer needs a storage folder. Updates leave previously exported files untouched. Check that `module.json`, all the `.mjs` files (including `locale.mjs` and `italian.mjs`) and `ui/` are directly inside the module folder. Restart Foundry and refresh the browser with Ctrl+Shift+R or Cmd+Shift+R. Existing inventories stay on their original Actors.

The view now opens directly in the game page using Shadow DOM. If startup fails, the notification identifies the failing step. Open the browser console and look for the first error beginning with `dolmenwood-party-inventory`. If an inventory-only account cannot open the view, use **Reload** or **Log out** and ask the GM to clear its selection in **Configure Settings**.

## Permissions and storage

- Grant **Observer** on an Actor to show the inventory and **Owner** to change it. For a shared tablet use a dedicated player account with ownership of the chosen adventurers. Everyone using that device has the same access.
- Grant at least **Observer** on the active Party for the Stash and shared configuration. Stash withdrawals follow Dolmenwood's lock. A player needs an active GM and ownership of the other Actor. The GM can edit the Stash directly.
- The GM uses **+** beside the tabs to link an existing world Actor or create a **Vehicle** under **Actors → Party Inventories**. Set its permissions in Foundry. The link uses its UUID. Removing a tab keeps the underlying Actor and its contents. The Party flag stores links, labels, selected sources and resource rules.
- With no accessible active Party the view falls back to readable owned or player-owned adventurers. A **Partial** label means that the view lacks access to some inventories. Totals cover readable inventories only. Open inventories and overlays check changes in access automatically. The circular arrow in the inventory header refreshes the current view from Foundry without reloading the game. A remaining **Partial** label can indicate a different unreadable party member or linked inventory.

## At the table

- A check beside a tab name means the inventory contributes to group supplies. The GM can choose inventories under **Settings → Resource sources**. The Stash and extra tabs start excluded. Configure exact item names and multipliers in **Group Resources**. Lantern hours are a supply estimate. The module does not run a light timer.
- The default resource icon comes from the first matching readable item for the first name in its rules. If no image is available the module uses a built-in fallback. The GM can select a fixed image under **Group Resources → Edit Resource → Icon**. This choice applies to both the inventory and the overlay.
- Drag an item’s name or picture onto another tab to move the stack, or use **Transfer** for a smaller quantity. Drag between equipped and stowed or into a container. Tap a row to inspect the item and edit its price or quantity. Light grey rows with a green stripe identify weightless items. Only items that use charges show a charge count. An empty charged item still shows zero. Yellow prices beside item names show the total gold value of the stack with **gp** or **mo** in the selected language. The **+** button adds an item. Use drag and drop to change containers. **Equip** and **Stow** remain in the item details. Dark red headers identify subdivisions of the stowed inventory.
- **Equipped Items** and **Stowed Items** show slots used and the limit at the character’s current speed. For example, **2/3 slots · speed 40** leaves one equipped slot. **10/10 slots · speed 40** highlights the reached limit in amber. Both limits use the same speed tier, including the character’s capacity adjustments. The Stowed Items header shows only item slots. Its limit is the space left for items after reserving the purse slots. The purse displays its own weight. The native speed calculation still counts coins and excludes the contents of weight-exempt containers. When overloaded the headers use the maximum carrying capacities.
- Item weight and container capacity checks use Dolmenwood's native weight calculation. In Slots mode the size of each stack comes from the item. For example, an item set to one slot per three units uses two slots at quantity four. The optimizer can combine stacks with matching native data. Items with charges stay in a single stack.
- **Speed alerts** are on by default. When a character slows down, a frame converges on their speed or tab and a notice shows their previous and new speed. The TV and full-screen bars flash green for a faster group or red for a slower group. A short notice shows the previous and new slowest speeds. Opening a bar sets the baseline silently. Turn off **Settings → Speed alerts** on any client. Reduced motion keeps the notice static. Coin weight has an independent highlight.
- Native Treasure items and items with **Mark as treasure** enabled show their value beside their name. Each stack with a known price counts once toward party treasure. The total excludes purses, the Stash and extra sections. Existing containers named **Treasures** or **Tesori** and their contents remain on their Actors. The container name no longer classifies its contents. Use **Mark as treasure** for any other item that should contribute to the total and be eligible for optimization.
- Check **Do not distribute** in the item details and save. This excludes the item from automatic distribution. On a container it protects the contents as well. A small lock identifies marked items. Owners can still move items manually.
- GM item additions produce an alert on authorized player clients. Tap **View** to reveal the stack. A count on the tab and in **Activity Log** persists until read. The activity log describes changes in sentences such as “Alice put ‘Sword’ in ‘Backpack’.” It records document changes seen by this client while connected. A transfer may produce separate incoming and outgoing entries.
- New entries show the Foundry user's name in their color, the local date and time, and the in-game date and time when the calendar is available. These details are captured at the time of the change. Older entries keep the information originally recorded.

## Activity log

Consecutive quantity-only edits to the same Item by the same user within three seconds of one another share one line. The line shows the starting and final quantities. Price, equipment and container edits stay separate. Each automatic transfer shows **Optimization**, a common operation ID and the proposed speed change. A compensating edit after a failed transfer is labeled **Optimization rollback** with the same ID.

The activity log keeps the 400 most recent entries on this device for each world and user. A grouped quantity change uses one entry. When a new entry arrives at the limit, the oldest drops out. Each client retains its log across restarts using local browser storage. Clearing site data removes it. No archive files are created or uploaded.

## Optimization and payments

Select **Speed** to inspect the current character. Select **Slowest speed** in the integrated bar to inspect the slowest member. The dialog tabs show speed and encumbrance for each visible character without switching inventories. When the party can move faster, the dialog gives the possible speed and summarizes how many items and coins each member would pass to each recipient.

**Optimize** appears next to the character speed only when there is a verified gain in party speed. A soft pulse draws attention to the speed button unless reduced motion is enabled. Expand **Participants** to change the selection. Only selected adventurers with Owner permission can give or receive anything. The Stash and extra sections stay outside both calculations.

The preview shows the change in party speed and lists all items and coins for each sender and recipient together on one line. Select **Apply moves** once to confirm all listed transfers.

- The optimizer uses the **Slots** method. It finds the best speed for the whole party, including unselected and read-only adventurers. It then minimizes the total number of units moved, counting each coin and each eligible item unit once. For example, if one gem or three coins would achieve the same speed, only the gem moves. Ties favor a single category. A mixed plan can save moves or achieve a higher speed. If party speed cannot improve, nothing moves.
- Select at least two eligible adventurers. If you cannot see every adventurer, ask the GM to optimize. The module checks the speed gain again before writing. If a large search cannot establish a minimum, no unverified plan is offered.
- Coin transfers keep the original denominations. Only the excess leaves each purse. The planner uses the world's coins per slot and each actor's capacity adjustments.
- Stowed, unprotected treasures and items of unknown value with weight can move. This includes unknown items without the treasure mark. Containers themselves stay in place. Equipped items, protected items and contents of protected containers stay in place. The planner can merge compatible stacks and use containers that ignore encumbrance. New stacks are stowed loose unless an eligible weight-exempt container is used.

The GM can use **Give coins** for an external reward or **Pay someone** to pay an external recipient. Select **Outside the party** for money entering or leaving the group. Choose multiple payers or recipients to share the total. The Stash can participate in manual payments. Exact payments use the requested denominations. Enable **Pay by value and make change** to use other denominations. Review debits, change and credits, then select **Confirm payment**. The module updates only affected balances and preserves proportional banked value on transfers.

If Foundry accepts only some of the wallets in a batch, the module tries to restore those balances. It skips any wallet whose balance has changed again or for which you have lost permission. If recovery is incomplete, check the affected inventories before repeating the transaction.

## Release numbering

Compatible features advance the minor number during development. Fixes within a series advance the patch number. Version 1.0.0 will mark the first stable release.

## Novità della versione 0.6.3

Il modulo ora si chiama **Dolmenwood Tools: Party Inventory**. Per installarlo da Foundry, incolla il link al manifest riportato sopra nel campo **Manifest URL**. L’identificativo tecnico rimane `dolmenwood-party-inventory` per mantenere le impostazioni e i dati esistenti.

## Novità della versione 0.6.2

Il registro conserva le ultime **400 righe** per dispositivo, mondo e utente, anche dopo il riavvio. Quando si raggiunge il limite, ogni nuova riga sostituisce la più vecchia. Le modifiche di quantità raggruppate occupano una sola riga. Sono stati rimossi l’archivio su disco e i pulsanti di esportazione. Gli eventuali file esportati in precedenza restano intatti.

## Novità della versione 0.6.1

- **Ottimizza** considera anche gli oggetti riposti di valore sconosciuto, compresi quelli senza il contrassegno di tesoro. Le pile conservano il riferimento alla valutazione del GM. Restano esclusi gli oggetti equipaggiati, i contenitori, gli oggetti senza peso e quelli protetti da **Non distribuire** direttamente o tramite il contenitore.
- Il pulsante di apertura resta in **Actors**, nell’overlay e nell’Inventario dei PG del gruppo con scheda visibile. È stato rimosso da **Settings**.
- I nuovi client desktop partono in finestra con la barra visibile. Restano valide le preferenze già salvate. Nei **Riposti** compaiono solo gli slot degli oggetti e la capienza disponibile per loro. Il borsello mostra il peso delle monete. Il calcolo della velocità rimane quello di Dolmenwood.

## Novità della versione 0.6.0

- **Equipaggiati** e **Riposti** mostrano gli slot occupati e il massimo alla velocità attuale del PG. Per esempio, con **2/3 slot · vel. 40** puoi occupare ancora uno slot. Con **10/10 slot · vel. 40** il contatore diventa ambra. I limiti tengono conto di entrambi i carichi e dei modificatori del PG. In sovraccarico compare il limite massimo di trasporto.
- Sulla barra TV e a schermo intero, la velocità minima lampeggia in verde quando il gruppo accelera e in rosso quando rallenta. Il messaggio mostra il valore precedente e quello nuovo. Puoi disattivarlo in **Impostazioni → Avvisi di velocità**.
- **Apri inventario di gruppo** si trova in fondo alla tab **Inventario** della scheda nativa dei PG del gruppo attivo. Il pulsante apre la scheda del PG selezionato. Compare solo per i membri leggibili con scheda visibile.
- **Segna come tesoro** e **Non distribuire** mantengono caselle di spunta della stessa dimensione anche quando il testo va a capo.
- Il GM può spuntare **Valore sconosciuto** alla creazione o alla modifica. Per tenere segreto il prezzo fin dalla consegna, crea l’oggetto con la spunta attiva. In alternativa nascondi il valore prima di trasferirlo al PG. Il punto interrogativo sostituisce il prezzo. L’oggetto mantiene il proprio ingombro ed è escluso dai totali dei tesori. Togli la spunta e salva per rivelare il prezzo e ripristinare la valuta originale.
- Al primo utilizzo il modulo crea il compendio privato **Inventario di gruppo · Valutazioni del GM** (`world.dpi-appraisals`). Conserva il prezzo nel compendio e lascia un costo temporaneo di zero sulla scheda nativa. Mantieni privato il compendio e includilo nei backup. Più pile possono condividere una valutazione. Rivela i prezzi prima di rimuovere il modulo o trasferire gli oggetti in un mondo privo del compendio.

## Changes in 0.5.10

- The inventory and party bar share the same data after an update. The GM's list of available actors loads when opening **Add section**. Switching native sheet tabs with the module views closed requires no party inventory reads.
- The optimizer accounts for the receiving container when estimating encumbrance. It checks stacks again before a transfer or a rollback.
- The activity log updates while open. Refreshing the inventory preserves collapsed groups separately for each actor.

### Novità della versione 0.5.10

- Inventario e barra condividono i dati aggiornati. L’elenco degli attori disponibili al GM viene caricato quando si apre **Aggiungi sezione**. A inventario e barra chiusi, il cambio di scheda nativa non richiede la rilettura degli inventari del gruppo.
- **Ottimizza** tiene conto del contenitore di destinazione nel calcolo dell’ingombro e ricontrolla le pile prima di spostarle o ripristinarle.
- Se Foundry accetta solo parte dei pagamenti, il modulo tenta di ripristinare i saldi confermati, purché nel frattempo non siano cambiati e i permessi siano ancora validi. In caso di ripristino incompleto, controlla gli inventari segnalati prima di ripetere l’operazione.
- Il registro si aggiorna anche mentre è aperto. Le sezioni chiuse restano tali dopo un aggiornamento, separatamente per ogni attore.

### Novità della versione 0.5.9

- Il modulo richiede il metodo di ingombro **Slot**. Con altri metodi si disattiva e mostra un avviso. Dopo aver scelto Slot, ricarica la partita. Le impostazioni del mondo restano invariate.
- Il cambio di scheda nativa riutilizza il pulsante dell’inventario di gruppo, se disponibile. A inventario e barra chiusi, il modulo evita gli aggiornamenti della vista e continua a registrare gli eventi.
- I prezzi degli oggetti hanno il suffisso **mo** o **gp**. Nella barra il valore delle monete è giallo e arrotondato per difetto dopo aver sommato i borselli. I calcoli e gli importi dei pagamenti conservano la precisione originale.
- **Animazioni per monete e risorse** è una preferenza del singolo client. Quando il GM effettua un pagamento o assegna monete, il contatore si illumina e la variazione scende sotto la barra. Anche i cambiamenti di scorte e tesori sono segnalati.
- I contenitori rimangono separati e non hanno comandi di quantità. Le sette categorie sono quelle di Dolmenwood. I contenitori esistenti chiamati **Tesori** o **Treasures** conservano il contenuto. Per includere gli oggetti ordinari nel totale dei tesori, usa **Segna come tesoro** sui singoli oggetti. **Non distribuire** li esclude dai trasferimenti automatici e può limitare l’ottimizzazione.
- Il registro riunisce in una riga i cambiamenti consecutivi della sola quantità dello stesso oggetto, effettuati dallo stesso utente a distanza di massimo 3 secondi. Ogni ottimizzazione ha un identificativo che collega gli spostamenti, le variazioni di saldo e gli eventuali ripristini.

### Altri comandi

- Il GM può aprire **Impostazioni → Schede dei membri**, togliere la spunta a un nome e scegliere **Salva per tutti**. Per ripristinare la scheda basta rimettere la spunta. La scelta vale per tutti i client del gruppo attivo e rispetta i permessi di Foundry.
- I PG con scheda nascosta rimangono nel gruppo nativo e contribuiscono ai totali e alla velocità. Conservano gli oggetti e il posto nell’ordine delle schede. L’ottimizzazione e i menu di trasferimento li escludono.
- La barra TV mostra il valore in oro delle monete disponibili e gli slot occupati, calcolati per ogni borsello e poi sommati. I tesori rimangono separati. Lo zaino apre l’inventario comune.
- Su PC il pulsante accanto alla freccia di aggiornamento passa subito dalla finestra allo schermo intero e viceversa. La barra del gruppo è integrata in alto a schermo intero. **Apri l’inventario a schermo intero** resta la preferenza di avvio del singolo client.
- Nelle righe modificabili su PC, **−** e **+** cambiano la quantità di una unità. A zero l’oggetto rimane nell’inventario. Il registro descrive le azioni con frasi complete, per esempio «Alice ha riposto “Spada” in “Zaino”».
- Accanto alla velocità del PG compare **Ottimizza** quando il gruppo può accelerare. Tocca **Velocità** per confrontare gli ingombri, conoscere la velocità raggiungibile e leggere quanti oggetti e monete passerebbero da un PG all’altro. **Vedi gli spostamenti** riunisce in una sola riga tutto ciò che lo stesso PG darà allo stesso destinatario.
- La freccia circolare aggiorna l’inventario. **Parziale** indica che mancano permessi sul gruppo o su alcuni inventari. **Dimensione del testo dell’inventario** offre 100%, 115% e 130%. I valori su sfondo giallo accanto agli oggetti esprimono il totale in oro. Solo gli oggetti che usano cariche mostrano il contatore. Per trasferire monete tocca il taglio desiderato.

Con **Paga qualcuno**, inserisci l’importo e scegli chi paga e chi riceve. Per usare tagli diversi, attiva **Paga per valore e calcola il resto**. Controlla il riepilogo e scegli **Conferma pagamento**. I borselli con quota zero restano invariati.

## Test status and limitations

Version 0.6.2 received focused checks in headless Chromium for the 400-entry limit on load and on new events, local persistence, quantity grouping and English and Italian log display. These checks used substitute Foundry documents with the relevant Dolmenwood 2.7.1 helpers. A live Foundry 14 Windows client and cross-client hook delivery remain unverified. Imports of internal system helpers may need updating for later system releases.

Check the native character sheet beside the tablet on first use. Try moving a test item across a speed threshold, changing a price, giving an item from the PC, and moving a stack through the Stash. Test with both an owner and an observer before using the live world.

Document transfers and multi-step redistributions are not atomic. Review both inventories after an interrupted transfer. There is no live Undo. Activity history is local to this browser. Identification of player requests performed by the GM uses native Party chat cards and can be approximate.

This is an unofficial add-on. The Dolmenwood system is required and is not included. Font and icon license notices are preserved in `ui/index.html`.
