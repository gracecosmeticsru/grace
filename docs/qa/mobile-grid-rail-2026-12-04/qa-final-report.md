# Mobile grid and rails: final independent QA

**PASS** after one catalog breakpoint correction. Baseline de18a8bc3b31f677ae0156039e6e4fe5a3ae7d45; isolated5195 Chrome, CSS viewport height926 with15px desktop scrollbar. No physical iPhone/Safari claim.

## Categories

Accepted b25f145f9897005f6bf6a549329fd30a7e9baa4e0b33d24cc13a24b49369bc62 reused:4×2 below768, eight original links,58px circles, no horizontal scroll. Eight links reachable by Tab. At768/1440 the previous desktop rail is retained. The earlier alignment16 result is superseded for product rows, not for unchanged category CSS.

## Final reference padding

Home and catalog each measured at320/428/600/601/767/768/1440. Four home rows include Reels, active Our selections, Perfume and Recently viewed with valid product/variant fixture. First image X is4.5≤600,40.5 at601–767,54.5 at768/1440. Names and buy controls share that edge; original image widths retained. End exposes the last card; Home returns to the first. No horizontal document overflow, label/control clipping, JS errors or mutation requests.

Catalog first image X is4.5≤600 and24.5 at601–767;24 products and intended column counts retained. Initial57/58 assertions passed; the767 case revealed the old sidebar breakpoint≤760. Root extended only scoped mobile catalog rules to<768. Targeted761/767/768 recheck passes:761/767 gridX0/photo24.5,768 sidebar stays. Filter dialog opened at767, Escape closed it and restored visible trigger focus. Passed cases were reused rather than rerunning seven widths.

## Scope and evidence

Only globals.css, catalog-view.module.css and homepage-category-icon.module.css differ from baseline. Anua, card logic, sources, data and public images unchanged. Current SHA256, raw evidence and limits are in qa-final-summary.json. Screenshots qa-after-categories-428.png and qa-reference-reels-428-clear.png show the checked mobile blocks.

A new live before was not obtained: an initial fixture used legacy viewed IDs without variants, so the selected direct-photo locator was invalid. This was a harness issue, not a site defect. Existing independent geometry and exact source diff provide the baseline; no reconstructed measurement is called live. Competitor coordinates are the coordinator's live observations; this child verifies Grace against those values. No business actions or user-tab changes.
