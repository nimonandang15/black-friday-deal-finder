# The Real Deal Finder — Black Friday 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/nimonandang15/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/nimonandang15/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

40 real Black Friday and Cyber Monday deals, each found and checked by hand on 28 Nov 2026 — with an honest verdict on whether it is really a deal.

Every deal has its product, its store (Amazon, Best Buy, Walmart or Target), a link to the product at that store, the sale price, the usual price, the discount and dollars saved, when the price was checked, and the roundup it was read in. A four-level signal — **All-time low**, **Strong deal**, **Fair deal**, **Barely a deal** — says whether the discount is real, with the evidence in one line. Two deals on the board are deliberately called out as weak: the Nintendo Switch 2 bundle (only 9% off, the standard price) and the 98-inch Hisense TV (its “was” price is list, not street).

Search and filter by category, store, minimum discount and verdict, and sort by biggest % off, most dollars saved, or price. Each deal has its own page with the full verdict and the facts. The board works on desktop and on a phone, and it runs entirely from static files — no network request, no build step.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=cydbk12s&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
