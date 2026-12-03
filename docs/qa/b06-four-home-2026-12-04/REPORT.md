# Grace: equal-width measurements, 2026-12-04

Commit at measurement: dadf0166af7ff6121e4dc95b9ea48d401dee1fde. Read-only local http://127.0.0.1:5195.

## B06 size

All dimensions are CSS px. Installed Chrome headless with visible desktop scrollbar. `innerWidth` equals requested viewport; `clientWidth` is 15 px less. All four covers have equal dimensions at every measured width.

| Viewport | Client | Section width | Padding/side | Content | Cover W × H | Gap | Layout | Section H |
|---:|---:|---:|---:|---:|---:|---:|---|---:|
| 320 | 305 | 305 | 16 | 273 | 261 × 357.563 | 16px | native horizontal rail, 1 row(s) | 483.109 |
| 390 | 375 | 375 | 16 | 343 | 261 × 357.563 | 16px | native horizontal rail, 1 row(s) | 483.109 |
| 428 | 413 | 413 | 16 | 381 | 261 × 357.563 | 16px | native horizontal rail, 1 row(s) | 483.109 |
| 600 | 585 | 585 | 16 | 553 | 261 × 357.563 | 16px | native horizontal rail, 1 row(s) | 483.109 |
| 601 | 586 | 586 | 16 | 554 | 261 × 391.5 | 32px | 2 columns, 2 row(s) | 991.875 |
| 768 | 753 | 753 | 30 | 693 | 330.5 × 495.75 | 32px | 2 columns, 2 row(s) | 1200.375 |
| 991 | 976 | 976 | 30 | 916 | 442 × 663 | 32px | 2 columns, 2 row(s) | 1534.875 |
| 992 | 977 | 977 | 30 | 917 | 205.25 × 282.625 | 32px | 4 columns, 1 row(s) | 439.5 |
| 1024 | 1009 | 1009 | 30 | 949 | 213.25 × 293.641 | 32px | 4 columns, 1 row(s) | 450.516 |
| 1280 | 1265 | 1265 | 30 | 1205 | 277.25 × 381.766 | 32px | 4 columns, 1 row(s) | 515.313 |
| 1440 | 1425 | 1425 | 30 | 1365 | 317.25 × 436.844 | 32px | 4 columns, 1 row(s) | 570.391 |
| 1920 | 1905 | 1560 | 30 | 1500 | 351 × 483.313 | 32px | 4 columns, 1 row(s) | 616.859 |

Measured size feature: at 991 px the two-row section is 1534.875 px tall with 442 × 663 px covers. At 992 px it switches to four columns/one row, section 439.5 px tall and covers 205.25 × 282.625 px. This is the existing breakpoint behavior, not by itself a verified defect. At 1920 px, section maximum width is 1560 including 30 px padding per side; content is 1500 and each cover 351 × 483.313.

## Other homepage blocks: geometry only

At all 12 widths, document scrollWidth equals clientWidth. Header, visible direct main blocks and footer bounds stay inside the client width; adjacent flow blocks do not overlap (0.75 px tolerance). Full raw rectangles and scroll extents are in measurements.json. Two lower sections have a 5 px scroll extent beyond their own content width, but remain inside the viewport padding; this does not produce document overflow. No investigation or edits to blog content.

## Collections index

- 428 px: 6 cards, 2 columns × 3 rows, document overflow 0 px.
- 1440 px: 6 cards, 4 columns × 2 rows, document overflow 0 px.

## Evidence and limits

measurements.json = exact four cover rectangles, containers, computed columns/rows/overflow and top-level block bounds. summary.json = compact comparison table. home-b06-1440.png = all four lazy images loaded. Five relevant runtime file hashes unchanged before/after. No page errors or blocked mutating requests in the measurement run.

- Geometry only for non-B06 top-level homepage blocks; blog text, links and contents not investigated.
- No physical iPhone/Safari, hover/click/sort/cart/order suite, content audit, accepted block modifications or deployment.
- Horizontal offscreen rail children are intentional and are not document overflow.
- Initial screenshot had unready lazy images, archived as home-b06-1440-lazy-unready.png. Screenshot-only retry waited for hydration then all 4 images; no runtime edit.

Hey!Babes comparison remains with the coordinator. No code change or pass claim about full-site functionality.
