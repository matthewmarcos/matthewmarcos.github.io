# The top 25 hikes: status

Date: 2026-12-29. Branch: `kapuluan/top-100-hikes` (the name is old: the list has 25 hikes, not 100). It includes main at 7c23797, the release with the Rizal trails.

## What works

- A new overlay, "Hikes" (`#akyat`), on the map of the Philippines. It has a ranked list, a search, and filters for difficulty (each number from 1 to 9), days and status.
- A page for each hike: status, days, difficulty, rules, fees, organizers, trails, way there, apps, warnings, missing facts and sources with numbers.
- A guide page (`#akyat/guide`) for the ranking, the organizers and the apps.
- A link for each hike and for each set of filters. The Back button of the browser goes from a hike to the list.
- `tools/kapuluan/build_hikes.mjs`: it checks the records and makes the files for the page.
- The research: 25 records, the organizers, the apps, the travel advice and the ranking, in `docs/kapuluan/hikes-research/`.

The page was opened in a real desktop browser (Chromium) on 2026-12-29: all 25 hikes and the guide open with no console errors. It was not tried on an iPhone.

## State on 2026-12-29 (second check done, hikes in the page)

- The 25 hikes are in the page. The research files moved to `tools/kapuluan/hikes/` (the copy to change). `RANKING.md` and `travel-advice.md` stay in `docs/kapuluan/hikes-research/`.
- Second check of the closed and limited hikes, by search results and the sources: Apo (closed since Nov 6, no end date), Kanlaon (Alert Level 3 since Dec 22, 6 km zone), Mayon (Alert Level 2 since Dec 10), Guiting-Guiting (suspended to Jan 31, 2027), Halcon (closed since 2018), Maculot (closed), Pico de Loro, Hibok-Hibok and Makiling all agree with the records.
- Changed by the second check: Pulag now names the year-end closure (Dec 31, 2026 to Jan 1, 2027). Sicapoo is now `unclear`: Calanasan suspended all tourism there on April 21, 2026, and no reopening notice was found. Mantalingajan is now `unclear`: its newest proof of a climb is from May 2025.
- Line-by-line check of fees, stats, trail starts and heights, 2026-12-29 (second round): every fee, rule and stat with a number was compared to the text of its cited source, 218 of 262 source pages could be opened. All 25 heights appear in at least one cited source. Place names in the trail and way-there text were looked up in the sources. Fixes: Hibok-Hibok length, climb and hours removed (the only source could not be opened); Kibungan length and climb now come from a readable guide (28 km, 1,800 m); Sicapoo climb removed (its 8,000 ft belongs to a 39 km measure, not the 49 km one); fee lines removed where no source could be read (Apo 2017 park fee, Mayon Sumlang, Kibungan 50 pesos). Where a cited page blocks bots (403) the line says it could not be re-checked.
- Ulap and Ugo reopened on May 1, 2026 after the April closure (Philstar, May 4, 2026), as the records say. Bakun has no reopening notice.
- Fixed in the engine: the photo of a hike did not load (`panel.js` passed a string where a list was needed, and the browser asked for one letter at a time).
- Also checked on 2026-12-29: all 25 difficulty numbers appear on the cited Pinoy Mountaineer pages; the heights match known figures, with the Pinatubo viewpoint (960 m) and the Sicapoo range (2,354 or 2,361 m) stated in the text; all source links were opened (bot-blocked sites answered 403 or 406, two dead links were replaced with archive copies). PHIVOLCS on Dec 29: Kanlaon still Level 3, Mayon Level 2.
- Not done: the iPhone test.

## What is left

1. Look at the preview, in a real browser and on an iPhone. Do tests 67 to 80 in [BROWSER-TESTS.md](BROWSER-TESTS.md).
2. On the day of the release, look at PHIVOLCS again for Kanlaon and Mayon, and at the news for Apo.
3. Smaller items: 6 hikes of north Luzon have no `difficulty.by`; `checks` is not shown by the page; 12 hikes have no photo; only Daraitan has a trail line.

## The files

The JSON files are in `tools/kapuluan/hikes/`, and `RANKING.md` and `travel-advice.md` are in `docs/kapuluan/hikes-research/`. The site does not load them.

| File               | Holds                                               |
| ------------------ | --------------------------------------------------- |
| `hikes.json`       | the 25 records, in the order of the ranks           |
| `organizers.json`  | groups and companies that run hikes, with sources   |
| `apps.json`        | apps for hikers, with sources                       |
| `travel-advice.md` | travel advice of three governments, and two hazards |
| `RANKING.md`       | the ranks and the reserves                          |

## One record

`source` is a place in the `sources` list of the same record. The first one is 0.

| Field                                                                                              | Holds                                                                                                             |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `id`, `rank`, `name`, `aka`                                                                        | a unique id in lower case with hyphens, 1 to 25, the name, other names                                            |
| `region`, `provinces`, `towns`                                                                     | the place                                                                                                         |
| `lat`, `lon`, `coordSource`                                                                        | the summit, or the start if there is no summit                                                                    |
| `elevation_m`, `length_km`, `climb_m`, `hours`                                                     | numbers, or `null`                                                                                                |
| `summary`, `about`                                                                                 | one or two sentences for the list, then the full text                                                             |
| `days`                                                                                             | `min`, `max` and `text`                                                                                           |
| `difficulty`                                                                                       | `pinoyMountaineer` (the published number, 1 to 9), `scale`, `class`, `text`, `by` (who gave the number), `source` |
| `trails`                                                                                           | a list of `name`, `days`, `difficulty`, `text`                                                                    |
| `bestMonths`, `getThere`                                                                           | text                                                                                                              |
| `status`                                                                                           | `state` (`open`, `limited`, `unclear` or `closed`), `asOf`, `text`, `source`                                      |
| `rules`, `warnings`                                                                                | lists of `text`, `source`                                                                                         |
| `fees`                                                                                             | a list of `text`, `asOf`, `source`                                                                                |
| `contact`                                                                                          | `office`, `source`. Only an office, never a private person                                                        |
| `organizers`                                                                                       | a list of `name`, `url`, `text`, `source`. Only groups that a page shows on this hike                             |
| `sources`                                                                                          | a list of `title`, `url`, `publisher`, `date`, `read`                                                             |
| `unknown`                                                                                          | facts that were looked for and not found                                                                          |
| `checks`                                                                                           | how far the record was checked (19 records)                                                                       |
| `aboutSources`, `daysSources`, `difficultySources`, `statsText`, `statsSources`, `getThereSources` | more sources and text (the 6 records of north Luzon)                                                              |

Rules for the text: use your own words, put a source on each number, rule, fee and status, and use `null` and `unknown` for what is missing. Do not guess.

## How to run it

```sh
PORT=37631 node dev/kapuluan/serve.mjs
```

Then open `/kapuluan/index.html#akyat` on that port. More about the data: [tools/kapuluan/README.md](../../tools/kapuluan/README.md). About the design: [DESIGN.md](DESIGN.md).
