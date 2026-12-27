# Kapuluan interface: tests in a real browser

The logic has automatic tests. This list is for the things that only a real browser shows: layout, touch, focus rings and motion.

Start two servers:

```sh
PORT=37630 node dev/kapuluan/serve.mjs
PORT=37631 node dev/kapuluan/serve.mjs --samples
```

The second server adds invented overlays with the word SAMPLE in the name. Do each test at 360 x 740 and 390 x 844 with touch, and at 1280 x 800 with a mouse. Record: pass, or what you saw.

## The four maps (first server)

1. Open `/kapuluan/index.html`. The map shows. The button at the top left says Food, and "Lasa, Philippines". There are no errors in the console.
2. Open `#lasa`, `#bundok`, `#katutubo` and `#likha`. Each link opens its overlay.
3. In each overlay: click a place on the map, open a page, press Back, press Close. The selected place is in the part of the map that you can see, not below the panel.
4. In each overlay: search for a word from the hint in the search box. Press Enter. The page opens.
5. In Mountains and Engineering: press a filter two times. The markers hide, then show again.
6. Press the browser's Back button after two changes of overlay. It goes to the overlay before.

## The picker

7. Press the button at the top left. On a phone it comes up from the bottom. On a desktop it opens below the button.
8. Press Escape, press outside it, press the X. Each one closes it, and the button gets the focus.
9. Second server: the picker has a search box. Search for "mountain". One row stays. Scroll to the end of the list. The last row is fully visible.
10. If there are two base maps: change the base map. The picker stays open, and the map behind it changes. Then press a row below "On a different base map". The two change together.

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
