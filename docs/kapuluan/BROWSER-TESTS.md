# Kapuluan interface: tests in a real browser

The logic has automatic tests. This list is for the things that only a real browser shows: layout, touch, focus rings and motion.

Start two servers:

```sh
PORT=37630 node dev/kapuluan/serve.mjs
PORT=37631 node dev/kapuluan/serve.mjs --samples
```

The second server adds invented overlays with the word SAMPLE in the name, and sample photos for one food. Do each test at 360 x 740 and 390 x 844 with touch, and at 1280 x 800 with a mouse. Record: pass, or what you saw.

## The four maps (first server)

1. Open `/kapuluan/index.html`. The map shows. The button at the top left says Food, and "Lasa, Philippines" (only "Philippines" on a phone). There are no errors in the console.
2. Open `#lasa`, `#bundok`, `#katutubo` and `#likha`. Each link opens its overlay.
3. In each overlay: click a place on the map, open a page, press Back, press Close. The selected place is in the part of the map that you can see, not below the panel.
4. In each overlay: search for a word from the hint in the search box. Press Enter. The page opens.
5. In Mountains and Engineering: press a filter two times. The markers hide, then show again.
6. Press the browser's Back button after two changes of overlay. It goes to the overlay before.

## The picker

7. Press the button at the top left. On a phone it comes up from the bottom. On a desktop it opens below the button.
8. Press Escape, press outside it, press the X. Each one closes it, and the button gets the focus.
9. Second server: the picker has a search box. Search for "mountain". One row stays. Scroll to the end of the list. The last row is fully visible.
10. Change the base map to Metro Manila. The picker stays open, and the map behind it changes. Then press a row below "On a different base map". The two change together.

## The panel on a phone

11. The panel rests at the bottom and shows its name. The map credit is above it and you can read it.
12. Press the panel. It opens at half height, and the map above it still moves with a finger.
13. Drag the handle up and down, slowly and with a flick. The panel follows the finger and stops at low, half or full.
14. At half height, drag inside the list. The panel moves. At full height the list scrolls, and a pull down from the top of the list lowers the panel.
15. Press a card after a scroll. The card opens. A drag never opens a card.
16. Turn the phone to landscape and back. Nothing goes off the screen.

## The timeline (second server, `#sample-timeline`)

17. It starts by itself after about one second. The date moves, and the clock waits at each white mark.
18. New markers show on the map as the date passes their events.
19. Drag the handle while it plays. The date follows the finger. After you let go, it continues.
20. Press Pause, Previous, Next, and the speed button. Press the name of the event. The map goes to its place, and the page opens.
21. Let it go to the end. The button changes to Play again.
22. Turn on "reduce motion". Load the page again. The timeline does not start by itself, and the panel and the camera jump to their positions.

## Keyboard only (1280 x 800)

23. Press Tab from the start of the page. Each stop has a focus ring that you can see. The closed panel gets no stop.
24. Press Enter on List. Go to a card with Tab, press Enter, then go to Back and press Enter. The focus is on the same card.
25. Press Space on a button. It presses the button, and the map does not reset.
26. With the focus on the map: arrows move, R and F zoom, Q and E turn, Space shows the whole map, `?` opens the help.

## Text size and network

27. Set the text size of the browser to 200%. No text is cut, and no control covers a different control.
28. Set the network to offline, then open an overlay that you did not open before. A message with "Try again" shows. Set it to online and press "Try again". The overlay opens.

## Metro Manila, the sky and the quiz (first server)

29. Open `#metro-manila/kasaysayan`. The satellite map shows, and the button at the top left says History. Record the time to the first picture. There are no errors in the console.
30. Open `#metro-manila/likha` and `#metro-manila/bundok`. Only places in the area of the map show.
31. In History: press a filter, search for "dasmarinas", and open a site. The site is in the part of the map that you can see.
32. Press Sky. A box opens beside the button, and it covers no other control. Drag the time from 5 AM to 7 PM. The light follows. Press each kind of weather. The icon of the button changes.
33. With the box open, move the map. The box stays. Press Escape or the X. The box closes.
34. On a phone: open a site while the box is open. The box closes and the panel opens. Pull the panel down. The Sky button is there again.
35. Change to the Philippines. The Sky button is not there. Change back. The time and the weather are as you set them.
36. Read the credit line on all base maps. The names are different. Press All credits. The credits page opens in a new tab.
37. Press Quiz. The quiz opens. Press Back to the map. The map opens.
38. In the quiz, answer one question and press the link to the map. The correct overlay opens in a new tab.

## Opening on a slow connection (first server, or the built site)

39. In the Chrome developer tools, set the network to "Slow 4G" and disable the cache. Load the page. A still picture of the map shows first. Then the 3D map takes its place, and nothing jumps.
40. Wait. The coasts and the mountains get sharp. The map does not stop while you move it.
41. Zoom to the mountains north of Baguio. There are no thin dark lines on the slopes, and no dark band along the line between two regions.
42. Open `#metro-manila/kasaysayan`. Wait until all files are loaded. The land around the city is as green and as sharp as in the last release.

## Rizal and the trails (first server)

43. Open `#rizal/landas`. The map shows five lines: one orange, four light blue. There are no errors in the console. Record the time to the first picture. The first picture is a small one. A few seconds later the sharp one takes its place, with no flash and no change of colour.
44. Open the picker. Rizal is in the list of base maps, with its outline. Trails is on Rizal only.
45. Press the line of Daraitan and Tinipak. The panel opens, and the camera goes to the mountain. The whole trail is in the part of the map that you can see. Do the same for the other four trails. No name covers a different name. Mount Mapalad and Mount Batolusong share the path near San Andres, and a press there opens Mapalad: press Batolusong near its top.
46. Move the slider below the height profile, with a finger and with the arrow keys. A red dot moves along the line. The text shows the distance and the height.
47. Press a name in the list of stops. The slider and the dot go there.
48. Turn the map around a mountain. The part of the line behind the mountain is thin and faint. The line does not flicker and does not go into the ground.
49. Zoom in to the limit at Mount Irid, then tilt to the horizon. The camera stays above the ground. The picture is soft but not broken.
50. Drag the map across high mountains and low valleys. The camera goes up and down smoothly. Then zoom in to the limit, tilt to the horizon and turn with Q and E: the camera must not shake.
51. Look at the panel with no photo: the profile is at the top, and no empty frame shows. Look at the cards in the list: each one has a small profile.
52. Read "Before you go" and "About this line" on each trail. Press each source link.
53. On a real iPhone, open Metro Manila, zoom in, then open Rizal and a trail. Record a crash or a reload. Rizal loads `ground.js` (3072 x 3600) after the first view, and `trails.js` (4096 x 3364) when you open a trail or zoom in. Then put the browser in the background for a minute and come back: the map, the lines and the pictures are there.
54. Change to Metro Manila and to the Philippines, then back. The camera, the lines and the labels are correct each time.

55. Open `#rizal/landas`. The map shows five lines: one orange, four light blue. There are no errors in the console. Record the time to the first picture. The first picture is a small one. A few seconds later the sharp one takes its place, with no flash and no change of colour.
56. Open the picker. Rizal is in the list of base maps, with its outline. Trails is on Rizal only.
57. Press the line of Daraitan and Tinipak. The panel opens, and the camera goes to the mountain. The whole trail is in the part of the map that you can see. Do the same for the other four trails. No name covers a different name. Mount Mapalad and Mount Batolusong share the path near San Andres, and a press there opens Mapalad: press Batolusong near its top.
58. Move the slider below the height profile, with a finger and with the arrow keys. A red dot moves along the line. The text shows the distance and the height.
59. Press a name in the list of stops. The slider and the dot go there.
60. Turn the map around a mountain. The part of the line behind the mountain is thin and faint. The line does not flicker and does not go into the ground.
61. Zoom in to the limit at Mount Irid, then tilt to the horizon. The camera stays above the ground. The picture is soft but not broken.
62. Drag the map across high mountains and low valleys. The camera goes up and down smoothly. Then zoom in to the limit, tilt to the horizon and turn with Q and E: the camera must not shake.
63. Look at the panel with no photo: the profile is at the top, and no empty frame shows. Look at the cards in the list: each one has a small profile.
64. Read "Before you go" and "About this line" on each trail. Press each source link.
65. On a real iPhone, open Metro Manila, zoom in, then open Rizal and a trail. Record a crash or a reload. Rizal loads `ground.js` (3072 x 3600) after the first view, and `trails.js` (4096 x 3364) when you open a trail or zoom in. Then put the browser in the background for a minute and come back: the map, the lines and the pictures are there.
66. Change to Metro Manila and to the Philippines, then back. The camera, the lines and the labels are correct each time.

## The gallery and the full screen view (second server)

First open `/kapuluan/samples/gallery-test.html` and press each "Test" button. All lines must say ok. Then do these by hand, because they need a finger or an eye. Uraro cookies and Bulalo have real extra photos. Balut has 12 photos that are samples, and its photo 2 does not load. Mount Ragang in Mountains has no photo.

39. On a phone, open Uraro cookies and swipe the photo at half height and at full height. The photo follows the finger. A swipe up or down moves the panel, not the photo.
40. Press a photo. It opens large. Swipe, tap two times to zoom, move the zoomed photo, spread two fingers, and pull down to close.
41. On a phone, use the Back button or the Back swipe with a large photo open. The photo closes and the page stays.
42. On a computer, press Full screen. The photo stays in view while the text scrolls. Press Back to see the list in full screen, and open a card.
43. Turn on VoiceOver or TalkBack. Each photo has its number and its caption.
44. Set the network to offline and go to a photo that did not load yet. The message says that you are offline. Set it to online. The photo loads.

## The hikes (first server)

67. Open `#akyat`. At 1280 x 800 the list is open on the right, with all hikes in the order of their rank. On a phone the drawer is at the bottom and says "List: Hikes". There are no errors in the console.
68. Type a name, a province and a region in the search box. The list and the markers change with each letter. The numbers of the ranks stay the same. Type a name with one wrong letter: the hike is there.
69. On a phone, press the search button on the map. The drawer goes up, the keyboard opens, and the search box is in view. The title moves up and the filters go away while you type, so that results show above the keyboard. No press goes to the wrong row.
70. Press each filter. The dialog opens at that filter. On a phone it comes from the bottom. Press "7" and "8" in the difficulty bars, then "Show". The list, the count and the colour key on the map agree.
71. Make a mix that no hike fits, for example difficulty 9 and 1 day. The page says which filter to remove, and one press removes it.
72. Move the filters row sideways with a finger, with the drawer at half height and at full height. The drawer does not move.
73. Open a hike in the middle of the list. The marker is in the part of the map that you can see. Press Back in the panel. The list is at the same place, and the focus is on the same row. Do it again with the Back button of the browser.
74. Read one open, one limited and one closed hike. The status box, the difficulty marks, the rules, the fees, the organizers and the sources show. Each small number opens its source in a new tab.
75. Copy the address of a hike, and of a list with filters. Open each one in a new tab. The same page opens.
76. Go offline and open a hike that you did not open before. The name and the facts show, and a message says why the rest is not there. Go online. The rest loads without a press.
77. Move the mouse over a row: its marker grows. Move the mouse over a marker: its row gets a colour.
78. Scroll the list with a finger at full height. The search box and the filters stay at the top. It is smooth.
79. Open a hike with a trail line, and press "See the trail on the Rizal map". The Rizal map opens with that trail.
80. Text size 200%, then keyboard only: Tab goes from the search box to the filters and the rows. Up and Down move between rows. Escape goes from a hike to the list, then to the map.
81. On a phone, open the hikes list and use "Sort". Choose "Easiest first" and "Hardest first": the order changes, and the address gets `sort=`. A search keeps its own order of hits.
82. Open the filter "Level", press "Beginner". 5 hikes show, all difficulty 1 to 3. Press the link "What the levels mean": the guide opens at the explanation, with the note that the levels are our own guide.
83. Open "Trip length". Day hike, Overnight and Multi-day add up with each other and join with Level and Difficulty. Copy the address and open it in a new tab: the same list shows.
