# Dolmenwood Tools: Party Inventory

**Foundry VTT 14 · Dolmenwood 2.7.1 or later · Slots encumbrance · English and Italian**

A Foundry VTT module for easily managing multiple character inventories, designed with tablets, phones, and web clients in mind. Includes a wide range of quality-of-life features, such as a detailed activity log for item transfers and transactions, a optinal separate section for weightless items, automatic tracking of party treasure and shared resources with the ability to automatically redistribute items to achieve an higher party speed, and a lockable shared stash.

![Astrid’s inventory with equipped and stowed gear, a backpack, weightless items and party supply totals](docs/images/party-inventory.png)

## Keep the party in view

![Compact overlay showing the slowest speed, coin and treasure values, occupied slots and supplies](docs/images/party-overlay.png)

The movable overlay stays visible when you close the inventory. Hover over a total to see the breakdown by character. Here the party travels at speed 20 and has nine torches, twelve hours of lantern light and seven rations.

## Optimize the party’s load

![Optimize preview with all four characters selected and a proposed transfer from Astrid to Shandor Forlocke](docs/images/party-optimize.png)

Choose who takes part in **Optimize** and review the suggested transfers. Here, moving just one platinum ingot from Astrid to Shandor Forlocke doubles the party’s speed from **10 to 20**. Nothing moves until you select **Apply moves**.

## Key features

- **Character tabs** — Switch between party members, equip or stow gear, manage containers, and adjust quantities and charges.
- **Item transfers** — Move gear between characters or give someone part of a stack.
- **Encumbrance** — Compare character speeds and see how many equipped and stowed slots each adventurer can use at their current speed.
- **Load optimization** — Preview who would receive which items or coins and how fast the party would travel. The optimizer minimizes transfers and skips items marked **Do not distribute**.
- **Coins and payments** — Give coins to another character or preview a payment before spending party funds.
- **Treasure** — Mark valuables to show their worth in gold. The GM can hide an item’s value and exclude it from the total until it’s revealed.
- **Shared resources** — Set up counters for supplies such as torches and rations, then choose which inventories count toward each total.
- **Party overlay** — Keep party speed, coin and treasure values, occupied slots, and supplies visible during play. Optional animations highlight changes.
- **Shared displays** — The GM can choose which character tabs everyone sees and enable inventory-only mode for selected users.
- **Activity log** — Review the last 400 entries, including item transfers, quantity changes, and moves made by the optimizer.


## Install

1. In Foundry Setup, open **Add-on Modules → Install Module**. Paste this **Manifest URL** and click **Install**.

   ```text
   https://github.com/Madeiner/dolmenwood-tools-group-inventory/releases/latest/download/module.json
   ```

2. Launch your Dolmenwood world and enable **Dolmenwood Tools: Party Inventory** in **Manage Modules**.
3. Select the active party in Dolmenwood and set the encumbrance method to **Slots**. Other methods disable Party Inventory.
4. Press **Alt+I** or open **Party Inventory** from the Actors sidebar, the overlay or a party member’s Inventory tab.

## During play

| When you need to… | What to do |
| --- | --- |
| Pack for a journey | Switch character tabs to equip or stow gear, move items into containers and adjust quantities or charges. Show weightless items separately if you prefer. |
| Share the load | Transfer an item or part of a stack. When the party can move faster, use **Optimize** to preview the proposed transfers and the resulting speed. Mark personal gear **Do not distribute** to keep it with its owner. |
| Track supplies | Choose which inventories contribute to each counter. Use multipliers to track hours of light or days of food. |
| Divide treasure | Give coins to a character, preview a party payment or mark valuables as treasure. The GM can keep an appraisal private until the value is revealed. |
| Use an item | Read its formatted description, follow document links and roll dice or saving throws for the character carrying it. You can leave another token selected on the map. |
| Check what changed | Open **Activity Log** to review up to 400 recent entries on this client, including transfers and changes made by the optimizer. |

## Around the table

- **GM controls.** Choose which character tabs the group sees, keep private item notes and enable inventory-only mode for selected users.
- **Personal preferences.** Adjust text size, window size and overlay visibility on each device. The layout supports mouse and touch input.
- **Translations.** The interface supports English and Italian. Babele is optional. Resource rules can match an item’s original name when Babele provides it, so a translated torch can still count toward the party’s supply.
