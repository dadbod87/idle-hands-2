# December 2 — test a separate cape layer

The [Second Age item breadth plan](../design/SECOND_AGE_ITEM_DEPTH.md) selects a tailor-made cape as the first new apparel slot. The standalone fitting opens at `/tools/cape-layer-study/` in Vite. It composes existing residents, vest, scarf and coat with original cape geometry. The split back and shoulder shape gives the cape a readable silhouette without replacing the other items. Moss green, storm blue and mulberry change the cloth surface.

Chrome and Playwright WebKit each exercised all four rigs and four facings, a standing and mid-stride sample, and a representative held-tool pose. At 320 pixels with 200% text, touch could change dye and layers without horizontal overflow. The check also confirmed the page created no saved records. Terra found adjacent cut-off frames in the early screenshot. A dedicated sprite-frame crop removed them; the second set of browser captures checks the corrected four faces and a phone view with all layers enabled.

The fitting does not add an item to the current Bag. For live review use the same separate masks for remote avatars. Test actual moving frames, the use pose and color persistence before attaching a tailoring job. Keep the optional cape independent of armor, existing coat and scarf.
