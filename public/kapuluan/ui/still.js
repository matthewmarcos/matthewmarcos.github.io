/* The page starts with a still picture of the first map. The picture has no address in the page. This script reads the link and gives it the picture of the map the link names, or none, so that a wrong picture is never fetched or shown. */
(function () {
'use strict';
const img = document.querySelector('#k-still'), source = img.previousElementSibling, h = location.hash;
const folder = !h || /^#(philippines|lasa|bundok|katutubo|likha)?$/.test(h) ? 'philippines' : /^#(metro-manila|kasaysayan)\b/.test(h) ? 'metro-manila' : '';
if (!folder) img.parentNode.remove();
else {
  img.onerror = () => img.parentNode.remove();
  source.srcset = `bases/${folder}/still-tall.webp`;
  img.src = `bases/${folder}/still-wide.webp`;
}
})();
