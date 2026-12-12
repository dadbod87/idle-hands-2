106local art candidate: four-rig80cell generic serving gesture and dedicated teapot Bag/world kit; no live registration. Same-facing original feet/final idle and all20Aster cells exact. TerraV2desktop/mobile emulation no sampled blocker; game .9/inspection2x/native raster evidence in [report](evidence/IH2-106/REPORT.md). Current game art unchanged; physical-device/integration gates remain.

# Idle Hands 2 — illustrated company-town kit

IH2-082 accepted notebook uses the existing paper-panel visual language, three stable ordered cards and explicit state glyphs. Short route labels retain descriptive accessible names; doubled text scrolls deliberately. No new art assets. Final Terra6.1 review and six actual CI captures were inspected; physical phone/Safari remain unverified.

IH2-020 working direction selected under delegated authority, 2026-11-09. Compare at `/?art-study=1`; owner can redirect later. This is a distinct town game, not a reskin of the original office. No current-game artwork, cast, photos or runtime copied.

## Selected visual language

Original vector illustrations: warm paper, slate ink, sage vegetation, terracotta roofs, teal work clothes, brass accents. Quiet organic ground; strong silhouettes and layered materials. Small-town civic absurdity; later optional PvE retains this identity. Georgia/Times New Roman for signs/headings, restrained Courier New for stationery/status; system fonts only. Avoid excessive chrome or permanent task panels over the world.

The CC0 Kenney Tiny Town 1.1/Tiny Dungeon 1.0 family was downloaded from its official public pages, included licenses inspected, exact archives/files fingerprinted, and composed into the same workshop/square/person comparison. It is a viable free prototype option, but was not chosen for the playable art: fixed 16px medieval building/equipment vocabulary needs more adaptation for our character/clothing/material/housing identity. Pixel assets remain comparison-only, never loaded by the game page. Do not treat this choice as rejection of reusable systems code; see SYSTEMS_REUSE_REVIEW.md.

## Scale, anchors and camera

| Item | Contract |
|---|---|
| World | Orthogonal top-down movement, 32 world pixels per simulation unit. Accepted continuous movement/collision/door geometry unchanged. |
| Character frame | 64×80 SVG viewBox, all poses same size; anchor (0.5,0.9) at the foot point, displayed at 0.9 scale. Render scale never changes collision. |
| Direction | Four illustrated directions; diagonals choose stable dominant axis, idle retains facing. |
| Walk | Six shared-scale poses per direction plus idle; advance by actual distance (12 world pixels per pose), not timer/earnings. Stops use idle. |
| Reduced motion | Keeps idle pose while locomotion/facing still work; no added ambient loops, bounce or camera shake. |
| Depth | Ground behind world; actor depth follows foot Y. Buildings/trees use authored foot Y; near occluding art softens to keep the player readable. |
| Camera | Existing follow/collision coordinates remain. Do not zoom or pan automatically on menu open. Narrow views may show part of a building; direct taps/approach paths stay usable. |
| Props | Tree100×112, bench100×60, crates72×72, building208×248; material/silhouette identity retained in future recoloring. |
| UI targets | At least 44 CSS px including the guide in short landscape. DOM text uses rem and is tested at 200%; decorative mobile eyebrows/subtitle/hint collapse before crowding the player. |

## Authored assets and material conventions

`tools/create-original-art.py` generates the original SVG source files under public/art/original. No raster generation/editing or paid service. `tools/record-art-provenance.py` records their exact hashes and stable IDs in licenses/asset-provenance.json and src/game/asset-manifest.json. Renderer constants/pose selection are in src/art/kit.ts. Keep original SVG source/shape geometry reproducible, not just compiled textures.

Roof/plaster/trim, wood, glass, fabric/skin/hair and brass are separate authored material colors. Future finish variants should change a material or overlay without erasing silhouette, tier motif, window/door positions, outline or identity. Do not globally replace every matching color. No customization/equipment economy is implemented in this stage.

## Phone interaction and disclosure

Small header, contextual footer, book button for optional field guide; essential text is DOM, playfield remains primary. Direct door taps approach/enter and exits land outside the door. A secondary Places list remains an aid rather than the intended only way to play. For IH2-030 extend explicit tap-intent to resources/props with safe approach and feedback, as recommended by the independent review.

The field guide contains a readable first-goal affordance and before/after bridge art. Quest/restoration rewards are explicitly not implemented yet. Do not depict simulation changes as real shared progress. The before/after sample is a picture, not an alternate live map or new district.

## Validation and missing coverage

13 domain/art/provenance tests; movement/door workflows at desktop/390/360/short; three visual/guide/study flows plus reduced motion; nine axe scans with zero automated WCAG2A/AA/2.1A/AA violations in checked DOM states, with incomplete checks preserved. This is not complete accessibility or canvas-text verification.200% testing is actual doubled DOM text (rem), not a claim of physical-device/native browser zoom testing.

Independent phone review verified direct entry/exit without Places and identified/fixed oversized 200% decoration, a wrong in-workshop action label, and the small short-view guide target. Final focused recheck found no remaining blocker in those states; see task report for method/evidence.

Missing before broad content: varied body/hair/skin/outfits and more NPC rigs; gathering/tool animations; readable resource-node states; home interior/upgrade pieces and decor families; stage-specific district restoration; effects/audio; real-device/Safari/Firefox/performance and broader accessibility review. Do not produce a bulk city library before the workshop loop proves useful.

## Nick’s visual variety direction — 2026-11-10
The current preview’s look is owner-accepted. Preserve that family while developing different tree silhouettes/species/sizes, varied people/builds/hair/clothing, distinct building footprints/heights/roof shapes and materials, and richer land/path textures. Buildings must be recognizable without reading their signs. Small leaf movement, steam and occasional resident gestures should make the place feel alive; keep motion restrained, support reduced motion and avoid per-animation network/database activity. IH2-045 is the next concrete visual sample/review gate after the durable shared-loop proof.

## IH2-045 implemented variation
`tools/create-town-variety.py` adds original oak/birch/fruit layers, four1792×80 resident pose sheets, timber workshop, tall plaster café and quiet ground detail. Feet, collision and door positions stay unchanged. Catalog metadata supplies dimensions/feet/occlusion; parse sheet frames on their existing texture keys. `/?variety-study=1` shows the explicit future-house sample. Default local townsfolk are passive fictional decoration; shared fixture identities have stable rigs. Canopy/steam/idle transforms are local, restrained, reset by reduced motion/hidden state and skipped offscreen. See IH2-045 evidence; physical-device and expanded district content remain later gates.

Software-renderer correction: canopy motion is bounded ±.45px lateral translation, not rotation. Rotated SVG canopy quads clipped under ANGLE/SwiftShader despite valid texture metadata; actual compositor pixel coverage now protects this area. Keep trunks stationary and reset offsets for reduced/hidden states. Underlying driver/engine cause remains unproven.

## IH2-051 town rhythm
Use one bounded source-over world wash, with HUD/menus outside it. Deep-blue nights keep doors/people/paths readable and warm original window shapes; interiors use one-quarter tint. Day/night phases blend continuously. Light drizzle is one sparse repeating world-only compositor layer, paused/reset for reduced motion, hidden state and interiors. No lightning, camera shake or weather penalties. NPC roles/nameplates distinguish authored residents from player presence. Future action-specific tools/poses are planned in DEEP_SYSTEMS_PLAN, not represented by new reward animations yet.

## Expanded-world art gate — IH2-054
[Asset production plan](idle-hands-2/design/ASSET_PRODUCTION_PLAN.md) audits existing procedural/icon gaps and required views/states for every candidate item/buildable. Original illustrated silhouettes/materials remain the runtime family; optional future PvE is readable and restrained, not a replacement with medieval pack art. Color/pattern overlays preserve tier motifs and identity. Distinct action receipts, door fades, bed opening and construction celebrations have reduced-motion equivalents and never act as reward authority.

[World map](idle-hands-2/design/WORLD_CONCEPT.svg) and [phone storyboards](idle-hands-2/design/PHONE_STORYBOARDS.svg) are labelled original vector concepts, not runtime screens. The [approved humorous teaser](marketing/idle-hands-2-development-teaser-v2.png) is generated marketing concept art; its detailed image is aspirational, not a finished sprite library. Provenance is beside it. Production batches follow052 homes,053 existing-catalog trail/timed bridge, then later expanded resources/combat/regions; do not bulk-produce assets before interaction/scale/material tests.

## IH2-052 homes and owned-item art
Nineteen original code-authored home SVGs, deterministic tools/create-home-art.py, home catalog/anchors and exact provenance. Starter/expanded interiors18×16/24×16 retain the same safe bed/door/six furnishing nooks; extra floor is on the right. Exterior feet104,240 align at the shared frontage, with existing lot collision and roof occlusion retained. Small interiors centre on desktop and pan/follow on phones. Six actual furniture world/icon pairs and three material icons replace generic display hints; full future action/equipment families remain tracked gaps. Owner/visitor/expansion and short/doubled-text evidence belongs to052; not physical-device certification.

## IH2-053 bounded trail family
Ten original SVGs from tools/create-trail-art.py add quiet576×832trail ground, three recognizable96×112landmarks, a pennant world/icon and collecting/building/ready/open bridge stages. Bridge foot48,112 aligns every stage to world832,408 and the actual approach threshold. Landmarks retain safe body hit areas/foot approaches. Existing oak/birch/fruit canopy family is reused.82original vectors have exact provenance. Ready art is presentation only; server confirms opening. A permanent pennant belongs to its earned owner and appears on that home wall. This small safe trail is not the complete candidate forest, harvest-node set or action-animation library.

Renderer follow-up: smooth rasterized SVG textures remain LINEAR, while only WebGL context multisampling is disabled (`antialiasGL:false`). All current illustrations are textured quads; local software probe improves mean frame interval25–28% with tiny primitive-edge image differences and intact authored silhouettes. This is not a switch to pixel art or removal of texture smoothing. Actual full/CI canopy and viewport image gates remain required.

## IH2-062 illustrated fieldwork

Four original reproducible SVGs from tools/create-fieldwork-art.py compose our existing tree layers into distinct framed study pages and an original Naturalist journal certificate. Keep all86originalvectors fingerprinted. Tree silhouettes match the actual oak/birch/fruit subjects; visible square labels and existing tree hit targets support direct approach. The keepsake is a journal illustration, not yet a wall furnishing. Future public trophies and wardrobe must retain recognizable earned silhouettes, not erase them under finishes.

## IH2-064 — garden concept boundary

Two original static sheets in docs/idle-hands-2/design show two crops at four stages and three phone states. Reproducible generator: tools/create-garden-study.py; exact hashes and zero purchased/imported media in garden-art-provenance.json. These sheets are documentation, outside the runtime manifest and client build. World/bag/menu/public display variants and four-facing sow/inspect/harvest actions remain IH2-065 work. Preserve common foot anchors, recognizable crop/material silhouettes and still reduced-motion results; never let action animation own settlement.

## IH2-065 — original runtime garden kit

31SVGs in public/art/garden pluscatalog, generated by tools/create-garden-art.py. Eight crop stages, emptybed, distinct seed/produce icons, four marker silhouettes, three stake comparisons, private garden ground/attendant, gate/registry/field and two shared welcome-bed phases. Four original resident identities reuse their64×80rig and32,72foot for4facings×3actions×2poses=96frames. Default variety generator output remains byte-identical; no imported/paid media or font files. Exact hashes are in asset-provenance and the117-vector manifest.

Confirmation action poses are bounded260ms, cancel on steering/expiry, never lock input/settlement/camera, and use one still pose under reduced motion. Real-time crop textures refresh on a bounded view cache and never write progress. Inspect actual world/phone/short/gallery PNGs and finalCI artifacts before accepting the kit; its static gallery is not a gameplay screenshot.

IH2-066 specifies a candidate pine/deadfall/saw/easel/hamper/noticeboard family in design/WOODLAND_FAMILY.md; no new runtime asset family is produced by that design task. Use the original material palette, recognizable grain/silhouette, four resident rigs and explicit icon/world/preview/equipped/action/stage anchors. CURRENT_RUNTIME_COVERAGE dates the actual117SVGs and remaining production gaps; candidate status never means complete art.


## IH2-067 pine family — integrated candidate

Adds25 original carpentry vectors and2 home-easel vectors;144 original SVGs total. Three pine silhouettes share one personal bank; available/exhausted forms, independent rack stages, Nella, saw/bundle/hamper/easel and collecting/installing/open noticeboard remain distinct. Four existing resident rigs retain feet/body identity through112 equipped idle/walk and144 prepare/contact/recovery frames.64x80 frames anchor at32,72; action sheets1152x160, equipment1792x80. One-shot760ms action cancels on movement/hidden/reduced motion; private equipment is not broadcast. Craft art retains outlines and flower identity. All256 rasterized frames and strict SVG bounds reviewed after a wrist-placement correction. No external/paid assets; exact hashes/provenance recorded. Physical-phone/Safari/GPU texture behavior remains untested. Existing left-aligned workshop/long garden/guide friction is tracked for068.

## IH2-071 commission candidate

Fourteen original069vectors are promoted without geometry changes through tools/promote-commission-art.py: three recognizable leaf/sun/moth palettes with closed/open box forms, addressed envelopes, recipient receipts, route card and a modal work surface.158originalSVGs total. Box dimensions80×112/foot40,106 match every motif; original cap/slot/plaque/flag/posts persist. The work surface remains a UI illustration, not a new world obstacle. Handover uses the actual receipt illustration; a bounded600msbox-flap reveal after confirmed payment uses a still result under reduced motion. No new actor-animation family or player inbox is claimed. Final actual CI/source acceptance is separate.

## IH2-074 ordinary material depots
Three original static56×48SVGs replace the square's procedural material rectangles: salvage bin/washer, bound sawn boards and stationery crate. Shared28,40foot and old world bounds/depth remain; raised nameplates stay within the original interaction areas and clear the short enlarged-text starting camera. Decorative contents are not exact stock counters. Reproducible generator/provenance and actual day/night phone/short observations are in074evidence; acceptance is separate from this art contract. No resource/collision/animation/economy change or physical-device claim.


## IH2-077 candidate collection study
[Ordinary collection art study](idle-hands-2/design/ORDINARY_GATHERING_STUDY.md) authors three hand props and Aster-only four-facing reach/contact/recovery, reusing original body/base arms with a clearer recovery tuck. It stays outside runtime/public, with exact foot/provenance and native scale/reduced-motion review. Other three rigs and actual modal/receipt/animation integration remain unfinished; this does not close runtime gathering-animation coverage.

## IH2-078 candidate four-character collection family

The separate [family study](idle-hands-2/design/ORDINARY_GATHERING_FAMILY.md) now covers all four original character identities with192frame cells. Keep their distinct apron/scarf/cap/head depth, exact32,72feet and mirrored hand slots. Existing077Aster SVG/HTML bytes remain unchanged; only its generator-source provenance hash is refreshed. This21-file study stays outside public/runtime, with native raster and Terra6.1bounded visual/interaction review. Small prop contrast remains a future refinement. No collection gameplay, loading-policy or human motion-quality claim. Runtime animation needs a separately observed visible confirmed-receipt contract.

IH2-078 standalone art/source accepted PR27/9608e39, exact4737f44CI43246666644bothSUCCESS269/82. Actual uploaded21-file gallery49530and six CIimages reviewed. No runtime promotion;079separately proves visible confirmed modal receipts.

## IH2-079 receipt study

Separate modal study reuses12accepted078sheets byte-for-byte, front-facing decorative57.6×72pxactor inside reserved72×96pxspace. Literal quantity never comes from the prop drawing. One bounded420msreach/contact/recovery/contact, static contact under reduced/late-art and no reward artwork before an exact matching synthetic grant. Selected character/material loading only, no bulk embed or runtime promotion. Original4rig identities/feet/palettes remain; Terra’s corrected phone/keyboard/held-target recheck finds no blocker. Physical-device and real integration remain separate.

IH2-079separate study/source accepted PR28/10adfa9, exact8b392b9CI43257514774bothSUCCESS274/83. Actual14-file49534study and six uploaded images reviewed. No runtime promotion;081owns that integration.


## IH2-081 playable collection receipts

Promote all twelve accepted078 collection SVG sheets byte-for-byte with reproducible provenance. The actual game uses current-rig/material lazy DOM decode only, the original57.6×72actor in a reserved72×96slot, and literal authoritative quantities. Art remains decorative, one420ms sequence or still; failed/late art never blocks confirmation or replays a reward. All three useful resource counts and original game typography/materials remain. No Phaser preload/world/camera/geometry changes. Terra6.1bounded desktop/phone review finds no blocker; full acceptance is separate.

IH2-081runtime/source accepted PR29/a7dd24a, exact7aff73fCI43271107909bothSUCCESS279/85. Six actualCIimages and four actual local/shared preview images reviewed; original art identity and all resource counts retained. Physical-phone/Safari/perceived motion certification remains outside this bounded review.

IH2-083 candidate: cloth/sage canvas satchel, inset stitched pockets and original runtime item illustrations with literal number badges. Reuse existing icons rather than adding a second art family; intrinsically wrapped pocket controls protect narrow/enlarged text. Terra/final acceptance in083evidence.

IH2-083 accepted: original reused icons inside a CSS canvas satchel with inset cloth pockets and literal stack badges. Intrinsic control wrapping preserves whole words at narrow/text200 sizes. Terra6.1v2, six actual CI captures and four native final screenshots inspected; no new assets.

IH2-084 candidate separates canvas satchel belongings from a paper journal, with labelled code-native bag/notebook toolbar icons and intrinsic-width enlarged-text wrapping. No new art assets; retain existing illustrated office-town family and keep world usable. Exact Terra/CI acceptance in084evidence.

IH2-084 accepted: distinct satchel and paper journal, small original code-native toolbar icons, whole-label intrinsic wrapping and explicit cross-panel focus. TerraV3, six actual CI captures and ten native final local/shared captures inspected. Existing185art files unchanged; physical-device/Safari review remains open.

IH2-085 candidate: clearer authored colors through lower phase/weather washes, bounded2.2pxtranslated crowns without rotation, and visible staggered cached drizzle. Original185art files unchanged. Keep day/night/windows distinct and respect reduced/hidden/interior views. Terra still-frame versus actual measured-motion limits are recorded in085evidence.

IH2-085 accepted: final source PR33/mergeef5a796; nine CI images and fourteen actual-preview captures reviewed, Terra bounded desktop/phone review complete. Keep 48-minute daylight/12-minute weather cosmetic. Read the085report for measured motion and reduced-motion/physical-device limits.

IH2-086 accepted: rain belongs to world coordinates, compensating both camera axes after render while independent fall continues.192x96periodic translation with192px overscan, same pattern/colors/speed, no new assets. PR34/merge1426b2b; native movement/resize captures and limits in086evidence.

IH2-088candidate adds original deterministic Housing Registry/ground/vacant site/occupied boundary vectors, preserving all old home/tree art. A visible boundary explains the common footprint; only occupied windows glow. Two accepted home silhouettes remain placeholders for090variety. Actual native phone captures and bounded Terra reviews precede exact source/artifact acceptance; no final-art or physical-device claim.

## IH2-090 candidate residential family

Retain original cottage pair and all190prior artwork bytes. Original brick-gable/timber-porch pairs preserve208×248frames/104,240door feet and recognizable workrooms, with exact window/chimney metadata. A stable nine-site plot-ID cycle is only a facade projection, not ownership/upgrade authority. Original cached puff and low noninteractive verge flowers add quiet life; max72puffs, no per-frame allocations, reduced/hidden/interior/offscreen suppression. No emitter owns progression. Native camera/phone/short/night and TerraV1scope in090evidence; this is an initial family, not complete town art or physical-device certification.

## IH2-096/097 corrected allotment contract

The earlier half-tile rectangle hypothesis was rejected before acceptance. Only actor positions add0.5; blocked/click rectangle edges are grid coordinates. Original crop feet already align and stay unchanged. Four original low soil/flower/paver layers add clarity without capacity or collision. Corrected standalone study V3 and playable V2 retain all prior art; rejected V1/V2 geometry archives are historical.

The bounded0.75–1 actor-follow garden view fits three beds at phone entry, with constant12pxlabels and at-least44CSSpxcaption tap regions routed through ordinary approach/proximity. Keep room reset, menu-scale stability and world rain/lamp projection. Root actual authority-edge probes/native20captures and Terra V2visual/source checks pass; source/accepted-preview gates remain separate. See097REPORT. An inherited dynamic phone footer still needs098before consolidated release.


## Candidate serving gesture — not runtime art

IH2-100 explores one original Aster plate handover from the existing rig, with four facings/five poses and shared64×80/32,72/0.9 anchors. Preserve its accepted-rig resting identity and exact lower-foot pixels. Thin ink outlines keep hand/sleeve/prop connections legible over the established town and wood palettes. Static contact, bounded replay and reduced-motion cancellation are review surfaces only. Bea/Casey/Devon remain unfinished; no game art or recipe is added. [Contract](idle-hands-2/design/SERVING_GESTURE_STUDY.md).

## November16 — unregistered housing variety study

IH2-112creates original procedural vector illustrations, six house forms/four families, transparent ground, common288×320comparison scale, separate phone detail and8×10top-down footprint/numbered-yard/path schematic. Preserve the illustrated paper/sage/ink/terracotta kit. These drawings are isolated design assets generated with per-file provenance, not current registered residential artwork or new physical geometry. Existing six live facade IDs remain unchanged. Read112report and TerraV4review before treating the concepts as a playable catalog.

## November16 —114organic commons candidate

Original code-drawn meadow/understory grouping, hand-cut shore contours strictly inside existing water footprints, low reeds/pebbles, worn gathering thresholds and small picnic-table details. Existing original tree art and physical positions remain unchanged. Six bounded world-anchored butterflies and quiet ripples respect reduced motion/hidden views. Phone pond framing and raised readable caption make the actual landmark/player visible; no global wash, new loot or fake operational shop. Housing V5 improves disclosure and benchmark placement without changing its18original SVGs or registered residential art. Read114report/Terra/source gates before treating the candidate as accepted.


## IH2-115 — ownership/construction rehearsal, no new runtime art

Reuses all18original112silhouette SVGs and6exact existinglegacyfacades without changing bytes. Clear paper/sage review, initial free Close focus, decorating-first completion and a separately labelled street/doorway ground diagram support the candidate rules. The diagram is original canvas code and has a legend; it is not final architecture or registered collision. Bound proposed yard art to0.6tile width and nonblocking ground markers before116production art/proximity proofs. Preserve detailed legacy cladding/trim and exact feet; no external/paid media or new default-client download. See115provenance/Terra/CONTRACT.


## IH2-116 matched housing candidate

Six original code-authored256×336house SVGs match frozen v1body sizes and shared128,304door feet, preserve the194accepted originals exactly and add bounded window lighting/chimney anchors. Do not replace or redraw legacy facades. Yard items remain0.6tile/nonblocking and render above boundary fences; street construction markers add no collision or authority. Expanded choices currently share one connected eight-nook room; future interior themes/conveniences must be honestly labelled. Terra V3actual-game native captures show no sampled visual blocker; source/CI/actual preview acceptance remains separate in116report.

## December 2 — Upper Pumpworks lost property

The lost-property shelf has three brass hooks, a sign fixed to the wall above the resident’s head and two small painted arrows on the lower route. These use the existing location and illustrated material palette. The sign stays with the shelf as the camera follows the resident. The floor marks are visual guidance and do not change navigation geometry or hand the player a reward. Compiled browser captures keep the label clear at 320 × 640, 844 × 390 and 1440 × 900. The narrow camera crops some of the bridge and hopper while the shelf, arrows and Inspect action remain visible.

## Connected Ledgerwick roads

Treat the square and its surroundings as one road network. Lay the verges first and the interiors over them, so the grassy perimeter stays outlined and crossings stay continuous. Use scattered worn setts in the civic area, gravel along the river and a quieter grain with gentler bends for dirt tracks near gardens and meadow. Fade material density as lanes branch. Paths indicate plausible routes around existing scenery and carry no walking-speed or movement rule. Original procedural artwork and the distinct grass and river plate use the same world coordinates. Review the wide town composition and the junction from foot level on a narrow phone.

## Ledgerwick water

Give moving water direction. The river uses a long clay and reed bank, layers of shallow and deeper water and uneven streaks that travel with the current. Standing water should respond to its setting. The orchard has clearer, deeper water and a stonier shore. Founders’ pond is sheltered and reedier, with clusters of small lily pads. Keep the original blocked water areas readable and let bank detail taper into the ground. Draw motion in world space, limit it to ten updates a second and keep the static depth and reflection cues with reduced motion. The surfaces carry no swimming or traversal rules.

## Mossbank and Hidden Valley water

Mossbank’s millrace uses cool teal, submerged stones and short bright riffles downstream of the bridge decks. Hidden Valley’s irrigation water uses warmer shallow edges, scattered shelf plants and longer pauses between moving reflections. Keep current and bank details inside the authored shoreline and preserve clear bridge decks and bank silhouettes. Use the same scenery on the map card and in the world.

## Housing progress on the street

The empty lot retains its fenced Future Home sign. On first-home construction, framing and loose boards show work underway. At the ready stage, a fitted door and a signed notice with a checkmark show what changed. For remodels, use a small notice beside the furnished house and retain its frontage. Keep the street passable, the sign out of the resident’s path and the neighborhood plaque compact on phones.

## December 3 — furnished room light

The original Bright idea shade anchors a warm pool on the furniture’s actual floor coordinates. Use the cosmetic day/night strength. Keep outlines readable and the pool local. The light follows the saved move, disappears when packed or when leaving the room, and never changes the art bytes or lighting across the HUD.

### Residential street surfaces

Clover Court uses worn setts, Copper Row uses warm brick, Birch Bend uses light gravel and Larkspur Lane uses a dirt track. A common road edge joins each street to the center lane. The material fades at crossings and curves gently into the existing home approaches. Small verge plants mark the street character without taking an owned yard slot. The ground illustration derives from the existing address grid. Plot numbers, safe walkways and entry points use their established coordinates.

In Lower Pumpworks, the gold outline marks an opening. Two pale diamonds beside the foe appear only when the confirmed strike is in range and usable. Keep the lunge, sweep and pressure warnings unmodified so the resident can watch the fight and act without scanning the text strip. The two shapes hold still with reduced motion.

The Lower Pumpworks recovery parcel sits beside the pickup point when there is clear floor. Test both sides before using the tighter original position in a confined passage. The checked pickup point and the recovery action stay tied to the same floor coordinates.

## December 11 · market reference

Use the [gameplay comparison and remaining priorities](evidence/IH2-244/VISUAL_REVIEW.md) for the next street and traveler review. MarketArt.ts is original procedural canvas artwork by this project, drawn from primitives with the existing system font. Keep silhouettes, ground contact and visibility ahead of additional decoration.
