// All food content for Lasa (window.PH_FOOD). Schema:
//   PH_FOOD[regionId] = { provinces, intro, sources:[{title,url}], dishes:[{ id, name, local, origin, hook,
//     tag ("Known nationwide"|"Regional staple"|"Local secret"), wiki (exact English Wikipedia title, optional),
//     what, ingredients[], steps[], whereToTry[], whenEaten, sources[] }] }
// A dish without `wiki`, or whose article has no image, shows a gradient placeholder.
window.PH_FOOD = {
 "ilocos": {
  "provinces": [
   "Ilocos Norte",
   "Ilocos Sur",
   "La Union",
   "Pangasinan"
  ],
  "intro": "Ilocano cooking grew up on a dry, narrow coastal plain squeezed between the Cordillera and the South China Sea. It leans on preserved and fried foods, fermented fish (bagoong), vinegar from sugarcane, and bitter or earthy vegetables, with a Spanish-era thread in its sausages and pastries. Pangasinan, at the southern end, adds its own rice cakes and salt-and-fish traditions.",
  "sources": [
   {
    "title": "Authentic Food Quest: Ilocos food",
    "url": "https://authenticfoodquest.com/ilocos-food-philippines/"
   },
   {
    "title": "Philstar: Ilocos, land of bagnet and so much more",
    "url": "https://philstar.com/lifestyle/food-and-leisure/2011/08/04/712683/ilocos-land-bagnet-so-much-more"
   }
  ],
  "dishes": [
   {
    "id": "bagnet",
    "name": "Bagnet",
    "local": "Chicharon (Ilocano)",
    "origin": "Ilocos Norte",
    "hook": "Pork belly boiled, then fried until the skin shatters.",
    "tag": "Known nationwide",
    "wiki": "Bagnet",
    "what": "Bagnet is Ilocano pork belly that is boiled, dried and deep fried until the skin puffs and crackles while the meat stays juicy. It is eaten with a sharp dip of vinegar or tomato and bagoong, which cuts the richness.",
    "ingredients": [
     "Pork belly",
     "Garlic",
     "Black peppercorns",
     "Bay leaves",
     "Salt"
    ],
    "steps": [
     "Boil the pork belly with garlic, peppercorns, bay leaves and salt until tender.",
     "Drain it and let it dry overnight so the surface loses moisture.",
     "Deep fry until golden and crisp.",
     "Many cooks fry it a second time just before serving for a harder crackle.",
     "Chop into chunks and serve with vinegar or a tomato and bagoong dip."
    ],
    "whereToTry": [
     "San Nicolas market in Laoag (Ilocos Norte)",
     "Roadside stalls and markets around Laoag and Vigan"
    ],
    "whenEaten": "As a main with rice at lunch or dinner, and as a drinking snack. Also a common pasalubong.",
    "sources": [
     {
      "title": "Wikipedia: Bagnet",
      "url": "https://en.wikipedia.org/wiki/Bagnet"
     },
     {
      "title": "Authentic Food Quest: Ilocos food",
      "url": "https://authenticfoodquest.com/ilocos-food-philippines/"
     }
    ]
   },
   {
    "id": "batac-empanada",
    "name": "Batac empanada",
    "local": "Empanada",
    "origin": "Batac, Ilocos Norte",
    "hook": "A bright orange, deep-fried rice-flour pocket with papaya, egg and longganisa.",
    "tag": "Regional staple",
    "wiki": "Batac empanada",
    "what": "The Ilocos empanada has a crisp shell of rice flour dough coloured orange with annatto (atsuete). It is stuffed with grated green papaya, bean sprouts, a hard-boiled egg and chopped Ilocos longganisa, then deep fried. Batac, Ilocos Norte, is the town most tied to it and holds an annual Empanada Festival on June 23.",
    "ingredients": [
     "Rice flour dough with annatto",
     "Green papaya",
     "Mung bean sprouts",
     "Egg",
     "Ilocos longganisa"
    ],
    "steps": [
     "Make a rice flour dough and colour it with annatto.",
     "Roll the dough thin and line a mould or press it flat.",
     "Fill with papaya, sprouts, longganisa and an egg cracked into the middle.",
     "Fold and seal the edge.",
     "Deep fry until the shell turns crisp and deep orange.",
     "Serve hot with Ilocos sukang iloko (cane vinegar)."
    ],
    "whereToTry": [
     "Batac, Ilocos Norte, the town most associated with it",
     "Food stalls in Laoag and Vigan"
    ],
    "whenEaten": "Breakfast, merienda or a quick meal. Best eaten fresh from the pan.",
    "sources": [
     {
      "title": "Authentic Food Quest: Ilocos food",
      "url": "https://authenticfoodquest.com/ilocos-food-philippines/"
     },
     {
      "title": "Philstar: Ilocos, land of bagnet and so much more",
      "url": "https://philstar.com/lifestyle/food-and-leisure/2011/08/04/712683/ilocos-land-bagnet-so-much-more"
     }
    ]
   },
   {
    "id": "vigan-longganisa",
    "name": "Vigan longganisa",
    "local": "Ilocano longganisa",
    "origin": "Vigan, Ilocos Sur",
    "hook": "A small, sour, very garlicky sausage.",
    "tag": "Regional staple",
    "wiki": "Vigan longganisa",
    "what": "Vigan longganisa is a de recado pork sausage: salty, sour and heavy on garlic, with little sugar. It is thin and short, tied in links, and it keeps its shape because it is air-dried. Vigan holds an annual Longganisa Festival.",
    "ingredients": [
     "Ground lean pork and pork fat",
     "Garlic",
     "Onion",
     "Vinegar",
     "Annatto",
     "Soy sauce",
     "Black pepper",
     "Salt"
    ],
    "steps": [
     "Mix coarsely ground pork and fat with garlic, onion, vinegar, annatto and seasoning.",
     "Stuff the mixture into hog casings.",
     "Tie into short links.",
     "Air-dry the links.",
     "Fry in a little oil, or simmer then fry, until browned."
    ],
    "whereToTry": [
     "Markets and shops in Vigan, Ilocos Sur, where it is sold by the link",
     "San Nicolas market in Laoag also sells Ilocos longganisa"
    ],
    "whenEaten": "Breakfast with garlic rice and egg. Also used as the filling in Ilocos empanada.",
    "sources": [
     {
      "title": "Wikipedia: Vigan longganisa",
      "url": "https://en.wikipedia.org/wiki/Vigan_longganisa"
     },
     {
      "title": "Authentic Food Quest: Ilocos food",
      "url": "https://authenticfoodquest.com/ilocos-food-philippines/"
     }
    ]
   },
   {
    "id": "poqui-poqui",
    "name": "Poqui-poqui",
    "local": "Poki-poki, puké-puké",
    "origin": "Ilocos",
    "hook": "Smoky roasted eggplant scrambled with egg and tomato.",
    "tag": "Local secret",
    "wiki": "Poqui poqui",
    "what": "Poqui-poqui is an Ilocano vegetable dish. Eggplant is roasted over fire, peeled and mashed, then sautéed with garlic, onion and tomato and scrambled with eggs. It is usually seasoned with fish sauce or bagoong rather than salt. The origin of the name is uncertain: one theory ties it to the Hawaiian dish poke through Ilocano sugarcane workers, another to the Ilocano word for mashing.",
    "ingredients": [
     "Eggplant",
     "Eggs",
     "Tomato",
     "Onion",
     "Garlic",
     "Fish sauce or bagoong"
    ],
    "steps": [
     "Roast whole eggplants over fire until the skin is charred.",
     "Peel and mash the flesh.",
     "Sauté garlic, onion and tomato.",
     "Add the eggplant and season with fish sauce.",
     "Pour in beaten eggs and stir gently until just set and still a little soft."
    ],
    "whereToTry": [
     "Home-style Ilocano restaurants in Laoag and Vigan"
    ],
    "whenEaten": "As a main with rice, or a side to grilled fish or meat.",
    "sources": [
     {
      "title": "Wikipedia: Poqui poqui",
      "url": "https://en.wikipedia.org/wiki/Poqui_poqui"
     },
     {
      "title": "Authentic Food Quest: Ilocos food",
      "url": "https://authenticfoodquest.com/ilocos-food-philippines/"
     }
    ]
   },
   {
    "id": "puto-calasiao",
    "name": "Puto Calasiao",
    "local": "Puto",
    "origin": "Calasiao, Pangasinan",
    "hook": "Small fermented rice cakes, known as the town's white gold.",
    "tag": "Regional staple",
    "wiki": "Puto Calasiao",
    "what": "Puto Calasiao is a bite-sized steamed rice cake from Calasiao, Pangasinan. The batter is fermented for at least three days, which gives it a light, slightly sour taste. The tradition dates to the early 1900s, and the town holds a Puto Calasiao Festival each early December.",
    "ingredients": [
     "Semi-glutinous rice",
     "Water",
     "Sugar"
    ],
    "steps": [
     "Soak the rice in water, then grind it.",
     "Ferment the batter with sugar in earthen jars for at least three days.",
     "Pour into small cup-shaped moulds.",
     "Steam until set and springy."
    ],
    "whereToTry": [
     "Calasiao, Pangasinan, especially during the December Puto Calasiao Festival"
    ],
    "whenEaten": "Merienda or dessert. Often served with dinuguan, and in newer versions topped with cheese or chocolate.",
    "sources": [
     {
      "title": "Wikipedia: Puto Calasiao",
      "url": "https://en.wikipedia.org/wiki/Puto_Calasiao"
     },
     {
      "title": "Philstar: Ilocos, land of bagnet and so much more",
      "url": "https://philstar.com/lifestyle/food-and-leisure/2011/08/04/712683/ilocos-land-bagnet-so-much-more"
     }
    ]
   }
  ]
 },
 "car": {
  "provinces": [
   "Abra",
   "Apayao",
   "Benguet",
   "Ifugao",
   "Kalinga",
   "Mountain Province"
  ],
  "intro": "The Cordillera is landlocked and mountainous, so its food leans on preserved meat, heirloom rice grown on terraces, root crops like camote, and cool-climate produce such as strawberries and purple yam. Cooking is often tied to ritual and feasting (cañao), and it uses little more than salt, ginger and smoke. Baguio, the region's hub, adds its own sweet and street-food traditions.",
  "sources": [
   {
    "title": "SunStar Baguio: The Mt. Province and the Etag",
    "url": "https://www.pressreader.com/philippines/sunstar-baguio/20190918/281496457991935"
   },
   {
    "title": "Philstar: Mountain Maid, mountain made",
    "url": "https://philstar.com/lifestyle/food-and-leisure/2014/04/03/1308015/mountain-maid-mountain-made"
   }
  ],
  "dishes": [
   {
    "id": "etag",
    "name": "Etag",
    "local": "Inasin (Ifugao name)",
    "origin": "Mountain Province (Bontoc, Sagada)",
    "hook": "Salted, smoked pork that keeps for weeks without a fridge.",
    "tag": "Regional staple",
    "wiki": "Etag",
    "what": "Etag is pork (sometimes venison or chicken) that is heavily salted and then dried by smoke, air or sun until dark red or brown. It was the answer to keeping meat in a landlocked, pre-refrigeration region. It is eaten as is, steamed and sliced, or added to soups, vegetable dishes and beans. Sagada holds an Etag Festival from January 29 to February 2.",
    "ingredients": [
     "Pork (or venison or chicken)",
     "Coarse salt"
    ],
    "steps": [
     "Slice the meat about an inch thick.",
     "Salt it heavily and let it leach for 24 hours.",
     "String the pieces up.",
     "Dry them by smoke, air or sun, or a mix, for about a week until dark red or brown.",
     "Steam and slice to eat, or cook a slice into broth or vegetables."
    ],
    "whereToTry": [
     "Markets and Cordillera food stalls in Baguio",
     "Sagada and Bontoc in Mountain Province, especially during the Etag Festival (Jan 29 to Feb 2)"
    ],
    "whenEaten": "Everyday cooking and feasts. Shared among family during cañao celebrations.",
    "sources": [
     {
      "title": "SunStar Baguio: The Mt. Province and the Etag",
      "url": "https://www.pressreader.com/philippines/sunstar-baguio/20190918/281496457991935"
     },
     {
      "title": "Inquirer: Cordillera dishes show connection to the earth",
      "url": "https://newsinfo.inquirer.net/?p=1120688"
     }
    ]
   },
   {
    "id": "pinikpikan",
    "name": "Pinikpikan",
    "local": "",
    "origin": "Cordillera (Igorot communities)",
    "hook": "A ritual chicken soup, smoky from the flame.",
    "tag": "Regional staple",
    "wiki": "Pinikpikan",
    "what": "Pinikpikan is a chicken soup of the Igorot people. The traditional method involves beating the live chicken with a stick before it is killed, then burning off the feathers over a flame, which gives the soup a smoky taste. In the ritual form an elder reads the organs for omens. The beating breaks the Animal Welfare Act of 1998, and some cooks now use a neck slit instead.",
    "ingredients": [
     "Chicken",
     "Ginger",
     "Etag (in Benguet versions)",
     "Optional vegetables such as chayote or pechay"
    ],
    "steps": [
     "Pray over the chicken, then prepare it by the traditional method or a neck slit.",
     "Burn the feathers off over an open flame.",
     "Cut up the chicken.",
     "Boil it with ginger.",
     "Add a slice of etag, and vegetables if you like."
    ],
    "whereToTry": [
     "Cordillera restaurants and food fairs in Baguio",
     "Home kitchens in Mountain Province, Benguet and Ifugao"
    ],
    "whenEaten": "Traditionally a ritual and celebration food. Restaurants and food fairs also serve it as a soup.",
    "sources": [
     {
      "title": "Wikipedia: Pinikpikan",
      "url": "https://en.wikipedia.org/wiki/Pinikpikan"
     },
     {
      "title": "Inquirer Lifestyle: proudly indigenous food",
      "url": "https://lifestyle.inquirer.net/?p=79491"
     }
    ]
   },
   {
    "id": "good-shepherd-ube-jam",
    "name": "Good Shepherd ube jam",
    "local": "",
    "origin": "Baguio City, Benguet",
    "hook": "Lavender-coloured purple yam jam made by nuns since the 1950s.",
    "tag": "Known nationwide",
    "what": "Mountain Maid, the food brand of the Good Shepherd sisters in Baguio, started in 1952 to feed children living at the convent. It began with strawberry jam from local fruit and moved to ube (purple yam) jam so it could be made all year. Ube jam is now the best seller among more than 90 products, and sales fund the sisters' missions and a student-worker program.",
    "ingredients": [
     "Local purple yam (ube)"
    ],
    "steps": [
     "The sisters cook local ube into a jam (the full recipe is not published).",
     "The jam is lavender-coloured and packed in jars.",
     "It keeps for about one month, so buy it close to when you will eat it."
    ],
    "whereToTry": [
     "Good Shepherd Convent on Gibraltar Road, Baguio City"
    ],
    "whenEaten": "On bread or pandesal, or bought as pasalubong from Baguio.",
    "sources": [
     {
      "title": "Atlas Obscura: Ube jam, Good Shepherd, Baguio",
      "url": "https://atlasobscura.com/foods/ube-jam-good-shepherd-banguio"
     },
     {
      "title": "Philstar: Mountain Maid, mountain made",
      "url": "https://philstar.com/lifestyle/food-and-leisure/2014/04/03/1308015/mountain-maid-mountain-made"
     }
    ]
   },
   {
    "id": "strawberry-taho",
    "name": "Strawberry taho",
    "local": "",
    "origin": "Baguio City, Benguet",
    "hook": "Warm tofu in strawberry syrup with whole berries.",
    "tag": "Regional staple",
    "wiki": "Strawberry taho",
    "what": "Strawberry taho is Baguio's take on taho, the street snack of silken tofu, syrup and tapioca pearls. Here the syrup is strawberry and whole strawberries go on top, a nod to Baguio's strawberry fame. Ube taho is also sold. The Wikipedia photo is of plain taho.",
    "ingredients": [
     "Silken tofu",
     "Strawberry syrup",
     "Tapioca pearls",
     "Fresh strawberries"
    ],
    "steps": [
     "Scoop warm silken tofu into a cup.",
     "Add tapioca pearls.",
     "Pour in the strawberry syrup.",
     "Top with strawberries."
    ],
    "whereToTry": [
     "Tourist spots around Baguio, especially Burnham Park in the morning"
    ],
    "whenEaten": "Morning snack or merienda.",
    "sources": [
     {
      "title": "KKday: Strawberry specialties in Baguio",
      "url": "https://www.kkday.com/en/blog/35981/asia-philippines-7-delicious-strawberry-specialties-in-baguio"
     },
     {
      "title": "Wikipedia: Taho",
      "url": "https://en.wikipedia.org/wiki/Taho"
     }
    ]
   }
  ]
 },
 "cagayan": {
  "provinces": [
   "Batanes",
   "Cagayan",
   "Isabela",
   "Nueva Vizcaya",
   "Quirino"
  ],
  "intro": "Cagayan Valley's food splits in two. On the mainland, a wide river valley feeds noodle culture shaped by Chinese traders and a love of carabao and pork. Far north in Batanes, the Ivatan cook with what a windswept, island climate allows: root crops, pork cured in salt, and sea fish.",
  "sources": [
   {
    "title": "Inquirer: Pancit Batil Patong steals limelight at Cagayan food fest",
    "url": "https://newsinfo.inquirer.net/1986216/pancit-batil-patong-steals-limelight-at-cagayan-food-fest/amp"
   },
   {
    "title": "Aileen: Batanes food guide",
    "url": "https://iamaileen.com/batanes-food-ivatan/"
   }
  ],
  "dishes": [
   {
    "id": "pancit-batil-patong",
    "name": "Pancit batil patong",
    "local": "Pansi batil fotun (Ibanag)",
    "origin": "Tuguegarao, Cagayan",
    "hook": "Fresh miki noodles under sautéed carabeef, with a hot egg broth poured on top.",
    "tag": "Regional staple",
    "wiki": "Pancit batil patong",
    "what": "A Tuguegarao noodle dish that began as carinderia food in the 1970s. Fresh miki noodles are topped with sautéed carabao beef, vegetables, and often chicharon, liver and lechon karahay, with a fried or raw egg on the side. A beef broth with beaten egg is poured over the noodles at the table. Nearly every barangay in Tuguegarao has a panciteria.",
    "ingredients": [
     "Fresh miki noodles",
     "Carabao beef (carabeef)",
     "Pork and vegetables",
     "Egg",
     "Beef broth",
     "Calamansi, soy sauce, chili and vinegar to dip"
    ],
    "steps": [
     "Sauté the meat and vegetables.",
     "Pile them on a bed of fresh miki noodles.",
     "Crack an egg into simmering beef broth and stir it through.",
     "Pour the hot broth over the noodles at the table.",
     "Add chopped onions and a vinegar dip, calamansi, soy and chili to taste."
    ],
    "whereToTry": [
     "Panciterias across Tuguegarao City"
    ],
    "whenEaten": "A filling everyday meal, served at panciterias through the day.",
    "sources": [
     {
      "title": "Inquirer: Pancit Batil Patong steals limelight",
      "url": "https://newsinfo.inquirer.net/1986216/pancit-batil-patong-steals-limelight-at-cagayan-food-fest/amp"
     },
     {
      "title": "ABS-CBN: Carabeef is what makes this pancit unique",
      "url": "https://www.abs-cbn.com/life/10/04/18/carabeef-is-what-makes-this-pancit-unique"
     }
    ]
   },
   {
    "id": "pancit-cabagan",
    "name": "Pancit Cabagan",
    "local": "Pansi Cabagan",
    "origin": "Cabagan, Isabela",
    "hook": "Wok-fried miki in a sweet and salty sauce, topped like a feast.",
    "tag": "Local secret",
    "wiki": "Pancit Cabagan",
    "what": "Pancit Cabagan is a saucy, not soupy, noodle dish from the town of Cabagan in Isabela. Miki noodles are fried in a wok and served with a sweet-and-salty sauce and a pile of toppings. One local account traces it to a Chinese trader from Amoy who settled in Cabagan and opened a panciteria before the war.",
    "ingredients": [
     "Miki noodles (wheat flour, lye water, egg)",
     "Lechon carajay (roast pork)",
     "Lumpiang shanghai",
     "Meatballs",
     "Boiled quail eggs",
     "Vegetables",
     "Igado (stewed pork liver)",
     "Calamansi"
    ],
    "steps": [
     "Fry the miki noodles in oil in a wok.",
     "Add the sweet and salty sauce.",
     "Pile on toppings: lechon carajay, lumpia, meatballs and vegetables.",
     "Add boiled quail eggs and igado.",
     "Serve with calamansi."
    ],
    "whereToTry": [
     "The Pansi Festival in Cabagan celebrates it"
    ],
    "whenEaten": "Lunch, dinner and festival days.",
    "sources": [
     {
      "title": "Benjie Layug: The Iconic Pansit of Cabagan",
      "url": "https://benjielayug.com/2023/01/the-iconic-pansit-of-cabagan-isabela.html"
     }
    ]
   },
   {
    "id": "uved",
    "name": "Uved",
    "local": "Uvud, tabtab (in Sabtang)",
    "origin": "Batanes",
    "hook": "Grated banana-trunk heart with minced meat, rolled into balls or served in broth.",
    "tag": "Local secret",
    "wiki": "Uved",
    "what": "Uved is Ivatan comfort food made from the finely grated inner part of a banana plant trunk, mixed with ground beef or pork and minced fish. It is seasoned with onion, garlic, salt and pepper, then shaped into balls or served loose, with or without broth.",
    "ingredients": [
     "Grated inner banana trunk",
     "Ground beef or pork",
     "Minced fish",
     "Onion",
     "Garlic",
     "Salt and pepper"
    ],
    "steps": [
     "Grate the tender inner part of the banana trunk finely.",
     "Mix with the ground meat and minced fish.",
     "Season with onion, garlic, salt and pepper.",
     "Roll into balls or leave loose.",
     "Cook it with or without broth."
    ],
    "whereToTry": [
     "Ivatan homes and eateries in Basco and the other Batan towns"
    ],
    "whenEaten": "Everyday home meals.",
    "sources": [
     {
      "title": "Aileen: Batanes food guide",
      "url": "https://iamaileen.com/batanes-food-ivatan/"
     }
    ]
   },
   {
    "id": "lunis",
    "name": "Luñis",
    "local": "Luniz",
    "origin": "Batanes",
    "hook": "Pork cooked in its own fat with rock salt, a dry cousin of adobo.",
    "tag": "Local secret",
    "what": "Luñis is an Ivatan pork dish cooked with rock salt until the fat renders and the meat turns golden. Traditionally the pork was stored in its own lard in jars for months. It is eaten with supas (yellow turmeric rice) and dipped in vinegar and garlic.",
    "ingredients": [
     "Pork",
     "Rock salt",
     "Vinegar and garlic for dipping",
     "Turmeric rice (supas) on the side"
    ],
    "steps": [
     "Cut the pork into pieces.",
     "Cook it slowly with rock salt until the fat renders out and the meat browns.",
     "Traditionally, pack it in jars under its own lard to keep it.",
     "Serve with turmeric rice and a vinegar and garlic dip."
    ],
    "whereToTry": [
     "Ivatan homes and eateries in Basco and the other Batan towns"
    ],
    "whenEaten": "A preserved pork dish for everyday meals, traditionally kept in jars for months.",
    "sources": [
     {
      "title": "Aileen: Batanes food guide",
      "url": "https://iamaileen.com/batanes-food-ivatan/"
     }
    ]
   }
  ]
 },
 "central-luzon": {
  "provinces": [
   "Aurora",
   "Bataan",
   "Bulacan",
   "Nueva Ecija",
   "Pampanga",
   "Tarlac",
   "Zambales"
  ],
  "intro": "Central Luzon is the country's rice bowl, and Pampanga in particular is often called its culinary capital. Kapampangan cooking mixes Spanish-era feast dishes, fermenting traditions that turn rice and fish into something sour and savoury, and a habit of using every part of the pig. Rivers, fishponds and rice paddies supply the rest.",
  "sources": [
   {
    "title": "ABS-CBN: 19 dishes make the case for Pampanga as culinary capital",
    "url": "https://www.abs-cbn.com/life/12/22/17/19-dishes-make-case-for-pampanga-as-culinary-capital-of-ph"
   },
   {
    "title": "Wikipedia: Sisig",
    "url": "https://en.wikipedia.org/wiki/Sisig"
   }
  ],
  "dishes": [
   {
    "id": "sisig",
    "name": "Sisig",
    "local": "Sizzling sisig babi",
    "origin": "Angeles City, Pampanga",
    "hook": "Chopped pig's face, grilled and sizzling, with onion and calamansi.",
    "tag": "Known nationwide",
    "wiki": "Sisig",
    "what": "Sisig comes from Pampanga. The word appears in a 1732 Kapampangan dictionary for a salad dressed with salt, pepper, garlic and vinegar. The modern sizzling version is credited to Lucia Cunanan, called Aling Lucing, in Angeles around 1974, using grilled and chopped pig's ears and cheeks with onion, calamansi and chicken liver. Angeles City declared sizzling sisig babi an intangible cultural heritage in 2017.",
    "ingredients": [
     "Pig's head (jowl and ears)",
     "Onion",
     "Calamansi",
     "Chili",
     "Chicken or pork liver"
    ],
    "steps": [
     "Boil the pig's head until tender and the hair is removed.",
     "Grill or broil the pieces.",
     "Chop them fine.",
     "Mix with coarsely chopped onion, calamansi juice and chili, and the liver.",
     "Serve hot, often on a sizzling plate."
    ],
    "whereToTry": [
     "Angeles City, Pampanga, where the sizzling version began",
     "Sisig stalls and restaurants around Angeles"
    ],
    "whenEaten": "As a drinking snack (pulutan) or with rice as a main.",
    "sources": [
     {
      "title": "Wikipedia: Sisig",
      "url": "https://en.wikipedia.org/wiki/Sisig"
     },
     {
      "title": "ABS-CBN: 19 dishes make the case for Pampanga",
      "url": "https://www.abs-cbn.com/life/12/22/17/19-dishes-make-case-for-pampanga-as-culinary-capital-of-ph"
     }
    ]
   },
   {
    "id": "bringhe",
    "name": "Bringhe",
    "local": "Kapampangan paella",
    "origin": "Pampanga",
    "hook": "Sticky rice paella coloured with turmeric and cooked in coconut milk.",
    "tag": "Regional staple",
    "wiki": "Bringhe",
    "what": "Bringhe is the Kapampangan take on paella. It uses glutinous rice, which gives a soft, sticky texture, and is coloured with turmeric or annatto instead of saffron. It is cooked in a wide pan, often with chicken and chorizo, and it is a special-occasion dish served at Christmas Eve and fiestas. The Wikipedia page covers paelya, the wider family of Filipino paella dishes.",
    "ingredients": [
     "Glutinous rice",
     "Coconut milk",
     "Turmeric or annatto",
     "Chicken",
     "Chorizo",
     "Peppers and peas",
     "Boiled eggs and calamansi to garnish"
    ],
    "steps": [
     "Cook onion, garlic and meat as a sofrito.",
     "Add glutinous rice and colour with turmeric or annatto.",
     "Pour in coconut milk and cook slowly in a wide pan until the rice is soft.",
     "Top with peppers, peas and sliced boiled egg.",
     "Serve with calamansi."
    ],
    "whereToTry": [
     "Kapampangan restaurants and fiesta tables in Pampanga, especially around Christmas"
    ],
    "whenEaten": "Special occasions such as fiestas and Nochebuena.",
    "sources": [
     {
      "title": "Wikipedia: Paelya",
      "url": "https://en.wikipedia.org/wiki/Paelya"
     },
     {
      "title": "ABS-CBN: 19 dishes make the case for Pampanga",
      "url": "https://www.abs-cbn.com/life/12/22/17/19-dishes-make-case-for-pampanga-as-culinary-capital-of-ph"
     }
    ]
   },
   {
    "id": "burong-isda",
    "name": "Burong isda",
    "local": "Balao-balao (with shrimp)",
    "origin": "Pampanga and Central Luzon",
    "hook": "Fish fermented with cooked rice, sour and a little funky.",
    "tag": "Regional staple",
    "wiki": "Burong isda",
    "what": "Burong isda is fermented fish, a Central Luzon main dish. Raw fish fillets are packed with cooked rice and salt, and usually angkak (red yeast rice) for colour, then left to ferment for about a week. Lactic acid fermentation preserves it and gives the sour taste. The version without angkak is white and common in western Central Luzon.",
    "ingredients": [
     "Raw fish fillets",
     "Cooked rice",
     "Salt",
     "Angkak (red yeast rice)"
    ],
    "steps": [
     "Mix cooked rice with salt and angkak.",
     "Layer the raw fish fillets with the rice in a jar.",
     "Leave to ferment for around a week.",
     "Cook it briefly with garlic and tomato, or serve as is."
    ],
    "whereToTry": [
     "Kapampangan restaurants and homes in Pampanga",
     "Provincial markets in Central Luzon"
    ],
    "whenEaten": "Everyday meals, served alongside rice and fried fish.",
    "sources": [
     {
      "title": "Wikipedia: Burong isda",
      "url": "https://en.wikipedia.org/wiki/Burong_isda"
     }
    ]
   },
   {
    "id": "tibok-tibok",
    "name": "Tibok-tibok",
    "local": "",
    "origin": "Pampanga",
    "hook": "A carabao-milk pudding named for its heartbeat.",
    "tag": "Local secret",
    "wiki": "Tibok-tibok",
    "what": "Tibok-tibok is a Kapampangan dessert pudding made from carabao milk and galapong (ground glutinous rice), flavoured with dayap zest and topped with latik (coconut curds). The name means heartbeat: it is done when the bubbles barely break the surface and the pudding seems to pulse.",
    "ingredients": [
     "Carabao milk",
     "Galapong (ground glutinous rice)",
     "Sugar",
     "Dayap (key lime) zest",
     "Latik (coconut curds)"
    ],
    "steps": [
     "Mix the carabao milk with galapong, sugar and dayap zest.",
     "Simmer on low heat, stirring constantly, until thick.",
     "Pour into a flat pan lined with greased banana leaves.",
     "Let it cool and set.",
     "Slice into squares or diamonds and top with latik."
    ],
    "whereToTry": [
     "Kapampangan kakanin makers and restaurants in Pampanga"
    ],
    "whenEaten": "Dessert or merienda, and at fiestas.",
    "sources": [
     {
      "title": "Wikipedia: Tibok-tibok",
      "url": "https://en.wikipedia.org/wiki/Tibok-tibok"
     },
     {
      "title": "ABS-CBN: 19 dishes make the case for Pampanga",
      "url": "https://www.abs-cbn.com/life/12/22/17/19-dishes-make-case-for-pampanga-as-culinary-capital-of-ph"
     }
    ]
   }
  ]
 },
 "ncr": {
  "provinces": [
   "Metro Manila (16 cities and the municipality of Pateros)"
  ],
  "intro": "Metro Manila is where every region's food arrives, but its own dishes come from specific places: Malabon's seafood-yellow pancit, Pateros's duck eggs, Binondo's Chinese bakeries and Marikina's home cooks. Chinese traders, Spanish colonial rule and river and bay fisheries all left their mark here.",
  "sources": [
   {
    "title": "GMA: How did Pancit Malabon come to be?",
    "url": "https://www.gmanetwork.com/news/lifestyle/food/993080/how-did-pancit-malabon-come-to-be/story/"
   },
   {
    "title": "Manila Bulletin: Waknatoy and other things in Marikina",
    "url": "https://mb.com.ph/2022/2/10/waknatoy-and-all-the-other-things-youll-love-in-marikina"
   }
  ],
  "dishes": [
   {
    "id": "pancit-malabon",
    "name": "Pancit Malabon",
    "local": "",
    "origin": "Malabon",
    "hook": "Thick rice noodles in a bright orange seafood and crab fat sauce.",
    "tag": "Regional staple",
    "wiki": "Pancit Malabon",
    "what": "Pancit Malabon uses thick rice noodles coated in a yellow-orange sauce of annatto, shrimp stock, fish sauce and sometimes crab fat (aligue). Toppings include shrimp, squid, oysters, mussels, smoked fish, boiled eggs and crushed chicharon. One account says workers on the Malabon tranvia in the early 1900s were inspired by Spanish paella. There is no single recipe, and many families keep their own.",
    "ingredients": [
     "Thick rice noodles",
     "Annatto (achuete)",
     "Shrimp stock",
     "Patis (fish sauce)",
     "Crab fat (optional)",
     "Shrimp, squid, oysters or mussels",
     "Boiled eggs",
     "Chicharon",
     "Calamansi"
    ],
    "steps": [
     "Cook the noodles, drain and set aside.",
     "Simmer the annatto, shrimp stock and fish sauce until slightly thick.",
     "Toss the noodles in the sauce.",
     "Arrange toppings: eggs, shrimp, pork or seafood, greens.",
     "Finish with fried garlic, pepper and crushed chicharon.",
     "Serve with calamansi."
    ],
    "whereToTry": [
     "Malabon City, Metro Manila"
    ],
    "whenEaten": "Fiestas, birthdays and family gatherings. Also an everyday meal in Malabon.",
    "sources": [
     {
      "title": "GMA: How did Pancit Malabon come to be?",
      "url": "https://www.gmanetwork.com/news/lifestyle/food/993080/how-did-pancit-malabon-come-to-be/story/"
     },
     {
      "title": "Wikipedia: Pancit Malabon",
      "url": "https://en.wikipedia.org/wiki/Pancit_Malabon"
     }
    ]
   },
   {
    "id": "balut-pateros",
    "name": "Balut",
    "local": "",
    "origin": "Pateros",
    "hook": "A boiled duck egg with a developing embryo, eaten straight from the shell.",
    "tag": "Known nationwide",
    "wiki": "Balut (food)",
    "what": "Balut is a fertilized duck egg with a partly developed embryo, boiled and eaten from the shell. Pateros, the only municipality in Metro Manila, is known for duck raising and balut and penoy (eggs with no embryo). Ducks were raised along the riverbanks and fed rice and river snails. Incubation is around 14 to 18 days in the Philippines.",
    "ingredients": [
     "Fertilized duck egg",
     "Salt",
     "Vinegar with chili and garlic (optional)"
    ],
    "steps": [
     "Incubate the fertilized duck egg for about two weeks, traditionally in warm rice husk.",
     "Boil or steam the egg.",
     "Crack the top of the shell and sip the broth.",
     "Peel the shell and eat the yolk and embryo while warm.",
     "Season with salt, or with spiced vinegar."
    ],
    "whereToTry": [
     "Pateros, where duck farms and balut sellers cluster",
     "Street vendors across Metro Manila"
    ],
    "whenEaten": "A street snack, sold by vendors who call out \"Balut!\" in the evening.",
    "sources": [
     {
      "title": "Wikipedia: Balut (food)",
      "url": "https://en.wikipedia.org/wiki/Balut_(food)"
     },
     {
      "title": "Inquirer Opinion: Balut, penoy, abnoy",
      "url": "https://opinion.inquirer.net/184754/balut-penoy-abnoy"
     }
    ]
   },
   {
    "id": "hopia-binondo",
    "name": "Hopia",
    "local": "",
    "origin": "Binondo, Manila",
    "hook": "A small, flaky Chinese-Filipino pastry stuffed with mung bean, pork or ube.",
    "tag": "Regional staple",
    "wiki": "Hopia",
    "what": "Hopia is a two-inch round flaky pastry in the Chinese-Filipino tradition, sold in Binondo's old bakeries. Classic fillings are mongo (mung bean), pork and ube (purple yam). Eng Bee Tin, founded in 1912 on Ongpin in Binondo, says its hopia dates to 1921 and that hopia ube, developed in the 1980s, revived its business. The hopia article on Wikipedia is a plant page, so this dish should use the placeholder.",
    "ingredients": [
     "Wheat flour dough (flaky)",
     "Mung bean paste",
     "Pork",
     "Ube (purple yam)"
    ],
    "steps": [
     "Make a layered flaky dough.",
     "Wrap each portion of dough around a ball of filling: mung bean, ube or pork.",
     "Flatten into a small round.",
     "Bake until golden."
    ],
    "whereToTry": [
     "Eng Bee Tin on Ongpin Street, Binondo",
     "Other Binondo bakeries around Ongpin"
    ],
    "whenEaten": "Snack or merienda, and a popular gift. Binondo held its first Manila Hopia Day in 2025.",
    "sources": [
     {
      "title": "Manila Bulletin: 1st National Hopia Day",
      "url": "https://mb.com.ph/2024/7/17/1st-national-hopia-day-pays-tribute-to-chinese-delicacy"
     }
    ]
   },
   {
    "id": "waknatoy",
    "name": "Waknatoy",
    "local": "",
    "origin": "Marikina",
    "hook": "A Marikina menudo-like stew of pork, chicken, sausage and bell peppers.",
    "tag": "Local secret",
    "what": "Waknatoy is a Marikina specialty made from chunks of pork and chicken with sausage or hotdog, bell peppers and other ingredients. It resembles menudo. A Manila Bulletin writer treats it as a Marikina original, though the article does not give a detailed origin. At Mama Chit's it is made to order, so you call a day ahead.",
    "ingredients": [
     "Pork",
     "Chicken",
     "Sausage or hotdog",
     "Bell peppers",
     "Other stewing vegetables"
    ],
    "steps": [
     "Brown the pork and chicken.",
     "Add the sausage.",
     "Simmer with bell peppers and vegetables until tender.",
     "Serve with rice."
    ],
    "whereToTry": [
     "Marikina City (usually made to order, so ask a day ahead)"
    ],
    "whenEaten": "A home-style main with rice.",
    "sources": [
     {
      "title": "Manila Bulletin: Waknatoy and other things in Marikina",
      "url": "https://mb.com.ph/2022/2/10/waknatoy-and-all-the-other-things-youll-love-in-marikina"
     }
    ]
   }
  ]
 },
 "calabarzon": {
  "provinces": [
   "Batangas",
   "Cavite",
   "Laguna",
   "Quezon",
   "Rizal"
  ],
  "intro": "CALABARZON wraps around Manila and around Taal Volcano and Laguna de Bay, so lake fish, cattle country, coconut and coffee all end up on the same tables. Batangas is known for beef and barako coffee, while Quezon's Lucban is known for its sour, garlicky sausage and its own noodle style. Chinese cooks left their mark on the noodle soups.",
  "sources": [
   {
    "title": "Wikipedia: Lomi",
    "url": "https://en.wikipedia.org/wiki/Lomi"
   },
   {
    "title": "Wikipedia: Bulalô",
    "url": "https://en.wikipedia.org/wiki/Bulalo"
   },
   {
    "title": "Wikipedia: Kapeng barako",
    "url": "https://en.wikipedia.org/wiki/Kapeng_barako"
   }
  ],
  "dishes": [
   {
    "id": "batangas-lomi",
    "name": "Batangas lomi",
    "local": "Lomi",
    "origin": "Batangas",
    "hook": "A thick noodle soup, thickened with cornstarch and egg, loaded with toppings.",
    "tag": "Regional staple",
    "wiki": "Lomi",
    "what": "Lomi is a thick noodle soup that came from Chinese cooks and was adopted by Batangas, where it is especially popular in the east. The noodles are thick fresh egg noodles soaked in lye water, in a rich broth thickened with a cornstarch slurry and a beaten egg. Every Batangas town has its own version.",
    "ingredients": [
     "Thick fresh egg noodles",
     "Pork (or chicken) and pork liver",
     "Cabbage",
     "Cornstarch slurry and egg",
     "Kikiam, fish balls, shrimp",
     "Soy sauce, fish sauce, calamansi, chili"
    ],
    "steps": [
     "Sauté garlic and shallots, then the pork and liver.",
     "Add stock and cabbage and simmer.",
     "Add the noodles.",
     "Thicken with a cornstarch and water slurry.",
     "Stir in a beaten egg at the end.",
     "Top with kikiam, fish balls and shrimp, and season at the table with soy sauce, calamansi and chili."
    ],
    "whereToTry": [
     "Eateries in Lipa, Batangas City, Lobo and Santo Tomas, each with its own spin"
    ],
    "whenEaten": "A filling meal at any time of day.",
    "sources": [
     {
      "title": "Wikipedia: Lomi",
      "url": "https://en.wikipedia.org/wiki/Lomi"
     },
     {
      "title": "Philstar: Batangas food revisited",
      "url": "https://philstar.com/other-sections/starweek-magazine/2011/10/09/735198/batangas-food-revisited"
     }
    ]
   },
   {
    "id": "bulalo",
    "name": "Bulalo",
    "local": "Bulalô",
    "origin": "Batangas and Cavite",
    "hook": "Beef shank and marrow slow-cooked into a clear, rich soup.",
    "tag": "Known nationwide",
    "wiki": "Bulalo",
    "what": "Bulalo is a beef soup from southern Luzon, especially Batangas and Cavite. Beef shanks and bone marrow are cooked slowly until the collagen and fat melt into a light-coloured broth. It is served with corn, cabbage or pechay, and eaten with soy sauce and calamansi on the side.",
    "ingredients": [
     "Beef shank and bone marrow",
     "Corn on the cob",
     "Cabbage or pechay",
     "Onion, garlic, ginger",
     "Fish sauce"
    ],
    "steps": [
     "Simmer beef shanks with onion, garlic and ginger for hours.",
     "Skim the broth.",
     "Add corn, then the cabbage or pechay near the end.",
     "Season with fish sauce.",
     "Serve with rice, soy sauce and calamansi."
    ],
    "whereToTry": [
     "Restaurants and roadside eateries across Batangas and Cavite"
    ],
    "whenEaten": "A lunch or dinner main, especially on cool days.",
    "sources": [
     {
      "title": "Wikipedia: Bulalô",
      "url": "https://en.wikipedia.org/wiki/Bulalo"
     }
    ]
   },
   {
    "id": "kapeng-barako",
    "name": "Kapeng barako",
    "local": "Barako coffee",
    "origin": "Lipa, Batangas",
    "hook": "Strong Liberica coffee, planted in Lipa by Spanish friars in the 1740s.",
    "tag": "Regional staple",
    "wiki": "Kapeng barako",
    "what": "Kapeng barako is coffee from the Liberica variety (Coffea liberica), grown mainly in Batangas and Cavite. Spanish friars planted it in the lowlands of Lipa in the 1740s. It tastes strong and aromatic, often compared to aniseed. It was exported to San Francisco and Europe from the 1860s, then collapsed after coffee rust in 1889. It now makes up under 2 percent of commercial coffee and is listed by Slow Food as endangered.",
    "ingredients": [
     "Liberica coffee beans (Coffea liberica)"
    ],
    "steps": [
     "Roast the Liberica beans.",
     "Grind them coarsely.",
     "Brew it in a pot or steep it in hot water, and strain.",
     "Drink it black or with sugar."
    ],
    "whereToTry": [
     "Lipa and other Batangas towns",
     "Cafés and shops across Batangas and Cavite that sell local barako"
    ],
    "whenEaten": "Morning and afternoon coffee.",
    "sources": [
     {
      "title": "Wikipedia: Kapeng barako",
      "url": "https://en.wikipedia.org/wiki/Kapeng_barako"
     }
    ]
   },
   {
    "id": "lucban-longganisa",
    "name": "Lucban longganisa",
    "local": "",
    "origin": "Lucban, Quezon",
    "hook": "A garlicky, sour sausage with oregano.",
    "tag": "Regional staple",
    "wiki": "Lucban longganisa",
    "what": "Lucban longganisa is a de recado pork sausage from Lucban, Quezon, known for oregano and a garlicky, sour taste. It uses coarse lean pork and fat with coarse salt, garlic, onion, paprika, peppercorn, sugar and vinegar. It can be made with or without casing.",
    "ingredients": [
     "Coarse lean pork and pork fat",
     "Garlic",
     "Onion",
     "Oregano",
     "Paprika",
     "Peppercorns",
     "Vinegar",
     "Sugar",
     "Coarse salt"
    ],
    "steps": [
     "Mix the coarse pork and fat with salt, garlic, onion, oregano, paprika, peppercorn, sugar and vinegar.",
     "Stuff into casings, or shape without.",
     "Let it cure.",
     "Fry or pan-cook until browned."
    ],
    "whereToTry": [
     "Lucban, Quezon, where it is made and sold locally"
    ],
    "whenEaten": "Breakfast with garlic rice and egg.",
    "sources": [
     {
      "title": "Wikipedia: Lucban longganisa",
      "url": "https://en.wikipedia.org/wiki/Lucban_longganisa"
     }
    ]
   },
   {
    "id": "pancit-habhab",
    "name": "Pancit habhab",
    "local": "Pancit Lucban",
    "origin": "Lucban, Quezon",
    "hook": "Stir-fried noodles eaten straight off a banana leaf with no utensils.",
    "tag": "Regional staple",
    "wiki": "Pancit habhab",
    "what": "Pancit habhab is a street noodle dish from Lucban, Quezon. Thin rice noodles are stir-fried with pork, shrimp and vegetables, served on a banana leaf and eaten without utensils. Diners lift the leaf to their mouths and slurp the noodles. Vinegar is often added for tang. No English Wikipedia article was found, so this dish probably needs the placeholder.",
    "ingredients": [
     "Thin rice noodles",
     "Pork and shrimp",
     "Garlic and onion",
     "Carrots, green beans and cabbage",
     "Vinegar"
    ],
    "steps": [
     "Sauté garlic, onion, pork and shrimp.",
     "Add vegetables and stir-fry.",
     "Add the noodles and toss until cooked.",
     "Serve on a banana leaf with a splash of vinegar.",
     "Eat by lifting the leaf and slurping, without utensils."
    ],
    "whereToTry": [
     "Street stalls in Lucban, Quezon"
    ],
    "whenEaten": "A quick street snack or light meal.",
    "sources": [
     {
      "title": "Filipino street foods: Pancit habhab",
      "url": "https://sites.google.com/usa.edu.ph/filipinostreetfoods/pancit-habhab"
     }
    ]
   },
   {
    "id": "tawilis",
    "name": "Tawilis",
    "local": "",
    "origin": "Taal Lake, Batangas",
    "hook": "A freshwater sardine found nowhere else but Taal Lake.",
    "tag": "Local secret",
    "wiki": "Tawilis",
    "what": "Tawilis (Sardinella tawilis) is a small sardine found only in Taal Lake in Batangas, and it is the only member of its genus that lives entirely in freshwater. It is eaten fresh, or dried and salted as daing, smoked or bottled in oil. The IUCN lists it as Endangered: catches have declined since 1998 from overfishing, illegal gear, fish cages and worsening water quality.",
    "ingredients": [
     "Tawilis (Taal Lake sardine)",
     "Salt",
     "Cooking oil, garlic or vinegar for frying and dipping"
    ],
    "steps": [
     "Clean the small fish.",
     "Fry them whole, or salt and dry them into daing.",
     "Serve with rice and vinegar."
    ],
    "whereToTry": [
     "Towns around Taal Lake in Batangas",
     "Batangas markets that sell fresh and dried tawilis"
    ],
    "whenEaten": "Everyday home meals, and as a Batangas pasalubong.",
    "sources": [
     {
      "title": "Wikipedia: Sardinella tawilis",
      "url": "https://en.wikipedia.org/wiki/Tawilis"
     }
    ]
   }
  ]
 },
 "mimaropa": {
  "provinces": [
   "Marinduque",
   "Occidental Mindoro",
   "Oriental Mindoro",
   "Palawan",
   "Romblon"
  ],
  "intro": "MIMAROPA is five island provinces, and the sea shapes most of the food: tuna and shellfish in Mindoro, mangrove life in Palawan, and fishing communities across Romblon. The islands also keep older starch traditions, like arrowroot in Marinduque and sticky rice cooked in lye water in Mindoro, along with Marinduque's native black pigs.",
  "sources": [
   {
    "title": "Inquirer: Why Marinduque awaits",
    "url": "https://business.inquirer.net/?p=324162"
   },
   {
    "title": "Mindoro Today: MIMAROPA cuisine, Filipino Food Month 2025",
    "url": "https://mindorotoday.tv/?p=2497"
   }
  ],
  "dishes": [
   {
    "id": "tamilok",
    "name": "Tamilok",
    "local": "Shipworm, woodworm",
    "origin": "Palawan",
    "hook": "A mangrove shipworm eaten raw, marinated in vinegar.",
    "tag": "Local secret",
    "wiki": "Tamilok",
    "what": "Tamilok is a shipworm, a shell-less saltwater clam that bores into mangrove wood, harvested from old mangroves in Palawan and also sold in Aklan, Capiz and Sultan Kudarat. It is served marinated in vinegar and garlic, and people compare its taste to oysters. The Wikipedia link goes to the shipworm article, so the photo is likely of the animal.",
    "ingredients": [
     "Tamilok (shipworm)",
     "Vinegar",
     "Garlic",
     "Onion and chili (commonly added)"
    ],
    "steps": [
     "Collect the worms by splitting open rotting mangrove wood.",
     "Rinse them.",
     "Marinate in vinegar and garlic.",
     "Serve cold, often with onion and chili."
    ],
    "whereToTry": [
     "Restaurants in Puerto Princesa and other Palawan towns that serve local seafood"
    ],
    "whenEaten": "As an appetizer or drinking snack.",
    "sources": [
     {
      "title": "Inquirer Opinion: Tamilok",
      "url": "https://opinion.inquirer.net/119715/tamilok"
     },
     {
      "title": "Inquirer Business: Test your palate in Palawan",
      "url": "https://business.inquirer.net/?p=417919"
     }
    ]
   },
   {
    "id": "uraro",
    "name": "Uraro cookies",
    "local": "Panganan de uraro",
    "origin": "Marinduque",
    "hook": "Crumbly arrowroot cookies that dissolve on the tongue.",
    "tag": "Local secret",
    "wiki": "Uraro",
    "what": "Uraro is a dry, powdery cookie made from arrowroot flour (from Maranta arundinacea), usually flower-shaped. It comes from the Tagalog people of southern Luzon, including Laguna, Quezon and Marinduque. Traditional versions use lard and duck egg yolks and are baked in clay ovens. It is gluten-free in its simplest form.",
    "ingredients": [
     "Arrowroot starch",
     "Lard or butter",
     "Egg yolk",
     "Sugar"
    ],
    "steps": [
     "Mix arrowroot starch with fat, egg yolk and sugar into a dough.",
     "Press it into small flower-shaped moulds.",
     "Bake traditionally in a clay oven until pale and dry."
    ],
    "whereToTry": [
     "Marinduque bakeries"
    ],
    "whenEaten": "As a snack or gift. A well-known Marinduque pasalubong.",
    "sources": [
     {
      "title": "Wikipedia: Uraró",
      "url": "https://en.wikipedia.org/wiki/Uraro"
     },
     {
      "title": "Inquirer Business: Why Marinduque awaits",
      "url": "https://business.inquirer.net/?p=324162"
     }
    ]
   },
   {
    "id": "boac-lechon",
    "name": "Boac lechon",
    "local": "",
    "origin": "Boac, Marinduque",
    "hook": "Roast pig from Marinduque's native black pigs.",
    "tag": "Local secret",
    "what": "Marinduque's capital, Boac, is known for lechon made from native black pigs. An Inquirer travel report on Marinduque food lists it among the island's food finds.",
    "ingredients": [
     "Whole native black pig",
     "Salt",
     "Aromatics (common for lechon)"
    ],
    "steps": [
     "Clean and season the pig.",
     "Roast it whole over charcoal, turning until the skin is crisp.",
     "Chop and serve with the liver sauce or vinegar."
    ],
    "whereToTry": [
     "Boac, Marinduque"
    ],
    "whenEaten": "Lechon is a celebration dish across the Philippines; ask locally about Boac's own occasions.",
    "sources": [
     {
      "title": "Inquirer Business: Why Marinduque awaits",
      "url": "https://business.inquirer.net/?p=324162"
     }
    ]
   },
   {
    "id": "suman-sa-lihiya",
    "name": "Suman sa lihiya",
    "local": "",
    "origin": "Oriental Mindoro",
    "hook": "Sticky rice cooked in lye water, wrapped in banana leaves, eaten with coco jam.",
    "tag": "Regional staple",
    "wiki": "Suman sa lihiya",
    "what": "Suman sa lihiya is a sticky rice cake wrapped in banana leaves and served with coco jam. A 2025 MIMAROPA Filipino Food Month feature lists it as an Oriental Mindoro specialty. Lihiya is lye water, which gives the rice a firmer chew and a slightly yellow colour.",
    "ingredients": [
     "Glutinous rice",
     "Lye water (lihiya)",
     "Banana leaves",
     "Coco jam"
    ],
    "steps": [
     "Soak glutinous rice with a little lye water.",
     "Wrap portions in banana leaves.",
     "Boil until cooked and firm.",
     "Serve with coco jam."
    ],
    "whereToTry": [
     "Oriental Mindoro, on the island of Mindoro"
    ],
    "whenEaten": "Merienda and dessert, and as a gift.",
    "sources": [
     {
      "title": "Mindoro Today: MIMAROPA cuisine, Filipino Food Month 2025",
      "url": "https://mindorotoday.tv/?p=2497"
     }
    ]
   }
  ]
 },
 "bicol": {
  "provinces": [
   "Albay",
   "Camarines Norte",
   "Camarines Sur",
   "Catanduanes",
   "Masbate",
   "Sorsogon"
  ],
  "intro": "Bicol cooking is built on coconut milk and chili. Taro leaves, fish, pork and shrimp paste are stewed in gata with siling labuyo until rich and hot, a style shaped by the rainy, volcanic land and an abundance of coconut. Heat is the point here, but it is balanced by creamy sauces and plain rice.",
  "sources": [
   {
    "title": "Rappler: Best of Bicol, must-try dishes and delicacies",
    "url": "https://rappler.com/life-and-style/food-drinks/best-of-bicol-must-try-dishes-delicacies"
   },
   {
    "title": "Philstar: Origin of Bicol Express",
    "url": "https://www.philstar.com/food-and-leisure/2026/04/09/2518243/route-inspired-dish-origin-bicol-express"
   }
  ],
  "dishes": [
   {
    "id": "bicol-express",
    "name": "Bicol express",
    "local": "Sinilihan",
    "origin": "Bicol region, named in Malate, Manila",
    "hook": "Pork stewed in coconut milk, shrimp paste and a lot of chili.",
    "tag": "Known nationwide",
    "wiki": "Bicol express",
    "what": "Bicol express is a spicy pork stew of coconut milk, long green chilies and siling labuyo, with shrimp paste. The name comes from the Bicol Express train from Manila to Legazpi. Cely Kalaw, a Laguna native, named the dish in the 1970s at her restaurant in Malate, Manila. Bicol already had an older vegetable version, gulay na may lada (also called ginataang sili or sinilihan).",
    "ingredients": [
     "Pork belly",
     "Coconut milk and cream",
     "Long green chilies and siling labuyo",
     "Shrimp paste (bagoong alamang)",
     "Onion, garlic",
     "Optional sugar"
    ],
    "steps": [
     "Sauté garlic and onion, then the pork.",
     "Add shrimp paste.",
     "Pour in coconut milk and simmer until the pork is tender.",
     "Add the chilies and coconut cream.",
     "Cook until the sauce thickens and the oil separates.",
     "Serve with plain rice."
    ],
    "whereToTry": [
     "Karinderya and restaurants throughout Bicol"
    ],
    "whenEaten": "A lunch or dinner main with plenty of rice.",
    "sources": [
     {
      "title": "Philstar: Origin of Bicol Express",
      "url": "https://www.philstar.com/food-and-leisure/2026/04/09/2518243/route-inspired-dish-origin-bicol-express"
     },
     {
      "title": "Wikipedia: Bicol express",
      "url": "https://en.wikipedia.org/wiki/Bicol_express"
     }
    ]
   },
   {
    "id": "laing",
    "name": "Laing",
    "local": "Pinangat (original Bicol name)",
    "origin": "Bicol region",
    "hook": "Taro leaves cooked in coconut milk and chili.",
    "tag": "Known nationwide",
    "wiki": "Laing (food)",
    "what": "Laing is a Bicol dish of taro (gabi) leaves in coconut milk with chili, garlic, ginger and shrimp paste. In its original Bicol form, called pinangat, the fillings are wrapped in a whole taro leaf and steamed in coconut milk. The Manila version uses shredded, often dried, leaves. Taro leaves contain calcium oxalate and must be well washed and cooked or they can itch in the mouth.",
    "ingredients": [
     "Taro leaves",
     "Coconut milk and cream",
     "Siling labuyo",
     "Garlic, ginger",
     "Shrimp paste",
     "Optional pork, shrimp or fish",
     "Lemongrass"
    ],
    "steps": [
     "Wash the taro leaves well.",
     "Mix cooked pork or fish with shrimp paste, chili, garlic, ginger and coconut cream.",
     "Cook the leaves in coconut milk with lemongrass, shredded or wrapped into pouches.",
     "Simmer until the leaves are tender and the sauce is thick.",
     "Serve with rice."
    ],
    "whereToTry": [
     "Karinderya and restaurants throughout Bicol"
    ],
    "whenEaten": "A main dish with rice, or a drinking snack.",
    "sources": [
     {
      "title": "Wikipedia: Laing (food)",
      "url": "https://en.wikipedia.org/wiki/Laing_(food)"
     },
     {
      "title": "Rappler: Best of Bicol",
      "url": "https://rappler.com/life-and-style/food-drinks/best-of-bicol-must-try-dishes-delicacies"
     }
    ]
   },
   {
    "id": "pinangat",
    "name": "Pinangat",
    "local": "Pinangat na gabi",
    "origin": "Bicol region",
    "hook": "Taro-leaf parcels of pork or fish, steamed slowly in coconut milk.",
    "tag": "Regional staple",
    "wiki": "Pinangat",
    "what": "Pinangat is gabi (taro) leaves wrapped around pork or fish and cooked slowly in coconut milk with peppers and spices. It is the wrapped, steamed cousin of laing, and the Wikipedia page for pinangat covers it with laing and a separate fish dish called pinangat na isda.",
    "ingredients": [
     "Taro leaves",
     "Pork or fish",
     "Coconut milk",
     "Chilies",
     "Spices"
    ],
    "steps": [
     "Season the pork or fish.",
     "Wrap it in whole taro leaves or banana leaves.",
     "Tie the parcels closed.",
     "Steam slowly in coconut milk with chilies and spices.",
     "Serve fresh and hot."
    ],
    "whereToTry": [
     "Karinderya and restaurants throughout Bicol"
    ],
    "whenEaten": "A main dish with rice.",
    "sources": [
     {
      "title": "Rappler: Best of Bicol",
      "url": "https://rappler.com/life-and-style/food-drinks/best-of-bicol-must-try-dishes-delicacies"
     },
     {
      "title": "Wikipedia: Laing (food)",
      "url": "https://en.wikipedia.org/wiki/Laing_(food)"
     }
    ]
   },
   {
    "id": "kinunot",
    "name": "Kinunot",
    "local": "",
    "origin": "Bicol region",
    "hook": "Flaked stingray with malunggay in coconut cream.",
    "tag": "Local secret",
    "wiki": "Kinunot",
    "what": "Kinunot is a Bicolano dish of flaked padi (stingray) cooked with malunggay (moringa) leaves, siling labuyo and coconut cream. Shark, crab or other fish can stand in. It is usually served as an appetizer but works as a main.",
    "ingredients": [
     "Stingray (padi) or shark",
     "Malunggay leaves",
     "Coconut cream",
     "Siling labuyo",
     "Garlic, onion"
    ],
    "steps": [
     "Boil the stingray or shark until cooked and flake the meat.",
     "Sauté garlic, onion and chili.",
     "Add the flaked fish and coconut cream.",
     "Simmer, then add the malunggay leaves at the end."
    ],
    "whereToTry": [
     "Karinderya and restaurants in Bicol"
    ],
    "whenEaten": "Appetizer or main with rice.",
    "sources": [
     {
      "title": "Rappler: Best of Bicol",
      "url": "https://rappler.com/life-and-style/food-drinks/best-of-bicol-must-try-dishes-delicacies"
     }
    ]
   },
   {
    "id": "sili-ice-cream",
    "name": "Sili ice cream",
    "local": "Chili ice cream",
    "origin": "Albay",
    "hook": "A cold, creamy ice cream with a slow chili kick.",
    "tag": "Local secret",
    "wiki": "Sili ice cream",
    "what": "Sili ice cream is a Bicol ice cream flavoured with labuyo chili, coconut milk, strawberries and sugar. Wikipedia credits it to the 1st Colonial Grill restaurant in Albay in 2004, inspired by Bicol's spicy, coconut-based cooking. A Rappler feature says it comes in four spice levels, alongside flavours such as tinutungang (roasted coconut).",
    "ingredients": [
     "Siling labuyo",
     "Coconut milk",
     "Strawberry purée",
     "Sugar"
    ],
    "steps": [
     "Blend chili with coconut milk and sugar.",
     "Add strawberry purée.",
     "Churn and freeze until set."
    ],
    "whereToTry": [
     "Legazpi and other parts of Albay"
    ],
    "whenEaten": "Dessert or a hot-day treat.",
    "sources": [
     {
      "title": "Wikipedia: Sili ice cream",
      "url": "https://en.wikipedia.org/wiki/Sili_ice_cream"
     },
     {
      "title": "Rappler: Best of Bicol",
      "url": "https://rappler.com/life-and-style/food-drinks/best-of-bicol-must-try-dishes-delicacies"
     }
    ]
   }
  ]
 },
 "western-visayas": {
  "provinces": [
   "Aklan",
   "Antique",
   "Capiz",
   "Guimaras",
   "Iloilo"
  ],
  "intro": "Panay and Guimaras mix rice-and-coconut cooking with old Chinese and Spanish ties, centred on Iloilo, whose Molo district was once its Chinatown. Soups and noodles are the region's signature, often soured with native fruit like batuan. Capiz and Aklan add seafood and coconut-heavy home cooking.",
  "sources": [
   {
    "title": "Manila Bulletin: La Paz batchoy, pancit molo, Iloilo's soups for the soul",
    "url": "https://mb.com.ph/2018/07/22/la-paz-batchoy-pancit-molo-iloilos-soups-for-the-soul"
   },
   {
    "title": "Inquirer: Getting to know Capiz through its food and people",
    "url": "https://plus.inquirer.net/lifestyle/getting-to-know-capiz-through-its-food-and-people"
   }
  ],
  "dishes": [
   {
    "id": "la-paz-batchoy",
    "name": "La Paz batchoy",
    "local": "Batsoy",
    "origin": "La Paz, Iloilo City",
    "wiki": "Batchoy",
    "tag": "Known nationwide",
    "hook": "Noodle soup built from butchers' scraps, topped with crushed chicharon.",
    "what": "A noodle soup from the La Paz district of Iloilo City. It is believed to have started with local butchers who used bones and scraps for a slow-cooked broth. Several families claim the original recipe, with stalls dating to the 1920s to 1940s.",
    "ingredients": [
     "Round egg noodles (miki)",
     "Pork and beef bone broth, sometimes with shrimp",
     "Pork offal (liver, heart, spleen)",
     "Sliced beef or pork",
     "Crushed chicharon",
     "Leeks or fried garlic",
     "Raw egg (optional)"
    ],
    "steps": [
     "Simmer pork and beef bones for hours to make the broth.",
     "Cook the meats and offal until tender, then slice thin.",
     "Boil the egg noodles and place them in a bowl.",
     "Ladle hot broth over the noodles.",
     "Top with the meats, crushed chicharon and leeks or fried garlic.",
     "Crack a raw egg on top if you like."
    ],
    "whereToTry": [
     "La Paz Public Market and the La Paz district, Iloilo City, home to the long-running batchoy houses"
    ],
    "whenEaten": "Any time of day, often as a merienda or late-night bowl.",
    "sources": [
     {
      "title": "Manila Bulletin",
      "url": "https://mb.com.ph/2018/07/22/la-paz-batchoy-pancit-molo-iloilos-soups-for-the-soul"
     },
     {
      "title": "Wikipedia: Batchoy",
      "url": "https://en.wikipedia.org/wiki/Batchoy"
     }
    ]
   },
   {
    "id": "pancit-molo",
    "name": "Pancit molo",
    "local": "",
    "origin": "Molo district, Iloilo City",
    "wiki": "Pancit molo",
    "tag": "Regional staple",
    "hook": "A pork dumpling soup with no noodles at all.",
    "what": "Despite the name, there are no noodles. It is a chicken broth with pork dumplings that comes from households in Molo, once Iloilo's Chinese quarter. It is served at fiestas and family occasions.",
    "ingredients": [
     "Wonton-style molo wrappers",
     "Ground pork",
     "Shredded chicken and shrimp",
     "Chicken broth",
     "Green onions or local chives (kusay)",
     "Fried garlic",
     "White pepper"
    ],
    "steps": [
     "Season ground pork with spices for the filling.",
     "Fill each wrapper and fold it into a small flower shape, sealing with egg wash.",
     "Make the chicken broth separately.",
     "Drop the dumplings into the simmering broth until cooked.",
     "Serve hot, garnished with green onions, fried garlic and white pepper."
    ],
    "whereToTry": [
     "Molo district, Iloilo City"
    ],
    "whenEaten": "Fiestas (including Molo's annual fiesta) and special family meals.",
    "sources": [
     {
      "title": "Manila Bulletin",
      "url": "https://mb.com.ph/2018/07/22/la-paz-batchoy-pancit-molo-iloilos-soups-for-the-soul"
     },
     {
      "title": "Wikipedia: Pancit molo",
      "url": "https://en.wikipedia.org/wiki/Pancit_molo"
     }
    ]
   },
   {
    "id": "kbl",
    "name": "Kadyos, baboy, kag langka (KBL)",
    "local": "Kadyos, baboy, kag langka",
    "origin": "Hiligaynon areas, Western Visayas",
    "wiki": "Kadyos, baboy, kag langka",
    "tag": "Regional staple",
    "hook": "A purple, sour pork soup with pigeon peas and jackfruit.",
    "what": "A pork soup of the Hiligaynon people. The pigeon peas (kadyos) turn the broth purple, and it is traditionally soured with batuan, a local fruit. Tamarind can stand in for batuan.",
    "ingredients": [
     "Pork hock (pata)",
     "Kadyos (pigeon peas)",
     "Young jackfruit (langka)",
     "Batuan fruit or tamarind",
     "Lemongrass",
     "Onion and chili",
     "Fish sauce",
     "Greens such as sweet potato leaves"
    ],
    "steps": [
     "Boil the pork hock with lemongrass and onion until tender.",
     "Add the pigeon peas and cook until soft.",
     "Add the jackfruit and the souring fruit (batuan or tamarind).",
     "Season with fish sauce and add the chilies and greens.",
     "Serve hot with rice."
    ],
    "whereToTry": [
     "Home-style eateries and market carinderias around Iloilo City"
    ],
    "whenEaten": "Lunch or dinner as a main dish with rice.",
    "sources": [
     {
      "title": "Wikipedia: Kadyos, baboy, kag langka",
      "url": "https://en.wikipedia.org/wiki/Kadyos,_baboy,_kag_langka"
     }
    ]
   },
   {
    "id": "inubarang-manok",
    "name": "Inubarang manok",
    "local": "Inubaran",
    "origin": "Aklan",
    "tag": "Regional staple",
    "hook": "Chicken in coconut milk with banana pith and lemongrass.",
    "what": "An Aklanon chicken stew in coconut milk. The name means cooked with ubad, the soft pith of a young banana trunk. It is traditionally soured with batuan or libas leaves.",
    "ingredients": [
     "Chicken",
     "Diced banana pith (ubad)",
     "Coconut milk or cream",
     "Batuan or libas leaves",
     "Lemongrass",
     "Spices"
    ],
    "steps": [
     "Sauté the chicken with aromatics and lemongrass.",
     "Add coconut milk and simmer.",
     "Add the diced banana pith.",
     "Add the souring agent (batuan or libas).",
     "Simmer until the chicken is tender and the sauce thickens."
    ],
    "whereToTry": [
     "Aklan towns and Panay home kitchens; Panay Bukidnon cultural events also serve a related version"
    ],
    "whenEaten": "Family meals and gatherings.",
    "sources": [
     {
      "title": "Wikipedia: Inubaran",
      "url": "https://en.wikipedia.org/wiki/Inubaran"
     },
     {
      "title": "Inquirer: Capiz food",
      "url": "https://plus.inquirer.net/lifestyle/getting-to-know-capiz-through-its-food-and-people"
     }
    ]
   },
   {
    "id": "puso-capiz",
    "name": "Capiz pusô",
    "local": "Pusô",
    "origin": "Capiz",
    "tag": "Local secret",
    "hook": "Coconut-leaf rice simmered in tuba until it turns dark and sweet.",
    "what": "In Capiz, rice packed in woven coconut-leaf pouches is cooked about five hours in tuba vinegar until it turns molasses-like, and is eaten as a dessert. This is different from the plain pusô used as a rice side elsewhere.",
    "ingredients": [
     "Rice",
     "Coconut leaves",
     "Tuba vinegar"
    ],
    "steps": [
     "Weave coconut leaves into pouches and tie them in pairs.",
     "Fill each pouch with rice.",
     "Boil the pouches in tuba vinegar for about five hours.",
     "Cool and serve as a sweet snack."
    ],
    "whereToTry": [
     "Roxas City and other Capiz towns, from home cooks selling by the piece"
    ],
    "whenEaten": "As a dessert or snack.",
    "sources": [
     {
      "title": "Inquirer: Getting to know Capiz",
      "url": "https://plus.inquirer.net/lifestyle/getting-to-know-capiz-through-its-food-and-people"
     }
    ]
   }
  ]
 },
 "nir": {
  "provinces": [
   "Negros Occidental",
   "Negros Oriental",
   "Siquijor"
  ],
  "intro": "Negros is sugar country, so muscovado and sweets run through the food, from Bacolod's piaya to Dumaguete's pastries. The Ilonggo-influenced west favours grilled meat and sour soups, while the east leans on Cebuano cooking and breakfast rice cakes.",
  "sources": [
   {
    "title": "Inquirer: Under a Piaya Moon",
    "url": "https://lifestyle.inquirer.net/?p=508836"
   },
   {
    "title": "Wikipedia: Chicken inasal",
    "url": "https://en.wikipedia.org/wiki/Chicken_inasal"
   }
  ],
  "dishes": [
   {
    "id": "chicken-inasal",
    "name": "Bacolod chicken inasal",
    "local": "Manok nga inasal",
    "origin": "Bacolod City",
    "wiki": "Chicken inasal",
    "tag": "Known nationwide",
    "hook": "Charcoal chicken basted with annatto oil, with a slightly sour edge.",
    "what": "A Visayan grilled chicken. Banoy Velez of Oton, Iloilo, is credited with introducing it in Bacolod in 1946, and it took off in the 1970s along Cuadra Street, known as Chicken Alley. Bacolod's version is a bit sour, compared with Iloilo's sweeter one.",
    "ingredients": [
     "Chicken",
     "Calamansi",
     "Coconut vinegar",
     "Black pepper",
     "Annatto (atsuete) oil",
     "Lemongrass and garlic (common additions)",
     "Sinamak vinegar for dipping"
    ],
    "steps": [
     "Marinate chicken in calamansi, vinegar and pepper.",
     "Grill over hot coals.",
     "Baste often with the marinade and annatto oil.",
     "Serve with rice, calamansi, soy sauce and chicken oil.",
     "Dip in sinamak, a spiced palm vinegar."
    ],
    "whereToTry": [
     "Manokan Country, M. Ferrero St., Bacolod (rows of open-air inasal stalls)"
    ],
    "whenEaten": "Lunch or dinner, often eaten by hand.",
    "sources": [
     {
      "title": "Wikipedia: Chicken inasal",
      "url": "https://en.wikipedia.org/wiki/Chicken_inasal"
     },
     {
      "title": "Inquirer: Under a Piaya Moon",
      "url": "https://lifestyle.inquirer.net/?p=508836"
     }
    ]
   },
   {
    "id": "piaya",
    "name": "Piaya",
    "local": "Piyaya",
    "origin": "Negros Occidental",
    "wiki": "Piaya (food)",
    "tag": "Regional staple",
    "hook": "Flat, flaky bread with a caramelised muscovado centre.",
    "what": "A flat unleavened bread, especially popular in Negros Occidental. Muscovado sugar and water make the filling, and sesame seeds go on top. Ube and mango fillings exist too.",
    "ingredients": [
     "Flour dough",
     "Muscovado sugar",
     "Water",
     "Sesame seeds"
    ],
    "steps": [
     "Mix muscovado sugar with water into a filling.",
     "Wrap the filling in a ball of dough.",
     "Flatten it with a rolling pin.",
     "Sprinkle with sesame seeds.",
     "Cook on a griddle until golden and eat warm."
    ],
    "whereToTry": [
     "Pasalubong shops in Bacolod and Silay"
    ],
    "whenEaten": "Snack, breakfast, and the classic pasalubong from Negros.",
    "sources": [
     {
      "title": "Wikipedia: Piaya",
      "url": "https://en.wikipedia.org/wiki/Piaya_(food)"
     },
     {
      "title": "Inquirer: Under a Piaya Moon",
      "url": "https://lifestyle.inquirer.net/?p=508836"
     }
    ]
   },
   {
    "id": "silvanas",
    "name": "Dumaguete silvanas",
    "local": "Silvanas",
    "origin": "Dumaguete, Negros Oriental",
    "wiki": "Silvana (food)",
    "tag": "Regional staple",
    "hook": "Frozen buttercream cookie sandwich, Dumaguete's signature pasalubong.",
    "what": "A frozen cookie sandwich with buttercream filling, treated as Dumaguete's pride and a standard pasalubong. The Dumaguete maker Sans Rival keeps its recipe secret.",
    "ingredients": [
     "Cookie wafers",
     "Buttercream filling (exact recipe is a trade secret)"
    ],
    "steps": [
     "Bake the cookie wafers.",
     "Sandwich buttercream between two wafers.",
     "Freeze until firm.",
     "Serve cold."
    ],
    "whereToTry": [
     "Sans Rival Cakes & Pastries, Dumaguete",
     "Pasalubong shops in Dumaguete"
    ],
    "whenEaten": "Dessert or gift, kept frozen.",
    "sources": [
     {
      "title": "Philstar: Things you need to know about Dumaguete's silvanas",
      "url": "https://philstar.com/food-and-leisure/2024/05/30/2359110/things-you-need-know-about-dumaguetes-silvanas"
     },
     {
      "title": "Rappler: Dessert tripping in the Visayas",
      "url": "https://www.rappler.com/life-and-style/travel/ph-travel/34195-dessert-tripping-visayas"
     }
    ]
   },
   {
    "id": "cansi",
    "name": "Cansi",
    "local": "Cansi",
    "origin": "Bacolod",
    "tag": "Local secret",
    "wiki": "Cansi",
    "hook": "Beef shank soup soured with batuan, Bacolod's answer to bulalo.",
    "what": "A sour beef soup flavoured with batuan fruit and slow-cooked beef. It is a Bacolod favourite that most Filipinos outside Negros have not tried.",
    "ingredients": [
     "Beef shank with bone marrow",
     "Batuan fruit",
     "Lemongrass",
     "Onion"
    ],
    "steps": [
     "Simmer the beef shank with aromatics until very tender.",
     "Add batuan to sour the broth.",
     "Season and serve hot with rice."
    ],
    "whereToTry": [
     "Cansi houses around Narra Avenue, Bacolod"
    ],
    "whenEaten": "Lunch or dinner.",
    "sources": [
     {
      "title": "Inquirer: Under a Piaya Moon",
      "url": "https://lifestyle.inquirer.net/?p=508836"
     }
    ]
   }
  ]
 },
 "central-visayas": {
  "provinces": [
   "Bohol",
   "Cebu"
  ],
  "intro": "Cebu's food grew up around its port and its markets, with Hokkien Chinese influence in snacks like ngohiong and a strong dried-fish trade. Cebuano cooking is known for pusô, rice woven into coconut leaf, and rich street food. Bohol adds sweets such as kalamay from Jagna.",
  "sources": [
   {
    "title": "Wikipedia: Tuslob buwa",
    "url": "https://en.wikipedia.org/wiki/Tuslob_buwa"
   },
   {
    "title": "Wikipedia: Ngohiong",
    "url": "https://en.wikipedia.org/wiki/Ngohiong"
   }
  ],
  "dishes": [
   {
    "id": "tuslob-buwa",
    "name": "Tuslob buwa",
    "local": "Tuslob buwa",
    "origin": "Pasil and Suba, Cebu City",
    "wiki": "Tuslob buwa",
    "tag": "Local secret",
    "hook": "Dip pusô into a shared wok of bubbling pork brain sauce.",
    "what": "A street food from the barangays of Pasil and Suba. Pork brain is sautéed with onion, garlic, soy sauce and stock in a wok, and diners dip rice into it. Earlier versions used pork offal or humba sauce.",
    "ingredients": [
     "Pork brain (otok)",
     "Onion and garlic",
     "Soy sauce",
     "Pork stock",
     "Oil",
     "Pusô (rice in coconut leaf)"
    ],
    "steps": [
     "Heat oil in a wok.",
     "Sauté onion and garlic.",
     "Add the pork brain and break it up.",
     "Pour in soy sauce and pork stock and let it bubble.",
     "Dip pusô into the shared wok, and pay per piece."
    ],
    "whereToTry": [
     "Street stalls in Pasil and Suba, Cebu City"
    ],
    "whenEaten": "Evenings and late-night snacking.",
    "sources": [
     {
      "title": "Wikipedia: Tuslob buwa",
      "url": "https://en.wikipedia.org/wiki/Tuslob_buwa"
     },
     {
      "title": "DLSU AGPCI: Tuslob buwa",
      "url": "https://agpci.dlsu.edu.ph/agpci/article.php?a=14167"
     }
    ]
   },
   {
    "id": "ngohiong",
    "name": "Ngohiong",
    "local": "Ngo hiong",
    "origin": "Cebu City",
    "wiki": "Ngohiong",
    "tag": "Regional staple",
    "hook": "Five-spice pork roll, Cebu's take on a Hokkien snack.",
    "what": "A Cebuano version of the Hokkien ngo hiang, closely related to kikiam. It is a lumpia-style roll seasoned with five-spice powder.",
    "ingredients": [
     "Ground pork or shrimp",
     "Garlic, onion, spring onion",
     "Five-spice powder",
     "Black pepper",
     "Julienned jicama or heart of palm",
     "Lumpia wrapper"
    ],
    "steps": [
     "Mix the filling with five-spice powder and pepper.",
     "Wrap it in lumpia wrappers.",
     "Deep-fry until crisp.",
     "Serve with sweet-and-sour or spicy sauce."
    ],
    "whereToTry": [
     "Snack stalls and eateries in Cebu City"
    ],
    "whenEaten": "Snack or appetizer, hot or warm.",
    "sources": [
     {
      "title": "Wikipedia: Ngohiong",
      "url": "https://en.wikipedia.org/wiki/Ngohiong"
     }
    ]
   },
   {
    "id": "puso",
    "name": "Pusô",
    "local": "Pusô",
    "origin": "Cebu",
    "wiki": "Pusô",
    "tag": "Regional staple",
    "hook": "Hanging rice: rice boiled in a woven coconut-leaf pouch.",
    "what": "Cooked rice in a woven coconut leaf pouch shaped like a banana blossom. It is a Cebuano picnic staple, eaten with barbecue, lechon and tuslob buwa.",
    "ingredients": [
     "Rice",
     "Coconut leaves"
    ],
    "steps": [
     "Weave a pouch from coconut leaf.",
     "Fill it halfway with rice.",
     "Close and tighten the pouch.",
     "Boil about 30 minutes.",
     "Cut it in half and eat without a plate."
    ],
    "whereToTry": [
     "Barbecue stalls and markets across Cebu"
    ],
    "whenEaten": "With grilled food and street snacks.",
    "sources": [
     {
      "title": "Cebu Daily News: Puso",
      "url": "https://cebudailynews.inquirer.net/183999/puso/amp"
     }
    ]
   },
   {
    "id": "bohol-calamay",
    "name": "Bohol kalamay",
    "local": "Calamay",
    "origin": "Jagna, Bohol",
    "wiki": "Calamay",
    "tag": "Regional staple",
    "hook": "Sticky sweet sold in a sealed coconut shell.",
    "what": "A glutinous rice, coconut milk and sugar sweet. Bohol's best-known variety is associated with Jagna, where a priest is said to have taught the method.",
    "ingredients": [
     "Glutinous rice flour",
     "Coconut milk",
     "Muscovado sugar"
    ],
    "steps": [
     "Cook coconut milk and sugar into latik curds.",
     "Add the ground rice and coconut milk mix.",
     "Stir over a wood fire for hours.",
     "Cook until it darkens and pulls from the pan.",
     "Pour into coconut shells and seal."
    ],
    "whereToTry": [
     "Jagna, Bohol",
     "Tagbilaran pasalubong shops and the airport (buy in Jagna for the real thing)"
    ],
    "whenEaten": "Dessert and pasalubong.",
    "sources": [
     {
      "title": "Wikipedia: Calamay",
      "url": "https://en.wikipedia.org/wiki/Calamay"
     },
     {
      "title": "bohol-philippines.com",
      "url": "https://www.bohol-philippines.com/calamay.html"
     }
    ]
   },
   {
    "id": "danggit",
    "name": "Danggit",
    "local": "Danggit",
    "origin": "Cebu (Bantayan Island link)",
    "wiki": "Daing",
    "tag": "Regional staple",
    "hook": "Crispy dried rabbitfish, a breakfast and souvenir favourite.",
    "what": "Danggit is rabbitfish, salted and sun-dried like other daing. It is one of the best sellers at Cebu's Tabo-an market.",
    "ingredients": [
     "Rabbitfish (danggit)",
     "Salt",
     "Vinegar for dipping"
    ],
    "steps": [
     "Gut and salt the fish.",
     "Sun-dry until firm.",
     "Fry or grill until crisp.",
     "Serve with rice and vinegar."
    ],
    "whereToTry": [
     "Tabo-an market, Cebu City",
     "Bantayan Island markets"
    ],
    "whenEaten": "Breakfast, with rice and vinegar.",
    "sources": [
     {
      "title": "Wikipedia: Daing",
      "url": "https://en.wikipedia.org/wiki/Danggit"
     },
     {
      "title": "Philstar: The thriving buwad business in Cebu",
      "url": "https://philstar.com/cebu-business/2007/04/16/394824/thriving-buwad-business-cebu"
     }
    ]
   }
  ]
 },
 "eastern-visayas": {
  "provinces": [
   "Biliran",
   "Eastern Samar",
   "Leyte",
   "Northern Samar",
   "Samar",
   "Southern Leyte"
  ],
  "intro": "Waray cooking is built on root crops like taro and cassava, rice cakes (kakanin) and coconut. Samar and Leyte are known for sweets and steamed snacks that few people outside the region know, often made in home kitchens and sold as pasalubong.",
  "sources": [
   {
    "title": "Inquirer: Samar's secret specialties revealed",
    "url": "https://lifestyle.inquirer.net/?p=359006"
   },
   {
    "title": "Wikipedia: Binagol",
    "url": "https://en.wikipedia.org/wiki/Binagol"
   }
  ],
  "dishes": [
   {
    "id": "binagol",
    "name": "Binagol",
    "local": "Binagol",
    "origin": "Leyte and Samar",
    "wiki": "Binagol",
    "tag": "Regional staple",
    "hook": "Mashed taro pudding steamed in a coconut shell.",
    "what": "A sweet of the Waray people. The name means placed in a coconut shell. It is a taro pudding with coconut milk and condensed milk, usually studded with nuts.",
    "ingredients": [
     "Taro corms (talyan or gabi)",
     "Condensed milk",
     "Sugar",
     "Coconut milk",
     "Egg yolks",
     "Banana leaf"
    ],
    "steps": [
     "Mash the taro.",
     "Mix it with sugar, milk and coconut milk.",
     "Spoon it into half a coconut shell.",
     "Wrap in banana leaf and tie.",
     "Steam for hours (up to about eight) until set."
    ],
    "whereToTry": [
     "Tacloban and other Leyte and Samar towns, as pasalubong"
    ],
    "whenEaten": "Dessert and gift.",
    "sources": [
     {
      "title": "Wikipedia: Binagol",
      "url": "https://en.wikipedia.org/wiki/Binagol"
     },
     {
      "title": "Inquirer",
      "url": "https://lifestyle.inquirer.net/?p=359006"
     }
    ]
   },
   {
    "id": "moron",
    "name": "Morón",
    "local": "Morón",
    "origin": "Tacloban, Leyte and Eastern Samar",
    "wiki": "Morón (food)",
    "tag": "Regional staple",
    "hook": "Chocolate rice cake steamed in banana leaf.",
    "what": "A chocolate suman from the Waray of Eastern Visayas, sold in banana-leaf bundles.",
    "ingredients": [
     "Glutinous rice and regular rice",
     "Coconut milk",
     "Sugar",
     "Tablea or cocoa",
     "Butter",
     "Banana leaf"
    ],
    "steps": [
     "Soak and grind the rice.",
     "Soak it in coconut milk.",
     "Cook with sugar and chocolate, stirring until thick.",
     "Cool, then wrap in buttered banana leaf.",
     "Steam about 30 minutes."
    ],
    "whereToTry": [
     "Tacloban markets and pasalubong stalls"
    ],
    "whenEaten": "With coffee or sikwate, at festivals, birthdays and wakes.",
    "sources": [
     {
      "title": "Wikipedia: Morón (food)",
      "url": "https://en.wikipedia.org/wiki/Mor%C3%B3n_(food)"
     }
    ]
   },
   {
    "id": "sagmani",
    "name": "Sagmani",
    "local": "Sagmani",
    "origin": "Samar",
    "tag": "Local secret",
    "hook": "Taro stuffed into taro, with peanuts and anise.",
    "what": "A Samar sweet of grated taro sautéed with margarine, anise and brown sugar, mixed with roasted peanuts and stuffed into gabi.",
    "ingredients": [
     "Grated taro",
     "Margarine",
     "Anise",
     "Brown sugar",
     "Roasted peanuts"
    ],
    "steps": [
     "Sauté grated taro with margarine, anise and brown sugar.",
     "Mix in roasted peanuts.",
     "Stuff the mixture into taro.",
     "Steam for about two hours."
    ],
    "whereToTry": [
     "Home kitchens and local sellers in Samar"
    ],
    "whenEaten": "Snack or dessert.",
    "sources": [
     {
      "title": "Inquirer: Samar's secret specialties",
      "url": "https://lifestyle.inquirer.net/?p=359006"
     }
    ]
   },
   {
    "id": "bola-catalana",
    "name": "Bola Catalana",
    "local": "Bola Catalana",
    "origin": "Catbalogan, Samar",
    "tag": "Local secret",
    "hook": "A Spanish-style meat roll in a Samar kitchen.",
    "what": "An embutido-style roll of ground pork, peas, raisins, egg and sausage, wrapped in caul fat and baked.",
    "ingredients": [
     "Ground pork",
     "Peas and raisins",
     "Egg and sausage",
     "Bell pepper",
     "Milk and breadcrumbs",
     "Caul fat"
    ],
    "steps": [
     "Mix ground pork with peas, raisins, milk and breadcrumbs.",
     "Add egg, sausage and bell pepper.",
     "Shape the roll and wrap in caul fat.",
     "Bake until cooked through."
    ],
    "whereToTry": [
     "Catbalogan, Samar, at special-occasion tables"
    ],
    "whenEaten": "Fiestas and celebrations.",
    "sources": [
     {
      "title": "Inquirer: Samar's secret specialties",
      "url": "https://lifestyle.inquirer.net/?p=359006"
     }
    ]
   },
   {
    "id": "tamalos",
    "name": "Tamalos",
    "local": "Tamalos",
    "origin": "Samar",
    "tag": "Local secret",
    "hook": "Pork adobo on masa, steamed with a peanut-annatto chili sauce.",
    "what": "A Samar dish of pork adobo on masa spread over banana leaf, topped with a thick chili, annatto and peanut sauce, then steamed.",
    "ingredients": [
     "Pork adobo",
     "Masa",
     "Chili, annatto and peanut sauce",
     "Banana leaf"
    ],
    "steps": [
     "Spread masa on banana leaf.",
     "Add pork adobo.",
     "Top with the chili-annatto-peanut sauce.",
     "Wrap and steam."
    ],
    "whereToTry": [
     "Samar home cooks and local markets"
    ],
    "whenEaten": "Special meals and gatherings.",
    "sources": [
     {
      "title": "Inquirer: Samar's secret specialties",
      "url": "https://lifestyle.inquirer.net/?p=359006"
     }
    ]
   }
  ]
 },
 "zamboanga": {
  "provinces": [
   "Zamboanga del Norte",
   "Zamboanga del Sur",
   "Zamboanga Sibugay",
   "Sulu"
  ],
  "intro": "Zamboanga sits where Spanish-era Chavacano culture meets Tausug, Sama and Subanen traditions, so its table mixes coconut-milk curries, charred spice pastes and satay-style grills. Crabs and shellfish from the Sulu and Moro Gulf waters shape the seaside cooking, and Sulu's Tausug dishes lean on turmeric, lemongrass and burnt coconut.",
  "sources": [
   {
    "title": "Zamboanga City, Wikipedia (cuisine section)",
    "url": "https://en.wikipedia.org/wiki/Zamboanga_City"
   },
   {
    "title": "Beef piyassak, tiyulah itum and more, Inquirer Lifestyle",
    "url": "https://lifestyle.inquirer.net/?p=229818"
   }
  ],
  "dishes": [
   {
    "id": "curacha-alavar",
    "name": "Curacha Alavar",
    "local": "Curacha con salsa Alavar",
    "origin": "Zamboanga City",
    "hook": "Red spanner crab in a secret coconut and crab-fat sauce.",
    "tag": "Regional staple",
    "what": "Spanner crab (curacha) served in a rich sauce of coconut milk, crab fat and spices. The sauce was created in 1973 by Maria Teresa Camins Alavar and first served at Alavar Seafood Restaurant. It is a variation on ginataang curacha, crab in coconut milk.",
    "ingredients": [
     "Spanner crab (curacha)",
     "Garlic",
     "Ginger",
     "Salt",
     "Alavar sauce (coconut milk, crab fat, spices)"
    ],
    "steps": [
     "Steam or boil the crab with garlic, ginger and salt.",
     "Prepare the sauce from coconut milk, crab fat and spices.",
     "Coat the crab in the sauce.",
     "Serve hot or at room temperature."
    ],
    "whereToTry": [
     "Zamboanga City seafood restaurants"
    ],
    "whenEaten": "Special meals and when visiting Zamboanga City.",
    "sources": [
     {
      "title": "Curacha Alavar, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Curacha_Alavar"
     },
     {
      "title": "Inquirer Lifestyle",
      "url": "https://lifestyle.inquirer.net/?p=229818"
     }
    ]
   },
   {
    "id": "tiyula-itum",
    "name": "Tiyula itum",
    "local": "Tiyulah itum",
    "origin": "Sulu (Tausug)",
    "hook": "A black beef soup colored by burnt coconut.",
    "tag": "Regional staple",
    "wiki": "Tiyula itum",
    "what": "A braised beef or goat soup of the Tausug people of Sulu, Basilan, Tawi-Tawi and the Zamboanga Peninsula. Charred coconut turns the broth black, gray or greenish. It is related to tinola and nilaga.",
    "ingredients": [
     "Beef or goat",
     "Charred coconut meat",
     "Pamapa spice mix",
     "Garlic",
     "Onion",
     "Turmeric",
     "Ginger",
     "Lengkuas (galangal)",
     "Lemongrass",
     "Black pepper"
    ],
    "steps": [
     "Pound the spice mix and powdered burnt coconut and rub it on the meat.",
     "Fry the meat with garlic, onion, turmeric, ginger and lengkuas until lightly browned.",
     "Add water and the remaining aromatics.",
     "Simmer until the meat is tender.",
     "Serve hot with white rice or tamu rice cakes."
    ],
    "whereToTry": [
     "Tausug and Muslim eateries in Zamboanga City"
    ],
    "whenEaten": "Weddings and Hari Raya celebrations, and as an everyday meal.",
    "sources": [
     {
      "title": "Tiyula itum, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Tiyula_itum"
     },
     {
      "title": "Inquirer Lifestyle",
      "url": "https://lifestyle.inquirer.net/?p=229818"
     }
    ]
   },
   {
    "id": "satti",
    "name": "Satti",
    "local": "Satti",
    "origin": "Sulu Archipelago and Zamboanga",
    "hook": "Three small skewers of grilled meat in warm peanut sauce.",
    "tag": "Regional staple",
    "wiki": "Satti",
    "what": "The Filipino version of satay, common in Zamboanga, the Sulu Archipelago and Tawi-Tawi. It is especially associated with Tausug cuisine and is often eaten for breakfast. A serving usually has three small strips of roasted meat on a stick.",
    "ingredients": [
     "Chicken or beef (sometimes pork or liver)",
     "Marinade spices",
     "Peanut-based sauce",
     "Ta'mu (pusô) rice cakes"
    ],
    "steps": [
     "Cut the meat into small strips and season it.",
     "Thread three strips on each stick.",
     "Roast over charcoal.",
     "Serve with a bowl of warm peanut sauce and rice cakes."
    ],
    "whereToTry": [
     "Street stalls and Tausug eateries in Zamboanga City"
    ],
    "whenEaten": "Breakfast, and as a snack.",
    "sources": [
     {
      "title": "Satay, Wikipedia (Zamboanga and Sulu section)",
      "url": "https://en.wikipedia.org/wiki/Satay"
     }
    ]
   },
   {
    "id": "piyanggang",
    "name": "Piyanggang manok",
    "local": "Piyanggang",
    "origin": "Sulu (Tausug)",
    "hook": "Chicken in a black burnt-coconut and turmeric sauce.",
    "tag": "Local secret",
    "what": "A Tausug chicken dish, related to tiyula itum, braised in coconut milk and ground burnt coconut. The name means grilled or roasted chicken, and the finished dish is characteristically black.",
    "ingredients": [
     "Chicken",
     "Ground burnt coconut",
     "Coconut milk",
     "Turmeric",
     "Onion",
     "Lemongrass",
     "Ginger",
     "Garlic",
     "Siling haba"
    ],
    "steps": [
     "Optionally grill the chicken first.",
     "Make a paste of the aromatics and ground burnt coconut.",
     "Coat the chicken in the mixture.",
     "Braise in coconut milk until tender."
    ],
    "whereToTry": [
     "Tausug homes and eateries in Zamboanga City"
    ],
    "whenEaten": "Family meals and celebrations.",
    "sources": [
     {
      "title": "Piyanggang manok, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Pyanggang"
     }
    ]
   }
  ]
 },
 "northern-mindanao": {
  "provinces": [
   "Bukidnon",
   "Camiguin",
   "Lanao del Norte",
   "Misamis Occidental",
   "Misamis Oriental"
  ],
  "intro": "Northern Mindanao runs from the Bukidnon highlands, where corn and cattle country shapes the cooking, to the coast and the volcanic island of Camiguin. Visayan settlers, Maranao neighbors in Lanao and a long baking tradition on Camiguin all leave marks on what is eaten.",
  "sources": [
   {
    "title": "Chookies, binaki, hugot & more from Cagayan de Oro, Philstar",
    "url": "https://www.philstar.com/food-and-leisure/2018/05/10/1813653/chookies-binaki-hugot-more-cagayan-de-oro"
   }
  ],
  "dishes": [
   {
    "id": "binaki",
    "name": "Binaki",
    "local": "Binaki",
    "origin": "Bukidnon",
    "hook": "Sweet steamed young-corn cake in a husk.",
    "tag": "Regional staple",
    "wiki": "Binaki",
    "what": "A sweet, steamed corn tamale made from grated young corn, associated with Bukidnon (and independently with Bogo, Cebu). Cagayan de Oro writers call it a popular street food with a dense, cornbread-like texture.",
    "ingredients": [
     "Grated young corn",
     "Coconut milk or milk",
     "Butter or margarine",
     "Sugar",
     "Baking powder",
     "Corn husks"
    ],
    "steps": [
     "Grate young corn into a coarse meal.",
     "Mix with the liquid, fat, sugar and baking powder.",
     "Scoop into corn husks.",
     "Steam until firm."
    ],
    "whereToTry": [
     "Street vendors and markets in Cagayan de Oro and Bukidnon"
    ],
    "whenEaten": "Snack or merienda.",
    "sources": [
     {
      "title": "Binaki, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Binaki"
     },
     {
      "title": "Philstar",
      "url": "https://www.philstar.com/food-and-leisure/2018/05/10/1813653/chookies-binaki-hugot-more-cagayan-de-oro"
     }
    ]
   },
   {
    "id": "pastel-camiguin",
    "name": "Pastel de Camiguín",
    "local": "Pastel",
    "origin": "Camiguin",
    "hook": "Soft bun with a sweet yema custard center.",
    "tag": "Regional staple",
    "wiki": "Pastel de Camiguín",
    "what": "A soft Filipino bun from Camiguin. The original filling is yema (custard); newer fillings include ube, mocha, cheese and durian. The heirloom recipe is credited to Eleanor Popera Jose and her family, who began selling it commercially on January 8, 1990 as Vjandep Pastel.",
    "ingredients": [
     "Soft bread dough",
     "Yema custard filling"
    ],
    "steps": [
     "Prepare a soft bread dough.",
     "Cook the yema custard filling.",
     "Fill the buns and shape them.",
     "Bake until golden."
    ],
    "whereToTry": [
     "Camiguin Island pasalubong shops",
     "Cagayan de Oro"
    ],
    "whenEaten": "Snack, and as a gift to bring home.",
    "sources": [
     {
      "title": "Pastel de Camiguín, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Pastel_de_Camigu%C3%ADn"
     }
    ]
   },
   {
    "id": "surol",
    "name": "Surol",
    "local": "Surol",
    "origin": "Camiguin",
    "hook": "Camiguin chicken stew with coconut milk and native oregano.",
    "tag": "Local secret",
    "what": "A chicken stew from Camiguin cooked in coconut milk with fresh native oregano.",
    "ingredients": [
     "Chicken",
     "Coconut milk",
     "Fresh native oregano"
    ],
    "steps": [
     "Simmer the chicken in coconut milk.",
     "Add fresh native oregano.",
     "Cook until the chicken is tender and the sauce is fragrant."
    ],
    "whereToTry": [
     "Camiguin eateries"
    ],
    "whenEaten": "Lunch or dinner.",
    "sources": [
     {
      "title": "Philstar",
      "url": "https://www.philstar.com/food-and-leisure/2018/05/10/1813653/chookies-binaki-hugot-more-cagayan-de-oro"
     }
    ]
   }
  ]
 },
 "davao": {
  "provinces": [
   "Davao de Oro",
   "Davao del Norte",
   "Davao del Sur",
   "Davao Occidental",
   "Davao Oriental"
  ],
  "intro": "Davao is the country's fruit basket and a tuna-eating coast. The region produces about 60% of the Philippines' durian, and markets and night stalls pair that with grilled and raw tuna.",
  "sources": [
   {
    "title": "A taste of Davao, SunStar Davao",
    "url": "https://www.sunstar.com.ph/davao/a-taste-of-davao"
   },
   {
    "title": "Durian, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Durian"
   }
  ],
  "dishes": [
   {
    "id": "durian",
    "name": "Durian",
    "local": "Durian",
    "origin": "Davao Region",
    "hook": "The 'king of fruits' at Davao's roadside stalls.",
    "tag": "Known nationwide",
    "wiki": "Durian",
    "what": "A spiky fruit with creamy, sweet and strongly scented flesh. Davao Region is the top Philippine producer, with about 60% of national output. Davao de Oro is where wild thornless mutations were found. Popular cultivars include Arancillo and Puyat.",
    "ingredients": [
     "Durian"
    ],
    "steps": [
     "Choose a fruit and have the vendor split it open.",
     "Eat the flesh fresh.",
     "Or look for ice cream, candy, shakes and pastries made from it."
    ],
    "whereToTry": [
     "Magsaysay Park fruit stands (Magsaysay Avenue, in front of the Chinatown arch)",
     "Bankerohan Market"
    ],
    "whenEaten": "During the harvest season.",
    "sources": [
     {
      "title": "Durian, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Durian"
     },
     {
      "title": "SunStar Davao",
      "url": "https://www.sunstar.com.ph/davao/a-taste-of-davao"
     }
    ]
   },
   {
    "id": "marang",
    "name": "Marang",
    "local": "Marang",
    "origin": "Davao Region",
    "hook": "Custard-soft fruit related to jackfruit.",
    "tag": "Regional staple",
    "wiki": "Artocarpus odoratissimus",
    "what": "Also called tarap, a Borneo-native fruit introduced to the Philippines. The white, grape-sized arils are juicy and creamy with hints of jackfruit. SunStar lists it among Davao's fruits, with soft, custard-like flesh.",
    "ingredients": [
     "Marang"
    ],
    "steps": [
     "Open the fruit when firm and ripened off the tree.",
     "Eat the arils fresh and quickly, since they lose flavor once opened.",
     "Seeds can be boiled or roasted."
    ],
    "whereToTry": [
     "Bankerohan Market and Magsaysay Park fruit stands"
    ],
    "whenEaten": "Fruit season; eaten as a snack or dessert.",
    "sources": [
     {
      "title": "Artocarpus odoratissimus, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Artocarpus_odoratissimus"
     },
     {
      "title": "SunStar Davao",
      "url": "https://www.sunstar.com.ph/davao/a-taste-of-davao"
     }
    ]
   },
   {
    "id": "davao-pomelo",
    "name": "Davao pomelo",
    "local": "Pomelo",
    "origin": "Davao Region",
    "hook": "Big, tangy citrus eaten fresh or in salads with prawns.",
    "tag": "Regional staple",
    "wiki": "Pomelo",
    "what": "A large citrus fruit with a refreshing, tangy bite, commonly sold in Davao. Hotel and restaurant menus pair it with prawns in a salad.",
    "ingredients": [
     "Pomelo",
     "Prawns (for the salad)"
    ],
    "steps": [
     "Peel away the thick rind and pith.",
     "Separate the segments.",
     "Eat fresh, or toss with prawns for a salad."
    ],
    "whereToTry": [
     "Bankerohan Market",
     "Magsaysay Park fruit stands"
    ],
    "whenEaten": "As fruit or a starter.",
    "sources": [
     {
      "title": "SunStar Davao",
      "url": "https://www.sunstar.com.ph/davao/a-taste-of-davao"
     }
    ]
   },
   {
    "id": "davao-kinilaw-tuna",
    "name": "Kinilaw na tuna",
    "local": "Kinilaw",
    "origin": "Davao coast",
    "hook": "Raw tuna cured in vinegar, calamansi, ginger and chili.",
    "tag": "Regional staple",
    "wiki": "Kinilaw",
    "what": "Raw tuna dressed with vinegar or calamansi juice and tossed with ginger, red onion and chili. SunStar links it to Davao's coastal dishes. Kinilaw as a technique is centuries old and found across the Visayas and Mindanao.",
    "ingredients": [
     "Fresh tuna",
     "Vinegar or calamansi",
     "Ginger",
     "Red onion",
     "Chili"
    ],
    "steps": [
     "Cut very fresh tuna into cubes.",
     "Marinate in vinegar or calamansi juice.",
     "Toss with ginger, red onion and chili.",
     "Serve cold, as an appetizer or with drinks."
    ],
    "whereToTry": [
     "Coastal restaurants around Davao City"
    ],
    "whenEaten": "Appetizer, lunch or pulutan.",
    "sources": [
     {
      "title": "Kinilaw, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Kinilaw"
     },
     {
      "title": "SunStar Davao",
      "url": "https://www.sunstar.com.ph/davao/a-taste-of-davao"
     }
    ]
   }
  ]
 },
 "soccsksargen": {
  "provinces": [
   "Cotabato",
   "Sarangani",
   "South Cotabato",
   "Sultan Kudarat"
  ],
  "intro": "This region combines the tuna port of General Santos, the T'boli highland lakes around Lake Sebu and Maguindanaon towns in Cotabato. Fresh sea fish, lake tilapia and rice-based sweets from Maguindanaon kitchens define what is eaten.",
  "sources": [
   {
    "title": "Discovering Flavors: What to Eat in South Cotabato",
    "url": "https://www.camella.com.ph/?p=122144"
   },
   {
    "title": "Lake Sebu's many ways of cooking tilapia, Inquirer",
    "url": "https://newsinfo.inquirer.net/?p=26637"
   }
  ],
  "dishes": [
   {
    "id": "gensan-tuna-panga",
    "name": "Grilled tuna panga",
    "local": "Panga ng tuna",
    "origin": "General Santos City",
    "hook": "Tuna jaw grilled over coals in the country's tuna capital.",
    "tag": "Regional staple",
    "wiki": "Grilled tuna panga",
    "what": "The jaw of the tuna, grilled until crisp outside and juicy inside. General Santos is called the Tuna Capital of the Philippines and has the country's second-largest daily fish landing after Navotas.",
    "ingredients": [
     "Tuna jaw (panga)",
     "Soy sauce",
     "Calamansi",
     "Oil"
    ],
    "steps": [
     "Brush the jaw with soy sauce, calamansi and oil.",
     "Grill over hot coals.",
     "Turn until the outside is crisp and savory.",
     "Serve with rice and a dipping sauce."
    ],
    "whereToTry": [
     "Restaurants and grills around General Santos City"
    ],
    "whenEaten": "Lunch and dinner; the Tuna Festival is held around September 5.",
    "sources": [
     {
      "title": "Inquirer Lifestyle on General Santos",
      "url": "https://lifestyle.inquirer.net/?p=177896"
     },
     {
      "title": "SunStar Davao on grilled tuna panga",
      "url": "https://www.sunstar.com.ph/davao/a-taste-of-davao"
     },
     {
      "title": "Camella, South Cotabato",
      "url": "https://www.camella.com.ph/?p=122144"
     }
    ]
   },
   {
    "id": "lake-sebu-tilapia",
    "name": "Lake Sebu tilapia",
    "local": "Tilapia",
    "origin": "Lake Sebu, South Cotabato",
    "hook": "Lake-farmed tilapia cooked dozens of ways.",
    "tag": "Regional staple",
    "what": "Tilapia from Lake Sebu is served as paksiw, kinilaw, grilled and as chicharon-style fried fish. A 2011 Inquirer report says lake-grown tilapia is fattier and less muddy-tasting than pond fish, and that one resort claims at least 50 preparations.",
    "ingredients": [
     "Lake tilapia",
     "Vinegar and aromatics (paksiw, kinilaw)",
     "Coconut cream or spices (some grills)"
    ],
    "steps": [
     "Clean the fish.",
     "Cook it by the chosen method: paksiw in vinegar, grilled stuffed with spices in banana leaves, or deep-fried until crisp.",
     "For kinilaw, cube raw fish and cure in vinegar with cucumber and radish."
    ],
    "whereToTry": [
     "Eateries and lakeside resorts at Lake Sebu"
    ],
    "whenEaten": "Lunch and dinner for visitors and locals.",
    "sources": [
     {
      "title": "Inquirer, Lake Sebu tilapia",
      "url": "https://newsinfo.inquirer.net/?p=26637"
     },
     {
      "title": "Camella, South Cotabato",
      "url": "https://www.camella.com.ph/?p=122144"
     }
    ]
   },
   {
    "id": "gensan-kinilaw",
    "name": "Tuna kinilaw",
    "local": "Kinilaw",
    "origin": "General Santos City",
    "hook": "Raw tuna, also served in coconut milk in South Cotabato.",
    "tag": "Regional staple",
    "wiki": "Kinilaw",
    "what": "Raw tuna cured in acid, a staple on General Santos menus. South Cotabato also has kinilaw sa gata, raw fish cured in coconut milk.",
    "ingredients": [
     "Fresh tuna",
     "Vinegar",
     "Ginger",
     "Onion",
     "Chili"
    ],
    "steps": [
     "Cube very fresh tuna.",
     "Cure in vinegar or citrus.",
     "Season with ginger, onion and chili.",
     "Serve cold."
    ],
    "whereToTry": [
     "Seafood restaurants in General Santos City"
    ],
    "whenEaten": "Appetizer or pulutan.",
    "sources": [
     {
      "title": "Kinilaw, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Kinilaw"
     },
     {
      "title": "Camella, South Cotabato",
      "url": "https://www.camella.com.ph/?p=122144"
     }
    ]
   },
   {
    "id": "tinagtag",
    "name": "Tinagtag",
    "local": "Tinagtag",
    "origin": "Pikit, Cotabato",
    "hook": "Crisp fried rice-batter lattice, eaten with coffee.",
    "tag": "Local secret",
    "what": "A sweet, crunchy Maguindanaon delicacy from Pikit, Cotabato. Batter is dripped over boiling oil through a drilled coconut shell so it fries into crisscrossing strips, then folded like a taco.",
    "ingredients": [
     "Ground rice",
     "Sugar",
     "Water",
     "Oil for frying"
    ],
    "steps": [
     "Mix ground rice, sugar and a little water into a batter.",
     "Pour it over a drilled coconut shell tied to a stick.",
     "Tap in a circular motion over boiling oil.",
     "Fry the crisscross strips into a round crust.",
     "Lift out and fold."
    ],
    "whereToTry": [
     "Pikit markets and bus terminals",
     "Carinderias in Maguindanaon towns"
    ],
    "whenEaten": "Weddings, baptisms, kanduli and Eid'l Fitr; now sold year-round with coffee or coconut milk.",
    "sources": [
     {
      "title": "MindaNews, Tinagtag",
      "url": "https://www.mindanews.com/picture-stories/2010/06/tinagtag-a-maguindanaon-delicacy-best-eaten-with-coffee-and-coco-milk/"
     }
    ]
   }
  ]
 },
 "caraga": {
  "provinces": [
   "Agusan del Norte",
   "Agusan del Sur",
   "Dinagat Islands",
   "Surigao del Norte",
   "Surigao del Sur"
  ],
  "intro": "Caraga faces the Pacific and holds Lake Mainit and the Agusan river basin, so fish, both salted and raw, is central. Agusan del Norte lists fish products among its top exports, and cacao, coffee and coconut are processed across the provinces.",
  "sources": [
   {
    "title": "Profile of Caraga, DTI",
    "url": "https://dti.gov.ph/regions/caraga/profile"
   },
   {
    "title": "Make the most out of Surigao, Vismin.ph",
    "url": "https://vismin.ph/2023/surigao-local-delicacies/"
   },
   {
    "title": "Top 5 Delicacies from Surigao",
    "url": "https://www.surigaotoday.com/2012/07/top-5-delicacies-from-surigao.html"
   }
  ],
  "dishes": [
   {
    "id": "sayongsong",
    "name": "Sayongsong",
    "local": "Sayongsong",
    "origin": "Surigao",
    "hook": "Chewy sweet rice cake boiled in a banana-leaf cone.",
    "tag": "Local secret",
    "what": "A Surigao kakanin (rice cake) made of glutinous rice flour, brown sugar and coconut milk, wrapped in banana leaf and boiled until compact and chewy. It is eaten with white sugar and grated coconut. One source also lists roasted peanut and calamansi juice.",
    "ingredients": [
     "Glutinous rice flour",
     "Brown sugar",
     "Coconut milk",
     "Banana leaf",
     "Grated coconut and sugar to serve"
    ],
    "steps": [
     "Mix glutinous rice flour, brown sugar and coconut milk.",
     "Wrap in banana leaf cones.",
     "Boil until compact and slightly chewy.",
     "Serve with sugar and grated coconut."
    ],
    "whereToTry": [
     "Markets, food stalls and pasalubong shops in Surigao"
    ],
    "whenEaten": "Snack.",
    "sources": [
     {
      "title": "Vismin.ph",
      "url": "https://vismin.ph/2023/surigao-local-delicacies/"
     },
     {
      "title": "Surigao Today",
      "url": "https://www.surigaotoday.com/2012/07/top-5-delicacies-from-surigao.html"
     }
    ]
   },
   {
    "id": "dried-pijanga",
    "name": "Dried pijanga",
    "local": "Pijanga",
    "origin": "Lake Mainit, Surigao del Norte",
    "hook": "Salted, sun-dried lake fish carried home as a gift.",
    "tag": "Local secret",
    "what": "Dried white goby from Lake Mainit, according to one local source, sold as a pasalubong. The fish is salted and sun-dried until leathery.",
    "ingredients": [
     "Pijanga fish",
     "Salt"
    ],
    "steps": [
     "Salt the fish.",
     "Dry in the sun for several days until leathery.",
     "Fry or grill and eat with rice."
    ],
    "whereToTry": [
     "Local markets in Surigao del Norte"
    ],
    "whenEaten": "Breakfast or any meal with rice.",
    "sources": [
     {
      "title": "Vismin.ph",
      "url": "https://vismin.ph/2023/surigao-local-delicacies/"
     },
     {
      "title": "Surigao Today",
      "url": "https://www.surigaotoday.com/2012/07/top-5-delicacies-from-surigao.html"
     }
    ]
   },
   {
    "id": "poot-poot-ginamos",
    "name": "Poot-poot ginamos",
    "local": "Ginamos",
    "origin": "Surigao",
    "hook": "Tiny fish fermented into a salty, savory paste.",
    "tag": "Local secret",
    "what": "Small fish called poot-poot preserved in fermented fish sauce. It is sold in jars, reportedly for under 100 pesos in 2012.",
    "ingredients": [
     "Poot-poot (small fish)",
     "Salt or fermented fish sauce"
    ],
    "steps": [
     "Ferment the small fish with salt.",
     "Jar the paste.",
     "Serve as a salty condiment with rice."
    ],
    "whereToTry": [
     "Surigao City markets and food stalls"
    ],
    "whenEaten": "Everyday with rice.",
    "sources": [
     {
      "title": "Surigao Today",
      "url": "https://www.surigaotoday.com/2012/07/top-5-delicacies-from-surigao.html"
     },
     {
      "title": "Vismin.ph",
      "url": "https://vismin.ph/2023/surigao-local-delicacies/"
     }
    ]
   },
   {
    "id": "caraga-kinilaw",
    "name": "Kinilaw",
    "local": "Kinilaw",
    "origin": "Butuan and Surigao",
    "hook": "Raw fish cured in vinegar, with a 1,000-year Butuan history.",
    "tag": "Regional staple",
    "wiki": "Kinilaw",
    "what": "Raw fish cured in vinegar and citrus. Wikipedia notes that archaeological remains from Butuan suggest the practice is at least a thousand years old. In Surigao the fish is often tuna, and a vegetarian version, kinilaw na lato, uses seaweed.",
    "ingredients": [
     "Fresh fish (often tuna)",
     "Vinegar",
     "Citrus",
     "Ginger",
     "Onion",
     "Chili"
    ],
    "steps": [
     "Cube fresh fish.",
     "Marinate in vinegar and citrus.",
     "Season with ginger, onion and chili.",
     "Serve cold."
    ],
    "whereToTry": [
     "Surigao and Siargao seafood eateries"
    ],
    "whenEaten": "Appetizer or pulutan.",
    "sources": [
     {
      "title": "Kinilaw, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Kinilaw"
     },
     {
      "title": "Vismin.ph",
      "url": "https://vismin.ph/2023/surigao-local-delicacies/"
     }
    ]
   }
  ]
 },
 "barmm": {
  "provinces": [
   "Basilan",
   "Lanao del Sur",
   "Maguindanao del Norte",
   "Maguindanao del Sur",
   "Tawi-Tawi"
  ],
  "intro": "Maranao, Maguindanaon and Tausug kitchens share a love of coconut, turmeric and chili, and the Maranao staple palapa turns up in many dishes. Meals pair rice with spiced chicken, grated-coconut sauces and sweets served at feasts.",
  "sources": [
   {
    "title": "Pastil, Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Pastil"
   },
   {
    "title": "Palapa (condiment), Wikipedia",
    "url": "https://en.wikipedia.org/wiki/Palapa_(condiment)"
   }
  ],
  "dishes": [
   {
    "id": "pastil",
    "name": "Pastil",
    "local": "Pastil",
    "origin": "Maguindanao",
    "hook": "Rice and shredded chicken in a banana-leaf roll.",
    "tag": "Regional staple",
    "wiki": "Pastil",
    "what": "A dish of the Maguindanao people, popular across Mindanao and sold cheaply for breakfast. The Maranao version is called pater and often uses turmeric rice. A hard-boiled egg may be included.",
    "ingredients": [
     "Steamed white rice with some glutinous rice",
     "Boiled shredded chicken or fish (kagikit)",
     "Garlic",
     "Onion",
     "Soy or oyster sauce",
     "Banana leaf",
     "Palapa or chili paste"
    ],
    "steps": [
     "Boil and shred the chicken.",
     "Saute with garlic and onion; add soy sauce, pepper and salt.",
     "Simmer until the liquid evaporates.",
     "Place rice on oiled banana leaf with a strip of filling.",
     "Wrap into a cylinder."
    ],
    "whereToTry": [
     "Markets and roadside stalls in Cotabato and Lanao towns"
    ],
    "whenEaten": "Breakfast, with coffee or hot chocolate.",
    "sources": [
     {
      "title": "Pastil, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Pastil"
     }
    ]
   },
   {
    "id": "piaparan",
    "name": "Piaparan",
    "local": "Piaparan",
    "origin": "Lanao del Sur (Maranao)",
    "hook": "Chicken in coconut and palapa, named for shredded coconut.",
    "tag": "Regional staple",
    "wiki": "Piaparan",
    "what": "A Maranao ginataan whose name means shredded coconut. Chicken is usual, though meat or seafood can be used, and palapa is the spice.",
    "ingredients": [
     "Chicken",
     "Grated coconut",
     "Coconut milk",
     "Palapa",
     "Garlic",
     "Onion",
     "Ginger",
     "Turmeric",
     "Sakurab"
    ],
    "steps": [
     "Cook the chicken in a coconut-milk broth with grated coconut and aromatics.",
     "Stir in palapa.",
     "Serve hot."
    ],
    "whereToTry": [
     "Maranao homes and eateries in Lanao del Sur and Marawi"
    ],
    "whenEaten": "Main dish at meals and gatherings.",
    "sources": [
     {
      "title": "Piaparan, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Piaparan"
     }
    ]
   },
   {
    "id": "palapa",
    "name": "Palapa",
    "local": "Palapa",
    "origin": "Lanao del Sur (Maranao)",
    "hook": "The Maranao scallion, ginger and coconut relish.",
    "tag": "Regional staple",
    "wiki": "Palapa (condiment)",
    "what": "A sweet and spicy condiment of the Maranao, served at nearly every meal. It is an important cultural symbol.",
    "ingredients": [
     "Sakurab (white scallions)",
     "Ginger",
     "Turmeric",
     "Labuyo chili",
     "Toasted grated coconut"
    ],
    "steps": [
     "Chop the scallions and pound the ginger.",
     "Mix with turmeric, chili and toasted coconut.",
     "Cook briefly until slightly dry.",
     "Store in sealed jars."
    ],
    "whereToTry": [
     "Marawi and Lanao markets and home kitchens"
    ],
    "whenEaten": "With nearly every meal, or as an ingredient in piaparan.",
    "sources": [
     {
      "title": "Palapa (condiment), Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Palapa_(condiment)"
     }
    ]
   },
   {
    "id": "dodol",
    "name": "Dodol",
    "local": "Dodol",
    "origin": "Maranao, Maguindanaon and Tausug communities",
    "hook": "Slow-stirred coconut and sugar sweet wrapped in leaves.",
    "tag": "Local secret",
    "wiki": "Dodol",
    "what": "A sweet widely prepared by Maranao, Maguindanaon and Tausug cooks, wrapped in mamaan leaves or cellophane and sometimes sliced into discs. General dodol is made from coconut milk, jaggery and rice flour, cooked for hours.",
    "ingredients": [
     "Coconut milk",
     "Jaggery or brown sugar",
     "Rice flour"
    ],
    "steps": [
     "Combine the ingredients in a large wok.",
     "Stir constantly for several hours.",
     "Shape into cylinders or wrap.",
     "Slice to serve."
    ],
    "whereToTry": [
     "Markets and pasalubong stalls in Muslim Mindanao"
    ],
    "whenEaten": "Festive occasions and as a gift.",
    "sources": [
     {
      "title": "Dodol, Wikipedia",
      "url": "https://en.wikipedia.org/wiki/Dodol"
     }
    ]
   }
  ]
 }
};
