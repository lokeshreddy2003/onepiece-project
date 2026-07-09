import type { Difficulty, HakiType, MissionCategory, RepeatType, Mission, HakiSkill, CaptainProfile, WeeklyBoss, Island, DevilFruit, LegendaryWeapon, Achievement, Saga, Goal, LifeVision } from '@/types';

// ─── Initial State / Mock Data ───────────────────────────────────────────────

export const INITIAL_CAPTAIN: CaptainProfile = {
  name: 'MONKEY D. LUFFY',
  level: 15,
  totalXP: 2450,
  nextLevelXP: 5000,
  cumulativeXP: 1350, // Starts at Loguetown threshold
  bounty: 30000000, // 30,000,000 B$
  currentIsland: 'Loguetown',
  streak: 5,
  title: 'Rookie Captain',
  nextGoal: 'Cross the Reverse Mountain to enter Grand Line',
  crewName: 'Straw Hat Crew'
};

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: '1',
    title: 'Morning Physical Training',
    description: '45-minute high intensity cardio or strength routine',
    xp: 40,
    difficulty: 'Medium',
    estimatedTime: '45 mins',
    haki: 'Armament',
    category: 'Health',
    repeat: 'Daily',
    completed: false,
  },
  {
    id: '2',
    title: 'Core Deep Work Block',
    description: '90 minutes of focused architectural code design without distractions',
    xp: 80,
    difficulty: 'Hard',
    estimatedTime: '90 mins',
    haki: 'Observation',
    category: 'Knowledge',
    repeat: 'Daily',
    completed: false,
  },
  {
    id: '3',
    title: 'Weekly Budget Reconciliation',
    description: 'Audit finances, check ledger, verify target investments',
    xp: 30,
    difficulty: 'Easy',
    estimatedTime: '20 mins',
    haki: 'Conqueror',
    category: 'Wealth',
    repeat: 'Weekly',
    completed: false,
  },
  {
    id: '4',
    title: 'Confront Procrastination Boss',
    description: 'Attack the backlog task that has been avoided for over 3 days',
    xp: 150,
    difficulty: 'Boss',
    estimatedTime: '120 mins',
    haki: 'Conqueror',
    category: 'Discipline',
    repeat: 'Weekly',
    completed: false,
  },
  {
    id: '5',
    title: 'Read Academic Paper or Book Chapter',
    description: 'Advance technical knowledge by study',
    xp: 25,
    difficulty: 'Easy',
    estimatedTime: '30 mins',
    haki: 'Observation',
    category: 'Knowledge',
    repeat: 'Daily',
    completed: false,
  },
];

export const INITIAL_HAKI: HakiSkill[] = [
  {
    name: 'Observation',
    level: 3,
    currentXP: 150,
    nextLevelXP: 1000,
    description: 'The power to learn, perceive and understand.',
  },
  {
    name: 'Armament',
    level: 4,
    currentXP: 320,
    nextLevelXP: 1200,
    description: 'The power to strengthen the body and discipline.',
  },
  {
    name: 'Conqueror',
    level: 2,
    currentXP: 100,
    nextLevelXP: 1500,
    description: 'The power to execute difficult goals and lead yourself.',
  },
];

const BASE_ISLANDS = [
  {
    name: 'Foosha Village',
    xpRequirement: 0,
    description: 'Luffy\'s hometown. The starting harbor of all grand sea journeys.',
    reward: 'B$ 1,000,000 Bounty Spike',
    unlocked: true,
    isCurrent: false,
  },
  {
    name: 'Shells Town',
    xpRequirement: 100,
    description: 'A Marine base town controlled by Axe-Hand Morgan. Met Zoro here.',
    reward: 'Sandai Kitetsu Weapon Fragment',
    unlocked: true,
    isCurrent: false,
  },
  {
    name: 'Orange Town',
    xpRequirement: 250,
    description: 'An old town raided by Buggy the Clown. Met Nami here.',
    reward: 'B$ 2,000,000 Bounty Spike',
    unlocked: true,
    isCurrent: false,
  },
  {
    name: 'Syrup Village',
    xpRequirement: 450,
    description: 'Usopp\'s quiet hometown. Saved it from the schemes of Captain Kuro.',
    reward: 'Kabuto Slingshot Blueprint',
    unlocked: true,
    isCurrent: false,
  },
  {
    name: 'Baratie',
    xpRequirement: 700,
    description: 'The ocean-going restaurant. Defeated Don Krieg and met Sanji here.',
    reward: 'B$ 5,000,000 Bounty Spike',
    unlocked: true,
    isCurrent: false,
  },
  {
    name: 'Arlong Park',
    xpRequirement: 1000,
    description: 'The stronghold of the Arlong Pirates. Freed Nami\'s homeland here.',
    reward: 'Voice of All Things Achievement Unlock',
    unlocked: true,
    isCurrent: false,
  },
  {
    name: 'Loguetown',
    xpRequirement: 1350,
    description: 'The city of the beginning and the end, where Gold Roger was executed.',
    reward: 'Wado Ichimonji Sword Polish',
    unlocked: true,
    isCurrent: true,
  },
  {
    name: 'Reverse Mountain',
    xpRequirement: 1750,
    description: 'The massive mountain gateway connecting the four seas to the Grand Line.',
    reward: 'B$ 8,000,000 Bounty Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Whiskey Peak',
    xpRequirement: 2200,
    description: 'The welcoming island of bounty hunters under Baroque Works.',
    reward: 'Nidai Kitetsu Weapon Fragment',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Little Garden',
    xpRequirement: 2700,
    description: 'A prehistoric island inhabited by giant dinosaurs and two ancient giants.',
    reward: 'B$ 10,000,000 Bounty Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Drum Island',
    xpRequirement: 3250,
    description: 'A winter island that lost its king. Recruited Tony Tony Chopper here.',
    reward: 'Hito Hito no Mi Fruit Unlock Blueprint',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Alabasta',
    xpRequirement: 3900,
    description: 'A desert kingdom on the brink of civil war, orchestrated by Crocodile.',
    reward: 'Great Grand Line Merchant Title',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Jaya',
    xpRequirement: 4600,
    description: 'A lawless island of pirates, including Bellamy and Mont Blanc Cricket.',
    reward: 'B$ 15,000,000 Bounty Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Skypiea',
    xpRequirement: 5400,
    description: 'The legendary island in the clouds, ruled by God Enel.',
    reward: 'Sorcery Clima-Tact Staff Polish',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Water 7',
    xpRequirement: 6300,
    description: 'The beautiful canal metropolis of shipwrights. Met Franky here.',
    reward: 'Pluton Battleship Blueprint',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Enies Lobby',
    xpRequirement: 7300,
    description: 'The judicial island of the World Government. Declared war on the world here.',
    reward: 'B$ 25,000,000 Bounty Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Thriller Bark',
    xpRequirement: 8400,
    description: 'A massive pirate ship floating in the Florian Triangle, ruled by Moria.',
    reward: 'Shusui Black Blade Sword Unlock',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Sabaody Archipelago',
    xpRequirement: 9600,
    description: 'A forest of giant mangroves, where the Straw Hats were separated.',
    reward: 'B$ 35,000,000 Bounty Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Amazon Lily',
    xpRequirement: 10900,
    description: 'The island of women, ruled by Pirate Empress Boa Hancock.',
    reward: 'Mero Mero no Mi Fruit Unlock Blueprint',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Impel Down',
    xpRequirement: 12300,
    description: 'The great underwater high-security prison of the World Government.',
    reward: 'B$ 50,000,000 Bounty Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Marineford',
    xpRequirement: 13800,
    description: 'The Marine Headquarters. Site of the Summit War of Marineford.',
    reward: 'Conqueror Haki Level Up Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Fish-Man Island',
    xpRequirement: 15400,
    description: 'An underwater kingdom 10,000 meters below sea level, ruled by Neptune.',
    reward: 'B$ 75,000,000 Bounty Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Punk Hazard',
    xpRequirement: 17100,
    description: 'An island split between fire and ice. Site of Caesar\'s lab.',
    reward: 'Gasu Gasu no Mi Fruit Unlock Blueprint',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Dressrosa',
    xpRequirement: 18900,
    description: 'A kingdom of toys and passion, ruled by Donquixote Doflamingo.',
    reward: 'B$ 100,000,000 Bounty Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Zou',
    xpRequirement: 20800,
    description: 'An ancient land located on the back of a giant 1000-year-old elephant.',
    reward: 'Road Poneglyph Rubbing',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Whole Cake Island',
    xpRequirement: 22800,
    description: 'The sweet candy archipelago ruled by Emperor Big Mom.',
    reward: 'B$ 150,000,000 Bounty Spike',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Wano',
    xpRequirement: 24900,
    description: 'An isolated samurai country ruled by Emperor Kaido.',
    reward: 'Enma Legendary Sword Unlock',
    unlocked: false,
    isCurrent: false,
  },
  {
    name: 'Egghead',
    xpRequirement: 27100,
    description: 'The futuristic island of science, containing Vegapunk\'s laboratory.',
    reward: 'Supreme Saijo Grade Sword Polish',
    unlocked: false,
    isCurrent: false,
  },
];

export const ALL_ISLANDS: Island[] = BASE_ISLANDS.map((is, idx, arr) => {
  const levelRequirement = Math.floor(idx * 1.5) + 1;
  const Observation = Math.floor(idx * 0.4);
  const Armament = Math.floor(idx * 0.4);
  const Conqueror = Math.floor(idx * 0.2);

  let rewardType: 'Weapon' | 'Devil Fruit' | 'Title' | 'Achievement' | 'Theme' = 'Title';
  if (is.reward.includes('Katana') || is.reward.includes('Sword') || is.reward.includes('Blueprint') || is.reward.includes('Staff') || is.reward.includes('Weapon')) {
    rewardType = 'Weapon';
  } else if (is.reward.includes('Fruit') || is.reward.includes('no Mi')) {
    rewardType = 'Devil Fruit';
  } else if (is.reward.includes('Achievement')) {
    rewardType = 'Achievement';
  } else if (is.reward.includes('Title')) {
    rewardType = 'Title';
  } else {
    rewardType = 'Theme';
  }

  const bossNames = [
    'Alvida the Iron Club', 'Captain Morgan', 'Buggy the Clown', 'Captain Kuro', 'Don Krieg',
    'Arlong the Sawtooth', 'Smoker the White Hunter', 'Laboon Whirlpool', 'Baroque Works Agent', 'Mr. 5 & Miss Valentine',
    'Wapol of Drum', 'Sir Crocodile', 'Bellamy the Hyena', 'God Enel', 'Rob Lucci',
    'Spandam', 'Gecko Moria', 'Bartholomew Kuma', 'Boa Hancock', 'Magellan',
    'Fleet Admiral Sengoku', 'Hody Jones', 'Caesar Clown', 'Donquixote Doflamingo', 'Charlotte Katakuri',
    'Kaido King of Beasts', 'Admiral Ryokugyu', 'Blackbeard Teach'
  ];
  const bossName = bossNames[idx] || `Grand Line Challenger ${idx}`;
  
  return {
    name: is.name,
    description: is.description,
    arcSummary: `The legendary battles and triumphs at ${is.name} as Luffy and the Crew pursue their goals and challenge the status quo.`,
    unlocked: is.unlocked,
    isCurrent: is.isCurrent,
    completed: is.unlocked && !is.isCurrent,
    xpRequirement: is.xpRequirement,
    levelRequirement,
    hakiRequirements: {
      Observation,
      Armament,
      Conqueror
    },
    rewardType,
    rewardName: is.reward,
    reward: is.reward,
    bossBattle: {
      name: `Defeat ${bossName}`,
      description: `Complete real-life goals representing your challenges at ${is.name}.`,
      objective: `Complete ${Math.max(1, Math.floor(idx * 0.8) + 1)} missions on the dashboard`,
      targetValue: Math.max(1, Math.floor(idx * 0.8) + 1),
      currentProgress: is.unlocked && !is.isCurrent ? Math.max(1, Math.floor(idx * 0.8) + 1) : 0,
      completed: is.unlocked && !is.isCurrent,
      rewardXP: (idx + 1) * 50,
      difficulty: idx > 20 ? 'Boss' : idx > 12 ? 'Hard' : idx > 5 ? 'Medium' : 'Easy',
    },
    previousIsland: idx > 0 ? arr[idx - 1].name : undefined,
    nextIsland: idx < arr.length - 1 ? arr[idx + 1].name : undefined,
    completionDate: is.unlocked && !is.isCurrent ? new Date().toISOString().split('T')[0] : undefined,
    unlockDate: is.unlocked ? new Date().toISOString().split('T')[0] : undefined,
  };
});

export const DEVIL_FRUITS: DevilFruit[] = [
  // PARAMECIA
  {
    name: 'Gomu Gomu no Mi',
    japaneseName: 'Rubber-Rubber Fruit',
    description: 'Grants rubber-like elasticity to body and mind, rendering the user immune to lightning and blunt strikes.',
    unlockCondition: 'Reach Level 30 overall',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Bara Bara no Mi',
    japaneseName: 'Chop-Chop Fruit',
    description: 'Enables the user to split their body into separate pieces and control them in mid-air, rendering them immune to cuts.',
    unlockCondition: 'Complete 15 Easy tasks',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Sube Sube no Mi',
    japaneseName: 'Slip-Slip Fruit',
    description: 'Makes the user\'s body extremely slippery, causing attacks to slide off harmlessly.',
    unlockCondition: 'Complete 5 Health tasks',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Hana Hana no Mi',
    japaneseName: 'Flower-Flower Fruit',
    description: 'Allows the user to sprout duplicate copies of their body parts on any surface within sight.',
    unlockCondition: 'Read 5 non-fiction books',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Doru Doru no Mi',
    japaneseName: 'Wax-Wax Fruit',
    description: 'Allows the user to produce and manipulate candle wax that can harden into structures as tough as steel.',
    unlockCondition: 'Complete 20 Discipline tasks',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Gura Gura no Mi',
    japaneseName: 'Tremor-Tremor Fruit',
    description: 'Enables the user to create powerful shockwaves, capable of generating massive earthquakes and tsunamis.',
    unlockCondition: 'Earn 100,000,000 B$ bounty',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Ope Ope no Mi',
    japaneseName: 'Op-Op Fruit',
    description: 'Allows the user to create a spherical space called "Room", where they have complete control over the orientation of matter.',
    unlockCondition: 'Defeat Comfort Zone Weekly Boss 4 times',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Ito Ito no Mi',
    japaneseName: 'String-String Fruit',
    description: 'Allows the user to create and manipulate invisible, razor-sharp strings, even attaching them to clouds to fly.',
    unlockCondition: 'Complete 10 career networking goals',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Mochi Mochi no Mi',
    japaneseName: 'Mochi-Mochi Fruit',
    description: 'Allows the user to create, control, and transform their body into sticky mochi.',
    unlockCondition: 'Reach Level 10 in Armament Haki',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Nikyu Nikyu no Mi',
    japaneseName: 'Paw-Paw Fruit',
    description: 'Gives the user paw pads on their hands that can deflect anything, including physical strikes, pain, and fatigue.',
    unlockCondition: 'Complete 30 fitness workouts',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Mero Mero no Mi',
    japaneseName: 'Love-Love Fruit',
    description: 'Allows the user to petrify targets who feel desire or admiration towards them into stone.',
    unlockCondition: 'Complete 10 Social/Networking tasks',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Doku Doku no Mi',
    japaneseName: 'Venom-Venom Fruit',
    description: 'Enables the user to create and control various chemical toxins and corrosive poison fluids.',
    unlockCondition: 'Achieve a 15-day streak of fitness habits',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Bari Bari no Mi',
    japaneseName: 'Barrier-Barrier Fruit',
    description: 'Enables the user to form transparent, indestructible defensive shields by crossing their fingers.',
    unlockCondition: 'Complete 25 Discipline tasks',
    locked: true,
    category: 'Paramecia',
  },
  {
    name: 'Jiki Jiki no Mi',
    japaneseName: 'Magnet-Magnet Fruit',
    description: 'Grants the user the ability to attract and repel metal objects via powerful magnetic force fields.',
    unlockCondition: 'Build 5 side-projects or coding portfolios',
    locked: true,
    category: 'Paramecia',
  },

  // LOGIA
  {
    name: 'Moku Moku no Mi',
    japaneseName: 'Smoke-Smoke Fruit',
    description: 'Allows the user to turn into, generate, and control smoke particles at will.',
    unlockCondition: 'Reach Level 5 in Observation Haki',
    locked: true,
    category: 'Logia',
  },
  {
    name: 'Mera Mera no Mi',
    japaneseName: 'Flame-Flame Fruit',
    description: 'Enables the user to create, control, and transform their entire body into fire.',
    unlockCondition: 'Achieve a 30-day streak of Daily Tasks',
    locked: true,
    category: 'Logia',
  },
  {
    name: 'Suna Suna no Mi',
    japaneseName: 'Sand-Sand Fruit',
    description: 'Allows the user to create, control, and turn into sand, including the ability to dehydrate organic matter.',
    unlockCondition: 'Save/invest money 10 weeks in a row',
    locked: true,
    category: 'Logia',
  },
  {
    name: 'Goro Goro no Mi',
    japaneseName: 'Rumble-Rumble Fruit',
    description: 'Allows the user to create, control, and turn into lightning, traveling at rapid electrical speeds.',
    unlockCondition: 'Wake up before 7:00 AM for 14 days',
    locked: true,
    category: 'Logia',
  },
  {
    name: 'Hie Hie no Mi',
    japaneseName: 'Ice-Ice Fruit',
    description: 'Allows the user to create, control, and turn into ice, freezing everything in their surrounding perimeter.',
    unlockCondition: 'Read 20 pages of a book daily for 15 days',
    locked: true,
    category: 'Logia',
  },
  {
    name: 'Yami Yami no Mi',
    japaneseName: 'Dark-Dark Fruit',
    description: 'Power to turn into a void of darkness, creating gravitational fields that nullify other Devil Fruit abilities.',
    unlockCondition: 'Reach Level 10 in Conqueror Haki',
    locked: true,
    category: 'Logia',
  },
  {
    name: 'Pika Pika no Mi',
    japaneseName: 'Glint-Glint Fruit',
    description: 'Allows the user to transform into, generate, and manipulate light, traveling at lightspeed velocities.',
    unlockCondition: 'Complete all daily tasks before noon, 7 times',
    locked: true,
    category: 'Logia',
  },
  {
    name: 'Magu Magu no Mi',
    japaneseName: 'Magma-Magma Fruit',
    description: 'Enables the user to produce, control, and transform into highly destructive, burning volcanic magma.',
    unlockCondition: 'Defeat Weekly Bosses 10 times overall',
    locked: true,
    category: 'Logia',
  },

  // ZOAN
  {
    name: 'Hito Hito no Mi',
    japaneseName: 'Human-Human Fruit',
    description: 'Allows an animal to gain human intelligence, speech, and hybrid transformation stages.',
    unlockCondition: 'Study a new skill or language for 10 hours',
    locked: true,
    category: 'Zoan',
  },
  {
    name: 'Neko Neko no Mi, Model: Leopard',
    japaneseName: 'Cat-Cat Fruit, Model: Leopard',
    description: 'Grants the high agility, claws, and raw power of a predatory leopard.',
    unlockCondition: 'Perform 10 high-intensity interval trainings',
    locked: true,
    category: 'Zoan',
  },
  {
    name: 'Zou Zou no Mi',
    japaneseName: 'Elephant-Elephant Fruit',
    description: 'Grants the immense physical strength and durability of a massive elephant.',
    unlockCondition: 'Perform strength training/lifting 15 times',
    locked: true,
    category: 'Zoan',
  },

  // ANCIENT ZOAN
  {
    name: 'Ryu Ryu no Mi, Model: Allosaurus',
    japaneseName: 'Dragon-Dragon Fruit, Model: Allosaurus',
    description: 'Allows the user to transform into an ancient carnivorous Allosaurus dinosaur.',
    unlockCondition: 'Reach Level 20 overall',
    locked: true,
    category: 'Ancient Zoan',
  },
  {
    name: 'Ryu Ryu no Mi, Model: Pteranodon',
    japaneseName: 'Dragon-Dragon Fruit, Model: Pteranodon',
    description: 'Allows the user to transform into a flying Pteranodon dinosaur, granting high aerial speeds.',
    unlockCondition: 'Cross the Reverse Mountain journey stop',
    locked: true,
    category: 'Ancient Zoan',
  },
  {
    name: 'Zou Zou no Mi, Model: Mammoth',
    japaneseName: 'Elephant-Elephant Fruit, Model: Mammoth',
    description: 'Allows the user to transform into an ancient, colossal woolly mammoth with devastating power.',
    unlockCondition: 'Increase streak to 10 days',
    locked: true,
    category: 'Ancient Zoan',
  },

  // MYTHICAL ZOAN
  {
    name: 'Tori Tori no Mi, Model: Phoenix',
    japaneseName: 'Bird-Bird Fruit, Model: Phoenix',
    description: 'Enables transformation into a legendary Phoenix, allowing the user to regenerate from wounds using blue flames of resurrection.',
    unlockCondition: 'Restore a broken streak back to 5 days',
    locked: true,
    category: 'Mythical Zoan',
  },
  {
    name: 'Hito Hito no Mi, Model: Daibutsu',
    japaneseName: 'Human-Human Fruit, Model: Giant Buddha',
    description: 'Allows the user to transform into a golden Daibutsu statue, emitting powerful shockwaves from their palms.',
    unlockCondition: 'Reach Level 15 in Observation Haki',
    locked: true,
    category: 'Mythical Zoan',
  },
  {
    name: 'Hito Hito no Mi, Model: Nika',
    japaneseName: 'Human-Human: Sun God Nika',
    description: 'Gives the user\'s rubber body absolute physical freedom, fighting with a smile and bringing laughter, joy, and freedom to all.',
    unlockCondition: 'Unlock all achievements in the system',
    locked: true,
    category: 'Mythical Zoan',
  },
];

export const LEGENDARY_WEAPONS: LegendaryWeapon[] = [
  // SUPREME GRADE
  {
    name: 'Yoru',
    rarity: 'Supreme',
    type: 'Saijo O Wazamono Black Blade',
    unlockCondition: 'Unlock "Master Swordsman" achievement',
    locked: true,
  },
  {
    name: 'Murakumogiri',
    rarity: 'Supreme',
    type: 'Saijo O Wazamono Bisento Polearm',
    unlockCondition: 'Complete 100 discipline tasks overall',
    locked: true,
  },
  {
    name: 'Ace',
    rarity: 'Supreme',
    type: 'Saijo O Wazamono Cutlass Sword',
    unlockCondition: 'Reach Level 50 overall',
    locked: true,
  },
  {
    name: 'Shodai Kitetsu',
    rarity: 'Supreme',
    type: 'Saijo O Wazamono Cursed Sword',
    unlockCondition: 'Defeat Self-Doubt Weekly Boss 5 times',
    locked: true,
  },

  // GREAT GRADE
  {
    name: 'Wado Ichimonji',
    rarity: 'Epic',
    type: 'O Wazamono Katana',
    unlockCondition: 'Reach Level 5 in Armament Haki',
    locked: true,
  },
  {
    name: 'Shusui',
    rarity: 'Epic',
    type: 'O Wazamono Black Blade Katana',
    unlockCondition: 'Increase total Bounty to 50,000,000 B$',
    locked: true,
  },
  {
    name: 'Enma',
    rarity: 'Legendary',
    type: 'O Wazamono Haki-Draining Sword',
    unlockCondition: 'Reach Level 8 in Conqueror Haki',
    locked: true,
  },
  {
    name: 'Nidai Kitetsu',
    rarity: 'Epic',
    type: 'O Wazamono Cursed Sword',
    unlockCondition: 'Complete 30 Medium difficulty tasks',
    locked: true,
  },
  {
    name: 'Ame no Habakiri',
    rarity: 'Legendary',
    type: 'O Wazamono Heaven Splitting Sword',
    unlockCondition: 'Reach Level 10 in Conqueror Haki',
    locked: true,
  },

  // SKILLED GRADE
  {
    name: 'Yubashiri',
    rarity: 'Rare',
    type: 'Ryo Wazamono Katana',
    unlockCondition: 'Set current island to Loguetown',
    locked: true,
  },
  {
    name: 'Kashu',
    rarity: 'Rare',
    type: 'Ryo Wazamono Straight Blade',
    unlockCondition: 'Complete 15 Knowledge/Study tasks',
    locked: true,
  },

  // GRADE SWORDS
  {
    name: 'Sandai Kitetsu',
    rarity: 'Rare',
    type: 'Wazamono Cursed Sword',
    unlockCondition: 'Complete 10 Medium difficulty tasks',
    locked: true,
  },
  {
    name: 'Shigure',
    rarity: 'Rare',
    type: 'Wazamono Katana',
    unlockCondition: 'Complete 15 physical workouts',
    locked: true,
  },

  // NOTABLE MEITO / OTHER WEAPONS
  {
    name: 'Gryphon',
    rarity: 'Legendary',
    type: 'Saber Sword',
    unlockCondition: 'Set current island to Water 7',
    locked: true,
  },
  {
    name: 'Kikoku',
    rarity: 'Legendary',
    type: 'Cursed Nodachi Sword',
    unlockCondition: 'Defeat Comfort Zone Weekly Boss',
    locked: true,
  },
  {
    name: 'Soul Solid',
    rarity: 'Rare',
    type: 'Cane Sword',
    unlockCondition: 'Complete 15 Social/Mental Health tasks',
    locked: true,
  },
  {
    name: 'Kabuto',
    rarity: 'Rare',
    type: 'Giant Slingshot',
    unlockCondition: 'Maintain a 7-day streak',
    locked: true,
  },
  {
    name: 'Sorcery Clima-Tact',
    rarity: 'Epic',
    type: 'Weather Controlling Staff',
    unlockCondition: 'Unlock level 5 in Observation Haki',
    locked: true,
  },
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  // JOURNEY
  {
    id: 'ach_1',
    title: 'First Voyage',
    description: 'Complete your first ever mission card on the bulletin board.',
    badge: '⚓',
    progress: 0,
    unlocked: false,
    category: 'Journey',
  },
  {
    id: 'ach_2',
    title: 'Grand Line Entrance',
    description: 'Cross the Reverse Mountain stop in your Island Journey progression.',
    badge: '🌊',
    progress: 0,
    unlocked: false,
    category: 'Journey',
  },
  {
    id: 'ach_3',
    title: 'New World Pioneer',
    description: 'Set sail to the Sabaody Archipelago stop.',
    badge: '⛵',
    progress: 0,
    unlocked: false,
    category: 'Journey',
  },

  // HAKI
  {
    id: 'ach_4',
    title: 'Haki Apprentice',
    description: 'Unlock Level 3 in any Haki classification.',
    badge: '💫',
    progress: 100,
    unlocked: true,
    category: 'Haki',
  },
  {
    id: 'ach_5',
    title: 'Color of Arms Master',
    description: 'Reach Level 8 in Armament Haki.',
    badge: '🛡️',
    progress: 50,
    unlocked: false,
    category: 'Haki',
  },
  {
    id: 'ach_6',
    title: 'Supreme Commander',
    description: 'Reach Level 8 in Conqueror Haki.',
    badge: '👑',
    progress: 25,
    unlocked: false,
    category: 'Haki',
  },

  // DISCIPLINE
  {
    id: 'ach_7',
    title: 'Unshakable Foundation',
    description: 'Complete 20 daily tasks overall.',
    badge: '🧱',
    progress: 40,
    unlocked: false,
    category: 'Discipline',
  },
  {
    id: 'ach_8',
    title: 'Iron Will',
    description: 'Complete 10 Hard/Boss difficulty tasks.',
    badge: '⛓️',
    progress: 20,
    unlocked: false,
    category: 'Discipline',
  },

  // READING
  {
    id: 'ach_9',
    title: 'Scholar of Ohara',
    description: 'Finish studying academic materials for 10 hours.',
    badge: '📚',
    progress: 10,
    unlocked: false,
    category: 'Reading',
  },

  // FITNESS
  {
    id: 'ach_10',
    title: 'Beast of the Sea',
    description: 'Complete 15 fitness/strength conditioning workouts.',
    badge: '🦈',
    progress: 60,
    unlocked: false,
    category: 'Fitness',
  },

  // CAREER
  {
    id: 'ach_11',
    title: 'First Bounty Spike',
    description: 'Increase your total Bounty reward to 50,000,000 B$.',
    badge: '💰',
    progress: 60,
    unlocked: false,
    category: 'Career',
  },

  // STREAKS
  {
    id: 'ach_12',
    title: 'The Pirate Begins',
    description: 'Set a streak of 5 consecutive active days.',
    badge: '🔥',
    progress: 100,
    unlocked: true,
    category: 'Streaks',
  },
  {
    id: 'ach_13',
    title: 'King of the Sea',
    description: 'Set a streak of 30 consecutive active days.',
    badge: '🔱',
    progress: 16,
    unlocked: false,
    category: 'Streaks',
  },

  // BOSS BATTLES
  {
    id: 'ach_14',
    title: 'First Boss Defeated',
    description: 'Complete progress to 100% on any Weekly Boss target.',
    badge: '⚔️',
    progress: 0,
    unlocked: false,
    category: 'Boss Battles',
  },
];

export const WEEKLY_BOSSES: WeeklyBoss[] = [
  {
    id: 'boss_procrastination',
    name: 'Procrastination',
    description: 'The ancient beast that steals your time. Feeds on "I will do it tomorrow".',
    completionRate: 65,
    rewardXP: 300,
    potentialUnlock: 'Wado Ichimonji Progression',
  },
  {
    id: 'boss_comfort_zone',
    name: 'Comfort Zone',
    description: 'A cozy cage of soft walls. Prevents any true growth or high seas navigation.',
    completionRate: 40,
    rewardXP: 450,
    potentialUnlock: 'Ope Ope no Mi Fragment',
  },
  {
    id: 'boss_overthinking',
    name: 'Overthinking',
    description: 'A whirlpool of doubts that keeps the ship anchored in place forever.',
    completionRate: 80,
    rewardXP: 250,
    potentialUnlock: 'Observation Haki Surge',
  },
  {
    id: 'boss_distraction',
    name: 'Distraction',
    description: 'Sirens calling you with constant notifications, endless scrolls, and simple dopamine.',
    completionRate: 55,
    rewardXP: 350,
    potentialUnlock: 'Yami Yami no Mi Fragment',
  },
  {
    id: 'boss_self_doubt',
    name: 'Self-Doubt',
    description: 'The shadow of confidence. Tells you that you are not cut out for the Grand Line.',
    completionRate: 30,
    rewardXP: 500,
    potentialUnlock: 'Conqueror Haki Surge',
  },
];

export const motivationalQuotes = [
  "If you don't take risks, you can't create a future.",
  "Inherited Will, The Destiny of Age, The Dreams of People. As long as people continue to pursue the meaning of Freedom, these things will never cease to exist!",
  "When do you think people die? When they are forgotten? No. It's when they lose their willpower.",
  "No matter how hard or how impossible it is, never lose sight of your goal.",
  "Power isn't determined by your size, but by the size of your heart and dreams!",
  "Destiny. Fate. Dreams. These unstoppable ideas are held deep in the heart of man.",
  "There is something more important than any treasure, and that's the path you take to find it.",
];

export const getTodayQuote = (): string => {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return motivationalQuotes[dayOfYear % motivationalQuotes.length];
};

export const DEFAULT_PIRATE_KING_WEIGHTS = {
  levelWeight: 20,
  journeyWeight: 20,
  hakiWeight: 20,
  collectionsWeight: 15,
  achievementsWeight: 10,
  bossesWeight: 10,
  streakWeight: 5
};

export const INITIAL_SAGAS: Saga[] = [
  {
    name: 'East Blue Saga',
    islands: ['Foosha Village', 'Shells Town', 'Orange Town', 'Syrup Village', 'Baratie', 'Arlong Park', 'Loguetown'],
    rewardName: 'Going Merry Ship',
    rewardType: 'Ship',
    completed: false
  },
  {
    name: 'Alabasta Saga',
    islands: ['Reverse Mountain', 'Whiskey Peak', 'Little Garden', 'Drum Island', 'Alabasta'],
    rewardName: 'Desert Gold Title',
    rewardType: 'Title',
    completed: false
  },
  {
    name: 'Sky Island Saga',
    islands: ['Jaya', 'Skypiea'],
    rewardName: 'Going Merry (Flying Model)',
    rewardType: 'Cosmetic',
    completed: false
  },
  {
    name: 'Water 7 Saga',
    islands: ['Water 7', 'Enies Lobby'],
    rewardName: 'Thousand Sunny Ship',
    rewardType: 'Ship',
    completed: false
  },
  {
    name: 'Thriller Bark Saga',
    islands: ['Thriller Bark'],
    rewardName: 'Soul King Banner',
    rewardType: 'Cosmetic',
    completed: false
  },
  {
    name: 'Summit War Saga',
    islands: ['Sabaody Archipelago', 'Amazon Lily', 'Impel Down', 'Marineford'],
    rewardName: 'Moby Dick Ship',
    rewardType: 'Ship',
    completed: false
  },
  {
    name: 'Fish-Man Island Saga',
    islands: ['Fish-Man Island'],
    rewardName: 'Sea Forest Guardian Title',
    rewardType: 'Title',
    completed: false
  },
  {
    name: 'Dressrosa Saga',
    islands: ['Punk Hazard', 'Dressrosa'],
    rewardName: 'Yonta Maria Ship',
    rewardType: 'Ship',
    completed: false
  },
  {
    name: 'Four Emperors Saga',
    islands: ['Zou', 'Whole Cake Island', 'Wano'],
    rewardName: 'Oro Jackson Ship',
    rewardType: 'Ship',
    completed: false
  },
  {
    name: 'Egghead Saga',
    islands: ['Egghead'],
    rewardName: 'Vegaforce-01 Cosmetic',
    rewardType: 'Cosmetic',
    completed: false
  }
];

export const INITIAL_GOALS: Goal[] = [
  {
    id: 'goal-swordplay',
    name: 'Master the Path of Swordplay',
    description: 'Dedicate training to master absolute Armament Haki strength and swordsmanship techniques.',
    category: 'Discipline',
    status: 'Active',
    startDate: '2026-07-09',
    targetDate: '2026-08-09',
    progressPercent: 0,
    currentMilestoneId: 'ms-sword-practice',
    rewardName: 'Shusui Sword Unlock',
    icon: '⚔',
    color: '#E11D48',
    relatedHaki: 'Armament',
    milestones: [
      {
        id: 'ms-sword-practice',
        goalId: 'goal-swordplay',
        name: 'Practice Routine Routine',
        description: 'Complete basic training sessions to establish form.',
        completionRate: 0,
        taskIds: [],
        rewardName: 'Beginner Title',
        status: 'Pending',
        isBossBattle: false
      },
      {
        id: 'ms-sword-boss',
        goalId: 'goal-swordplay',
        name: 'Ultimate Armament Combat Trial',
        description: 'Defeat the master combat trial in an epic boss encounter.',
        completionRate: 0,
        taskIds: [],
        rewardName: 'Wano Legendary Sword',
        status: 'Pending',
        isBossBattle: true
      }
    ]
  },
  {
    id: 'goal-archive',
    name: 'Grand Line Archivist',
    description: 'Uncover the lore of ancient islands and log your journey chronicles.',
    category: 'Knowledge',
    status: 'Active',
    startDate: '2026-07-09',
    targetDate: '2026-08-09',
    progressPercent: 0,
    currentMilestoneId: 'ms-archive-daily',
    rewardName: 'Ancient Tome of Oist',
    icon: '📖',
    color: '#0D9488',
    relatedHaki: 'Observation',
    milestones: [
      {
        id: 'ms-archive-daily',
        goalId: 'goal-archive',
        name: 'Daily Reflection Record',
        description: 'Log standard entries on daily learnings.',
        completionRate: 0,
        taskIds: [],
        rewardName: 'Log Scholar Title',
        status: 'Pending',
        isBossBattle: false
      },
      {
        id: 'ms-archive-boss',
        goalId: 'goal-archive',
        name: 'Write the Legendary Crew History',
        description: 'Compile a deep summary of all conquered sagas.',
        completionRate: 0,
        taskIds: [],
        rewardName: 'History Master Badge',
        status: 'Pending',
        isBossBattle: true
      }
    ]
  }
];

// ─── Phase 10: Initial Habit Chains (seeded from Daily missions) ──────────────
import type { Habit } from '@/types';

export const INITIAL_HABITS: Habit[] = INITIAL_MISSIONS
  .filter(m => m.repeat === 'Daily')
  .map(m => ({
    id: m.id,
    missionId: m.id,
    missionTitle: m.title,
    chainLength: 0,
    personalBest: 0,
    lastCompletedDate: undefined,
    shieldActive: false,
    shieldUsedDate: undefined,
    totalCompletions: 0,
    createdAt: new Date().toISOString().split('T')[0],
  }));

// ─── Phase 11: Initial Life Visions ───────────────────────────────────────────

export const INITIAL_VISIONS: LifeVision[] = [
  {
    id: 'vision-health',
    name: 'Physical Mastery',
    description: 'Build an indestructible body and unshakeable physical discipline.',
    category: 'Health',
    priority: 1,
    status: 'Active',
    color: '#ef4444',
    icon: '💪',
    goalIds: [],
    progressPercent: 0,
    createdAt: '2025-01-01',
  },
  {
    id: 'vision-career',
    name: 'Career Conquest',
    description: 'Rise to the pinnacle of your craft and become an authority in your field.',
    category: 'Career',
    priority: 2,
    status: 'Active',
    color: '#f59e0b',
    icon: '⚔️',
    goalIds: [],
    progressPercent: 0,
    createdAt: '2025-01-01',
  },
  {
    id: 'vision-learning',
    name: 'Eternal Student',
    description: 'Never stop learning. Accumulate wisdom across every discipline.',
    category: 'Learning',
    priority: 3,
    status: 'Active',
    color: '#3b82f6',
    icon: '📚',
    goalIds: [],
    progressPercent: 0,
    createdAt: '2025-01-01',
  },
  {
    id: 'vision-finance',
    name: 'Financial Freedom',
    description: 'Build wealth that works for you. Own your future.',
    category: 'Finance',
    priority: 4,
    status: 'Active',
    color: '#10b981',
    icon: '🪙',
    goalIds: [],
    progressPercent: 0,
    createdAt: '2025-01-01',
  },
  {
    id: 'vision-relationships',
    name: 'Loyal Crew',
    description: 'Cultivate deep, meaningful bonds with people who matter.',
    category: 'Relationships',
    priority: 5,
    status: 'Active',
    color: '#ec4899',
    icon: '🤝',
    goalIds: [],
    progressPercent: 0,
    createdAt: '2025-01-01',
  },
  {
    id: 'vision-creativity',
    name: 'Creative Legend',
    description: 'Create work that outlives you. Leave a mark on the world.',
    category: 'Creativity',
    priority: 6,
    status: 'Active',
    color: '#8b5cf6',
    icon: '🎨',
    goalIds: [],
    progressPercent: 0,
    createdAt: '2025-01-01',
  },
];

