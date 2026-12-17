const destinationsEN = {
  hurlevent: {
    nom: 'Stormwind',
    lettres: [
      ['Dear Kit,', 'Leave the birthday cake at the cathedral in the human capital. The canal boat is quicker, but the last cake arrived with a trout in it.', 'Molly Crust', 'The Cathedral of Light stands in its own district north of Stormwind’s Trade District.'],
      ['Dear Albin,', 'Meet me at the end of the bridge lined with statues, just inside the human capital. I’ll be wearing blue, like the rooftops. Good luck spotting me!', 'Your sister, Lise', 'The statues in Stormwind’s Valley of Heroes honor members of the expedition to Draenor.'],
      ['Dear Mum,', 'My gryphon took the boat instead of flying. Could you meet him at the harbor and walk him back to the inn in the Dwarven District? He knows the canals.', 'Marin Dryfoot', 'Stormwind Harbor sits west of the canals, below the city’s upper districts.'],
      ['Master Bookbinder,', 'Bring the book to the Mage Quarter. From Elwynn Forest, follow the lion banners through the main gate. If the book objects, do NOT open it.', 'Odo Pageturner', 'The tall tower of the Wizard’s Sanctum rises above Stormwind’s Mage Quarter.']
    ]
  },
  forgefer: {
    nom: 'Ironforge',
    lettres: [
      ['Dear foreman,', 'The king’s throne room is warm enough, but our stall in the Commons is freezing. Could we borrow just a little heat from the Great Forge?', 'Nora Coldtoes', 'The Great Forge is at the center of the dwarven city. Most districts form a ring around it.'],
      ['Dear cousin,', 'I’m taking the Deeprun Tram. Meet me at the dwarven end, by the Great Forge. After all that snow in Dun Morogh, I need to thaw out my beard!', 'Borin Emberhop', 'The Deeprun Tram connects Tinker Town in Ironforge with Stormwind’s Dwarven District.'],
      ['Dear Auntie,', 'Your last ale froze before it reached the mountain gates. This time keep the keg warm in the Bronzebeard capital. And keep it sealed until I get there!', 'Grim Threepints', 'Carved into the mountains of Dun Morogh, Ironforge is the ancestral home of the Bronzebeard clan.'],
      ['Dear Bruna,', 'A visitor in the Hall of Explorers mistook my beard for mammoth fur. Tomorrow I’m going back to the Great Forge. At least they know a dwarf when they see one.', 'Grandpa Gorin', 'Ironforge’s Hall of Explorers displays treasures brought back by the Explorers’ League.']
    ]
  },
  orgrimmar: {
    nom: 'Orgrimmar',
    lettres: [
      ['Dear cook,', 'My first day fishing in the Valley of Spirits was a triumph. Come to the troll huts in the orc capital. Bring a pan. A very small pan.', 'Zig the Angler', 'The Valley of Spirits is home to troll dwellings and pools of water in the west of Orgrimmar.'],
      ['Old friend,', 'I’ll be under the great red banner in the Valley of Strength. If you see my wolf running loose in the orc capital, tell him I’m still cross with him.', 'Gorra the Mountless', 'The Valley of Strength lies just inside Orgrimmar’s southern gate, on the Durotar side.'],
      ['Dear sister,', 'The zeppelin dropped my trunk over Durotar. It must have landed on a roof in the Drag, between those red cliffs. If you find my laundry, you know where I live!', 'Drok Cloudhead', 'The Drag is a busy market street running through the canyon in Orgrimmar.'],
      ['Dear Warchief,', 'We can hear the drums from the Valley of Honor all the way over in Grommash Hold. Can we move rehearsal? My little orc knows three rhythms. I’d like some sleep.', 'Rakka and the little one', 'Grommash Hold is the traditional seat of the Horde’s leadership in Orgrimmar.']
    ]
  },
  pitons: {
    nom: 'Thunder Bluff',
    lettres: [
      ['Dear Dad,', 'A wind rider dropped my blanket on Hunter Rise. Can you carry it across the rope bridge? I’d rather sleep outside than take that lift up from Mulgore twice.', 'Kima', 'Hunter Rise is one of the smaller bluffs linked by bridges to the heart of the tauren capital.'],
      ['Dear brother,', 'You promised me a glorious view of the plains of Mulgore. You left out the rope bridges. From up here, the kodos look like mice!', 'A tauren afraid of heights', 'Thunder Bluff spans several mesas in Mulgore. Wooden lifts carry visitors up from the plains.'],
      ['Dear Nima,', 'The wooden lift left without me. I can barely see your tent on Elder Rise from the plains of Mulgore. Shake out a blanket and I’ll wave back!', 'Aunt Miska', 'A suspension bridge leads to Elder Rise, one of the high plateaus of the tauren capital.'],
      ['Dear apprentice,', 'Take these feathers to the great totem above the tents. If your wyvern refuses to cross the rope bridge again, remind her that she can fly.', 'Maha Longfeather', 'The great totem tower at the heart of Thunder Bluff serves as the city’s flight hub.']
    ]
  },
  dalaran: {
    nom: 'Dalaran',
    lettres: [
      ['Dear baker,', 'Send two cakes to Runeweaver Square. One for the Kirin Tor and one for the portal mage. If he folds space again, please keep the icing on the outside.', 'Tilly Twoforks', 'Runeweaver Square is a meeting place in the city of the Kirin Tor, close to its famous fountain.'],
      ['Dear Iris,', 'The Kirin Tor moved the city again. I was down below buying bread! Please open a portal by the Violet Citadel before the loaves go cold.', 'Elias the Forgetful', 'The Kirin Tor used magic to move the floating city of Dalaran from Northrend to the Broken Isles.'],
      ['Madam Mage,', 'I tossed a coin into the fountain in your floating city. I wished for a cure for airsickness. How does one get a refund from the Kirin Tor?', 'Pim Paleface', 'Anglers can fish coins out of Dalaran’s fountain and read the wishes of the people who threw them in.'],
      ['Dear Master,', 'I was meant to deliver a broom to the Violet Citadel. It delivered me instead. To the sewers of your floating city. Please bring a towel.', 'Zelie of the Kirin Tor', 'A network of tunnels known as the Underbelly winds beneath the streets of Dalaran.']
    ]
  },
  darnassus: {
    nom: 'Darnassus',
    lettres: [
      ['Dear druid,', 'I left my sandals at the Cenarion Enclave in the branches of Teldrassil. If they have taken root by now, water them until I get back.', 'Fern Softstep', 'The Cenarion Enclave was the home of the druids in the northern part of Darnassus.'],
      ['Dear Sentinel,', 'My nightsaber fell asleep in the Temple of the Moon at the top of Teldrassil. If the priestesses of Elune want their rug back, shake a bag of treats.', 'Lyrelle Whisperleaf', 'Darnassus stood in the crown of Teldrassil. The Temple of the Moon lay in the south of the city.'],
      ['Dearest Alia,', 'Meet me by the gardens of the Temple of the Moon. Make sure the Ancients can keep a secret. Last time, half of Teldrassil knew my poem before you did.', 'Fael', 'The great living trees known as Ancients guarded the paths of the night elf capital.'],
      ['Sister of the night,', 'On your way back from Rut’theran, step through the pink glow between the roots. I’ll be waiting in the city of Elune. This time my owl will be on a leash.', 'Selya Silvermoon', 'A portal connected Rut’theran Village at the foot of Teldrassil to Darnassus high in its branches.']
    ]
  },
  lune: {
    nom: 'Silvermoon City',
    lettres: [
      ['Dear tailor,', 'A lynx ran off with my scarlet cloak on the way to Sunfury Spire. If you spot a very elegant cat in the blood elf capital, fetch a saucer of milk.', 'Lady Elin', 'Sunfury Spire is the seat of the blood elf leadership in the Court of the Sun.'],
      ['Dear Ameline,', 'Your red and gold gown will be ready for the feast in the Court of the Sun. Come to the bazaar in the blood elf capital for a fitting. Beware of the jealous mirror.', 'Leor Emberthread', 'The Court of the Sun leads to Sunfury Spire in the north of Silvermoon City.'],
      ['Dear Steward,', 'The enchanted brooms on the Walk of Elders swept my shop away. With me inside. Does every street in Quel’Thalas really need to sparkle?', 'Valan the Merchant', 'Silvermoon City, the capital of Quel’Thalas, is known for its arcane guardians and enchanted streets.'],
      ['Dear cousin,', 'After days in Eversong Woods, I can finally see your city’s scarlet spires. Meet me at the bazaar with two rolls and not a word about my hair.', 'Sylena', 'The red and gold of Silvermoon City’s buildings also appear on the banners of the blood elves.']
    ]
  },
  fossoyeuse: {
    nom: 'Undercity',
    lettres: [
      ['Dear banker,', 'You asked for proof of life to open an account. I live beneath Lordaeron and work for the Forsaken. Would a letter from my undertaker do?', 'Mr. Finch', 'The bank of Undercity sits on a raised platform at the center of the Trade Quarter.'],
      ['Dear uncle,', 'Beneath the ruins of Lordaeron, I followed the green canal just as you said. This is my third lap of the Apothecarium. Could somebody put up a sign?', 'Odile the Lost', 'Undercity was built beneath the ruins of Lordaeron’s capital in Tirisfal Glades.'],
      ['Dear Victor,', 'Your parcel is by the lift under the ruins of Lordaeron. The Forsaken clerk wanted a signature. I left my hand with him. Please collect it at the desk.', 'Arsene the Absent', 'The lifts of Undercity connected the ruins of the old human capital to the halls of the Forsaken below.'],
      ['Dear Apothecary,', 'Your potion has turned the same shade as the moat in our underground capital. Is that normal? Even the bats of Tirisfal refuse to carry my mail now.', 'Violet Verdigris', 'Green canals separate the quarters that encircle the center of Undercity.']
    ]
  },
  baie: {
    nom: 'Booty Bay',
    lettres: [
      ['Mrrrglglgl!', 'Mrrgl? Glub glub… Mrrrglglgl!', 'Webbed footprints, salt water and a boat ticket to Ratchet.', 'The ship from Ratchet crosses the Great Sea to Booty Bay, the goblin port in Stranglethorn.', true],
      ['Dear first mate,', 'A parrot at the Salty Sailor Tavern knows our entire cargo list. Get it off the docks at the tip of Stranglethorn before it learns the prices.', 'Captain Pip', 'The Salty Sailor Tavern is built into the cliffs overlooking Booty Bay’s wooden docks.'],
      ['Captain,', 'I left your spyglass at the tavern in the port at the southern tip of Stranglethorn. Walk through the giant jaws and follow the sound of clinking gold.', 'Nell Deckwalker', 'The road into Booty Bay passes through an enormous set of jaws. The harbor faces the Great Sea.'],
      ['Dear deckhand,', 'When you get off the ship from Ratchet, don’t pay the first goblin who offers to rent you a palm tree’s shade. I’ve already paid for the whole bay!', 'Joss the Rascal', 'The docks of Booty Bay cling to the cliffs of a sheltered cove on the Cape of Stranglethorn.']
    ]
  },
  gadgetzan: {
    nom: 'Gadgetzan',
    lettres: [
      ['To the auctioneer,', 'My shipment of ice from Dun Morogh reached the neutral auction house in Tanaris. I’d like to change the listing to “one barrel of water”.', 'Glint Copperpot', 'Gadgetzan was known for its neutral auction house, where both factions could trade in the desert.'],
      ['Dear partner,', 'Our umbrella shop in the desert of Tanaris isn’t doing well. In this goblin town, even the clouds want paying in advance. Meet me at the arena.', 'Zik Dryspell', 'Gadgetzan is a goblin town in Tanaris. An open-air arena sits at its heart.'],
      ['Dear boss,', 'I sold the last fan in Tanaris to a goblin from the Steamwheedle Cartel. He fitted it backwards. The desert is now inside the inn. Send a broom!', 'Nix Finesand', 'Gadgetzan is an important trading post for the Steamwheedle Cartel in the Tanaris desert.'],
      ['Master Engineer,', 'Your Ultrasafe Transporter dropped me outside your goblin town in Tanaris. My boots are missing. The sand is scorching. Please hurry.', 'Rik Barefoot', 'Gnomish engineers can build a transporter to Gadgetzan. The occasional side effect is part of the journey.']
    ]
  },
  boralus: {
    nom: 'Boralus',
    lettres: [
      ['Dear Rosie,', 'Meet me by the fish stalls in Tradewinds Market. I’ll be the sailor with a gull on his head. Evidently that’s how you wear a hat in Kul Tiras.', 'Finn Saltboot', 'Tradewinds Market is a busy trading hub near the harbor of Boralus, the capital of Kul Tiras.'],
      ['Dear harbor master,', 'We’re bringing fresh timber to the seat of House Proudmoore. Could you spare a tugboat? The entire crew is seasick and we’re already at the pier.', 'Captain Bree', 'The Proudmoores rule from the fortified port of Boralus on the island of Kul Tiras.'],
      ['Dear Gran,', 'The ferry dropped me at the wrong end of Tiragarde Sound. Save me a place by the fire near Unity Square in the capital. I’ll be there by supper. Tomorrow.', 'Ned', 'Boralus lies on the coast of Tiragarde Sound, with ferry connections to other parts of Kul Tiras.'],
      ['Dear chef,', 'Your chowder was a hit at Proudmoore Keep. The fleet wants the recipe. More urgently, the fleet wants to know who took all the spoons.', 'The galley crew', 'Proudmoore Keep overlooks the sea in Boralus. The city is closely tied to the Kul Tiran fleet.']
    ]
  },
  suramar: {
    nom: 'Suramar',
    lettres: [
      ['Dear vintner,', 'I ordered a bottle of arcwine for the Nightborne banquet. Your gondolier delivered a barrel. Can you send a bigger gondola to pick up the guests?', 'Thalyn', 'The Nightborne cultivated arcwine in vineyards near their city to draw on the power of the Nightwell.'],
      ['Dear sister,', 'Ten thousand years under a magical shield and the first thing you want from outside the city is an umbrella? I’ll leave it by the Nighthold.', 'Mira Moonthread', 'A magical barrier isolated Suramar for millennia after the War of the Ancients.'],
      ['Dear ferryman,', 'My enchanted disguise fooled the Nightborne guards, but not a single cat in the Grand Promenade. Please bring your boat. They’re following me.', 'A nervous visitor', 'Visitors once needed an illusion to move unnoticed through much of Suramar City.'],
      ['Dear friend,', 'My invitation says to meet beside the Nightwell. Please tell me which canal leads to the palace. This is my fourth lap of the market.', 'Lyris', 'The Nightwell was kept within the Nighthold, the great palace of the Nightborne.']
    ]
  },
  gilneas: {
    nom: 'Gilneas City',
    lettres: [
      ['Dear tailor,', 'I need a top hat for the gathering at Greymane Court. Please make two little holes for my ears. They only stick up when I turn into a worgen.', 'Mr. Bristle', 'Greymane Court is a district in the walled capital of the kingdom of Gilneas.'],
      ['Dear cousin,', 'The rain hasn’t stopped since we passed the Greymane Wall. Meet me under the cathedral clock in the capital. Bring a towel and a brush for my fur.', 'Alfie', 'The Greymane Wall once cut the entire peninsula off from the rest of Lordaeron.'],
      ['Dear baker,', 'Half the loaves in the Merchant Square have claw marks. The worgen curse is proving awkward for your new apprentice. Perhaps he could knead the dough instead?', 'Mrs. Reed', 'Merchant Square is one of the first districts visited in the worgen starting story.'],
      ['Dear watchman,', 'I left my umbrella in the Military District of King Genn’s old capital. It’s the black one with the silver handle. Yes, I realize you have forty of those.', 'Hester Grey', 'Genn Greymane ruled the kingdom from Gilneas City before the evacuation.']
    ]
  },
  exodar: {
    nom: 'The Exodar',
    lettres: [
      ['Dear pilot,', 'You called it a landing. The draenei on Azuremyst Isle call it a crash. Either way, I left my lunch in the pink crystal ship. Can I have it back?', 'Naruul', 'The Exodar is a dimensional vessel that crashed on Azuremyst Isle and became a draenei capital.'],
      ['Dear aunt,', 'Meet me at the Vault of Lights inside the draenei ship. I’ll be standing next to a glowing crystal. On second thought, I’ll wear a yellow scarf.', 'Eraa', 'The Vault of Lights is one of the major halls inside the Exodar.'],
      ['Dear keeper,', 'One of your elekks is blocking the ramp into the ship on Azuremyst Isle. He’ll move for an apple. I’ve tried reasoning with him for an hour.', 'Boro', 'Elekks are the traditional mounts of the draenei. Their handlers can be found outside the Exodar.'],
      ['Dear engineer,', 'The crystal above my bed hums in harmony with all the others in the Seat of the Naaru. Lovely during the day. At night, not so much.', 'Vela', 'The Seat of the Naaru forms the heart of the draenei vessel on Azuremyst Isle.']
    ]
  },
  shattrath: {
    nom: 'Shattrath City',
    lettres: [
      ['Dear merchant,', 'I have a stall in Lower City, between the Aldor and the Scryers. Both sides think my bread is too expensive. Peace in Outland at last!', 'Jaro', 'The Aldor and the Scryers occupy separate terraces in Shattrath, overlooking Lower City.'],
      ['Dear guide,', 'I followed the brightest light in Terokkar Forest and found a floating golden naaru. Please pick me up at the Terrace of Light. My map just says “you are here”.', 'Tess', 'A’dal is the naaru at the center of the Terrace of Light in Outland’s great sanctuary.'],
      ['Dear friend,', 'I took the wrong lift and ended up on the Scryer’s Tier. Can you fetch my bags from Aldor Rise? I’d rather not explain this twice.', 'Lethan', 'Aldor Rise and the Scryer’s Tier are high above the streets of Shattrath.'],
      ['Dear curator,', 'I’m bringing a very old book to the Sha’tar in the City of Light. It survived the journey through Outland. The binding did not survive my pet sporebat.', 'Ada Inkfinger', 'The Sha’tar are a group of naaru who made Shattrath a refuge in Outland.']
    ]
  },
  dazaralor: {
    nom: 'Dazar’alor',
    lettres: [
      ['Dear porter,', 'My room is at the top of the Great Seal in the Zandalari capital. By my third trip up the golden stairs, the luggage had grown heavier than a dinosaur.', 'Zala', 'The Great Seal sits high on the golden pyramid that dominates Dazar’alor.'],
      ['Dear brother,', 'Meet me at the Port of Zandalar. I’ll be on the brutosaur with the blue blanket. Leave room for him at the bottom of the pyramid.', 'Ralo', 'The Port of Zandalar stretches along the waterfront below the Zandalari capital.'],
      ['Dear priest,', 'I brought fruit to the shrines of the loa above the harbor of Zuldazar. A little dinosaur ate the offering. Does that count?', 'Maki', 'The great troll city of Dazar’alor is the royal capital in the jungles of Zuldazar.'],
      ['Dear keeper,', 'The pterrordax took my basket to the golden terraces above the Zandalari fleet. If it lands by the Great Seal, please return the basket. It can keep the fish.', 'Kiri', 'Pterrordaxes carry travelers across Zandalar, saving a long climb up the terraces of the capital.']
    ]
  }
};
