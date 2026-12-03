# B05 seventh package — independent actual-route QA

Frozen map: `2bdadfb350e2c15cdf70af3b604c3b905fd1f38dc3602094ef9807a4b6de8df1`.

PASS: 960 / 960 measurements on actual `/catalog?q=variant.id` at `http://127.0.0.1:5194`. All 420 changed variants were measured at 320 and 761 px, plus 20 critical variants at 390, 428, 600, 760, 1440 and 1920 px. Actual Grace fonts and native 15 px scrollbar were required; there were no retries, failed measurements, page errors, write requests or hash changes.

RU text fits two whole lines for all measured records, including the unchanged RU on EN-only records. Card Russian and English slots align in actual 24-card catalogue rows at all eight widths. Exact product/variant links, full text and accessible names pass. No volumes, literal ellipses or colons in measured Russian; no measured unit tokens in either title.

The numeric visibility gate compares 268 actual DOM measurements (83 new EN products, 134 variants × two widths) against the frozen before-state preflight and finds no previously visible number lost from the combined RU/EN text. Explicit critical numbers 04, SPF50+, 01, 3.0, 776, 701 and 7% remain visible on all eight widths. All three Chanel shade names, four Pixi names and miniature labels remain in full fitting Russian slots.

Screenshots visually inspected independently:

- `example-parent-0088-gc004590-761.png`: “Бальзам-румяна · 3 Vital Beige” fits two lines; the English family name retains its pre-existing clamp.
- `example-gc005219-gc005219-1440.png`: source photo is retained; visible Russian 01 and full English product name.
- `example-perf-0182-perf-0182-e7ab2aa7-761.png`: “Туалетная вода · Миниатюра” fits two lines; no volume shown.
- `example-gc005093-gc005093-320.png`: SPF50+ is visibly preserved in the Russian slot at the narrowest size.
- `example-gc004576-gc004576-428.png`: shade 04 is visibly preserved in the Russian slot.

Limits: English still uses the existing two-line clamp and is visually clipped in 311 of 960 measured rows; exact full DOM/ARIA is not a claim that every English word is simultaneously visible. The 418 unresolved A9 products and 35 A13 items remain unresolved. No physical Safari, purchase, owner acceptance, unrelated blocks, prior-package reruns or external hosting checks were performed. Runtime code, accepted blocks, catalog data and the six-item hidden list are unchanged; this is a content-delta verification.
