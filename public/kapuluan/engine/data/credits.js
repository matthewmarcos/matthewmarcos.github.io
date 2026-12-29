/* Every source and tool behind Kapuluan, in one list. The credit line on the map and credits.html both read it.
   `line` is the short form for the map. `bases` limits an entry to some base maps. `notice` is the text that the source asks for.
   Photos are not here: engine/data/photos.js holds the credit of each one. */
(function () {
'use strict';
const Kapuluan = window.Kapuluan = window.Kapuluan || {};
const OSM = { text: '\u00a9 OpenStreetMap contributors', url: 'https://www.openstreetmap.org/copyright' };
Kapuluan.CREDITS = [
  { title: 'Map data: the Philippines', items: [
    { name: 'Region boundaries', by: 'NAMRIA and PSA, through OCHA COD-AB', bases: ['philippines'], line: { text: 'NAMRIA / PSA' },
      url: 'https://github.com/faeldon/philippines-json-maps', license: 'CC BY 3.0 IGO', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/igo/',
      changes: 'Simplified for this map. The files come from philippines-json-maps, copyright (c) James Faeldon, MIT License.' },
    { name: 'Shapes of roads, bridges, dams and other works', by: OSM.text, line: OSM, url: OSM.url, license: 'Open Database License (ODbL) 1.0',
      licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/', notice: '\u00a9 OpenStreetMap contributors', changes: 'Simplified for this map.' },
    { name: 'Terrain and sea depth: Terrain Tiles', by: 'Mapzen, on AWS', bases: ['philippines'], line: { text: 'NOAA, USGS' }, url: 'https://registry.opendata.aws/terrain-tiles/',
      license: 'Open data, several sources', licenseUrl: 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md',
      notice: 'Global ETOPO1 terrain data: U.S. National Oceanic and Atmospheric Administration. Global GMTED2010 and SRTM terrain data: courtesy of the U.S. Geological Survey.',
      changes: 'Resampled. Heights are drawn 6 times higher than they are.' },
  ] },
  { title: 'Map data: Metro Manila', items: [
    { name: 'Satellite picture: Sentinel-2', by: 'European Union, Copernicus programme', bases: ['metro-manila'], line: { text: 'Contains modified Copernicus Sentinel data 2024-2026' },
      url: 'https://sentinels.copernicus.eu/web/sentinel/missions/sentinel-2', license: 'Free, full and open Copernicus Sentinel licence', licenseUrl: 'https://ads.atmosphere.copernicus.eu/licences/ec-sentinel',
      notice: 'Contains modified Copernicus Sentinel data 2024-2026',
      changes: 'Pictures from 12 dates are combined to remove clouds. Colours are adjusted. The files come from the Sentinel-2 COG archive of Element 84 on AWS.' },
    { name: 'Heights, rivers, lakes and coast: Copernicus DEM GLO-30', by: 'DLR e.V. and Airbus Defence and Space GmbH, for the European Union and ESA', bases: ['metro-manila'],
      line: { text: 'Copernicus DEM \u00a9 DLR, Airbus' },
      url: 'https://registry.opendata.aws/copernicus-dem/', license: 'Copernicus DEM licence for GLO-30', licenseUrl: 'https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf',
      notice: 'produced using Copernicus WorldDEM-30 \u00a9 DLR e.V. 2010-2014 and \u00a9 Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.',
      changes: 'Resampled from 30 m to 83 m. Tall buildings on flat ground are removed. Heights are drawn 2.5 times higher than they are.' },
  ] },
  { title: 'Map data: Rizal and its trails', items: [
    { name: 'Trail lines, names of stops and the outline of the province', by: OSM.text, bases: ['rizal'], url: OSM.url, license: 'Open Database License (ODbL) 1.0',
      licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/', notice: '\u00a9 OpenStreetMap contributors. Available under the Open Database License.',
      changes: 'Taken from the Overture Maps release of 2026-12-16 and joined into one line for each trail. The file landas/data/landas.js holds the result, under the same license.' },
    { name: 'Overture Maps', by: 'Overture Maps Foundation', bases: ['rizal'], url: 'https://overturemaps.org', license: 'ODbL for this data', licenseUrl: 'https://docs.overturemaps.org/attribution/', changes: 'Supplies the OpenStreetMap lines as open files on AWS.' },
    { name: 'Satellite picture: Sentinel-2', by: 'European Union, Copernicus programme', bases: ['rizal'], line: { text: 'Contains modified Copernicus Sentinel data 2024-2026' },
      url: 'https://sentinels.copernicus.eu/web/sentinel/missions/sentinel-2', license: 'Free, full and open Copernicus Sentinel licence', licenseUrl: 'https://ads.atmosphere.copernicus.eu/licences/ec-sentinel',
      notice: 'Contains modified Copernicus Sentinel data 2024-2026',
      changes: 'Pictures from 20 dates are combined to remove clouds and haze. Colours are adjusted and edges are made sharper. The files come from the Sentinel-2 COG archive of Element 84 on AWS.' },
    { name: 'Heights and lakes: Copernicus DEM GLO-30', by: 'DLR e.V. and Airbus Defence and Space GmbH, for the European Union and ESA', bases: ['rizal'],
      line: { text: 'Copernicus DEM \u00a9 DLR, Airbus' },
      url: 'https://registry.opendata.aws/copernicus-dem/', license: 'Copernicus DEM licence for GLO-30', licenseUrl: 'https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf',
      notice: 'produced using Copernicus WorldDEM-30 \u00a9 DLR e.V. 2010-2014 and \u00a9 Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.',
      changes: 'Resampled from 30 m to 34 m. Heights are drawn 1.7 times higher than they are. The length and climb of each trail come from the real heights.' },
  ] },
  { title: 'Map data: the islands', items: [
    { name: 'Satellite picture: Sentinel-2', by: 'European Union, Copernicus programme', bases: ['siargao', 'boracay', 'corregidor'], line: { text: 'Contains modified Copernicus Sentinel data 2024-2026' },
      url: 'https://sentinels.copernicus.eu/web/sentinel/missions/sentinel-2', license: 'Free, full and open Copernicus Sentinel licence', licenseUrl: 'https://ads.atmosphere.copernicus.eu/licences/ec-sentinel',
      notice: 'Contains modified Copernicus Sentinel data 2024-2026',
      changes: 'Pictures from up to 30 dates are combined to remove clouds and haze. Colours are adjusted and edges are made sharper. The open sea is made one even dark colour, and reefs and shallow water keep their own colour. The files come from the Sentinel-2 COG archive of Element 84 on AWS.' },
    { name: 'Heights and lakes: Copernicus DEM GLO-30', by: 'DLR e.V. and Airbus Defence and Space GmbH, for the European Union and ESA', bases: ['siargao', 'boracay', 'corregidor'],
      line: { text: 'Copernicus DEM \u00a9 DLR, Airbus' },
      url: 'https://registry.opendata.aws/copernicus-dem/', license: 'Copernicus DEM licence for GLO-30', licenseUrl: 'https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf',
      notice: 'produced using Copernicus WorldDEM-30 \u00a9 DLR e.V. 2010-2014 and \u00a9 Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.',
      changes: 'Resampled to about 17 to 30 m. Heights are drawn 3 to 3.5 times higher than they are.' },
  ] },
  { title: 'Software in the page', items: [
    { name: 'Three.js', by: '\u00a9 2010-2026 three.js authors', url: 'https://threejs.org', license: 'MIT License', licenseUrl: 'https://github.com/mrdoob/three.js/blob/dev/LICENSE', changes: 'Draws all 3D. Version 0.187.0, made into one file for this site.' },
    { name: 'GitHub Pages', by: 'GitHub', url: 'https://pages.github.com', changes: 'Hosts this site.' },
  ] },
  { title: 'Tools that made the data', items: [
    { name: 'Python, NumPy and SciPy', by: 'Their contributors', url: 'https://scipy.org', license: 'PSF and BSD 3-Clause licences', changes: 'Combine the satellite pictures and clean the heights.' },
    { name: 'Rasterio and GDAL', by: 'Mapbox, OSGeo and contributors', url: 'https://rasterio.readthedocs.io', license: 'BSD 3-Clause and MIT licences', changes: 'Read the satellite and height files.' },
    { name: 'Apache Arrow and NetworkX', by: 'Their contributors', url: 'https://arrow.apache.org', license: 'Apache License 2.0 and BSD 3-Clause licences', changes: 'Read the trail lines and join them.' },
    { name: 'Pillow', by: 'Jeffrey A. Clark and contributors', url: 'https://python-pillow.github.io', license: 'MIT-CMU licence', changes: 'Writes the picture files.' },
    { name: 'Claude Code', by: 'Anthropic', url: 'https://claude.com/claude-code', changes: 'Helped to write the code and the text.' },
  ] },
  { title: 'Text', items: [
    { name: 'Descriptions of places, dishes and peoples', by: 'Kapuluan', changes: 'Written for this map in its own words. The Sources list on each page shows where the facts come from.' },
  ] },
];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const link = (l) => (l.url ? `<a href="${l.url}" target="_blank" rel="noopener">${esc(l.text)}</a>` : esc(l.text));
Kapuluan.creditLine = (base) => 'Map: ' + Kapuluan.CREDITS.flatMap((g) => g.items).filter((i) => i.line && (!i.bases || i.bases.includes(base))).map((i) => link(i.line)).join(', ') + '.';
})();
