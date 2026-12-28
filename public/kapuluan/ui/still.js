/* The page starts with a still picture of the first map. When the address names a different one, take the picture of that map, or none. */
(function () {
'use strict';
const img = document.querySelector('#k-still'), other = /^#(metro-manila|kasaysayan)\b/.test(location.hash), known = /^#(philippines|lasa|bundok|katutubo|likha)?$/.test(location.hash);
if (other) for (const el of [img.previousElementSibling, img]) { const at = el === img ? 'src' : 'srcset'; el.setAttribute(at, el.getAttribute(at).replace('philippines', 'metro-manila')); }
else if (location.hash && !known) img.parentNode.remove();
img.onerror = () => img.parentNode.remove();
})();
