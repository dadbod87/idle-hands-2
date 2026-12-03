# Gear, wardrobe and homes with room to collect

**Scope.** This is the item breadth plan for Idle Hands 2. Existing playable examples refer to the December 2 practice candidates. Numeric goals and new named examples are design targets. They do not change the game.

## What the 1998–99 reference actually shows

Origin’s *Second Age Playguide* describes a character window showing equipped clothes, armor and weapons, drag to the relevant part of the character, a separate backpack and ways to identify items. The weapons chapter separates families by handling, speed, damage, skill and whether they use both hands. Shields and several armor materials offer different protection. The magic items chapter distinguishes powerful and less common finds. [Origin’s Second Age Playguide, character window and equipment chapters](https://www.mocagh.org/origin/uosecondageuk-manual.pdf).

The January 1999 publish records tailored quality and maker marks alongside new carpentry items, including functional tools and presentation pieces. The February publish shows armor and shields being made from differently colored metals, a meaningful property of some weapon families, and owner-controlled furnishing placement. The September publish records partial material returns for dismantling metal, cloth and leather items. These are reasons for several trades to matter after a player has equipped their first set. [January 19 publish](https://uo.com/wiki/ultima-online-wiki/technical/previous-publishes/1999-2/1999-01-19th-january/), [February 2 publish](https://uo.com/wiki/ultima-online-wiki/technical/previous-publishes/1999-2/1999-02-2nd-february/) and [September 22 publish](https://uo.com/wiki/ultima-online-wiki/technical/previous-publishes/1999-2/1999-08-22nd-september/).

UO linked the variety of house plans to what players could do and display there. In our smaller town, the analogous goal is to recognize a cottager, a grower, a smith and a collector even if all four own the same tier. Each choice uses original town art and names. The 1999 manuals and publishes guide the breadth; the proposed Idle Hands 2 layer map is our own. [Origin’s house chapter](https://www.mocagh.org/origin/uosecondageuk-manual.pdf) and [November 23 publish](https://uo.com/wiki/ultima-online-wiki/technical/previous-publishes/1999-2/1999-publish-01-23rd-november/).

## A first complete collection

Aim at roughly **50 meaningful items** across the first fully connected town and expedition arc, including existing choices and incremental additions. Count an item once for behavior or recognizable identity. Dyes, patterns, stack counts, worn copies, raw progress receipts and housing plans are tracked separately. Use the lower end of each category until the sampled choices feel good. A later region can bring the collection toward 65–85 when it has the encounters, materials and art to justify it.

| Collection | First arc target | Actual starting point and the next choices |
| --- | ---: | --- |
| Weapons | 8 | The Sounding rod, Field bow, Breeze staff and Clearing blade are playable. Try a **Gatekeeper’s Maul** with a generous heavy counter, **Ditch-Keeper’s Pike** with long reach and tight placement, **Stormglass Caster** with a protective identity and **Hedgerow Repeater** with a distinct rhythm. Each must feel different in a moving fight. |
| Armor and offhand | 6 | The Padded and Riveted vests already have condition and service. Try a **Hedgehide Jerkin**, **Sluicekeeper’s Plate**, **Wicket Buckler** and **Brass Visor**. Keep leather, scaled metal and rigid plates visually distinct, and teach the buckler using the existing Brace action. |
| Clothing and accessories | 10 | Start from the earned hats, kerchief and Workshop coat. Add a plain shirt and trousers, **Rain Clerk’s Cape**, **Nella’s Catalog Apron**, **Mosswalk Boots** and **Copperwork Gloves** as candidate shapes. Capes and aprons give crafters the same expressive depth an expedition player gets from a weapon. |
| Furniture and garden decor | 12 | There are nine owned prop definitions including the existing planter, rug, lamp, easel, letterbox and teapot. Add several kinds with different footprints: a **Two-Person Bench**, **Damp-Boot Rack**, **Apothecary Cabinet** and **Mabel’s Orchard Trellis**. A first sampling can omit one until its use is distinct. |
| Keepsakes and display art | 8 | Build on the existing woodland and tree certificates, alder swatch, two dungeon trophies, First Pressing print and embroidered hanging. The Blue Enamel Dial is the next rematch candidate. Add later regional mementos where they tell a memorable story. |
| Tools and consumables | 6 | The saw, lantern, oatcake and orchard snacks already serve different jobs. Try a seed satchel for gardening and a compact **Field Dressing** for preparing an outing. A prepared item’s use must remain readable outdoors. |

These counts are targets by family, not a promise to ship a batch. Existing design recipes and region IDs remain in the [asset production plan](ASSET_PRODUCTION_PLAN.md) and [candidate catalog](CONTENT_CATALOG.json).

## Layer order and eligibility

| Equipment position | Target rule |
| --- | --- |
| Base shirt and trousers | Set the resident’s everyday outline. Support dyed variants across rigs. Worn garments keep their own finish when moved back to Bag. |
| Torso armor | Render over the base layer. It retains its protection when an allowed coat is visible over it. Avoid different mechanics for different body options. |
| Coat or apron | Share one outer torso slot. The open silhouettes leave parts of torso armor visible. Trade role is visible without making the look a stat modifier. |
| Cape or utility back | Reserve room for a cloak later. Render behind the body except its near shoulder; a pack attachment can be hidden cosmetically with the owner’s intent. Current field lantern rules stay in their existing utility position until the offhand trial is validated. |
| Head and neck | A cloth hat or helmet uses the head slot; a scarf or kerchief is independent. A closed helm can cover a visible scarf layer without discarding it. Armor and personal style remain legible in the selection panel. |
| Boots and gloves | Give each a separate visual mask and avoid tiny individual finger or sleeve slots. They can start as cosmetic choices. Fold them under an outfit group on a narrow phone. |
| Main and off hand | A light one-hand tool or weapon can allow a shield. Strong two-hand use reserves both hands. Approve a plainly previewed replacement in one saved action. A thrown-away object or silent equipment change is never part of equipping. |

Keep the same approach on the paper doll, world avatar and visitor appearance. Desktop can place grouped slots by the portrait, with mouse and focus previews. On a narrow phone, use labeled groups with comfortable taps, selected slot art and one preview/confirmation surface. Direct drag is available when the target is visible. A visitor can see the selected appearance and explicitly displayed belongings.

## How items stay worth earning

- **Reliably crafted gear.** Smiths, tailors and carpenters have practical items to make and repair. A crafted item can be Rare because its pattern, materials or demonstrated technique is unusual. A written maker mark and finish are separate from rarity and power. Give the Trade Journal a usable next technique before adding rank gates.
- **Encounter and chest finds.** Give an optional weak creature an identifiable early oddity, and a boss a signature reward. A rare functional find is a useful sidegrade with a single clear specialty. The regular version remains available from a trade. Every eligible attempt can make progress toward a guaranteed result when the item affects a collector’s completion.
- **Story rewards.** A quest can award a recognizably different garment, furnishing or display item. The exact activity appears in the item’s source. Repeat half-day goals should lead to an outing, home project, group objective or useful craft while other work completes.
- **House visits.** A home can mix functional-looking furniture, textile accents, lamps, papers and a small number of selected trophies. Furniture only affects storage or production when a real mechanic exists and is stated. Finish families retain material grain, pattern identity and silhouette. Trade or a gift needs an explicit transfer and a receipt. Homes and placed objects persist outside weekly scoring.
- **Readable builds.** Keep Health, Armor, Damage and equipped handling prominent. Reach, speed and a special behavior fit on inspection. Use-based practice slowly advances a family. Cosmetic rarity and dye do not alter these calculations. Shared armor needs service over time, with existing costs and conditions visible before a spend.

[First-arc item routes](FIRST_ARC_ITEM_ROUTES.md) maps the item choices to different ways to play and records what each needs to prove.

## What a second town should add

Use the second town to widen the choices that the first town teaches. Doors, side passages and merchants need an identifiable purpose before adding a larger inventory. The February 1999 update gives two examples of material choices affecting play: maces changed the condition of enemy armor, and what a caster wore affected mana recovery. We can use that kind of distinction without bringing in the old combat calculations. [February 2, 1999 publish](https://uo.com/wiki/ultima-online-wiki/technical/previous-publishes/1999-2/1999-02-2nd-february/).

| Family | Candidates to draw and playtest | What earns the slot |
| --- | --- | --- |
| Weapons | Rivermill Axe, Scribe’s Knife, Lockkeeper Crossbow | An axe has a wider but more committed swing. A knife is short and quick when a tight room rewards it. A crossbow has a readable reload and aimed shot. |
| Armor | Patchwork jack, canal scale coat, foundry harness | Have light, medium and rigid silhouettes. Test one encounter or activity that favors each. Compare raised incoming damage, repaired condition and walking space before changing movement speed. |
| Everyday clothes | Stitched shirt, striped trousers, travel skirt, belt, dyeable gloves, long raincoat | Give at least two recognizable silhouettes in each broadly useful slot before a third dye set. Use a common cut, an earned cut and visible fabric swatches. |
| Casters and tools | Weatherworker’s wraps, watch shield, salve kit | Check a caster’s practical choice between incoming hit protection and mana recovery. Give a one-hand field tool a reason to coexist with a shield. Keep an ordinary bandage or dressing usable by everyone. |
| Homes and yard | Porch set, lantern post, orchard trellis, worktable, fabric screens, marked seasonal display | Give starters a few small-footprint furniture choices, then use wider rooms and yards for pieces that need space. Keep visitor inspection and item ownership separate. |
| Regional rarity | Marked blade, maker-signed gloves, one expedition wall piece | A named monster or quest prize should tell the player where it came from. Let a crafter bring it to a recognizable finish using a readable material and an optional signature. |

Only promote a row after a player can make at least two genuinely different choices in it. Establish a source for each, and test its impact on phones, visitors and saved progress. Keep the first arc’s equipment, shops and return routes usable as the collection grows.

## Build order and acceptance

1. **Next clothing slice.** Introduce one original **Rain Clerk’s Cape** as a tailor-made item. Give it a short viable source path, a visible style and separately previewable colors. Prove coat, vest, kerchief and cape layer order on all existing rigs and four facings, plus idle, walking and a tool-use pose. The robe/helmet/off-hand system can wait until the same pattern works on a phone and a visiting client.
2. **Next combat slice.** Add one distinct crafted main-hand option and the Wicket Buckler. Tests must explain what changes when switching to a two-hand bow, retain both owned items after concurrent equips and retries, and verify server-approved Brace. Start usable armor with the existing wear/service path before expanding armor slots mechanically.
3. **Next decorating slice.** Add a meaningful furniture/decor pair with different footprints, such as the two-person bench and a wall display. Prove ownership when packed, placed, repacked or moved outside, and visit from a second account. The standalone rare dial stays in the Journal until that display permission is verified.
4. **Add wider regional supply.** Next supply sources can add a wood, a dye pigment or a rare recipe, with an alternative during a long job. Each new category needs one early available piece and one aspirational piece before expanding vertically. Rely on existing gather/craft flows and count new play, not just item rows.

The first review should show two visually and mechanically different field loadouts, two distinctive wardrobes with the same armor rating, and two small homes with different interests. Check a new player, a busy player and a returning owner. Use desktop, a 320-pixel touch viewport, a short viewport and a second resident. Rerun exact owner/guest, move/equip, dye-preview, reload and source-privacy checks before increasing the catalog count.
