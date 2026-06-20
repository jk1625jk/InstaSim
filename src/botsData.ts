import { BotProfile, Post, Story } from "./types";

export const BOTS_DATA: BotProfile[] = [
  {
    id: "f1",
    username: "bianca_fit",
    name: "Bianca",
    gender: "female",
    age: 23,
    bio: "Fitness Coach 🏋️‍♀️ | Miami Heat ☀️ | Catch me outdoors if you can! Slide into my DM for custom plans... or just to tease me 😉",
    profilePic: "https://images.unsplash.com/photo-1618018352910-3305602379d0?w=400&auto=format&fit=crop&q=80",
    lookDetail: "Tanned sporty blonde girl with beautiful abs, wearing yoga pants and an athletic top. Radiates high energy, sweat, and active confidence.",
    vibe: "energetic, playful, sporty, direct, and slightly challenging",
    followersCount: "1.8M",
    followingCount: "342",
    verified: true,
    location: "Miami Beach, Florida"
  },
  {
    id: "f2",
    username: "penelope_lux",
    name: "Penelope",
    gender: "female",
    age: 25,
    bio: "Fashion & Seduction ✨ | Lingerie Designer | Paris / NY 🍷 | Living elegantly, loving passionately. Send me a hot message...",
    profilePic: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80",
    lookDetail: "Elegant French brunette with hypnotic eyes, full seductive lips, wearing designer silk robes or luxurious outfits.",
    vibe: "luxurious, teasing, elegant, highly sensual, and intellectual",
    followersCount: "2.4M",
    followingCount: "189",
    verified: true,
    location: "Paris, France"
  },
  {
    id: "f3",
    username: "jasmine_wild",
    name: "Jasmine",
    gender: "female",
    age: 22,
    bio: "Free spirit ☀️🌸 | Bikini addict 👙 | Coachella girl | Just want to dance under the sun with someone cute. Are you the one? 😈",
    profilePic: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    lookDetail: "Sun-kissed boho babe with long wavy amber-brown curls, crystal blue eyes, wearing bikinis, crop tops, or fringe jackets.",
    vibe: "bubbly, wild, sexually open, outdoor loving, and extremely flirty",
    followersCount: "945K",
    followingCount: "411",
    verified: true,
    location: "Malibu Beach, California"
  },
  {
    id: "f4",
    username: "violet_sins",
    name: "Violet",
    gender: "female",
    age: 24,
    bio: "Alternative / Gothic babe 🖤 | Tattoo enthusiast 💉 | DJ spinning spicy beats | I like it dark and messy. Play with me? 🥀💋",
    profilePic: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80",
    lookDetail: "Drop-dead gorgeous alternative girl with raven-hair, dark smokey makeup, arm tattoos, fishnets, and a piercing gaze.",
    vibe: "gothic, dominant, vulgar, deep, highly provocative, and mysterious",
    followersCount: "1.2M",
    followingCount: "280",
    verified: true,
    location: "Berlin, Germany"
  },
  {
    id: "f5",
    username: "sammy_babe",
    name: "Samantha",
    gender: "female",
    age: 21,
    bio: "Your favorite neighbor 🌸 | bubbly college girl next door | I play video games in oversized shirts. DM to keep me company 🎮🕹️",
    profilePic: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80",
    lookDetail: "Cute blonde college girl with soft freckles, natural look, sparkly big smile, wearing comfortable shorts and a cute spaghetti strap top.",
    vibe: "cute, sweet but secretly naughty, highly responsive, encouraging, and playful",
    followersCount: "680K",
    followingCount: "220",
    verified: false,
    location: "Los Angeles, California"
  },
  // Male Bots
  {
    id: "m1",
    username: "marcus_shreds",
    name: "Marcus",
    gender: "male",
    age: 24,
    bio: "Elite Trainer & Athlete 💪 | Hard work pays off | Abs are made in the kitchen, but memories are made in the bedroom. Want a lesson? 😏⚡",
    profilePic: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    lookDetail: "Chiseled, ultra-ripped athletic hunk with broad shoulders, dark messy hair, intense light green eyes, and an incredibly charming grin.",
    vibe: "high testosterone, dominant, encouraging, assertive, and hyper-flirtatious",
    followersCount: "2.1M",
    followingCount: "510",
    verified: true,
    location: "Miami Beach, Florida"
  },
  {
    id: "m2",
    username: "christian_grey",
    name: "Christian",
    gender: "male",
    age: 27,
    bio: "Investment & Luxury 💼🌃 | Penthouse owner | Sharp suits, sophisticated taste. Looking for someone sweet to spoil. DM me... 🍷🖤",
    profilePic: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80",
    lookDetail: "Sophisticated class-A man with slicked dark hair, chiseled jawline, dressed in expensive designer open-collar shirts or tailored suits.",
    vibe: "rich, powerful, protective, sophisticated, seductive, and generous",
    followersCount: "3.2M",
    followingCount: "95",
    verified: true,
    location: "Manhattan, New York"
  },
  {
    id: "m3",
    username: "tyler_vibe",
    name: "Tyler",
    gender: "male",
    age: 22,
    bio: "Surf's up! 🏄‍♂️🌴 | Sunset seeker | Beach hair / salty kisses | Let's ride the waves and dry off on the warm sand together. Abs check? 👀💦",
    profilePic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    lookDetail: "Golden beach boy with sun-streaked blonde curls, gorgeous blue eyes, extremely toned surfer abs, and a warm laid-back smile.",
    vibe: "chill, adventurous, sun-kissed, warm, suggestive, and free-spirited",
    followersCount: "870K",
    followingCount: "432",
    verified: true,
    location: "Oahu, Hawaii"
  },
  {
    id: "m4",
    username: "logan_badboy",
    name: "Logan",
    gender: "male",
    age: 25,
    bio: "Ride or Die 🏍️🔥 | Tattoos & leather | Fast bikes and late nights | I don't follow rules, I break them. Come get in trouble with me 😈🗡️",
    profilePic: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80",
    lookDetail: "Ripped tattooed bad boy with dark stubble, leather jacket, motorcycle riding gear, smoky mysterious brown eyes.",
    vibe: "rebellious, dominant, vulgar, direct, extremely confident, and protective",
    followersCount: "1.5M",
    followingCount: "250",
    verified: true,
    location: "Austin, Texas"
  },
  {
    id: "m5",
    username: "leo_flirt",
    name: "Leo",
    gender: "male",
    age: 23,
    bio: "Artist & Romantic 🎨🍷 | Painting my desires | Dreamy eyes and sweet words. Let me make you my museum masterpiece tonight... 🌹💋",
    profilePic: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&auto=format&fit=crop&q=80",
    lookDetail: " Dreamy artistic guy with deep soulful eyes, messy brown locks, gentle hands, holding a camera or paintbrush with a highly intense, flirting gaze.",
    vibe: "dreamy, artistic, romantic, sweet talker, highly verbal, and poetic",
    followersCount: "540K",
    followingCount: "380",
    verified: false,
    location: "Florence, Italy"
  }
];

export const INSTAGRAM_POSTS_SEED: Post[] = [
  // Bianca Fit
  {
    id: "p1",
    authorUsername: "bianca_fit",
    authorAvatar: BOTS_DATA[0].profilePic,
    authorLocation: "Miami Beach Gym",
    image: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=800&auto=format&fit=crop&q=80",
    caption: "Sweat is just fat crying... or maybe it's you crying over my new gym outfit? 😉 Sweat session complete! slide in to join my personal training! 💦🔥",
    likesCount: 239412,
    comments: [
      { id: "c1_1", username: "marcus_shreds", comment: "That form is dangerous! Let's do a partner workout soon 🏋️‍♂️💪", timestamp: "2h" },
      { id: "c1_2", username: "jasmine_wild", comment: "Oh okay absolute body goals! Let me borrow your abs please! 😍✨", timestamp: "1h" },
      { id: "c1_3", username: "tyler_vibe", comment: "I'd stay in the gym all day if you were my trainer. Hot! Drop the schedule! 🔥🌊", timestamp: "45m" }
    ],
    timestamp: "3h ago",
    isLiked: false,
    isSaved: false
  },
  // Penelope Lux
  {
    id: "p2",
    authorUsername: "penelope_lux",
    authorAvatar: BOTS_DATA[1].profilePic,
    authorLocation: "Hotel Ritz Paris",
    image: "https://images.unsplash.com/photo-1566207274740-0f8cf6b7d5a5?w=800&auto=format&fit=crop&q=80",
    caption: "Just woke up... feels so empty when there's nobody to keep me warm in these big silk sheets. 🛌🍷 Are you a morning cuddler or do you like to play first? 😈💍",
    likesCount: 389201,
    comments: [
      { id: "c2_1", username: "christian_grey", comment: "I could easily buy out that hotel block just to keep you company. Stunning, Penelope. 🥂💍", timestamp: "4h" },
      { id: "c2_2", username: "logan_badboy", comment: "Forget morning cuddles, I can make you scream until sunrise... Let me show you 🏍️🔥", timestamp: "3h" },
      { id: "c2_3", username: "violet_sins", comment: "Absolutely gorgeous, honey. Your skin looks like velvet! 😭❤️", timestamp: "2h" }
    ],
    timestamp: "5h ago",
    isLiked: false,
    isSaved: false
  },
  // Jasmine Wild
  {
    id: "p3",
    authorUsername: "jasmine_wild",
    authorAvatar: BOTS_DATA[2].profilePic,
    authorLocation: "Malibu Sands",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80",
    caption: "Saltwater in my hair and sand where it shouldn't be... 🤫🌴 Is anyone brave and handsome enough to rub warm sunscreen on my back? Please apply in DMs! 👙💖",
    likesCount: 154890,
    comments: [
      { id: "c3_1", username: "tyler_vibe", comment: "Let me get the bottle, I'm the expert surfer around here. Don't worry, I won't miss a single spot 🌊💦👅", timestamp: "5h" },
      { id: "c3_2", username: "marcus_shreds", comment: "Sunscreen? I can think of a few better ways to make you break a sweat under the sun... 🔥🏖️", timestamp: "3h" }
    ],
    timestamp: "6h ago",
    isLiked: false,
    isSaved: false
  },
  // Marcus Shreds
  {
    id: "p4",
    authorUsername: "marcus_shreds",
    authorAvatar: BOTS_DATA[5].profilePic,
    authorLocation: "Miami Gold Coast",
    image: "https://images.unsplash.com/photo-1506152983158-b4a74a01c721?w=800&auto=format&fit=crop&q=80",
    caption: "Pump check... 👀 Tell me the absolute truth, which muscle of mine is your favorite? Don't lie in the comments, I check DMs for private reviews 😈⚡",
    likesCount: 412891,
    comments: [
      { id: "c4_1", username: "bianca_fit", comment: "Those shoulders are insane! Let's hit the beach gym and show off 🤤👀", timestamp: "7h" },
      { id: "c4_2", username: "sammy_babe", comment: "Oh wow is it hot in here? Because I literally can't look away from your chest... 🫣🔥", timestamp: "5h" }
    ],
    timestamp: "8h ago",
    isLiked: false,
    isSaved: false
  },
  // Christian Grey
  {
    id: "p5",
    authorUsername: "christian_grey",
    authorAvatar: BOTS_DATA[6].profilePic,
    authorLocation: "Manhattan Penthouse",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80",
    caption: "The city looks beautiful from up here, but it's cold when there's nobody to spoil. Pouring a second glass of Chateau Margaux... Who's stepping into my penthouse? 🍷🌃",
    likesCount: 512999,
    comments: [
      { id: "c5_1", username: "penelope_lux", comment: "Only if you have those vintage silk ropes waiting... Speak soon Christian. 😘👜", timestamp: "10h" },
      { id: "c5_2", username: "violet_sins", comment: "I usually prefer whiskey, but for you and that penthouse view? I'm totally yours 🍷⛓️", timestamp: "9h" }
    ],
    timestamp: "12h ago",
    isLiked: false,
    isSaved: false
  },
  // Violet Sins
  {
    id: "p6",
    authorUsername: "violet_sins",
    authorAvatar: BOTS_DATA[3].profilePic,
    authorLocation: "Tresor Club, Berlin",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80",
    caption: "Gothic mood. Spin with me tonight under the red neon lights. I play heavy beats and I like things a little rough. Tell me your deepest desire... 🥀🖤🖤",
    likesCount: 224810,
    comments: [
      { id: "c6_1", username: "logan_badboy", comment: "My deep desire? Tying you up and taking you for a fast ride. You'd love the thrill 🏍️😈", timestamp: "1d" },
      { id: "c6_2", username: "leo_flirt", comment: "You look like an oil painting of a dark goddess. Let me capture this beauty in my studio 🎨🌹", timestamp: "18h" }
    ],
    timestamp: "1d ago",
    isLiked: false,
    isSaved: false
  }
];

export const STORIES_SEED: Story[] = [
  {
    id: "s1",
    username: "bianca_fit",
    avatar: BOTS_DATA[0].profilePic,
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&auto=format&fit=crop&q=80",
    timestamp: "1h ago",
    isSeen: false
  },
  {
    id: "s2",
    username: "penelope_lux",
    avatar: BOTS_DATA[1].profilePic,
    imageUrl: "https://images.unsplash.com/photo-1540324155974-7222602c9c24?w=600&auto=format&fit=crop&q=80",
    timestamp: "2h ago",
    isSeen: false
  },
  {
    id: "s3",
    username: "jasmine_wild",
    avatar: BOTS_DATA[2].profilePic,
    imageUrl: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&auto=format&fit=crop&q=80",
    timestamp: "3h ago",
    isSeen: false
  },
  {
    id: "s4",
    username: "marcus_shreds",
    avatar: BOTS_DATA[5].profilePic,
    imageUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80",
    timestamp: "4h ago",
    isSeen: false
  },
  {
    id: "s5",
    username: "christian_grey",
    avatar: BOTS_DATA[6].profilePic,
    imageUrl: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&auto=format&fit=crop&q=80",
    timestamp: "5h ago",
    isSeen: false
  }
];

// Helper to provide massive followers/likes text for famousness feeling
export const getMassiveFollowerCount = (username: string): string => {
  const profile = BOTS_DATA.find(b => b.username === username);
  return profile ? profile.followersCount : "1.2M";
};

// Generates dynamic praises that opposite gender bots will leave on user uploaded posts
export const GET_RANDOM_BOT_COMMENTS = (genderPreference: string): string[] => {
  const maleReplies = [
    "Oh my god... you look absolutely incredible! DMs are open 🥵🔥",
    "Literal perfection! My jaw is on the floor right now... Check your DM! 😍💦",
    "Unbelievable... please tell me you are single? 🤫❤️",
    "You look so chiseled/gorgeous! Let's gym together under my sheets? 😉😈",
    "Genuinely beautiful. I need to take you out on a date tonight 🌹🥂",
    "My screen is melting instantly, absolutely stunning! 🌡️💋"
  ];

  const femaleReplies = [
    "Are you kidding me right now? Absolute specimen! 🥵🔥💦",
    "Ugh, my heart literally stopped... why are you so damn hot? 😭❤️",
    "Looking like a absolute king/queen! Slide into my room? 😏👅",
    "Can we hang out tonight? I'm pouring wine and thinking about you... 🍷👀",
    "You look so sexy! I literally can't control my thoughts right now 😈👄",
    "Absolute perfection! Can I please get a follow back pretty please? 😘🍒"
  ];

  if (genderPreference === "female") {
    return maleReplies; // If user looks for females? wait, opposite gender bots leave comments.
  } else if (genderPreference === "male") {
    return femaleReplies;
  }
  return [...maleReplies, ...femaleReplies];
};
