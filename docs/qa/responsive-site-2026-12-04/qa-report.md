# Independent responsive QA — final additions, 2026-12-04

**PASS.** Local preview5195. Previous completed gate is preserved in qa-baseline-pass-report.md and qa-baseline-pass-summary.json; no broad repeat. User browser tabs and5194 were untouched.

## Shared compact header

Five routes (/catalog/skincare, /product/gc002705, /collections/hair-routine, /blog, /bag) at428 and840: all10 headers63px, inner62px, correct logo and mobile controls, desktop navigation hidden. Nested burger navigation closes and reaches the chosen catalogue leaf; search Escape restores its opener; account opened840 and closed after992 restores visible logo focus. Header source hashes remain identical to these checks. Initial hair detail overflow15px did not recur at fresh load, hydration or840→428; client/scroll413. Original observation retained, cause unproven. Bag loading skeleton was transient and resolved.

## New type and index rules

27 focused measurements: seven inner routes at428/768/2560 plus home at those widths and /collections500/501/992. H1 uses23.996/27.0195 below768 and29.862/33.6246 from768, weight500/Montserrat. Home section top30, heading top8/gap33/font22.4 verified. Collections index:1 column≤500,2 below992,4 thereafter;6 covers, zero grid gap, transparent1px border/30px inside padding. Home keeps4 covers. Article text14/22, H2 26.138/29.4314, inner body≤740.

Initial new-rules gate72/73 passed. The /blog2560 observation had width2497 instead of1200. Author added scoped index/article cap and30/16px gutters. Targeted recheck4/4: blog428→381px,768→693px,2560→1200px; article2560 main1200/body740. No unrelated scenarios repeated. Root's final collection RU12 rule separately verified at428: RU12/20.4, EN13/19.6061, neighboring RU/EN starts aligned, no overflow.

## Final root Anua geometry

Six requested widths320/428/768/992/1200/1920 pass banner/card layout, banner ratio1.4684, rail count1/2/3/2/3/3, image bounds and complete CTA fit. At1920: banner716×487.59, product visual192.328px. At320: banner273×185.91, CTA44px. The previous55px gap is not a CSS grid gap: desktop grid gap0 with25+30px adjoining padding.

Original harness additionally demanded44px CTA height at desktop; this was outside the requested check and existing desktop behavior. Four raw FAILs remain in qa-anua-final.json. Removing that extra assertion leaves two real document-overflow failures at992/1200: next arrow exited13px. Root changed only right:-27px to-14px; targeted992/1200/1920/320 recheck4/4 passes with unchanged banner/image dimensions. Inverse patch SHA equals the earlier frozen CSS. Initial failures and correction are preserved. Decoded final screenshot was visually reviewed; all four visible images complete with positive natural sizes. Earlier lazy-loading screenshots are not used to claim image completeness.

## Autumn article exception

The separate autumn article template received the same bounded font/gutter rules last. Its isolated320/768/2560 gate passed3/3: Montserrat H1/H2,14/22 story text, bounded1200px sections and no document overflow. No content/photos/routes were changed.

## Evidence and bounds

Final status and current runtime SHA256: qa-current-rules-summary.json. Raw initial failures and corrected/recheck evidence remain listed there. Product/data/source mappings/public images unchanged vs baseline74bf488 (before implementation commits); no untracked protected content. New-rules and header runs had no JS errors or mutation requests. CSS viewport Chromium with desktop scrollbar, not a physical iPhone or Safari. No public deployment, live order, backend/security or B05 catalogue research. Broader personal-page coverage belongs to the separate author matrix and is not counted here as independent testing.
