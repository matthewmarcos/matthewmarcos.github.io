// All content for Bundok (window.TOPIC and window.TOPIC_DATA). Schema:
//   TOPIC_DATA = [{ id, name, local, lon, lat, elev (metres, optional), region (region id), province,
//     category ("active"|"dormant"|"mountain"|"landform"), rank (1 = most important), hook, wiki (exact English Wikipedia title, optional),
//     frame (fly-to distance in km, optional), outline ([[lon,lat],...] optional, drawn on the terrain),
//     about (text), facts ([{label,value}]), why (text), visit ([text]), legends (text), sources ([{title,url}]),
//     placeholder (true while the entry is only a base-phase stand-in) }]
window.TOPIC = {
  title: "Bundok", subtitle: "a 3D map of the Philippines' mountains and volcanoes",
  mode: "points", itemNoun: "feature", itemNounPlural: "features",
  tags: [],
  categories: [
    { id: "active",   label: "Active volcano", plural: "Active volcanoes",       color: "#e8452c" },
    { id: "dormant",  label: "Dormant or inactive volcano", plural: "Dormant or inactive volcanoes", short: "Dormant volcano", color: "#f2a33a" },
    { id: "mountain", label: "Mountain", plural: "Mountains",             color: "#f7efd8" },
    { id: "landform", label: "Other landform", plural: "Other landforms",       color: "#4fb3a6" }
  ],
  sections: [
    { key: "about",   title: "About",                   type: "text" },
    { key: "facts",   title: "Height and range",        type: "facts" },
    { key: "why",     title: "Why it matters",          type: "text" },
    { key: "visit",   title: "Climbing or visiting",    type: "list" },
    { key: "legends", title: "Legends and local names", type: "text" }
  ]
};
window.TOPIC_DATA = [
 {
  "id": "mayon",
  "name": "Mayon Volcano",
  "lon": 123.686,
  "lat": 13.257,
  "elev": 2463,
  "region": "bicol",
  "province": "Albay",
  "category": "active",
  "rank": 1,
  "hook": "The near-perfect cone that is the symbol of Bicol.",
  "wiki": "Mayon",
  "about": "Mayon is an active stratovolcano in Albay with a near-perfect cone. It is protected as Mayon Volcano Natural Park.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,463 m"
   },
   {
    "label": "Province",
    "value": "Albay"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "It is among the most active volcanoes in the country. The 1814 eruption killed about 1,200 people in Cagsawa and nearby towns, and Cagsawa's belfry ruin still stands.",
  "visit": [
   "Viewpoints at Legazpi, Daraga and the Cagsawa Ruins give classic views.",
   "The permanent danger zone around the volcano is closed to the public."
  ],
  "legends": "Bicolano tradition says the volcano grew from the burial ground of the lovers Magayon and Panganoron. It is named for Daragang Magayon, 'Beautiful Lady', and Gugurang, the supreme god, chose it as home of the sacred fire of Ibalon.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Smithsonian Global Volcanism Program: Mayon",
    "url": "https://volcano.si.edu/"
   },
   {
    "title": "Wikipedia: Mayon",
    "url": "https://en.wikipedia.org/wiki/Mayon"
   }
  ]
 },
 {
  "id": "mount-apo",
  "name": "Mount Apo",
  "local": "Apo Sandawa",
  "lon": 125.271,
  "lat": 6.988,
  "elev": 2954,
  "region": "davao",
  "province": "Davao del Sur, Davao City, Cotabato",
  "category": "dormant",
  "rank": 1,
  "hook": "Highest peak in the Philippines, sacred to many Mindanao peoples.",
  "wiki": "Mount Apo",
  "frame": 160,
  "about": "Mount Apo is a volcano 2,954 m high, the highest peak in the Philippines. It stands where Davao del Sur, Davao City and Cotabato meet. Lake Venado, the highest lake in the country, lies on its slopes.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,954 m"
   },
   {
    "label": "Province",
    "value": "Davao del Sur, Cotabato"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Potentially active"
   }
  ],
  "why": "Mount Apo Natural Park covers about 54,975 hectares (RA 9237, 2004) and is a stronghold of the Philippine eagle, the national bird. The first recorded ascent was in October 1880, led by Joaquin Rajal.",
  "visit": [
   "The easiest route is the Kidapawan to Magpet trail in Cotabato, about 3 to 4 days round trip.",
   "Register with the DENR protected area office and the local government before climbing."
  ],
  "legends": "Apo means revered elder. The Manobo and Kalagan peoples know the mountain as Apo Sandawa and hold it sacred. Other peoples around it include the Bagobo, Ata and Kulaman groups.",
  "sources": [
   {
    "title": "Mount Apo, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Mount_Apo"
   },
   {
    "title": "PHIVOLCS Volcano Information",
    "url": "https://www.phivolcs.dost.gov.ph/"
   }
  ]
 },
 {
  "id": "pinatubo",
  "name": "Mount Pinatubo",
  "local": "Pinatubo",
  "lon": 120.35,
  "lat": 15.142,
  "elev": 1486,
  "region": "central-luzon",
  "province": "Zambales, Tarlac, Pampanga",
  "category": "active",
  "rank": 1,
  "hook": "Its 1991 eruption was among the largest of the 20th century.",
  "wiki": "Mount Pinatubo",
  "about": "Mount Pinatubo is a volcano on the border of Zambales, Tarlac and Pampanga. It erupted on June 15, 1991, and left a caldera now holding a crater lake.",
  "facts": [
   {
    "label": "Elevation",
    "value": "About 1,486 m (about 1,745 m before 1991)"
   },
   {
    "label": "Province",
    "value": "Zambales, Tarlac, Pampanga"
   },
   {
    "label": "Type",
    "value": "Stratovolcano with caldera"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "The 1991 eruption was a VEI 6 event, among the largest of the century, and cooled global temperatures for about two years. Accurate PHIVOLCS forecasting led to evacuations that saved many thousands of lives. The summit is now about 1,486 m, down from roughly 1,745 m before the eruption.",
  "visit": [
   "The usual trek starts at Capas, Tarlac, and crosses the lahar valley to the crater lake.",
   "Visits are arranged through the Capas tourism office and local guides.",
   "Dry season, November to May, is the safer window."
  ],
  "legends": "Aeta elders tell that the mountain is the home of Apo Namalyari, a deity of the Aeta, Sambal and Kapampangan peoples. Some tell that he caused the 1991 eruption.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Wikipedia: Mount Pinatubo",
    "url": "https://en.wikipedia.org/wiki/Mount_Pinatubo"
   },
   {
    "title": "Smithsonian Global Volcanism Program: Pinatubo",
    "url": "https://volcano.si.edu/"
   }
  ]
 },
 {
  "id": "mount-dulang-dulang",
  "name": "Mount Dulang-dulang",
  "lon": 124.921,
  "lat": 8.115,
  "elev": 2938,
  "region": "northern-mindanao",
  "province": "Bukidnon",
  "category": "mountain",
  "rank": 2,
  "hook": "Second highest peak in the Philippines, in the Kitanglad Range.",
  "wiki": "Mount Dulang-dulang",
  "frame": 140,
  "about": "Mount Dulang-dulang rises to about 2,938 m in the Kitanglad Range in Bukidnon. It is commonly ranked the second highest mountain in the country after Mount Apo. Some sources attach its height to Kitanglad by mistake.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,938 m"
   },
   {
    "label": "Province",
    "value": "Bukidnon"
   },
   {
    "label": "Range",
    "value": "Kitanglad Range"
   }
  ],
  "why": "It tops a range that is both a national protected area and ancestral land of Mindanao's upland peoples. Together with Kitanglad it forms the highest ground north of Apo.",
  "visit": [
   "Approached through Kitanglad Range Natural Park from Bukidnon.",
   "Park registration and community guidelines apply."
  ],
  "legends": "The surrounding range is ancestral land of the Higaonon, Talaandig and Bukidnon peoples. No separate legend for Dulang-dulang was found, so none is given.",
  "sources": [
   {
    "title": "Mount Dulang-dulang, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Mount_Dulang-dulang"
   },
   {
    "title": "List of mountains in the Philippines, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/List_of_mountains_in_the_Philippines"
   }
  ]
 },
 {
  "id": "pulag",
  "name": "Mount Pulag",
  "local": "Pulag (Kankanaey and Ibaloi name)",
  "lon": 120.884,
  "lat": 16.584,
  "elev": 2928,
  "region": "car",
  "province": "Benguet, Ifugao, Nueva Vizcaya",
  "category": "mountain",
  "rank": 2,
  "hook": "Highest peak in Luzon, famed for its sea of clouds.",
  "wiki": "Mount Pulag",
  "about": "Mount Pulag is the highest peak in Luzon. It is a national park with a grassy summit and mossy forest, and it was declared a protected landscape by law in 2022.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,928 m (some sources give 2,922 m)"
   },
   {
    "label": "Province",
    "value": "Benguet, Ifugao, Nueva Vizcaya"
   },
   {
    "label": "Type",
    "value": "Mountain, Cordillera Central"
   },
   {
    "label": "Protected area",
    "value": "Mount Pulag National Park"
   }
  ],
  "why": "The mountain is the heart of the Cordillera and a sacred place for the Ibaloi, Kankanaey and Kalanguya peoples who live around it. It is also one of the most visited climbs in the country because of sunrise above the clouds.",
  "visit": [
   "Four trails lead up: Ambangeg, Akiki and Tawangan from Benguet, and Ambaguio from Nueva Vizcaya. Ambangeg is the easiest.",
   "The mountain is managed by the DENR, and guides are arranged through the local park office.",
   "Cold season, roughly November to March, gives the clearest sunrise views."
  ],
  "legends": "The Ibaloi people regard Pulag as the sacred resting ground of their ancestors' souls. It is also said to be home to spirits called tinmongao.",
  "sources": [
   {
    "title": "Wikipedia: Mount Pulag",
    "url": "https://en.wikipedia.org/wiki/Mount_Pulag"
   },
   {
    "title": "DENR",
    "url": "https://www.denr.gov.ph/"
   }
  ]
 },
 {
  "id": "taal",
  "name": "Taal Volcano",
  "lon": 120.998,
  "lat": 14.01,
  "elev": 311,
  "region": "calabarzon",
  "province": "Batangas",
  "category": "active",
  "rank": 3,
  "hook": "Small volcano on an island in a lake that is in a bigger caldera.",
  "wiki": "Taal Volcano",
  "frame": 130,
  "about": "Taal Volcano is a volcano on an island inside Taal Lake, in Batangas. It sits in a large caldera and is one of the most active volcanoes in the country.",
  "facts": [
   {
    "label": "Elevation",
    "value": "About 311 m"
   },
   {
    "label": "Province",
    "value": "Batangas"
   },
   {
    "label": "Type",
    "value": "Caldera volcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "Taal has erupted many times, including in 1754, 1911 and January 2020. The 1911 eruption killed more than 1,000 people, with 1,335 given in one count, and the 2020 eruption caused evacuations around the lake. Its closeness to Metro Manila makes it closely watched.",
  "visit": [
   "Viewpoints at Tagaytay and Talisay overlook the lake and island.",
   "PHIVOLCS has declared Volcano Island a Permanent Danger Zone, and permanent settlement is prohibited."
  ],
  "legends": "No sourced legend is cited here.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Smithsonian Global Volcanism Program: Taal",
    "url": "https://volcano.si.edu/"
   },
   {
    "title": "Wikipedia: Taal Volcano",
    "url": "https://en.wikipedia.org/wiki/Taal_Volcano"
   }
  ]
 },
 {
  "id": "chocolate-hills",
  "name": "Chocolate Hills",
  "local": "",
  "lon": 124.167,
  "lat": 9.917,
  "region": "central-visayas",
  "province": "Bohol (Carmen, Sagbayan and nearby towns)",
  "category": "landform",
  "rank": 5,
  "hook": "More than a thousand grass-covered limestone domes that turn brown in the dry season.",
  "wiki": "Chocolate Hills",
  "frame": 160,
  "about": "The Chocolate Hills are a field of conical karst hills spread over more than 50 square kilometres in central Bohol. Counts range from at least 1,260 to about 1,776 hills. Most are 30 to 50 m tall and the largest is about 120 m.",
  "facts": [
   {
    "label": "Type",
    "value": "Conical karst limestone hills"
   },
   {
    "label": "Number of hills",
    "value": "At least 1,260"
   },
   {
    "label": "Typical height",
    "value": "30 to 50 m"
   },
   {
    "label": "Province",
    "value": "Bohol"
   }
  ],
  "why": "They were declared a National Geological Monument in 1988, and made a national park under Republic Act 11038 in 2018. The hills are marine limestone from the Late Pliocene to Early Pleistocene, shaped by dissolution and erosion after uplift.",
  "visit": [
   "The main viewpoint is the Chocolate Hills Complex in Carmen, about 55 km from Tagbilaran.",
   "A second viewpoint is Sagbayan Peak in Sagbayan.",
   "The hills are known for turning brown in the dry season."
  ],
  "legends": "One Boholano legend says the giant Arogo wept for Aloya, a human he loved, and his tears formed the hills. Other tellings describe two giants whose mud fight left the hills, or giant children whose mud cakes became hills.",
  "sources": [
   {
    "title": "Wikipedia: Chocolate Hills",
    "url": "https://en.wikipedia.org/wiki/Chocolate_Hills"
   },
   {
    "title": "UNESCO World Heritage Tentative List: Chocolate Hills Natural Monument",
    "url": "https://whc.unesco.org/en/tentativelists/5024"
   }
  ]
 },
 {
  "id": "cordillera-central",
  "name": "Cordillera Central",
  "lon": 120.95,
  "lat": 17.333,
  "region": "car",
  "province": "Benguet, Mountain Province, Ifugao, Kalinga, Abra, Apayao",
  "category": "landform",
  "rank": 5,
  "hook": "Luzon's great northern mountain range and home of the Igorot peoples.",
  "wiki": "Cordillera Central (Luzon)",
  "frame": 450,
  "about": "The Cordillera Central is the main mountain range of northern Luzon, about 320 km long. The Chico, Agno and Abra river systems start in it, with headwaters on Mount Data.",
  "facts": [
   {
    "label": "Type",
    "value": "Mountain range, about 320 km long"
   },
   {
    "label": "Provinces",
    "value": "Abra, Apayao, Benguet, Ifugao, Kalinga, Mountain Province and parts of neighbouring provinces"
   },
   {
    "label": "Highest peak",
    "value": "Mount Pulag, 2,928 m"
   }
  ],
  "why": "Its highest peak is Mount Pulag. Most of the range is the ancestral domain of the Itneg, Kankanaey, Ibaloi, Ifugao, Kalinga and Bontoc peoples, who are known together as Igorot. They stayed largely independent of Spanish rule.",
  "visit": [
   "Main access is through Baguio City and the Halsema Highway to Mountain Province.",
   "Visits to villages go through the municipal tourism offices and local councils."
  ],
  "legends": "Peoples of the range name themselves as Itneg, Kankanaey, Ibaloi, Ifugao, Kalinga and Bontoc. Igorot is the collective name for them.",
  "sources": [
   {
    "title": "Wikipedia: Cordillera Central (Luzon)",
    "url": "https://en.wikipedia.org/wiki/Cordillera_Central_(Luzon)"
   },
   {
    "title": "NAMRIA",
    "url": "https://www.namria.gov.ph/"
   }
  ]
 },
 {
  "id": "kanlaon",
  "name": "Kanlaon Volcano",
  "local": "Mt. Kanlaon, Canlaon",
  "lon": 123.132,
  "lat": 10.411,
  "elev": 2465,
  "region": "nir",
  "province": "Negros Occidental and Negros Oriental",
  "category": "active",
  "rank": 5,
  "hook": "Highest peak in the Visayas, an active volcano erupting again.",
  "wiki": "Kanlaon",
  "frame": 120,
  "about": "Kanlaon is an andesitic stratovolcano and the highest point on Negros and in the Visayas. It straddles Negros Occidental and Negros Oriental, inside Mount Kanlaon Natural Park.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,465 m (some sources give 2,435 m)"
   },
   {
    "label": "Province",
    "value": "Negros Occidental and Negros Oriental"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS status",
    "value": "Active. Alert Level 3 since 22 December 2026"
   }
  ],
  "why": "A 1996 eruption killed three climbers, and eruptions in June and December 2024 displaced tens of thousands of people, about 87,000 evacuated after the December event. It is among the most closely monitored volcanoes in the country. The park was established in 1934.",
  "visit": [
   "Status as of 29 December 2026: Alert Level 3 (magmatic unrest), raised on 22 December. PHIVOLCS advises everyone within 6 km of the summit crater to evacuate, and says Alert Level 4 is possible. Do not plan a climb.",
   "Guintubdan, the traditional start of the park trails in Canlaon City, lies on the volcano's slopes. When Alert Level 3 was last in force (December 2024 to July 2025), Guintubdan Spring and other nearby sites were closed. No reopening has been announced, so treat all trails as closed.",
   "Park access is run by the DENR protected area office and the Canlaon City LGU. Check their advisories and the PHIVOLCS bulletin before going anywhere near the mountain."
  ],
  "legends": "The name comes from Laon, a pre-colonial Visayan goddess of creation, agriculture and justice, so Kanlaon is read as the place of Laon. The Spanish chronicler Miguel de Loarca recorded her in 1582.",
  "sources": [
   {
    "title": "Daily Tribune: Kanlaon Volcano raised to Alert Level 3; evacuation urged within 6km zone (22 Dec 2026)",
    "url": "https://tribune.net.ph/2026/12/22/kanlaon-volcano-raised-to-alert-level-3-evacuation-urged-within-6km-zone"
   },
   {
    "title": "Manila Bulletin: Kanlaon's status may be raised to Alert Level 4 if unrest intensifies (28 Dec 2026)",
    "url": "https://mb.com.ph/2026/12/28/kanlaons-status-may-be-raised-to-alert-level-4-if-volcanic-unrest-intensifies-phivolcs"
   },
   {
    "title": "Panay News: Tourist activities near Kanlaon suspended following eruption (Dec 2024)",
    "url": "https://www.panaynews.net/tourist-activities-near-kanlaon-suspended-following-eruption/"
   },
   {
    "title": "PHIVOLCS: Kanlaon Volcano activity reports",
    "url": "https://www.phivolcs.dost.gov.ph/volcanic-activity-report-kanlaon-volcano-negros-island-04-june-2024/"
   },
   {
    "title": "Wikipedia: Kanlaon",
    "url": "https://en.wikipedia.org/wiki/Kanlaon"
   },
   {
    "title": "Smithsonian Global Volcanism Program: Kanlaon",
    "url": "https://volcano.si.edu/volcano.cfm?vn=272020"
   }
  ]
 },
 {
  "id": "banaue-rice-terraces",
  "name": "Banaue Rice Terraces",
  "local": "Ifugao rice terraces",
  "lon": 121.05,
  "lat": 16.9,
  "region": "car",
  "province": "Ifugao",
  "category": "landform",
  "rank": 8,
  "hook": "Hand-built mountain terraces of the Ifugao, cared for by farmers for generations.",
  "wiki": "Banaue Rice Terraces",
  "about": "The Banaue Rice Terraces cover the mountainsides around Banaue in Ifugao. They are among the best known of the Cordillera terraces.",
  "facts": [
   {
    "label": "Province",
    "value": "Ifugao"
   },
   {
    "label": "Type",
    "value": "Terraced mountainside"
   },
   {
    "label": "UNESCO",
    "value": "Five Ifugao clusters listed 1995, not Banaue itself"
   }
  ],
  "why": "Ifugao culture centres on rice and its agricultural rites, and Ifugao farmers have been the caretakers of the terraces. UNESCO lists five Ifugao clusters as the Rice Terraces of the Philippine Cordilleras (1995): Batad, Bangaan, Hungduan, Mayoyao Central and Nagacadan. The Banaue terraces themselves are not part of that listing.",
  "visit": [
   "Banaue town is reached by road, usually an overnight trip from Manila or Baguio.",
   "Terrace clusters such as Batad are reached on foot, with local guides arranged through the Banaue municipal tourism office."
  ],
  "legends": "The Ifugao Hudhud harvest chants are recognised by UNESCO as intangible heritage and are tied to the rice cycle.",
  "sources": [
   {
    "title": "UNESCO: Rice Terraces of the Philippine Cordilleras",
    "url": "https://whc.unesco.org/en/list/722"
   },
   {
    "title": "UNESCO: Hudhud Chants of the Ifugao",
    "url": "https://ich.unesco.org/en/RL/hudhud-chants-of-the-ifugao-00015"
   },
   {
    "title": "Wikipedia: Banaue Rice Terraces",
    "url": "https://en.wikipedia.org/wiki/Banaue_Rice_Terraces"
   }
  ]
 },
 {
  "id": "mount-kitanglad",
  "name": "Mount Kitanglad",
  "local": "Kitanglad (Higaonon, Talaandig, Bukidnon)",
  "lon": 124.913,
  "lat": 8.143,
  "elev": 2899,
  "region": "northern-mindanao",
  "province": "Bukidnon",
  "category": "mountain",
  "rank": 8,
  "hook": "Fourth highest peak in the country, heart of a sacred Bukidnon range.",
  "wiki": "Mount Kitanglad",
  "frame": 140,
  "about": "Mount Kitanglad is about 2,899 m high and sits between Malaybalay and Lantapan, Impasugong, Sumilao and Libona in Bukidnon. It is the core of Kitanglad Range Natural Park, a protected area and ASEAN Heritage Park. The park shelters more than 600 rare and endemic species, including the Philippine tarsier and nesting Philippine eagles.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,899 m"
   },
   {
    "label": "Province",
    "value": "Bukidnon"
   },
   {
    "label": "Protected area",
    "value": "Kitanglad Range Natural Park (RA 8978, 2000)"
   }
  ],
  "why": "The range is ancestral land of the Higaonon, Talaandig and Bukidnon peoples. It is one of the highest and most biodiverse mountain areas in Mindanao.",
  "visit": [
   "Common route starts at Intavas, La Fortuna, Impasugong, Bukidnon.",
   "Register with the park management office before climbing, as the park is protected and community rules apply."
  ],
  "legends": "In the Olaging oral tradition, a great flood left only mountain tips showing. The datu Agbibilin named the peak Kitanglad because it looked like tanglad (lemongrass). The Higaonon, Talaandig and Bukidnon peoples hold that a peace pact, the Tampuda ho Balagon, assigned the mountain to them.",
  "sources": [
   {
    "title": "Mount Kitanglad, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Mount_Kitanglad"
   },
   {
    "title": "Kitanglad Range Natural Park, DENR Biodiversity Management Bureau",
    "url": "https://bmb.gov.ph/"
   }
  ]
 },
 {
  "id": "hibok-hibok",
  "name": "Hibok-Hibok Volcano",
  "lon": 124.673,
  "lat": 9.203,
  "elev": 1332,
  "region": "northern-mindanao",
  "province": "Camiguin",
  "category": "active",
  "rank": 9,
  "hook": "Camiguin's deadly volcano, monitored since its 1948 to 1951 eruptions.",
  "wiki": "Mount Hibok-Hibok",
  "frame": 100,
  "about": "Hibok-Hibok is a stratovolcano and dome complex on Camiguin Island, 1,332 m high with a base about 10 km across. PHIVOLCS runs the Hibok-Hibok Volcano Observatory to monitor it. It is one of the country's active volcanoes.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,332 m"
   },
   {
    "label": "Province",
    "value": "Camiguin"
   },
   {
    "label": "Type",
    "value": "Stratovolcano and dome complex"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "An eruption series from 1948 to 1951 culminated on 4 December 1951 with hot avalanches and gas that destroyed about 19 km2, including parts of Mambajao. Death toll estimates differ by source. The island's population fell sharply afterward, largely through emigration.",
  "visit": [
   "A DENR permit from the Mambajao office is required.",
   "The summit takes about 3 to 5 hours, usually starting near Ardent Hot Springs in Mambajao.",
   "Views reach White Island and Bohol."
  ],
  "legends": "No community legend was verified for this mountain, so none is given.",
  "sources": [
   {
    "title": "Hibok-Hibok, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Hibok-Hibok"
   },
   {
    "title": "PHIVOLCS Volcano Information",
    "url": "https://www.phivolcs.dost.gov.ph/"
   }
  ]
 },
 {
  "id": "sierra-madre",
  "name": "Sierra Madre",
  "lon": 121.583,
  "lat": 16.05,
  "region": "cagayan",
  "province": "Cagayan, Isabela, Quirino, Aurora, Nueva Ecija, Bulacan, Rizal, Laguna, Quezon",
  "category": "landform",
  "rank": 9,
  "hook": "The longest mountain range in the Philippines, along Luzon's east coast.",
  "wiki": "Sierra Madre (Philippines)",
  "frame": 600,
  "about": "The Sierra Madre is the longest mountain range in the Philippines, about 540 km from north to south along eastern Luzon. It covers roughly 16,000 square kilometres.",
  "facts": [
   {
    "label": "Type",
    "value": "Mountain range, about 540 km long"
   },
   {
    "label": "Region",
    "value": "Eastern Luzon"
   },
   {
    "label": "Protected area",
    "value": "Northern Sierra Madre Natural Park"
   }
  ],
  "why": "It holds the largest protected area in the country, Northern Sierra Madre Natural Park in Isabela. The range is home to Dumagat-Remontado communities, who hold ancestral domain claims over parts of it. It also blocks many Pacific typhoons from reaching central Luzon.",
  "visit": [
   "Northern Sierra Madre Natural Park is managed by the DENR, and entry is arranged through its protected area office in Isabela."
  ],
  "legends": "Dumagat-Remontado communities live in the range and have ancestral domain claims there.",
  "sources": [
   {
    "title": "Wikipedia: Sierra Madre (Philippines)",
    "url": "https://en.wikipedia.org/wiki/Sierra_Madre_(Philippines)"
   },
   {
    "title": "DENR",
    "url": "https://www.denr.gov.ph/"
   }
  ]
 },
 {
  "id": "lake-lanao",
  "name": "Lake Lanao",
  "lon": 124.253,
  "lat": 7.88,
  "region": "barmm",
  "province": "Lanao del Sur",
  "category": "landform",
  "rank": 12,
  "hook": "Ancient lake and homeland of the Maranao, second largest in the country.",
  "wiki": "Lake Lanao",
  "frame": 250,
  "about": "Lake Lanao lies at about 700 m above sea level in Lanao del Sur and covers about 340 km2. It is the largest lake in Mindanao, the second largest in the country, and one of the world's ancient lakes. Mean depth is about 60 m.",
  "facts": [
   {
    "label": "Area",
    "value": "About 340 km2"
   },
   {
    "label": "Elevation",
    "value": "About 700 m"
   },
   {
    "label": "Province",
    "value": "Lanao del Sur"
   }
  ],
  "why": "The Maranao take their name from the lake, which means people of the lake. The Agus River drains it, and the Agus hydropower plants supply a large share of Mindanao's electricity. Most of the lake's endemic Barbodes fish are now considered extinct.",
  "visit": [
   "Marawi City sits on the northern shore.",
   "Check local government advice before travelling."
  ],
  "legends": "The Maranao identify with the lake as their homeland. No specific legend was verified.",
  "sources": [
   {
    "title": "Lake Lanao, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Lake_Lanao"
   },
   {
    "title": "National Power Corporation",
    "url": "https://www.napocor.gov.ph/"
   }
  ]
 },
 {
  "id": "banahaw",
  "name": "Mount Banahaw",
  "lon": 121.493,
  "lat": 14.068,
  "elev": 2170,
  "region": "calabarzon",
  "province": "Quezon, Laguna",
  "category": "active",
  "rank": 12,
  "hook": "Holy mountain of pilgrimage on the Quezon and Laguna border.",
  "wiki": "Mount Banahaw",
  "about": "Mount Banahaw is a volcano on the boundary of Quezon and Laguna. It is protected as the Mounts Banahaw-San Cristobal Protected Landscape.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,170 m"
   },
   {
    "label": "Province",
    "value": "Quezon, Laguna"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   },
   {
    "label": "Protected area",
    "value": "Mounts Banahaw-San Cristobal Protected Landscape"
   }
  ],
  "why": "It is on PHIVOLCS's active list, with no known historic eruption. For many religious groups it is a holy mountain, with springs called puestos regarded as holy water. Pilgrims climb especially in Holy Week.",
  "visit": [
   "DENR suspended hiking on the Dolores and Sariaya trails in 2004 and most sections have stayed closed, with some seasonal openings.",
   "Entry points and dates are set by the DENR and local governments."
  ],
  "legends": "Several religious communities see Banahaw as a holy mountain. Pilgrimage practices are theirs and visitors are asked to respect them.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Wikipedia: Mount Banahaw",
    "url": "https://en.wikipedia.org/wiki/Mount_Banahaw"
   }
  ]
 },
 {
  "id": "madja-as",
  "name": "Mt. Madja-as",
  "local": "Madia-as, Madyaas",
  "lon": 122.163,
  "lat": 11.389,
  "elev": 2117,
  "region": "western-visayas",
  "province": "Antique (Culasi), with trails from Aklan",
  "category": "mountain",
  "rank": 12,
  "hook": "Highest peak on Panay, wrapped in Visayan myth.",
  "wiki": "Mount Madja-as",
  "frame": 140,
  "about": "Mt. Madja-as is the highest mountain on Panay Island and the second highest in the Visayas, after Kanlaon. It rises in the Central Panay Mountain Range above Culasi, Antique.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,117 m"
   },
   {
    "label": "Province",
    "value": "Antique (Culasi)"
   },
   {
    "label": "Range",
    "value": "Central Panay Mountain Range"
   },
   {
    "label": "Rank",
    "value": "Highest on Panay"
   }
  ],
  "why": "The mountain anchors the Central Panay range, a key biodiversity area. Its name comes from the Kinaray-a word for high, and it is tied to some of the best known stories of Visayan mythology.",
  "visit": [
   "Easier routes start in Culasi, Antique, on the Flores and Alojipan trails.",
   "The Panipiason Trail from Madalag, Aklan, is the hardest route.",
   "The Flores route usually takes 2 to 3 days.",
   "Ask the Culasi LGU tourism office about local guides and registration."
  ],
  "legends": "Visayan myths place Sidapa, god of death and war, on the mountain, where he measures people's lives on a sacred tree. Bulalakaw (god of meteors), Kanlaon (supreme goddess) and Pandaki (god of second chances) are also linked to it. These stories are summarized from published accounts of Visayan mythology, not from a single community.",
  "sources": [
   {
    "title": "Wikipedia: Mount Madja-as",
    "url": "https://en.wikipedia.org/wiki/Mount_Madja-as"
   },
   {
    "title": "Key Biodiversity Areas: Central Panay mountains",
    "url": "https://www.keybiodiversityareas.org/site/factsheet/9761"
   }
  ]
 },
 {
  "id": "mount-ragang",
  "name": "Mount Ragang",
  "local": "Piapayungan, Blue Mountain",
  "lon": 124.508,
  "lat": 7.694,
  "elev": 2815,
  "region": "barmm",
  "province": "Lanao del Sur, Cotabato",
  "category": "active",
  "rank": 13,
  "hook": "Active volcano that last erupted in 1916 on the Lanao and Cotabato border.",
  "frame": 110,
  "about": "Mount Ragang is a volcano about 2,815 m high in Lanao del Sur, in the Bangsamoro and Soccsksargen regions. PHIVOLCS lists eight eruptions, the last in July 1916. Other sources give 2,894 m.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,815 m"
   },
   {
    "label": "Province",
    "value": "Lanao del Sur"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "It is among the highest peaks of western Mindanao and one of the few Philippine volcanoes with a 20th century eruption.",
  "visit": [
   "Access is from Lanao del Sur or Cotabato approaches.",
   "Coordinate with the local government and community leaders before travelling."
  ],
  "legends": "Local names include Piapayungan (also written Piagayungan) and Blue Mountain. No legend was verified, so none is given.",
  "sources": [
   {
    "title": "Mount Ragang, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Mount_Ragang"
   },
   {
    "title": "PHIVOLCS Volcano Information",
    "url": "https://www.phivolcs.dost.gov.ph/"
   }
  ]
 },
 {
  "id": "bulusan",
  "name": "Bulusan Volcano",
  "lon": 124.05,
  "lat": 12.77,
  "elev": 1565,
  "region": "bicol",
  "province": "Sorsogon",
  "category": "active",
  "rank": 14,
  "hook": "Active volcano at the southern tip of Luzon.",
  "wiki": "Mount Bulusan",
  "about": "Bulusan is an active stratovolcano in Sorsogon, at the tip of the Bicol Peninsula. It lies in Bulusan Volcano Natural Park.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,565 m"
   },
   {
    "label": "Province",
    "value": "Sorsogon"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "Its most recent eruptions were small steam-driven blasts, including one on April 29, 2025. The Bulusan Volcano Natural Park around it also holds Lake Bulusan and rich forest.",
  "visit": [
   "Lake Bulusan is reached from Bulusan town.",
   "The permanent danger zone is closed to visitors."
  ],
  "legends": "No sourced legend is cited here.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Smithsonian Global Volcanism Program: Bulusan",
    "url": "https://volcano.si.edu/"
   },
   {
    "title": "Wikipedia: Bulusan Volcano",
    "url": "https://en.wikipedia.org/wiki/Bulusan_Volcano"
   }
  ]
 },
 {
  "id": "mount-kalatungan",
  "name": "Mount Kalatungan",
  "local": "Apu (Manobo)",
  "lon": 124.803,
  "lat": 7.955,
  "elev": 2880,
  "region": "northern-mindanao",
  "province": "Bukidnon",
  "category": "dormant",
  "rank": 14,
  "hook": "Potentially active volcano and sacred forest of Bukidnon's Talaandig.",
  "wiki": "Mount Kalatungan",
  "frame": 120,
  "about": "Mount Kalatungan is a volcano about 2,880 m high in Maramag, Pangantucan, Talakag and Valencia, Bukidnon. PHIVOLCS lists it as potentially active. It has no known historical eruptions.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,880 m"
   },
   {
    "label": "Province",
    "value": "Bukidnon"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Potentially active"
   }
  ],
  "why": "Its ancestral domain includes the Talaandig. It was declared an Indigenous and Community Conserved Area on 8 February 2012 and is regarded as a sacred forest.",
  "visit": [
   "Entry needs permission from the council of elders (Ebmegurangen).",
   "Visitors must follow the community's rules and policies."
  ],
  "legends": "Manobo accounts call the summit Apu and say a spirit of the mountain lives there.",
  "sources": [
   {
    "title": "Mount Kalatungan, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Mount_Kalatungan"
   },
   {
    "title": "PHIVOLCS Volcano Information",
    "url": "https://www.phivolcs.dost.gov.ph/"
   }
  ]
 },
 {
  "id": "mount-hamiguitan",
  "name": "Mount Hamiguitan",
  "lon": 126.182,
  "lat": 6.74,
  "elev": 1620,
  "region": "davao",
  "province": "Davao Oriental",
  "category": "mountain",
  "rank": 15,
  "hook": "UNESCO World Heritage mountain with a pygmy forest.",
  "wiki": "Mount Hamiguitan",
  "frame": 110,
  "about": "Mount Hamiguitan is about 1,620 m high and spans Mati, San Isidro and Governor Generoso in Davao Oriental. The Mount Hamiguitan Range Wildlife Sanctuary covers about 6,834 hectares. Some sources give 1,633 m.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,620 m"
   },
   {
    "label": "Province",
    "value": "Davao Oriental"
   },
   {
    "label": "Protected area",
    "value": "Wildlife Sanctuary (RA 9303)"
   },
   {
    "label": "World Heritage",
    "value": "Inscribed 2014"
   }
  ],
  "why": "UNESCO inscribed it in 2014, the first World Heritage Site in Mindanao. About 2,000 hectares of old pygmy forest grow on ultramafic soil, home to many endemic and endangered species.",
  "visit": [
   "Access is through Davao Oriental, usually from Mati.",
   "The sanctuary is managed by DENR and local government. Arrange entry through their offices."
  ],
  "legends": "No community legend was verified, so none is given.",
  "sources": [
   {
    "title": "Mount Hamiguitan, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Mount_Hamiguitan"
   },
   {
    "title": "UNESCO World Heritage Centre, Mount Hamiguitan",
    "url": "https://whc.unesco.org/en/list/1403"
   }
  ]
 },
 {
  "id": "makiling",
  "name": "Mount Makiling",
  "lon": 121.2,
  "lat": 14.13,
  "elev": 1090,
  "region": "calabarzon",
  "province": "Laguna, Batangas",
  "category": "dormant",
  "rank": 15,
  "hook": "Forested volcano and home of the legend of Maria Makiling.",
  "wiki": "Mount Makiling",
  "about": "Mount Makiling is a forested volcano in Laguna and Batangas, overlooking Los Baños. Most of it is the Makiling Forest Reserve run by the University of the Philippines Los Baños.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,090 m"
   },
   {
    "label": "Province",
    "value": "Laguna, Batangas"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   }
  ],
  "why": "It is a centre of Philippine biodiversity and forestry research, managed by UP Los Baños since 1990 under Republic Act 6967. Its geothermal features include hot springs and mud springs, but no historic eruption is on record.",
  "visit": [
   "Trails start at the UPLB forest reserve and are subject to the reserve's rules.",
   "Registration is done at the reserve gate."
  ],
  "legends": "Tagalog tradition tells of Maria Makiling, a diwata who watches over the mountain and helps the people who depend on it. Some accounts say the mountain's outline resembles her reclining.",
  "sources": [
   {
    "title": "Wikipedia: Mount Makiling",
    "url": "https://en.wikipedia.org/wiki/Mount_Makiling"
   }
  ]
 },
 {
  "id": "liguasan-marsh",
  "name": "Liguasan Marsh",
  "lon": 124.617,
  "lat": 6.967,
  "region": "barmm",
  "province": "Maguindanao del Norte, Maguindanao del Sur, Cotabato, Sultan Kudarat",
  "category": "landform",
  "rank": 16,
  "hook": "Huge freshwater marsh of the Mindanao River basin.",
  "wiki": "Liguasan Marsh",
  "frame": 250,
  "about": "Liguasan Marsh covers about 2,200 km2 across four provinces. It absorbs floodwater from the Mindanao River basin. About 300 km2 is a game refuge and bird sanctuary.",
  "facts": [
   {
    "label": "Area",
    "value": "About 2,200 km2"
   },
   {
    "label": "Province",
    "value": "Maguindanao, Cotabato, Sultan Kudarat"
   }
  ],
  "why": "More than 112,000 Maguindanaon families depend on it for fishing in high water and farming in the dry season. It holds at least 92 bird species and Philippine crocodiles.",
  "visit": [
   "Reached by road from Cotabato City and nearby Maguindanao towns.",
   "Check local government advice before travelling."
  ],
  "legends": "No community legend was verified, so none is given.",
  "sources": [
   {
    "title": "Liguasan Marsh, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Liguasan_Marsh"
   },
   {
    "title": "Haribon Foundation",
    "url": "https://haribon.org.ph/"
   }
  ]
 },
 {
  "id": "mount-malindang",
  "name": "Mount Malindang",
  "lon": 123.637,
  "lat": 8.218,
  "elev": 2404,
  "region": "northern-mindanao",
  "province": "Misamis Occidental, Zamboanga del Norte, Zamboanga del Sur",
  "category": "dormant",
  "rank": 17,
  "hook": "Highest point of Misamis Occidental and an ASEAN Heritage Park.",
  "wiki": "Mount Malindang",
  "frame": 130,
  "about": "Mount Malindang is a complex stratovolcano about 2,404 m high, the highest point in Misamis Occidental. PHIVOLCS classifies it as inactive. Its last eruption is unofficially dated to 1819, possibly 1822.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,404 m"
   },
   {
    "label": "Province",
    "value": "Misamis Occidental"
   },
   {
    "label": "Type",
    "value": "Complex stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Inactive"
   }
  ],
  "why": "Mount Malindang Range Natural Park covers 53,262 hectares across three provinces and became an ASEAN Heritage Park in 2012. It shelters the Philippine eagle, tarsier and rufous hornbill, and the Subanon people live and farm on about 20,000 hectares of its land.",
  "visit": [
   "Trails start from Misamis Occidental towns such as Sapang Dalaga.",
   "Contact the park's PAMO office (DENR) for permits and guides."
  ],
  "legends": "The Subanon people are the main indigenous community of the mountain. No specific legend was verified, so none is given.",
  "sources": [
   {
    "title": "Mount Malindang, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Mount_Malindang"
   },
   {
    "title": "PHIVOLCS Volcano Information",
    "url": "https://www.phivolcs.dost.gov.ph/"
   }
  ]
 },
 {
  "id": "laguna-de-bay",
  "name": "Laguna de Bay",
  "lon": 121.25,
  "lat": 14.383,
  "region": "calabarzon",
  "province": "Laguna, Rizal, Metro Manila",
  "category": "landform",
  "rank": 18,
  "hook": "The largest lake in the Philippines, east of Manila.",
  "wiki": "Laguna de Bay",
  "frame": 350,
  "about": "Laguna de Bay is the largest lake in the Philippines, east of Metro Manila, with an area of about 911 km². Talim Island sits in the middle of it.",
  "facts": [
   {
    "label": "Type",
    "value": "Freshwater lake, about 911 km²"
   },
   {
    "label": "Provinces",
    "value": "Laguna, Rizal, Metro Manila"
   },
   {
    "label": "Outlet",
    "value": "Pasig River"
   }
  ],
  "why": "The lake supplies fish and water to millions and drains to Manila Bay through the Pasig River. The Laguna Lake Development Authority, created in 1966, oversees it.",
  "visit": [
   "Lakeside towns such as Los Baños, Laguna, and Binangonan, Rizal, have shorelines and ferry routes.",
   "Fishing and boating are regulated by the LLDA and local governments."
  ],
  "legends": "No sourced legend is cited here.",
  "sources": [
   {
    "title": "Laguna Lake Development Authority",
    "url": "https://llda.gov.ph/"
   },
   {
    "title": "Wikipedia: Laguna de Bay",
    "url": "https://en.wikipedia.org/wiki/Laguna_de_Bay"
   }
  ]
 },
 {
  "id": "mount-matutum",
  "name": "Mount Matutum",
  "lon": 125.108,
  "lat": 6.433,
  "elev": 2286,
  "region": "soccsksargen",
  "province": "South Cotabato",
  "category": "active",
  "rank": 19,
  "hook": "Active cone above Polomolok and General Santos.",
  "wiki": "Mount Matutum",
  "frame": 100,
  "about": "Mount Matutum is a stratovolcano 2,286 m high in South Cotabato, about 15 km north of Polomolok and 30 km north-northwest of General Santos. Volcanologists suspect a phreatic eruption on 7 March 1911, unconfirmed. Its slopes are mostly home to Blaan families.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,286 m"
   },
   {
    "label": "Province",
    "value": "South Cotabato"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "It is the dominant landmark of the Soccsksargen plain and watershed for nearby farmland.",
  "visit": [
   "Trails start in Polomolok, South Cotabato.",
   "Arrange permits through the local government and DENR."
  ],
  "legends": "No community legend was verified, so none is given.",
  "sources": [
   {
    "title": "Mount Matutum, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Mount_Matutum"
   },
   {
    "title": "PHIVOLCS Volcano Information",
    "url": "https://www.phivolcs.dost.gov.ph/"
   }
  ]
 },
 {
  "id": "halcon",
  "name": "Mount Halcon",
  "lon": 120.983,
  "lat": 13.25,
  "elev": 2616,
  "region": "mimaropa",
  "province": "Oriental Mindoro",
  "category": "mountain",
  "rank": 20,
  "hook": "Mindoro's highest peak and a hard multi-day climb.",
  "wiki": "Mount Halcon",
  "about": "Mount Halcon is the highest mountain on Mindoro. It is forested and often in cloud.",
  "facts": [
   {
    "label": "Elevation",
    "value": "About 2,616 m (reported values differ)"
   },
   {
    "label": "Province",
    "value": "Oriental Mindoro"
   },
   {
    "label": "Type",
    "value": "Mountain"
   }
  ],
  "why": "It is one of the toughest classic climbs in the country and a major watershed on Mindoro. Alangan Mangyan communities live around it. Reported elevations differ, from 2,586 m to 2,616 m, and no official survey has settled it.",
  "visit": [
   "The usual approach is through Baco, Oriental Mindoro.",
   "Climbs are arranged with the municipal tourism office and local guides. Expect several days."
  ],
  "legends": "Alangan Mangyan communities live on and around the mountain and know it as part of their land.",
  "sources": [
   {
    "title": "Wikipedia: Mount Halcon",
    "url": "https://en.wikipedia.org/wiki/Mount_Halcon"
   },
   {
    "title": "DENR",
    "url": "https://www.denr.gov.ph/"
   }
  ]
 },
 {
  "id": "manunggal",
  "name": "Mt. Manunggal",
  "local": "",
  "lon": 123.815,
  "lat": 10.453,
  "elev": 982,
  "region": "central-visayas",
  "province": "Cebu (Balamban)",
  "category": "mountain",
  "rank": 20,
  "hook": "Crash site of President Ramon Magsaysay's plane in 1957.",
  "wiki": "Mt. Manunggal",
  "frame": 90,
  "about": "Mt. Manunggal is the third highest peak in Cebu, in Barangay Magsaysay, Balamban. It lies inside the Central Cebu Protected Landscape.",
  "facts": [
   {
    "label": "Elevation",
    "value": "982 m"
   },
   {
    "label": "Province",
    "value": "Cebu"
   },
   {
    "label": "Protected area",
    "value": "Central Cebu Protected Landscape"
   }
  ],
  "why": "On 17 March 1957 the presidential plane crashed here, killing President Ramon Magsaysay and 24 others. The National Historical Commission of the Philippines declared the crash site a National Historical Landmark on 24 April 2012.",
  "visit": [
   "The campsite has a Magsaysay monument, an engine cylinder block from the plane and a chapel.",
   "A yearly Magsaysay Death Anniversary climb uses the trail from Tabunan, Cebu City.",
   "The steep climb from the river jump-off takes 2 to 7 hours."
  ],
  "legends": "",
  "sources": [
   {
    "title": "Wikipedia: Mount Manunggal",
    "url": "https://en.wikipedia.org/wiki/Mount_Manunggal"
   },
   {
    "title": "Wikipedia: Central Cebu Protected Landscape",
    "url": "https://en.wikipedia.org/wiki/Central_Cebu_Protected_Landscape"
   }
  ]
 },
 {
  "id": "talinis",
  "name": "Mt. Talinis",
  "local": "Cuernos de Negros (Horns of Negros)",
  "lon": 123.167,
  "lat": 9.25,
  "elev": 1862,
  "region": "nir",
  "province": "Negros Oriental",
  "category": "dormant",
  "rank": 20,
  "hook": "Crater lakes and fumaroles above Dumaguete.",
  "wiki": "Mount Talinis",
  "frame": 120,
  "about": "Talinis is the second highest mountain on Negros Island, after Kanlaon. It lies about 9 km southwest of Valencia and 20 km from Dumaguete, with fumaroles and a geothermal field.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,862 m"
   },
   {
    "label": "Province",
    "value": "Negros Oriental"
   },
   {
    "label": "Range",
    "value": "Negros Volcanic Belt"
   },
   {
    "label": "PHIVOLCS status",
    "value": "Potentially active"
   }
  ],
  "why": "The Cuernos de Negros range holds several crater lakes, including Balinsasayao, Danao, Kabalin-an, Yagumyum, Nailig and Mabilog. Parts of it are protected as Balinsasayao Twin Lakes Natural Park, established in 2000.",
  "visit": [
   "Nature trails start in Bidjao, Dauin, and Apolong, Valencia.",
   "Lake Nailig is the main campground, about 30 minutes from the summit.",
   "The Kaipohan sulfur vents lie along the Apolong trail."
  ],
  "legends": "The range is known as Cuernos de Negros, meaning Horns of Negros.",
  "sources": [
   {
    "title": "Wikipedia: Mount Talinis",
    "url": "https://en.wikipedia.org/wiki/Mount_Talinis"
   },
   {
    "title": "Wikipedia: Cuernos de Negros",
    "url": "https://en.wikipedia.org/wiki/Cuernos_de_Negros"
   }
  ]
 },
 {
  "id": "isarog",
  "name": "Mount Isarog",
  "lon": 123.373,
  "lat": 13.659,
  "elev": 2000,
  "region": "bicol",
  "province": "Camarines Sur",
  "category": "active",
  "rank": 21,
  "hook": "Forested volcano above Naga, home to rare wildlife and the Agta.",
  "wiki": "Mount Isarog",
  "about": "Mount Isarog is a volcano in Camarines Sur, near Naga City. It is protected as Mount Isarog Natural Park, proclaimed in 2002.",
  "facts": [
   {
    "label": "Elevation",
    "value": "About 2,000 m"
   },
   {
    "label": "Province",
    "value": "Camarines Sur"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   },
   {
    "label": "Protected area",
    "value": "Mount Isarog Natural Park"
   }
  ],
  "why": "PHIVOLCS lists it as active, with no historic eruption. Its forest holds species found nowhere else, including the Isarog shrew rat and the Isarog cloud frog. The Isarog Agta live around the volcano.",
  "visit": [
   "Trails start from towns such as Goa and Pili.",
   "Climbs are arranged through the protected area office."
  ],
  "legends": "The Isarog Agta, a group of Aeta people with their own language, live around the volcano. Their language is now critically endangered.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Wikipedia: Mount Isarog",
    "url": "https://en.wikipedia.org/wiki/Mount_Isarog"
   }
  ]
 },
 {
  "id": "agusan-marsh",
  "name": "Agusan Marsh",
  "lon": 125.867,
  "lat": 8.317,
  "region": "caraga",
  "province": "Agusan del Sur",
  "category": "landform",
  "rank": 22,
  "hook": "Ramsar wetland where Manobo families live in floating houses.",
  "frame": 200,
  "about": "Agusan Marsh is a large wetland in Agusan del Sur across six municipalities: Bunawan, La Paz, Loreto, Rosario, San Francisco and Talacogon. It was declared a Ramsar site on 12 November 1999. More than 200 bird species use it.",
  "facts": [
   {
    "label": "Province",
    "value": "Agusan del Sur"
   },
   {
    "label": "Ramsar site",
    "value": "No. 1009, 1999"
   },
   {
    "label": "Status",
    "value": "National park (RA 11038, 2018)"
   }
  ],
  "why": "Mostly Manobo families live here in bamboo and nipa houses on logs that rise and fall with the water. It also shelters crocodiles, turtles and many birds.",
  "visit": [
   "Access is through the marsh municipalities in Agusan del Sur.",
   "Contact the protected area office (DENR) or the local government for entry."
  ],
  "legends": "The Manobo people have lived in the marsh for generations, as described in the sources below. No specific legend was verified.",
  "sources": [
   {
    "title": "Agusan Marsh, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Agusan_Marsh"
   },
   {
    "title": "Ramsar Sites Information Service",
    "url": "https://rsis.ramsar.org/"
   }
  ]
 },
 {
  "id": "bud-dajo",
  "name": "Bud Dajo",
  "local": "Būd Dahu (Tausug)",
  "lon": 121.057,
  "lat": 6.013,
  "elev": 620,
  "region": "zamboanga",
  "province": "Sulu",
  "category": "dormant",
  "rank": 22,
  "hook": "Extinct cinder cone on Jolo and site of the 1906 Moro Crater Massacre.",
  "wiki": "Bud Dajo",
  "frame": 90,
  "about": "Bud Dajo is a basaltic cinder cone on Jolo Island, about 8 km southeast of Jolo town. It belongs to the Jolo Volcanic Group in the Zamboanga-Sulu volcanic arc. Its last eruption is unknown.",
  "facts": [
   {
    "label": "Elevation",
    "value": "620 m"
   },
   {
    "label": "Province",
    "value": "Sulu"
   },
   {
    "label": "Type",
    "value": "Extinct cinder cone"
   }
  ],
  "why": "On 6 March 1906, during the Moro Rebellion of the Philippine-American War, US forces attacked villagers sheltering in the crater. Accounts put the dead at more than 800, mostly civilians. The event is remembered as the Moro Crater Massacre.",
  "visit": [
   "Reached from Jolo town, Sulu.",
   "Check local government advice on access before planning a trip, as security conditions in Sulu vary by area."
  ],
  "legends": "The Tausug name is Būd Dahu. No widely documented origin legend was found, so none is given here.",
  "sources": [
   {
    "title": "Bud Dajo, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Bud_Dajo"
   },
   {
    "title": "Smithsonian GVP, Philippine volcano listings",
    "url": "https://volcano.si.edu/"
   }
  ]
 },
 {
  "id": "arayat",
  "name": "Mount Arayat",
  "lon": 120.742,
  "lat": 15.2,
  "elev": 1026,
  "region": "central-luzon",
  "province": "Pampanga",
  "category": "dormant",
  "rank": 22,
  "hook": "A lone volcanic cone rising from the Central Luzon plain.",
  "wiki": "Mount Arayat",
  "about": "Mount Arayat is an isolated volcano in Pampanga, rising out of the Central Luzon plain. It is protected as Mount Arayat National Park, declared in 1933.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,026 m"
   },
   {
    "label": "Province",
    "value": "Pampanga"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "Protected area",
    "value": "Mount Arayat National Park"
   }
  ],
  "why": "Seen from across the plain, it is the landmark of Pampanga. No historic eruption is on record, though weak steaming continues near the summit.",
  "visit": [
   "Trails start at the national park gate in Arayat town.",
   "Park entry and registration are handled by the DENR protected area office."
  ],
  "legends": "Kapampangan tradition holds that Aring Sinukuan, a solar deity of war and death, is tied to the mountain. The Spanish later recast the figure as Maria Sinukuan, and locals have long revered it.",
  "sources": [
   {
    "title": "Wikipedia: Mount Arayat",
    "url": "https://en.wikipedia.org/wiki/Mount_Arayat"
   },
   {
    "title": "Wikipedia: List of potentially active volcanoes in the Philippines",
    "url": "https://en.wikipedia.org/wiki/List_of_potentially_active_volcanoes_in_the_Philippines"
   }
  ]
 },
 {
  "id": "samar-island-natural-park",
  "name": "Samar Island Natural Park",
  "local": "",
  "lon": 125.211,
  "lat": 12.036,
  "region": "eastern-visayas",
  "province": "Samar, Northern Samar and Eastern Samar",
  "category": "landform",
  "rank": 22,
  "hook": "The largest protected area in the Philippines, with caves and a stone bridge.",
  "wiki": "Samar Island Natural Park",
  "frame": 400,
  "about": "The park covers about 333,300 hectares of core area, or 458,700 with its buffer, roughly a third of Samar island. It holds the largest stretch of old-growth forest in the country, with limestone karst around interior highlands.",
  "facts": [
   {
    "label": "Core area",
    "value": "333,300 hectares"
   },
   {
    "label": "Provinces",
    "value": "Samar, Northern Samar, Eastern Samar"
   },
   {
    "label": "Managed by",
    "value": "DENR"
   }
  ],
  "why": "It protects the headwaters of 25 watersheds and habitat of the Philippine eagle. The Langun-Gobingob cave system inside is considered the biggest cave in the Philippines. It was made a national park under Republic Act 11038 in 2018.",
  "visit": [
   "The former Sohoton Natural Bridge Park, now part of the park, has caves and a natural stone bridge.",
   "Entry is arranged through the DENR park office."
  ],
  "legends": "",
  "sources": [
   {
    "title": "Wikipedia: Samar Island Natural Park",
    "url": "https://en.wikipedia.org/wiki/Samar_Island_Natural_Park"
   },
   {
    "title": "Wikipedia: Sohoton Natural Bridge",
    "url": "https://en.wikipedia.org/wiki/Sohoton_Natural_Bridge_National_Park"
   }
  ]
 },
 {
  "id": "guiting-guiting",
  "name": "Mount Guiting-Guiting",
  "lon": 122.568,
  "lat": 12.414,
  "elev": 2058,
  "region": "mimaropa",
  "province": "Romblon",
  "category": "mountain",
  "rank": 24,
  "hook": "Jagged peak of Sibuyan Island, often called the Galapagos of Asia.",
  "wiki": "Mount Guiting-Guiting",
  "about": "Mount Guiting-Guiting is the highest point on Sibuyan Island in Romblon. It is protected as Mount Guiting-Guiting Natural Park, established in 1996.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,058 m"
   },
   {
    "label": "Province",
    "value": "Romblon"
   },
   {
    "label": "Type",
    "value": "Mountain"
   },
   {
    "label": "Protected area",
    "value": "Mount Guiting-Guiting Natural Park"
   }
  ],
  "why": "Sibuyan's endemism has been compared with the Galapagos, and about 54 of its roughly 700 vascular plant species are endemic. The knife-edge summit is considered one of the hardest climbs in the country.",
  "visit": [
   "Two trails exist: Tampayan from the north and Olango from the south.",
   "Permits and guides are obtained from the DENR office in Magdiwang."
  ],
  "legends": "No specific legend is cited here.",
  "sources": [
   {
    "title": "Wikipedia: Mount Guiting-Guiting",
    "url": "https://en.wikipedia.org/wiki/Mount_Guiting-Guiting"
   },
   {
    "title": "DENR",
    "url": "https://www.denr.gov.ph/"
   }
  ]
 },
 {
  "id": "mount-parker",
  "name": "Mount Parker",
  "lon": 124.892,
  "lat": 6.113,
  "elev": 1824,
  "region": "soccsksargen",
  "province": "South Cotabato",
  "category": "active",
  "rank": 24,
  "hook": "Volcano with a caldera lake, sacred to the T'boli.",
  "wiki": "Mount Melibengoy",
  "frame": 100,
  "about": "Mount Parker is a volcano in South Cotabato, about 30 km west of General Santos. It last erupted on 4 January 1641, forming the crater lake Lake Maughan (Lake Holon) inside a 2.9 km caldera. Global Volcanism Program gives 1,824 m, while PHIVOLCS cites 1,784 m.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,824 m (GVP)"
   },
   {
    "label": "Province",
    "value": "South Cotabato"
   },
   {
    "label": "Type",
    "value": "Stratovolcano with caldera"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "It is one of the T'boli people's sacred places and the setting of Lake Maughan, among the best known crater lakes in Mindanao.",
  "visit": [
   "Access is through South Cotabato.",
   "Check with the local government and DENR office for permits."
  ],
  "legends": "The T'boli people regard the volcano as one of their sacred places.",
  "sources": [
   {
    "title": "Mount Parker (Philippines), Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Mount_Parker_(Philippines)"
   },
   {
    "title": "PHIVOLCS Volcano Information",
    "url": "https://www.phivolcs.dost.gov.ph/"
   }
  ]
 },
 {
  "id": "biliran",
  "name": "Biliran Volcano",
  "local": "Mt. Biliran",
  "lon": 124.535,
  "lat": 11.65,
  "elev": 1340,
  "region": "eastern-visayas",
  "province": "Biliran",
  "category": "active",
  "rank": 25,
  "hook": "The volcano that built Biliran Island, with hot springs on its slopes.",
  "wiki": "Biliran (volcano)",
  "frame": 90,
  "about": "Biliran is a solfataric volcano that forms most of Biliran Island. Its rock is hornblende andesite.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,340 m"
   },
   {
    "label": "Province",
    "value": "Biliran"
   },
   {
    "label": "Type",
    "value": "Complex volcano"
   },
   {
    "label": "PHIVOLCS status",
    "value": "Active. Last recorded eruption 26 September 1939"
   }
  ],
  "why": "Its one recorded historical eruption was a debris avalanche in 1939 that dropped ash on Caibiran and nearby areas. It was briefly monitored in 1954.",
  "visit": [
   "Hot springs on the volcano include Libtong, Panamao, Anas and Kalambis.",
   "Local access is through the Biliran provincial and municipal tourism offices."
  ],
  "legends": "",
  "sources": [
   {
    "title": "Wikipedia: Biliran (volcano)",
    "url": "https://en.wikipedia.org/wiki/Biliran_(volcano)"
   },
   {
    "title": "UP Resilience Institute: Biliran active volcano profile",
    "url": "https://resilience.up.edu.ph/philippine-active-volcano-profiles/biliran-philippine-active-volcano-profile/"
   }
  ]
 },
 {
  "id": "iraya",
  "name": "Mount Iraya",
  "lon": 122.012,
  "lat": 20.466,
  "elev": 1009,
  "region": "cagayan",
  "province": "Batanes",
  "category": "active",
  "rank": 25,
  "hook": "Active volcano rising above Basco, the capital of Batanes.",
  "wiki": "Mount Iraya",
  "about": "Mount Iraya is a stratovolcano on Batan Island in the far north of the country, near Basco.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,009 m"
   },
   {
    "label": "Province",
    "value": "Batanes"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "It is the main peak of Batanes and still on PHIVOLCS's active list, though its last recorded eruption was in 1454. The Basco Seismological Station monitors it.",
  "visit": [
   "Reached by flight to Basco. The hike starts from Basco and takes most of a day.",
   "Guides are arranged through the Basco municipal tourism office."
  ],
  "legends": "The Ivatan people of Batan Island live in its shadow. No specific legend is cited here.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Wikipedia: Mount Iraya",
    "url": "https://en.wikipedia.org/wiki/Mount_Iraya"
   }
  ]
 },
 {
  "id": "mandalagan",
  "name": "Mt. Mandalagan",
  "local": "Nahigda nga Babayi (Lying Woman)",
  "lon": 123.25,
  "lat": 10.65,
  "elev": 1885,
  "region": "nir",
  "province": "Negros Occidental",
  "category": "dormant",
  "rank": 25,
  "hook": "Broad volcano range of northern Negros with a crater lake camp.",
  "wiki": "Mt. Mandalagan",
  "frame": 140,
  "about": "Mandalagan is a large complex volcano in northern Negros, about 26 km across at its base. It has seven volcanic centres and at least five craters or calderas, some up to 2 km wide.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,885 m"
   },
   {
    "label": "Province",
    "value": "Negros Occidental"
   },
   {
    "label": "Type",
    "value": "Complex stratovolcano"
   },
   {
    "label": "PHIVOLCS status",
    "value": "Potentially active"
   }
  ],
  "why": "It is the centrepiece of Northern Negros Natural Park. It still has a solfataric area that releases a hot plume, which is why it is not considered extinct.",
  "visit": [
   "Hikers camp at the central crater, known as Tinagong Dagat.",
   "The mountain is inside Northern Negros Natural Park, managed by the DENR."
  ],
  "legends": "Locally the mountain is called Nahigda nga Babayi, the Lying Woman.",
  "sources": [
   {
    "title": "Wikipedia: Mount Mandalagan",
    "url": "https://en.wikipedia.org/wiki/Mount_Mandalagan"
   },
   {
    "title": "Wikipedia: Active volcanoes in the Philippines",
    "url": "https://en.wikipedia.org/wiki/Active_volcanoes_in_the_Philippines"
   }
  ]
 },
 {
  "id": "nangtud",
  "name": "Mt. Nangtud",
  "local": "",
  "lon": 122.207,
  "lat": 11.268,
  "elev": 2074,
  "region": "western-visayas",
  "province": "Capiz (Jamindan) and Antique (Barbaza)",
  "category": "mountain",
  "rank": 25,
  "hook": "Second highest on Panay, known for sea of clouds and a knife-edge ridge.",
  "frame": 120,
  "about": "Mt. Nangtud is the second highest peak on Panay and the third highest in the Visayas. It sits on the Capiz and Antique border, with mossy forest near the top.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,074 m"
   },
   {
    "label": "Province",
    "value": "Capiz and Antique"
   },
   {
    "label": "Range",
    "value": "Central Panay Mountain Range"
   }
  ],
  "why": "It is a source of the Paliwan, Kigas and Bucayan rivers. The first recorded ascent was in 1977, on an expedition organized by Governor Evelio B. Javier.",
  "visit": [
   "The Lombuyan Trail in Barbaza, Antique, is the only established route.",
   "The Knife Edge Trail is the best known stretch.",
   "The climb is rated hard, about 8 out of 9 on published trail ratings."
  ],
  "legends": "",
  "sources": [
   {
    "title": "Wikipedia: Mount Nangtud",
    "url": "https://en.wikipedia.org/wiki/Mount_Nangtud"
   },
   {
    "title": "Key Biodiversity Areas: Central Panay mountains",
    "url": "https://www.keybiodiversityareas.org/site/factsheet/9761"
   }
  ]
 },
 {
  "id": "mantalingahan",
  "name": "Mount Mantalingajan",
  "lon": 117.67,
  "lat": 8.818,
  "elev": 2086,
  "region": "mimaropa",
  "province": "Palawan",
  "category": "mountain",
  "rank": 26,
  "hook": "Highest mountain of Palawan, in the south of the island.",
  "wiki": "Mount Mantalingajan",
  "about": "Mount Mantalingajan, also spelled Mantalingahan, is the highest peak on Palawan. It anchors the Mount Mantalingahan Protected Landscape, proclaimed in 2009 and covering about 120,457 hectares.",
  "facts": [
   {
    "label": "Elevation",
    "value": "2,086 m"
   },
   {
    "label": "Province",
    "value": "Palawan"
   },
   {
    "label": "Type",
    "value": "Mountain"
   },
   {
    "label": "Protected area",
    "value": "Mount Mantalingahan Protected Landscape"
   }
  ],
  "why": "The protected landscape is a major watershed and a tentative UNESCO World Heritage site. The mountain is home to the Indigenous Palawan people, and hikers on the usual trail may meet the Tau't Bato.",
  "visit": [
   "The usual climbing route starts at Barangay Ransang in Rizal, Palawan.",
   "Climbs need permission from the protected area management and local guides."
  ],
  "legends": "The Palawan people live on the mountain and the Tau't Bato live along its trail. No specific legend is cited here.",
  "sources": [
   {
    "title": "Wikipedia: Mount Mantalingajan",
    "url": "https://en.wikipedia.org/wiki/Mount_Mantalingajan"
   },
   {
    "title": "DENR",
    "url": "https://www.denr.gov.ph/"
   }
  ]
 },
 {
  "id": "lake-mainit",
  "name": "Lake Mainit",
  "lon": 125.523,
  "lat": 9.433,
  "region": "caraga",
  "province": "Surigao del Norte, Agusan del Norte",
  "category": "landform",
  "rank": 28,
  "hook": "The country's deepest lake, a tectonic basin in Caraga.",
  "wiki": "Lake Mainit",
  "frame": 180,
  "about": "Lake Mainit covers about 170.6 km2 between Surigao del Norte and Agusan del Norte. It is described as the fourth largest lake in the Philippines and the deepest, at about 223 m. The Calinawan River carries its water to Butuan Bay.",
  "facts": [
   {
    "label": "Area",
    "value": "170.6 km2"
   },
   {
    "label": "Max depth",
    "value": "223 m"
   },
   {
    "label": "Province",
    "value": "Surigao del Norte, Agusan del Norte"
   }
  ],
  "why": "The lake is the reservoir of the Mainit-Tubay river basin and a main source of fish such as tank goby and striped snakehead for nearby towns.",
  "visit": [
   "Reached by road from the lakeside towns in Surigao del Norte and Agusan del Norte.",
   "Check local government advice for current access."
  ],
  "legends": "No community legend was verified, so none is given.",
  "sources": [
   {
    "title": "Lake Mainit, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Lake_Mainit"
   },
   {
    "title": "DENR Caraga Region",
    "url": "https://caraga.denr.gov.ph/"
   }
  ]
 },
 {
  "id": "underground-river",
  "name": "Puerto Princesa Underground River",
  "lon": 118.917,
  "lat": 10.167,
  "region": "mimaropa",
  "province": "Palawan",
  "category": "landform",
  "rank": 28,
  "hook": "A subterranean river that runs into the sea, a UNESCO World Heritage site.",
  "wiki": "Puerto Princesa Subterranean River National Park",
  "frame": 150,
  "about": "The Puerto Princesa Underground River is an 8.2 km underground section of the Cabayugan River, flowing through a cave system under the St. Paul Mountain Range to the sea. Up to 4.3 km of it can be travelled.",
  "facts": [
   {
    "label": "Province",
    "value": "Palawan"
   },
   {
    "label": "Type",
    "value": "Karst river cave"
   },
   {
    "label": "UNESCO listing",
    "value": "1999"
   }
  ],
  "why": "UNESCO listed the park in 1999, and it was confirmed one of the New7Wonders of Nature in January 2012. The cave system is at least 32 km long.",
  "visit": [
   "The park is reached by road and boat from Puerto Princesa.",
   "Entry to the river is by permit through the City Government of Puerto Princesa."
  ],
  "legends": "No sourced legend is cited here.",
  "sources": [
   {
    "title": "UNESCO: Puerto Princesa Subterranean River National Park",
    "url": "https://whc.unesco.org/en/list/652"
   },
   {
    "title": "Wikipedia: Puerto Princesa Subterranean River National Park",
    "url": "https://en.wikipedia.org/wiki/Puerto_Princesa_Subterranean_River_National_Park"
   }
  ]
 },
 {
  "id": "mariveles",
  "name": "Mount Mariveles",
  "lon": 120.464,
  "lat": 14.524,
  "elev": 1388,
  "region": "central-luzon",
  "province": "Bataan",
  "category": "dormant",
  "rank": 30,
  "hook": "Southern peak of the Bataan peninsula, near where the Death March began.",
  "wiki": "Mount Mariveles",
  "about": "Mount Mariveles is a volcano at the southern end of the Bataan peninsula, with hot springs and forested slopes.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,388 m"
   },
   {
    "label": "Province",
    "value": "Bataan"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Potentially active"
   }
  ],
  "why": "PHIVOLCS lists it as potentially active. The town of Mariveles at its foot was the starting point of the 1942 Bataan Death March.",
  "visit": [
   "Trails start from the town of Mariveles.",
   "Climbs are arranged through the Bataan Natural Park office with local guides."
  ],
  "legends": "No specific legend is cited here.",
  "sources": [
   {
    "title": "Wikipedia: Mount Mariveles",
    "url": "https://en.wikipedia.org/wiki/Mount_Mariveles"
   },
   {
    "title": "Wikipedia: List of potentially active volcanoes in the Philippines",
    "url": "https://en.wikipedia.org/wiki/List_of_potentially_active_volcanoes_in_the_Philippines"
   },
   {
    "title": "National Historical Commission of the Philippines",
    "url": "https://nhcp.gov.ph/"
   }
  ]
 },
 {
  "id": "samat",
  "name": "Mount Samat",
  "lon": 120.508,
  "lat": 14.604,
  "elev": 560,
  "region": "central-luzon",
  "province": "Bataan",
  "category": "mountain",
  "rank": 32,
  "hook": "Site of the Dambana ng Kagitingan, a Second World War memorial.",
  "wiki": "Mount Samat",
  "about": "Mount Samat is a parasitic cone of Mount Mariveles in Pilar, Bataan. The Mount Samat National Shrine sits near the summit.",
  "facts": [
   {
    "label": "Elevation",
    "value": "560 m"
   },
   {
    "label": "Province",
    "value": "Bataan"
   },
   {
    "label": "Type",
    "value": "Parasitic cone and war memorial"
   }
  ],
  "why": "The shrine honors the Filipino and American soldiers who fought in the Battle of Bataan in 1942. Its cross stands near the crater rim and can be seen across the peninsula.",
  "visit": [
   "Reached by road from Pilar, Bataan.",
   "The shrine and its museum are run by the national government. A viewing deck sits at the cross."
  ],
  "legends": "The shrine honors the Filipino and American soldiers who fought and died in the Battle of Bataan.",
  "sources": [
   {
    "title": "Wikipedia: Mount Samat",
    "url": "https://en.wikipedia.org/wiki/Mount_Samat"
   },
   {
    "title": "National Historical Commission of the Philippines",
    "url": "https://nhcp.gov.ph/"
   }
  ]
 },
 {
  "id": "bud-bongao",
  "name": "Bud Bongao",
  "local": "Bongao Peak",
  "lon": 119.748,
  "lat": 5.019,
  "region": "barmm",
  "province": "Tawi-Tawi",
  "category": "mountain",
  "rank": 33,
  "hook": "Sacred peak of Tawi-Tawi with a 3,608-step trail.",
  "wiki": "Mount Bongao",
  "frame": 90,
  "about": "Bud Bongao is the mountain of Bongao Island in Tawi-Tawi. It lies within the Bongao Peak Eco-Tourism Park, opened on 3 July 2017. A 3,608-step cobblestone trail from Barangay Pasiagan ends at a view deck on Tambisan Peak, 317 m above sea level.",
  "facts": [
   {
    "label": "Province",
    "value": "Tawi-Tawi"
   },
   {
    "label": "View deck",
    "value": "317 m"
   },
   {
    "label": "Park",
    "value": "Bongao Peak Eco-Tourism Park"
   }
  ],
  "why": "The mountain is considered sacred and was sacred before Islam arrived. It holds spiritual importance for the Sama Dilaut. Two Islamic preachers, followers of Karim ul-Makhdum, are believed to be buried under the Tampat Rocks.",
  "visit": [
   "Trail starts at Barangay Pasiagan, Bongao.",
   "Wear closed shoes and keep to the marked path."
  ],
  "legends": "Tradition says two preachers who were followers of Karim ul-Makhdum are buried under the Tampat Rocks.",
  "sources": [
   {
    "title": "Bud Bongao, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Bud_Bongao"
   },
   {
    "title": "Tawi-Tawi provincial tourism office",
    "url": "https://tawi-tawi.gov.ph/"
   }
  ]
 },
 {
  "id": "cabalian",
  "name": "Cabalian Volcano",
  "local": "",
  "lon": 125.216,
  "lat": 10.28,
  "elev": 945,
  "region": "eastern-visayas",
  "province": "Southern Leyte",
  "category": "active",
  "rank": 35,
  "hook": "A fuming volcano in Southern Leyte with a crater lake and hot springs.",
  "wiki": "Cabalian Volcano",
  "frame": 90,
  "about": "Cabalian is an andesitic stratovolcano with a base about 8.5 km across. Its summit crater holds Cabalian Lake, also called Lake Danao, about 500 m wide.",
  "facts": [
   {
    "label": "Elevation",
    "value": "945 m"
   },
   {
    "label": "Province",
    "value": "Southern Leyte"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS status",
    "value": "Active, with solfataric activity. Last eruption about 1820"
   }
  ],
  "why": "Radiocarbon dating of a pyroclastic flow deposit puts the last eruption at about 1820, plus or minus 30 years. Hot springs on its flanks include Mainit Hot Spring in Anahawan, at about 63 to 64 degrees C.",
  "visit": [
   "Mainit Hot Spring is in Anahawan, Southern Leyte.",
   "Do not confuse Cabalian Lake with the other Lake Danao near Ormoc City."
  ],
  "legends": "",
  "sources": [
   {
    "title": "Wikipedia: Cabalian Volcano",
    "url": "https://en.wikipedia.org/wiki/Cabalian_Volcano"
   },
   {
    "title": "UP Resilience Institute: Cabalian active volcano profile",
    "url": "https://resilience.up.edu.ph/philippine-active-volcano-profiles/cabalian-philippine-active-volcano-profile/"
   }
  ]
 },
 {
  "id": "mahagnao",
  "name": "Mahagnao Volcano",
  "local": "Mahagnaw, Burauen",
  "lon": 124.859,
  "lat": 10.874,
  "elev": 860,
  "region": "eastern-visayas",
  "province": "Leyte (Burauen)",
  "category": "dormant",
  "rank": 35,
  "hook": "A natural park with twin crater lakes, mudpots and hot springs.",
  "wiki": "Mahagnao Volcano",
  "frame": 90,
  "about": "Mahagnao lies mainly in Burauen, Leyte. It has two crater lakes on its south flank, Danao and Malagsom, plus fumaroles, mudpots and hot springs.",
  "facts": [
   {
    "label": "Elevation",
    "value": "860 m"
   },
   {
    "label": "Province",
    "value": "Leyte"
   },
   {
    "label": "Protected area",
    "value": "Mahagnao Volcano Natural Park"
   },
   {
    "label": "PHIVOLCS status",
    "value": "Listed as inactive, though its thermal features are active"
   }
  ],
  "why": "It was made Mahagnao Volcano National Park in 1937 and renamed a natural park under NIPAS in 1998. Malagsom has green, acidic water and is a sanctuary for wild ducks. A phreatic eruption in 1895 is reported but disputed.",
  "visit": [
   "The park is in Burauen, managed by the DENR.",
   "Visit the lakes with a local guide from the park office."
  ],
  "legends": "",
  "sources": [
   {
    "title": "Wikipedia: Mahagnao Volcano",
    "url": "https://en.wikipedia.org/wiki/Mahagnao_Volcano"
   },
   {
    "title": "Smithsonian Global Volcanism Program: Mahagnao",
    "url": "https://volcano.si.edu/volcano.cfm?vn=272070"
   }
  ]
 },
 {
  "id": "cagua",
  "name": "Mount Cagua",
  "lon": 122.123,
  "lat": 18.222,
  "elev": 1160,
  "region": "cagayan",
  "province": "Cagayan",
  "category": "active",
  "rank": 35,
  "hook": "Big stratovolcano near Gonzaga on the northeast coast of Cagayan.",
  "wiki": "Cagua Volcano",
  "about": "Mount Cagua is a stratovolcano in Cagayan, about 12 km south of Gonzaga. It is forested and has steaming areas on its flanks.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,160 m"
   },
   {
    "label": "Province",
    "value": "Cagayan"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "It is on PHIVOLCS's active list, with eruptions recorded in the 1800s and early 1900s, and a landmark of northeastern Luzon.",
  "visit": [
   "Trails start from Gonzaga, Cagayan.",
   "Climbs are arranged with the municipal tourism office and local guides."
  ],
  "legends": "Local communities in Gonzaga and the Sierra Madre foothills know the mountain as a landmark. No detailed legend is cited here.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Wikipedia: Mount Cagua",
    "url": "https://en.wikipedia.org/wiki/Mount_Cagua"
   }
  ]
 },
 {
  "id": "iriga",
  "name": "Mount Iriga",
  "local": "Asog",
  "lon": 123.457,
  "lat": 13.457,
  "elev": 1196,
  "region": "bicol",
  "province": "Camarines Sur",
  "category": "active",
  "rank": 36,
  "hook": "Active volcano above Iriga City with a collapsed summit.",
  "wiki": "Mount Iriga",
  "about": "Mount Iriga, also called Mount Asog, is a volcano above Iriga City and Buhi in Camarines Sur. It is about 1 km from Lake Buhi.",
  "facts": [
   {
    "label": "Elevation",
    "value": "1,196 m"
   },
   {
    "label": "Province",
    "value": "Camarines Sur"
   },
   {
    "label": "Type",
    "value": "Stratovolcano"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "PHIVOLCS lists it as active. Eruptions were recorded in the 1600s, the last in the 1640s.",
  "visit": [
   "Trails start from Iriga City.",
   "Climbs are arranged through the city tourism office."
  ],
  "legends": "Asog is the traditional name of the mountain. Its origin is debated: one account links it to a datu of the Agta, another to a local word.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Wikipedia: Mount Iriga",
    "url": "https://en.wikipedia.org/wiki/Mount_Iriga"
   }
  ]
 },
 {
  "id": "babuyan-claro",
  "name": "Babuyan Claro",
  "lon": 121.94,
  "lat": 19.523,
  "elev": 843,
  "region": "cagayan",
  "province": "Cagayan",
  "category": "active",
  "rank": 40,
  "hook": "Remote active volcanic island in the Babuyan group.",
  "wiki": "Babuyan Claro Volcano",
  "about": "Babuyan Claro is an active volcanic island in the Luzon Strait, part of the Babuyan Islands in Calayan, Cagayan.",
  "facts": [
   {
    "label": "Elevation",
    "value": "843 m"
   },
   {
    "label": "Province",
    "value": "Cagayan"
   },
   {
    "label": "Type",
    "value": "Stratovolcano island"
   },
   {
    "label": "PHIVOLCS classification",
    "value": "Active"
   }
  ],
  "why": "Its only confirmed historical eruption was in 1860. PHIVOLCS lists it as active, and its remoteness means few people see it up close.",
  "visit": [
   "Reached only by boat from mainland Cagayan, depending on the sea state.",
   "Arrangements go through the Calayan municipal government."
  ],
  "legends": "Calayan islanders live in the shadow of the Babuyan volcanoes. No specific legend is cited here.",
  "sources": [
   {
    "title": "PHIVOLCS: Volcanoes of the Philippines",
    "url": "https://www.phivolcs.dost.gov.ph/volcanoes-of-the-philippines/"
   },
   {
    "title": "Wikipedia: Babuyan Claro",
    "url": "https://en.wikipedia.org/wiki/Babuyan_Claro"
   }
  ]
 }
];
