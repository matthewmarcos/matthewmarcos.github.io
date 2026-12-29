# The top 25 hikes: status

Date: 2026-12-29. Branch: `kapuluan/top-100-hikes` (the name is old: the list has 25 hikes, not 100). It includes main at 7c23797, the release with the Rizal trails.
Nothing here is live. There is no pull request.

## What works

- A new overlay, "Hikes" (`#akyat`), on the map of the Philippines. It has a ranked list, a search, and filters for difficulty (each number from 1 to 9), days and status.
- A page for each hike: status, days, difficulty, rules, fees, organizers, trails, way there, apps, warnings, missing facts and sources with numbers.
- A guide page (`#akyat/guide`) for the ranking, the organizers and the apps.
- A link for each hike and for each set of filters. The Back button of the browser goes from a hike to the list.
- `tools/kapuluan/build_hikes.mjs`: it checks the records and makes the files for the page.
- The research: 25 records, the organizers, the apps, the travel advice and the ranking, in `docs/kapuluan/hikes-research/`.

The page was tested with invented hikes in a simulated browser (jsdom). It was not opened in a real browser or on a phone.

**The page has no hikes in it on this branch.** "Hikes" does not open, and `src/kapuluan/hikes.test.ts` fails, until steps 2 and 3 below are done.

## What is left

1. **Check the facts a second time.** One research pass opened the sources. Nobody opened them again to compare the numbers, rules, closures and links. Two items had a second read on 2026-12-29: the closure of Mount Apo, and Alert Level 3 with the 6 km danger zone of Kanlaon. Do the closed and limited hikes first: Apo, Kanlaon, Guiting-Guiting, Mayon, Halcon, Maculot, Pulag, Makiling, Hibok-Hibok, Pico de Loro and Sicapoo. Then do Bakun and Kibungan, which are unclear. Look at PHIVOLCS again on the day of the release for Kanlaon and Mayon.
2. **Put the 25 hikes in the page.** See "How to put the hikes in the page". Three things stop the tool now:
   - `ranking.json` does not exist. The tool reads `rule` or `about`, `steps` or `parts`, and `sources` from it. Write how the order was made, with its sources.
   - 16 records have text in `hours`, for example "8 to 10". The tool wants one number. Move the text to `statsText`, or let the tool and the page take text.
   - No record has `rankReason`, so the page cannot say why a hike has its rank.
3. **Look at these smaller items.** With the first two items corrected in a test copy, the tool had no faults and gave 26 notes.
   - The 6 hikes of north Luzon have no `difficulty.by`, the name of the source of the number. Their other sources are in `difficultySources`.
   - Four fees have a text in place of a date.
   - `checks` in 19 records tells how far the record was checked. The page does not show it.
   - 13 hikes have a photo and 12 do not. Only Daraitan has a line on a trail map.
   - `organizers.json` names hikes that are not in the 25. The tool gives a note for each, and this is not a fault.
4. **Preview in a real browser and on an iPhone.** Do tests 51 to 64 in [BROWSER-TESTS.md](BROWSER-TESTS.md). Then run the tests, the lint, the types and the build: none of these was run with the packages of this repository.
5. **Release.** The owner looks at the preview and says yes. Then open the pull request.

## The files

All are in `docs/kapuluan/hikes-research/`, and the site does not load them.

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

## How to put the hikes in the page

```sh
mkdir -p tools/kapuluan/hikes
cp docs/kapuluan/hikes-research/*.json tools/kapuluan/hikes/
# add tools/kapuluan/hikes/ranking.json and correct "hours" (step 2 above)
node tools/kapuluan/build_hikes.mjs
npm test
```

After that, `tools/kapuluan/hikes/` is the copy to change. Remove the JSON files from `docs/kapuluan/hikes-research/`, so that there are not two copies.

## How to run it

```sh
PORT=8449 node dev/kapuluan/serve.mjs
```

Then open `/kapuluan/index.html#akyat` on that port. More about the data: [tools/kapuluan/README.md](../../tools/kapuluan/README.md). About the design: [DESIGN.md](DESIGN.md).
