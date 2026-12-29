# Kapuluan design

Platform: web, phone first. One look, one mode.

## Look: paper on wood

- **Direction:** a warm paper atlas on a dark wooden table. The map is the subject. The controls stay quiet.
- **Paper** (`--color-bg`, `--color-surface`): all that you read. The panel, the picker, the windows.
- **Wood** (`--color-wood`): all controls that float on the map. It is opaque, so white clouds below it do not change the contrast.
- **Accent:** gold (`--color-accent`), for the current choice and for Play. Gold text on paper uses `--color-accent-ink`, because gold itself is too light to read.
- **Type:** Georgia for names, titles and dates. The system font for all other text.
- **Shape:** round corners (8, 12, 18 px). Soft shadows.
- **Quiz:** a page of its own. Its button is in the top bar, next to the switcher, because it is not an overlay. It opens in the same tab.
- **Icons:** one family in `ui/icons.js`, 24 px, 1.75 px line. An overlay names its icon in its definition.

## Decisions

- 2026-12-27: One button opens one picker for the base map and the overlay. An overlay can be empty on one base map, so you must see the two together.
- 2026-12-27: One overlay shows at a time. Each overlay gives its own meaning to colour.
- 2026-12-27: The timeline waits 2.5 seconds at each event. It does not move the camera.
- 2026-12-27: Time of day and weather are in one box beside the Sky button. The box does not block the map, so you see each change. It shows only on a base map that has a sky.
- 2026-12-28: A trail page starts with its height profile, not with a photo. The slider moves a dot on the map, so the profile and the line explain each other.
- 2026-12-28: A mountain hides the trail behind it, and the hidden part stays as a faint line. So you see how the trail goes around the mountain.
- 2026-12-28: Each trail says what is not certain about its line, and that the map is not for navigation.
- 2026-12-29: The hikes are a ranked list first, and markers second. On a wide screen the list opens with the overlay. On a phone it stays in the drawer.
- 2026-12-29: The list is short (25 hikes), so it has search and three filters: difficulty, days and status. The search finds provinces and regions, so there is no filter for a place. The number of hikes comes from the data.
- 2026-12-29: The hikes list has its own search box, so the search button on the map opens that box. There is one search, not two.
- 2026-12-29: The colour of a hike marker is its difficulty: light, orange, dark red, and blue-grey for no rating. The colour key on the map is the same filter as the one in the list.
- 2026-12-29: A closed hike has a grey marker, the word "closed" in its label, and a red box at the top of its page. A colour alone never says it.
- 2026-12-29: If the research did not find a fact, the page says "Not found". It never shows a guess. A small number after a fact opens its source.
- 2026-12-29: The address holds the open place and the filters. A place that you open is one step for the Back button of the browser.
- 2026-12-27: No sound and no score on events of war. Each text has its source.
- 2026-12-27: The grey text and the gold text are darker than before. The old contrast was 4.1 to 1 and 3.1 to 1. The minimum is 4.5 to 1.
- 2026-12-29: The page opens with a still picture of the map, then the 3D map with soft land, then the sharp land. A person on a slow phone sees the map after about 2 seconds, not 9.
- 2026-12-29: Large pictures and the other topics load only when nothing else has to. With "data saver" on, they load only when you come near or open them.

- 2026-12-28: A place with two or more photos has a gallery. One photo stays one photo. With no photo, the side panel shows the colour and the name, and the full screen view shows only the text.
- 2026-12-28: The gallery loads its code and its photos only when they are necessary. The first opening of the map does not wait for them.
- 2026-12-28: On a computer, one button makes the panel full screen: photos on the left, text on the right. A phone does not have the button, because the sheet already goes to full height. On a phone you swipe the photos, and a press opens them large.
- 2026-12-28: The large photos lie on wood, because they are above the map and are not a page that you read.
- 2026-12-28: The browser's Back button closes the large photos, then the full screen view. It does not leave the page.
- 2026-12-29: The islands (Siargao, Boracay, Corregidor) are base maps with one overlay, Pulo, and not a page of their own. A base loads its files only when it opens. Each island has a "Before you go" place for the facts of the whole island, each with its source.

## Known gaps

- There is no dark mode for the paper surfaces.
- `engine/engine.css` still has its own colour values.
