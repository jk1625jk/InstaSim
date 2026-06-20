import React, { useState, useEffect, useRef } from "react";
import { 
  Home, 
  MessageSquare, 
  Heart, 
  Bookmark, 
  Send, 
  User as UserIcon, 
  PlusCircle, 
  Plus,
  Compass, 
  Sparkles, 
  Check, 
  Instagram, 
  Tv, 
  Camera, 
  Image as ImageIcon,
  MoreHorizontal,
  ArrowLeft,
  ThumbsUp,
  Flame,
  Volume2,
  Users,
  Search,
  CheckCircle2,
  Lock,
  Star,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { BOTS_DATA, INSTAGRAM_POSTS_SEED, STORIES_SEED, GET_RANDOM_BOT_COMMENTS } from "./botsData";
import { BotProfile, Post, Story, DirectMessage, ChatThread, UserProfile, Comment, Highlight, PostMedia } from "./types";

const safeSetLocalStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`LocalStorage failed to write for key: ${key}. Quota might be exceeded or private browsing active.`, err);
  }
};

export function PostMediaCarousel({ media }: { media: PostMedia[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!media || media.length === 0) return null;

  const currentItem = media[currentIndex];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev - 1 + media.length) % media.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev + 1) % media.length);
  };

  return (
    <div className="relative w-full h-full bg-zinc-950 flex items-center justify-center group/carousel">
      {/* Current item display */}
      {currentItem.type === "video" ? (
        <video 
          key={currentItem.url}
          src={currentItem.url}
          controls
          loop
          muted
          autoPlay
          playsInline
          className="w-full h-full object-contain select-none"
        />
      ) : (
        <img 
          src={currentItem.url} 
          alt="Carousel Media" 
          className="w-full h-full object-contain shadow-inner transition-transform duration-500 select-none" 
        />
      )}

      {/* Slide index badge. e.g. 1 / 5 */}
      {media.length > 1 && (
        <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-extrabold text-zinc-300 border border-zinc-805 z-10 select-none">
          {currentIndex + 1} / {media.length}
        </div>
      )}

      {/* Navigation Left Arrow */}
      {media.length > 1 && (
        <button 
          type="button"
          onClick={handlePrev}
          className="absolute left-3 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-zinc-800 transition-opacity opacity-0 group-hover/carousel:opacity-100 z-10 active:scale-95 flex items-center justify-center shadow"
        >
          <ChevronLeft className="w-3.5 h-3.5 stroke-[3]" />
        </button>
      )}

      {/* Navigation Right Arrow */}
      {media.length > 1 && (
        <button 
          type="button"
          onClick={handleNext}
          className="absolute right-3 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-zinc-800 transition-opacity opacity-0 group-hover/carousel:opacity-100 z-10 active:scale-95 flex items-center justify-center shadow"
        >
          <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
        </button>
      )}

      {/* Progress dots */}
      {media.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-full z-10">
          {media.map((_, idx) => (
            <button 
              type="button"
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'bg-pink-500 scale-110' : 'bg-zinc-600 hover:bg-zinc-400'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  // --- 1. STATE & INITIALIZATION ---
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("instasim_user_profile");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      name: "",
      username: "",
      gender: "male",
      preferredGender: "female",
      profilePic: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80",
      bio: "Living life uncensored ✨ | InstaSim VIP Star ⭐",
      followersCount: 1420930,
      followingCount: 341,
      initialized: false
    };
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem("instasim_posts");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return INSTAGRAM_POSTS_SEED;
  });

  const [stories, setStories] = useState<Story[]>(() => {
    const saved = localStorage.getItem("instasim_stories");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return STORIES_SEED;
  });

  const [activeStory, setActiveStory] = useState<{ index: number; storiesList: Story[] } | null>(null);
  const [storyInputMessage, setStoryInputMessage] = useState("");

  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => {
    const saved = localStorage.getItem("instasim_chats");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    // Seed default conversations for a lively initial list matching preferences
    return [];
  });

  // Navigation: 'feed' | 'messages' | 'profile' | 'explore'
  const [currentTab, setCurrentTab] = useState<'feed' | 'messages' | 'profile' | 'explore'>('feed');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // --- CARRIER SIMULATION STATES ---
  const [simDay, setSimDay] = useState<number>(() => {
    return Number(localStorage.getItem("instasim_sim_day") || "1");
  });
  const [todayPostsCount, setTodayPostsCount] = useState<number>(0);
  const [todayStoriesCount, setTodayStoriesCount] = useState<number>(0);
  const [isSleepTransitionActive, setIsSleepTransitionActive] = useState<boolean>(false);
  const [sleepReport, setSleepReport] = useState<{
    oldFollowers: number;
    newFollowers: number;
    gainedFollowers: number;
    overnightLikes: number;
    overnightComments: number;
    overnightDMs: number;
    newLevelReached: boolean;
    rankTitle: string;
  } | null>(null);

  // --- MULTI-PROFILE STORAGE ---
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem("instasim_all_profiles");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  // --- CLICKED POST FROM GRID VIEW ---
  const [selectedProfilePost, setSelectedProfilePost] = useState<Post | null>(null);
  
  // Modals / Creators
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
  
  // Form States
  const [newPostCaption, setNewPostCaption] = useState("");
  const [newPostImgVibe, setNewPostImgVibe] = useState("mirror_selfie");
  const [customPostUrl, setCustomPostUrl] = useState("");
  const [localMediaItems, setLocalMediaItems] = useState<{ url: string; type: "image" | "video" }[]>([]);
  const [newPostIsGeneratingComments, setNewPostIsGeneratingComments] = useState(false);

  const [newStoryImgVibe, setNewStoryImgVibe] = useState("beach_bikini");
  const [customStoryUrl, setCustomStoryUrl] = useState("");

  // DM typing states
  const [activeTypingBot, setActiveTypingBot] = useState<string | null>(null);
  const [typedMessage, setTypedMessage] = useState("");

  const [commentInput, setCommentInput] = useState<{ [postId: string]: string }>({});
  
  // Celebrity ticker popup
  const [followerTicker, setFollowerTicker] = useState<string | null>(null);
  const [commentTicker, setCommentTicker] = useState<{ author: string; text: string } | null>(null);

  // Search filter
  const [searchQuery, setSearchQuery] = useState("");

  // --- STORY HIGHLIGHTS STATES ---
  const [highlights, setHighlights] = useState<Highlight[]>(() => {
    const saved = localStorage.getItem("instasim_highlights");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });
  const [isCreateHighlightOpen, setIsCreateHighlightOpen] = useState(false);
  const [activeHighlight, setActiveHighlight] = useState<{ highlight: Highlight; index: number } | null>(null);

  // Form states for creating highlight categories
  const [newHighlightName, setNewHighlightName] = useState("");
  const [selectedStoryIds, setSelectedStoryIds] = useState<string[]>([]);
  const [newHighlightCover, setNewHighlightCover] = useState("");
  const [customCoverUrl, setCustomCoverUrl] = useState("");

  const HIGHLIGHT_COVERS_PRESETS = [
    { label: "Hearts 💖", url: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&auto=format&fit=crop&q=80" },
    { label: "Night Out 🥂", url: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=400&auto=format&fit=crop&q=80" },
    { label: "Gym Abs 💪", url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=80" },
    { label: "Beach Sun 🌴", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&auto=format&fit=crop&q=80" },
    { label: "Seductive Neon 😈", url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80" },
    { label: "Mirror Pose 🥵", url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80" },
  ];

  const syncToBackend = async (dataToSync: { 
    userProfile?: UserProfile; 
    posts?: Post[]; 
    stories?: Story[]; 
    highlights?: Highlight[];
    chatThreads?: ChatThread[];
  }) => {
    if (!userProfile.username) return;
    try {
      await fetch("/api/user-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: userProfile.username.toLowerCase(),
          ...dataToSync
        })
      });
    } catch (err) {
      console.error("Error syncing state to backend:", err);
    }
  };

  // Load from backend on mount
  useEffect(() => {
    const loadBackendData = async () => {
      try {
        // 1. Fetch available profiles list
        const profilesResp = await fetch("/api/all-profiles");
        if (profilesResp.ok) {
          const profilesData = await profilesResp.json();
          if (Array.isArray(profilesData) && profilesData.length > 0) {
            setAllProfiles(profilesData);
            safeSetLocalStorage("instasim_all_profiles", JSON.stringify(profilesData));
          }
        }

        // 2. Identify active username
        let activeUsername = "";
        const localActiveProfile = localStorage.getItem("instasim_user_profile");
        if (localActiveProfile) {
          try {
            const parsed = JSON.parse(localActiveProfile);
            if (parsed && parsed.username) {
              activeUsername = parsed.username;
            }
          } catch (e) {}
        }

        if (activeUsername) {
          const resp = await fetch(`/api/user-data?username=${encodeURIComponent(activeUsername)}`);
          if (resp.ok) {
            const dbData = await resp.json();
            if (dbData.userProfile) setUserProfile(dbData.userProfile);
            if (dbData.posts) setPosts(dbData.posts);
            if (dbData.stories) setStories(dbData.stories);
            if (dbData.highlights) setHighlights(dbData.highlights);
            if (dbData.chatThreads) setChatThreads(dbData.chatThreads);
          }
        } else {
          // Fallback to active profile defaults
          const resp = await fetch("/api/user-data");
          if (resp.ok) {
            const dbData = await resp.json();
            if (dbData.userProfile) setUserProfile(dbData.userProfile);
            if (dbData.posts) setPosts(dbData.posts);
            if (dbData.stories) setStories(dbData.stories);
            if (dbData.highlights) setHighlights(dbData.highlights);
            if (dbData.chatThreads) setChatThreads(dbData.chatThreads);
          }
        }
      } catch (err) {
        console.error("Failed to load initial backend user data from database:", err);
      }
    };
    loadBackendData();
  }, []);

  // Save state back to localStorage & sync with backend if initialized
  useEffect(() => {
    safeSetLocalStorage("instasim_user_profile", JSON.stringify(userProfile));
    if (userProfile.initialized) {
      syncToBackend({ userProfile });
      setAllProfiles(prev => {
        const idx = prev.findIndex(p => p.username === userProfile.username);
        let next = [...prev];
        const profileWithDay = { ...userProfile, simDay };
        if (idx > -1) {
          next[idx] = profileWithDay;
        } else {
          next = [...next, profileWithDay];
        }
        safeSetLocalStorage("instasim_all_profiles", JSON.stringify(next));
        return next;
      });
    }
  }, [userProfile, simDay]);

  useEffect(() => {
    safeSetLocalStorage("instasim_posts", JSON.stringify(posts));
    if (userProfile.initialized) {
      syncToBackend({ posts });
    }
  }, [posts]);

  useEffect(() => {
    safeSetLocalStorage("instasim_stories", JSON.stringify(stories));
    if (userProfile.initialized) {
      syncToBackend({ stories });
    }
  }, [stories]);

  useEffect(() => {
    safeSetLocalStorage("instasim_chats", JSON.stringify(chatThreads));
    if (userProfile.initialized) {
      syncToBackend({ chatThreads });
    }
  }, [chatThreads, userProfile.initialized]);

  useEffect(() => {
    safeSetLocalStorage("instasim_highlights", JSON.stringify(highlights));
    if (userProfile.initialized) {
      syncToBackend({ highlights });
    }
  }, [highlights]);

  // Seed dynamic message threads once user initiates gender preferences
  useEffect(() => {
    if (userProfile.initialized && chatThreads.length === 0) {
      // Find matching bots
      const preferredBots = BOTS_DATA.filter(
        b => userProfile.preferredGender === "both" || b.gender === userProfile.preferredGender
      );
      
      const seedThreads: ChatThread[] = preferredBots.map(b => {
        const greetings = [
          `Hey sexy... saw your page and literally couldn't stop looking. What are you up to? 😉💦`,
          `Are you always this cute? Let's chat in private, bypass the main feed. 😈🍷`,
          `Hey love! You're exactly my type. Tell me you live close? 🍒🌡️`,
          `Ugh, your pictures literally set my screen on fire. Talk to me? 👀🔥`,
          `Is anyone keeping you busy today? Or can I steal your full attention? 😘🥵`
        ];
        const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
        return {
          botUsername: b.username,
          botName: b.name,
          botAvatar: b.profilePic,
          messages: [
            {
              id: `seed_msg_${b.id}`,
              sender: "bot",
              text: randomGreeting,
              timestamp: "Just Now"
            }
          ],
          lastUpdated: "Just Now",
          unreadCount: 1
        };
      });
      setChatThreads(seedThreads);
    }
  }, [userProfile.initialized]);

  // Handle timed story view
  useEffect(() => {
    if (activeStory) {
      const timer = setTimeout(() => {
        const nextIdx = activeStory.index + 1;
        if (nextIdx < activeStory.storiesList.length) {
          setActiveStory({ index: nextIdx, storiesList: activeStory.storiesList });
        } else {
          setActiveStory(null);
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [activeStory]);

  // Handle timed highlight view
  useEffect(() => {
    if (activeHighlight) {
      const timer = setTimeout(() => {
        const nextIdx = activeHighlight.index + 1;
        if (nextIdx < activeHighlight.highlight.stories.length) {
          setActiveHighlight({ highlight: activeHighlight.highlight, index: nextIdx });
        } else {
          setActiveHighlight(null);
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [activeHighlight]);

  const handleInjectStarterStories = () => {
    const starterUserStories: Story[] = [
      {
        id: `user_story_sample_1_${Date.now()}`,
        username: userProfile.username,
        avatar: userProfile.profilePic,
        imageUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80",
        timestamp: "2d ago",
        isSeen: true,
      },
      {
        id: `user_story_sample_2_${Date.now()}`,
        username: userProfile.username,
        avatar: userProfile.profilePic,
        imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
        timestamp: "1d ago",
        isSeen: true,
      },
      {
        id: `user_story_sample_3_${Date.now()}`,
        username: userProfile.username,
        avatar: userProfile.profilePic,
        imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80",
        timestamp: "5h ago",
        isSeen: true,
      }
    ];

    setStories(prev => [...prev, ...starterUserStories]);
    triggerNotificationTicker("Simulated past stories injected! 📸", "Select them now for highlights");
  };

  const handleCreateHighlight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHighlightName.trim()) return;
    
    const userPastStories = stories.filter(s => s.username === userProfile.username);
    if (selectedStoryIds.length === 0) {
      alert("Please select at least one past story for this highlight!");
      return;
    }

    // Resolve cover image: predefined preset, custom URL, or first chosen story's image
    let finalCover = "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=400&auto=format&fit=crop&q=80";
    if (customCoverUrl.trim()) {
      finalCover = customCoverUrl.trim();
    } else if (newHighlightCover) {
      finalCover = newHighlightCover;
    } else {
      // Find the first selected story image
      const firstStory = userPastStories.find(s => s.id === selectedStoryIds[0]);
      if (firstStory) {
        finalCover = firstStory.imageUrl;
      }
    }

    // Collect full story objects for selected IDs
    const curatedStories = userPastStories.filter(s => selectedStoryIds.includes(s.id));

    const newHighlight: Highlight = {
      id: `hl_${Date.now()}`,
      name: newHighlightName.trim(),
      coverImage: finalCover,
      stories: curatedStories,
    };

    setHighlights(prev => [...prev, newHighlight]);
    
    // Reset fields
    setNewHighlightName("");
    setNewHighlightCover("");
    setCustomCoverUrl("");
    setSelectedStoryIds([]);
    setIsCreateHighlightOpen(false);

    triggerNotificationTicker("Curated Highlight Created! ⭐", `Category: ${newHighlight.name}`);
  };

  const handleDeleteHighlight = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening the highlight viewer when clicking delete
    setHighlights(prev => prev.filter(h => h.id !== id));
    triggerNotificationTicker("Highlight deleted successfully", "Update synced.");
  };

  // --- 2. THEMATIC IMAGE DICTIONARY ---
  const PRESET_IMAGES: { [key: string]: string[] } = {
    gym_pump: [
      "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&auto=format&fit=crop&q=80"
    ],
    beach_bikini: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80"
    ],
    club_night: [
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80"
    ],
    elegant_date: [
      "https://images.unsplash.com/photo-1540324155974-7222602c9c24?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1566207274740-0f8cf6b7d5a5?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1506152983158-b4a74a01c721?w=800&auto=format&fit=crop&q=80"
    ],
    mirror_selfie: [
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800&auto=format&fit=crop&q=80"
    ]
  };

  const getPresetImage = (category: string) => {
    const list = PRESET_IMAGES[category] || PRESET_IMAGES["mirror_selfie"];
    return list[Math.floor(Math.random() * list.length)];
  };

  // --- 3. ACTIONS & SIMULATION TRIGGERS ---

  // --- 3. ACTIONS & SIMULATION TRIGGERS ---

  // Career Ranks Definition (Game Simulation)
  const FAME_RANKS = [
    { title: "Ghost Rookie", color: "text-zinc-500", description: "You have 0 followers. Post pictures or stories to wake up the bots!", threshold: 50 },
    { title: "Local Spark", color: "text-amber-400 font-bold", description: "Gaining some initial traction! Some models are checking your posts.", threshold: 500 },
    { title: "Viral Sensation", color: "text-purple-400 font-bold", description: "DMs are heating up! Your aesthetics are trending in regional lists.", threshold: 5000 },
    { title: "VIP Star Legend", color: "text-pink-400 font-extrabold shadow-pink-500/20 shadow-sm animate-pulse", description: "Verified contender. Dozens of luxury models are messaging you daily.", threshold: 50000 },
    { title: "Absolute Simulation Overlord", color: "text-cyan-400 bg-clip-text bg-gradient-to-r from-pink-500 to-cyan-400 font-extrabold shadow-sm", description: "Conquered the bot matrix. Legendary content creator.", threshold: 999999999 }
  ];

  const getRankInfo = (followers: number) => {
    for (let r of FAME_RANKS) {
      if (followers < r.threshold) return r;
    }
    return FAME_RANKS[FAME_RANKS.length - 1];
  };

  const handleInitializeUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile.name || !userProfile.username) return;

    const formattedUsername = userProfile.username.toLowerCase().replace(/\s+/g, "_");
    const freshProfile: UserProfile = {
      ...userProfile,
      username: formattedUsername,
      followersCount: 0, // Starts at 0 followers!
      followingCount: 0, // Starts at 0 following!
      initialized: true
    };
    setUserProfile(freshProfile);

    // Reset day counts
    setSimDay(1);
    safeSetLocalStorage("instasim_sim_day", "1");
    setTodayPostsCount(0);
    setTodayStoriesCount(0);

    triggerNotificationTicker("Welcome! Autonomous models are active in your area...", "+52k Bots Online");
  };

  const currentRank = getRankInfo(userProfile.followersCount);

  // SWITCH ACCOUNTS / LOGOUT
  const handleLogout = () => {
    // 1. Save current profile in active state list
    const currentWithDay = { ...userProfile, simDay };
    setAllProfiles(prev => {
      const idx = prev.findIndex(p => p.username === userProfile.username);
      let next = [...prev];
      if (idx > -1) {
        next[idx] = currentWithDay;
      } else {
        next = [...next, currentWithDay];
      }
      safeSetLocalStorage("instasim_all_profiles", JSON.stringify(next));
      return next;
    });

    // 2. Set to fresh uninitialized guest
    const guest: UserProfile = {
      name: "",
      username: "",
      gender: "female",
      preferredGender: "male",
      profilePic: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
      bio: "Living life uncensored ✨ | InstaSim VIP Star ⭐",
      followersCount: 0,
      followingCount: 0,
      initialized: false
    };
    setUserProfile(guest);
    safeSetLocalStorage("instasim_user_profile", JSON.stringify(guest));
    
    setSimDay(1);
    safeSetLocalStorage("instasim_sim_day", "1");
    setTodayPostsCount(0);
    setTodayStoriesCount(0);

    // Reset user posts back to seed
    setPosts(INSTAGRAM_POSTS_SEED);
    safeSetLocalStorage("instasim_posts", JSON.stringify(INSTAGRAM_POSTS_SEED));
  };

  const handleSwitchAccount = async (profile: UserProfile) => {
    // Save current active profile status
    const activeWithDay = { ...userProfile, simDay };
    setAllProfiles(prev => {
      const idx = prev.findIndex(p => p.username === userProfile.username);
      let next = [...prev];
      if (idx > -1) {
        next[idx] = activeWithDay;
      } else {
        next = [...next, activeWithDay];
      }
      safeSetLocalStorage("instasim_all_profiles", JSON.stringify(next));
      return next;
    });

    // Save active profile's current state to database before switching
    if (userProfile.username && userProfile.initialized) {
      await syncToBackend({ userProfile: activeWithDay, posts, stories, highlights, chatThreads });
    }

    // Load switch target
    setUserProfile(profile);
    safeSetLocalStorage("instasim_user_profile", JSON.stringify(profile));

    if (profile.simDay) {
      setSimDay(profile.simDay);
      safeSetLocalStorage("instasim_sim_day", String(profile.simDay));
    } else {
      setSimDay(1);
      safeSetLocalStorage("instasim_sim_day", "1");
    }

    setTodayPostsCount(0);
    setTodayStoriesCount(0);

    // Fetch full target data from Firestore database
    try {
      const resp = await fetch(`/api/user-data?username=${encodeURIComponent(profile.username)}`);
      if (resp.ok) {
        const dbData = await resp.json();
        if (dbData.posts) setPosts(dbData.posts);
        else setPosts(INSTAGRAM_POSTS_SEED);

        if (dbData.stories) setStories(dbData.stories);
        else setStories(STORIES_SEED);

        if (dbData.highlights) setHighlights(dbData.highlights);
        else setHighlights([]);

        if (dbData.chatThreads) setChatThreads(dbData.chatThreads);
        else setChatThreads([]);
      }
    } catch (err) {
      console.error("Error loading profile data after switch:", err);
    }

    setCurrentTab("profile");
    triggerNotificationTicker("Switched active character Profile!", `@${profile.username} Loaded`);
  };

  // ADVANCE GAME PROGRESS / COLD SLEEP NIGHT GROWTH PHASE
  const handleEndCurrentDay = () => {
    setIsSleepTransitionActive(true);

    const oldFollowers = userProfile.followersCount;
    
    // Growth calculus formula
    let baseGain = 0;
    if (todayPostsCount > 0 || todayStoriesCount > 0) {
      baseGain = Math.floor(Math.random() * 45) + 30; // some good starting bonus
    } else {
      baseGain = Math.floor(Math.random() * 5) - 2; // loss/gain if absolute stale inactivity
    }

    const postGains = todayPostsCount * (Math.floor(Math.random() * 320) + 180);
    const storyGains = todayStoriesCount * (Math.floor(Math.random() * 120) + 60);

    const totalCalculatedGained = baseGain + postGains + storyGains;
    const newFollowers = Math.max(0, oldFollowers + totalCalculatedGained);

    // Simulated overnight likes & comments count
    const overnightLikesCount = todayPostsCount > 0 ? (todayPostsCount * (Math.floor(Math.random() * 450) + 210)) : 0;
    const overnightCommentsAmount = todayPostsCount > 0 ? (todayPostsCount * (Math.floor(Math.random() * 3) + 1)) : 0;
    const overnightDMsCount = (todayPostsCount > 0 || todayStoriesCount > 0) 
      ? Math.floor(Math.random() * 3) + 1 
      : Math.floor(Math.random() * 2);

    const oldRank = getRankInfo(oldFollowers);
    const newRank = getRankInfo(newFollowers);
    const hasRankTrigger = oldRank.title !== newRank.title;

    // Save and commit day increase state
    const nextSimDay = simDay + 1;
    setSimDay(nextSimDay);
    safeSetLocalStorage("instasim_sim_day", String(nextSimDay));

    const updatedProfile: UserProfile = {
      ...userProfile,
      followersCount: newFollowers,
      followingCount: userProfile.followingCount + (Math.random() > 0.65 ? 1 : 0),
      simDay: nextSimDay
    };
    setUserProfile(updatedProfile);
    safeSetLocalStorage("instasim_user_profile", JSON.stringify(updatedProfile));

    setSleepReport({
      oldFollowers,
      newFollowers,
      gainedFollowers: totalCalculatedGained,
      overnightLikes: overnightLikesCount,
      overnightComments: overnightCommentsAmount,
      overnightDMs: overnightDMsCount,
      newLevelReached: hasRankTrigger,
      rankTitle: newRank.title
    });

    // PHYSICALLY GROW & TRIGGER BOTS ON USER'S POSTS OVERNIGHT
    if (todayPostsCount > 0) {
      setPosts(prev => prev.map(p => {
        if (p.isUserPost) {
          const generatedOvernightComments: Comment[] = [];
          const prefBots = BOTS_DATA.filter(b => userProfile.preferredGender === "both" || b.gender === userProfile.preferredGender);

          for (let i = 0; i < overnightCommentsAmount; i++) {
            const b = prefBots[Math.floor(Math.random() * prefBots.length)] || BOTS_DATA[0];
            const reactionOptions = [
              "OMG absolute perfection! 🥵❤️",
              "You are looking so extremely hot, is this real?? ✨",
              "Wait, you are popping off on my feed. Loving this style!",
              "Are those curves even legal? Slide into DMs please 🍾 Wink wink"
            ];
            generatedOvernightComments.push({
              id: `overnight_cmt_${Date.now()}_${i}_${Math.random()}`,
              username: b.username,
              comment: reactionOptions[Math.floor(Math.random() * reactionOptions.length)],
              timestamp: `${Math.floor(Math.random() * 5) + 1}h ago`
            });
          }

          return {
            ...p,
            likesCount: p.likesCount + Math.floor(overnightLikesCount / todayPostsCount),
            comments: [...p.comments, ...generatedOvernightComments]
          };
        }
        return p;
      }));
    }

    // TRIGGER NEW INCOMING DMs IN THE CORRESPONDING CHATS OVERNIGHT
    if (overnightDMsCount > 0) {
      const activePrefBots = BOTS_DATA.filter(b => userProfile.preferredGender === "both" || b.gender === userProfile.preferredGender);
      for (let j = 0; j < overnightDMsCount; j++) {
        const dbot = activePrefBots[Math.floor(Math.random() * activePrefBots.length)] || BOTS_DATA[0];
        const draftDMs = [
          "Hey sexy! Saw you trending this morning! Gosh, you look incredible... let's talk? ✨🍷",
          "Ugh your new content last night lived rent-free in my head all evening 🥵💋 What's your secret?",
          "Happy morning! Loved that mirror aesthetic. Let's do a private game later today?",
          "Ayy, saw your profile getting insanely famous. Wanna collabs?"
        ];
        const text = draftDMs[Math.floor(Math.random() * draftDMs.length)];
        const newMsg: DirectMessage = {
          id: `overnight_ms_${Date.now()}_${j}`,
          sender: "bot",
          text,
          timestamp: "Overnight"
        };

        setChatThreads(prev => {
          const exists = prev.find(t => t.botUsername === dbot.username);
          if (exists) {
            return prev.map(t => {
              if (t.botUsername === dbot.username) {
                return {
                  ...t,
                  messages: [...t.messages, newMsg],
                  unreadCount: t.unreadCount + 1,
                  lastUpdated: "Just Now"
                };
              }
              return t;
            });
          } else {
            return [{
              botUsername: dbot.username,
              botName: dbot.name,
              botAvatar: dbot.profilePic,
              messages: [newMsg],
              unreadCount: 1,
              lastUpdated: "Just Now"
            }, ...prev];
          }
        });
      }
    }

    // Clear activities counts for next day
    setTodayPostsCount(0);
    setTodayStoriesCount(0);
  };

  const triggerNotificationTicker = (message: string, countText?: string) => {
    setFollowerTicker(`${message} ${countText ? `(${countText})` : ""}`);
    setTimeout(() => setFollowerTicker(null), 4500);
  };

  const handleLikePost = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const toggled = !p.isLiked;
        return {
          ...p,
          isLiked: toggled,
          likesCount: toggled ? p.likesCount + 1 : p.likesCount - 1
        };
      }
      return p;
    }));
  };

  const handleSavePost = (postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, isSaved: !p.isSaved };
      }
      return p;
    }));
  };

  const handleAddComment = async (postId: string) => {
    const text = commentInput[postId];
    if (!text || !text.trim()) return;

    const botList = BOTS_DATA.filter(b => userProfile.preferredGender === "both" || b.gender === userProfile.preferredGender);

    const userComment: Comment = {
      id: `comm_${Date.now()}`,
      username: userProfile.username,
      comment: text,
      timestamp: "1s"
    };

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [...p.comments, userComment]
        };
      }
      return p;
    }));

    setCommentInput(prev => ({ ...prev, [postId]: "" }));

    // Simulate reactive thirsty user praise boost
    setTimeout(() => {
      // Pick random bot to respond flirtily to human comment
      const responsiveBot = botList[Math.floor(Math.random() * botList.length)];
      if (responsiveBot) {
        const reactions = [
          `@${userProfile.username} Oh baby, stop looking at them and look at me instead! 👀💦`,
          `@${userProfile.username} You're so cute when you write comments like that... DM me tonight please? 😈`,
          `@${userProfile.username} literally melting over your taste!! ❤️🥵`,
          `@${userProfile.username} hey sexy, can we double team this? Let's take it in DM 🍷`,
          `Absolutely! ❤️‍🔥 but I still look better in bed though... ask anyone!`
        ];
        const botReact: Comment = {
          id: `comm_react_${Date.now()}`,
          username: responsiveBot.username,
          comment: reactions[Math.floor(Math.random() * reactions.length)],
          timestamp: "Just Now"
        };
        
        setPosts(prev => prev.map(p => {
          if (p.id === postId) {
            return { ...p, comments: [...p.comments, botReact] };
          }
          return p;
        }));

        setCommentTicker({
          author: responsiveBot.username,
          text: botReact.comment
        });
        setTimeout(() => setCommentTicker(null), 4000);
      }
    }, 1500);
  };

  // Human posts a image/video
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalImg = "";
    let mediaList: PostMedia[] = [];

    if (localMediaItems.length > 0) {
      mediaList = [...localMediaItems];
      finalImg = localMediaItems[0].url;
    } else {
      finalImg = customPostUrl.trim() || getPresetImage(newPostImgVibe);
      const isVideo = customPostUrl.toLowerCase().includes(".mp4") || 
                      customPostUrl.toLowerCase().includes(".mov") ||
                      customPostUrl.toLowerCase().includes(".webm") ||
                      customPostUrl.toLowerCase().includes("video");
      mediaList = [{ url: finalImg, type: isVideo ? 'video' : 'image' }];
    }
    
    const initialLikes = Math.floor(userProfile.followersCount * (Math.random() * 0.25 + 0.12)) + Math.floor(Math.random() * 10) + 2;

    const newPost: Post = {
      id: `user_post_${Date.now()}`,
      authorUsername: userProfile.username,
      authorAvatar: userProfile.profilePic,
      authorLocation: "Simulated Penthouse Live",
      image: finalImg,
      media: mediaList,
      caption: newPostCaption || "Do you like the view? 😉🍑 Tell me honestly in comments...",
      likesCount: initialLikes,
      comments: [],
      timestamp: "Just Now",
      isLiked: false,
      isSaved: false,
      isUserPost: true
    };

    setPosts(prev => [newPost, ...prev]);
    setIsCreatePostOpen(false);
    setNewPostCaption("");
    setCustomPostUrl("");
    setLocalMediaItems([]);

    setTodayPostsCount(prev => prev + 1);

    // Simulate realistic follower growth that scales as you grow! Matches game mechanics.
    const followerGain = Math.floor(userProfile.followersCount * (Math.random() * 0.10 + 0.04)) + Math.floor(Math.random() * 14) + 4;
    setUserProfile(prev => ({
      ...prev,
      followersCount: prev.followersCount + followerGain
    }));
    triggerNotificationTicker("YOUR POST IS GOING VIRAL! 🔥", `+${followerGain.toLocaleString()} Followers`);

    // Call dynamic backend comments generators
    setNewPostIsGeneratingComments(true);
    const relatedBots = BOTS_DATA.filter(b => userProfile.preferredGender === "both" || b.gender === userProfile.preferredGender);
    
    try {
      const response = await fetch("/api/generate-comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postCaption: newPost.caption,
          userGender: userProfile.gender,
          userName: userProfile.name,
          userUsername: userProfile.username,
          bots: relatedBots
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.comments) {
          // Stagger comments entry for satisfying simulation feeling
          data.comments.forEach((c: any, index: number) => {
            setTimeout(() => {
              setPosts(prev => prev.map(p => {
                if (p.id === newPost.id) {
                  const botComment: Comment = {
                    id: `gen_c_${index}_${Date.now()}`,
                    username: c.username,
                    comment: c.comment,
                    timestamp: "Just Now"
                  };
                  return {
                    ...p,
                    comments: [...p.comments, botComment]
                  };
                }
                return p;
              }));
              
              setCommentTicker({
                author: c.username,
                text: c.comment
              });
              setTimeout(() => setCommentTicker(null), 3000);
            }, (index + 1) * 1200);
          });
        }
      }
    } catch (err) {
      console.error("Failed to generate custom bot comments via server API:", err);
    } finally {
      setNewPostIsGeneratingComments(false);
    }
  };

  // Human adds a Story Highlight
  const handleCreateStory = (e: React.FormEvent) => {
    e.preventDefault();
    const finalImg = customStoryUrl.trim() || getPresetImage(newStoryImgVibe);

    const newStory: Story = {
      id: `user_story_${Date.now()}`,
      username: userProfile.username,
      avatar: userProfile.profilePic,
      imageUrl: finalImg,
      timestamp: "Just Now",
      isSeen: false,
      isHighlight: true
    };

    setStories(prev => [newStory, ...prev]);
    setIsCreateStoryOpen(false);
    setCustomStoryUrl("");
    setTodayStoriesCount(prev => prev + 1);
    triggerNotificationTicker("Story added to your Highlights! 🌶️", "Bots are viewing now...");

    // Simulate quick feedback: A bot messages you about your story after 3 seconds
    setTimeout(() => {
      const botsToMessage = BOTS_DATA.filter(b => userProfile.preferredGender === "both" || b.gender === userProfile.preferredGender);
      const chosenBot = botsToMessage[Math.floor(Math.random() * botsToMessage.length)];
      if (chosenBot) {
        const storyReactionText = `OMG, your story highlighted was extremely sexy... 🥵 I couldn't stop looking. Are you always this naughty? Can we talk more? 😉`;
        
        setChatThreads(prev => {
          const exists = prev.find(t => t.botUsername === chosenBot.username);
          const newMsg: DirectMessage = {
            id: `story_reply_${Date.now()}`,
            sender: "bot",
            text: storyReactionText,
            timestamp: "Just Now"
          };

          if (exists) {
            return prev.map(t => {
              if (t.botUsername === chosenBot.username) {
                return {
                  ...t,
                  messages: [...t.messages, newMsg],
                  lastUpdated: "Just Now",
                  unreadCount: t.unreadCount + 1
                };
              }
              return t;
            }).sort((a,b) => (a.botUsername === chosenBot.username ? -1 : 0));
          } else {
            return [{
              botUsername: chosenBot.username,
              botName: chosenBot.name,
              botAvatar: chosenBot.profilePic,
              messages: [newMsg],
              lastUpdated: "Just Now",
              unreadCount: 1
            }, ...prev];
          }
        });

        triggerNotificationTicker(`New DM from @${chosenBot.username}! 💌`, "Responding to your story!");
      }
    }, 4000);
  };

  // Send DM Message
  const handleSendDM = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !activeChatId) return;

    const messageText = typedMessage.trim();
    setTypedMessage("");

    // Append user message immediately
    const userMsg: DirectMessage = {
      id: `dm_${Date.now()}`,
      sender: "user",
      text: messageText,
      timestamp: "Just Now"
    };

    let targetThreadProfile: BotProfile | undefined;
    
    setChatThreads(prev => {
      return prev.map(t => {
        if (t.botUsername === activeChatId) {
          return {
            ...t,
            messages: [...t.messages, userMsg],
            lastUpdated: "Just Now"
          };
        }
        return t;
      });
    });

    const activeThread = chatThreads.find(t => t.botUsername === activeChatId);
    if (!activeThread) return;

    const currentBot = BOTS_DATA.find(b => b.username === activeChatId);
    if (!currentBot) return;

    // Trigger loader typing effect
    setActiveTypingBot(currentBot.username);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bot: currentBot,
          messages: [...activeThread.messages, userMsg],
          userName: userProfile.name,
          userUsername: userProfile.username,
          userGender: userProfile.gender
        })
      });

      if (response.ok) {
        const data = await response.json();
        const botReplyText = data.text || "You have my full attention baby... 😈 what is your wildest dream?";
        
        setTimeout(() => {
          const botMsg: DirectMessage = {
            id: `dm_bot_${Date.now()}`,
            sender: "bot",
            text: botReplyText,
            timestamp: "Just Now"
          };

          setChatThreads(prev => {
            return prev.map(t => {
              if (t.botUsername === currentBot.username) {
                return {
                  ...t,
                  messages: [...t.messages, botMsg],
                  lastUpdated: "Just Now",
                  unreadCount: 0
                };
              }
              return t;
            });
          });
          setActiveTypingBot(null);
        }, 1200);
      } else {
        throw new Error();
      }
    } catch (err) {
      // Fallback
      setTimeout(() => {
        const fallbackOptions = [
          "Mmm I was just thinking about you... Do you like what you see on my page? 😉🌡️",
          "You are so addicting to talk to! What is your biggest secret? 🤫🖤",
          "Are you busy tonight or are you coming over to keep me warm...? 🔥💦",
          "Slide into my room, I'm wearing that lace bodysuit you'd love... 👀🍒",
          "Damn, you write so perfectly. Come tease me some more! 😈🍆"
        ];
        const botMsg: DirectMessage = {
          id: `dm_bot_err_${Date.now()}`,
          sender: "bot",
          text: fallbackOptions[Math.floor(Math.random() * fallbackOptions.length)],
          timestamp: "Just Now"
        };
        setChatThreads(prev => {
          return prev.map(t => {
            if (t.botUsername === currentBot.username) {
              return {
                ...t,
                messages: [...t.messages, botMsg],
                lastUpdated: "Just Now",
                unreadCount: 0
              };
            }
            return t;
          });
        });
        setActiveTypingBot(null);
      }, 1500);
    }
  };

  const handleStartChatWithBot = (username: string) => {
    const b = BOTS_DATA.find(bot => bot.username === username);
    if (!b) return;

    // Check if thread already exists
    const threadExists = chatThreads.some(t => t.botUsername === username);
    if (!threadExists) {
      const initialMsgs: DirectMessage[] = [
        {
          id: `start_msg_${Date.now()}`,
          sender: "bot",
          text: `Hey darling! Saw you clicking around my profile... Slide into my bed next or what? 😉🍾`,
          timestamp: "Just Now"
        }
      ];
      const newThread: ChatThread = {
        botUsername: b.username,
        botName: b.name,
        botAvatar: b.profilePic,
        messages: initialMsgs,
        lastUpdated: "Just Now",
        unreadCount: 0
      };
      setChatThreads(prev => [newThread, ...prev]);
    }

    setActiveChatId(username);
    setCurrentTab('messages');
  };

  const handleStoryCircleClick = (storyIdx: number) => {
    // Collect all active stories to view
    setActiveStory({
      index: storyIdx,
      storiesList: stories
    });
  };

  const handleSendStoryReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyInputMessage.trim() || !activeStory) return;

    const activeStoryObj = activeStory.storiesList[activeStory.index];
    const targetBot = BOTS_DATA.find(b => b.username === activeStoryObj.username);
    
    if (targetBot) {
      const storyTextMsg = `[Replied to your story]: "${storyInputMessage.trim()}"`;
      
      // Append user reply message to their DM thread
      const userMsg: DirectMessage = {
        id: `story_user_reply_${Date.now()}`,
        sender: "user",
        text: storyTextMsg,
        timestamp: "Just Now"
      };

      setChatThreads(prev => {
        const exists = prev.find(t => t.botUsername === targetBot.username);
        if (exists) {
          return prev.map(t => {
            if (t.botUsername === targetBot.username) {
              return {
                ...t,
                messages: [...t.messages, userMsg],
                lastUpdated: "Just Now"
              };
            }
            return t;
          });
        } else {
          return [{
            botUsername: targetBot.username,
            botName: targetBot.name,
            botAvatar: targetBot.profilePic,
            messages: [userMsg],
            lastUpdated: "Just Now",
            unreadCount: 0
          }, ...prev];
        }
      });

      // Close story view & go to DMs
      setActiveStory(null);
      setStoryInputMessage("");
      setActiveChatId(targetBot.username);
      setCurrentTab('messages');

      triggerNotificationTicker(`Story reply sent to @${targetBot.username}!`, "Chatting with bot now");
    }
  };

  // --- 4. RENDERERS & HELPER FILTERS ---

  // Filter bots according to preferred model genders
  const filteredBots = BOTS_DATA.filter(b => {
    if (userProfile.preferredGender === "both") return true;
    return b.gender === userProfile.preferredGender;
  });

  const totalUnreadCount = chatThreads.reduce((sum, current) => sum + current.unreadCount, 0);

  // Search filter matching bot bios & names
  const searchedBots = BOTS_DATA.filter(b => {
    const q = searchQuery.toLowerCase();
    return b.name.toLowerCase().includes(q) || 
           b.username.toLowerCase().includes(q) || 
           b.bio.toLowerCase().includes(q);
  });

  // Welcome Initial Selection screen if the user isn't initialized yet
  if (!userProfile.initialized) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 via-purple-600 to-orange-400"></div>
          
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-pink-500 to-purple-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg transform rotate-6 hover:rotate-12 transition-transform duration-300">
              <Instagram className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight italic text-white mt-4">InstaSim.</h1>
            <p className="text-zinc-400 text-xs mt-2 uppercase tracking-widest font-semibold flex items-center justify-center gap-1.5">
              <span>●</span> 100% Uncensored Bot Playground
            </p>
          </div>

          <form onSubmit={handleInitializeUser} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2" htmlFor="sim-name">Your Simulation Name</label>
              <input
                id="sim-name"
                type="text"
                required
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 text-white placeholder-zinc-600 rounded-xl px-4 py-3 text-sm outline-none transition-all"
                placeholder="e.g. Alex King"
                value={userProfile.name}
                onChange={e => setUserProfile({ ...userProfile, name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2" htmlFor="sim-username">InstaSim Username</label>
              <input
                id="sim-username"
                type="text"
                required
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 text-white placeholder-zinc-600 rounded-xl px-4 py-3 text-sm outline-none transition-all"
                placeholder="e.g. alex_vip_rebel"
                value={userProfile.username}
                onChange={e => setUserProfile({ ...userProfile, username: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">My Gender</label>
                <select
                  value={userProfile.gender}
                  onChange={e => setUserProfile({ ...userProfile, gender: e.target.value as any })}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 text-white rounded-xl px-3 py-3 text-sm outline-none transition-all"
                >
                  <option value="male">Male ♂</option>
                  <option value="female">Female ♀</option>
                  <option value="other">Non-Binary ⚧</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Preferred Bots</label>
                <select
                  value={userProfile.preferredGender}
                  onChange={e => setUserProfile({ ...userProfile, preferredGender: e.target.value as any })}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 text-white rounded-xl px-3 py-3 text-sm outline-none transition-all"
                >
                  <option value="female">Female Bots 👙</option>
                  <option value="male">Male Bots 🏋️‍♂️</option>
                  <option value="both">Both / Mixed 🌶️</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              id="enter-btn"
              className="w-full bg-white text-black font-extrabold rounded-xl py-3.5 px-4 text-center text-sm shadow-xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-pink-600" />
              <span>LAUNCH SIMULATION</span>
            </button>
          </form>

          <p className="text-[10px] text-zinc-500 text-center mt-6 leading-relaxed">
            By entering you consent to join a private sandbox with autonomous romantic models. Comments, notifications, and stories are purely generated via AI triggers. No real social connectivity is included.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row overflow-x-hidden font-sans">
      
      {/* Follower / Comment Notification Badges and celebration banners */}
      {followerTicker && (
        <div id="follower-ticker" className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-white text-black shadow-2xl rounded-full px-6 py-3 z-50 flex items-center gap-3 border border-zinc-100 animate-bounce">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></div>
          <p className="text-xs font-black tracking-tight uppercase flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-pink-500" />
            <span>{followerTicker}</span>
          </p>
        </div>
      )}

      {commentTicker && (
        <div id="comment-ticker" className="fixed bottom-20 right-4 bg-zinc-950 border border-zinc-800 text-white shadow-2xl rounded-2xl p-4 z-40 max-w-sm flex items-start gap-3 transition-all duration-300 transform scale-100">
          <div className="w-2.5 h-2.5 rounded-full bg-pink-500 shrink-0 mt-1"></div>
          <div className="flex-1">
            <p className="text-xs font-extrabold text-pink-400">@{commentTicker.author} comments live:</p>
            <p className="text-[11px] text-zinc-200 mt-1">{commentTicker.text}</p>
          </div>
        </div>
      )}

      {/* --- SIDEBAR NAVIGATION (LEFT) --- */}
      <nav id="left-navbar" className="w-full md:w-64 md:h-screen border-b md:border-b-0 md:border-r border-zinc-900 flex md:flex-col p-4 md:p-6 justify-between items-center md:items-start bg-black shrink-0 z-25 sticky top-0 md:relative">
        <div className="w-full flex md:flex-col md:items-stretch items-center justify-between md:justify-start">
          
          <div className="mb-0 md:mb-10 flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-black tracking-tighter italic text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400">
              InstaSim.
            </h1>
            <span className="text-[9px] bg-zinc-900 px-2 py-0.5 rounded-full border border-zinc-800 text-pink-500 font-extrabold uppercase">VIP</span>
          </div>

          <div className="flex md:flex-col flex-row gap-4 md:gap-6 items-center md:items-start">
            <button 
              onClick={() => setCurrentTab('feed')}
              className={`flex items-center gap-4 py-2 font-bold transition-all text-sm outline-none cursor-pointer ${currentTab === 'feed' ? 'text-white scale-105' : 'text-zinc-500 hover:text-white'}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${currentTab === 'feed' ? 'bg-zinc-900 border border-zinc-800 text-pink-500' : 'bg-transparent text-zinc-500'}`}>
                <Home className="w-5 h-5" />
              </div>
              <span className="hidden md:inline">Home</span>
            </button>

            <button 
              onClick={() => setCurrentTab('explore')}
              className={`flex items-center gap-4 py-2 font-bold transition-all text-sm outline-none cursor-pointer ${currentTab === 'explore' ? 'text-white scale-105' : 'text-zinc-500 hover:text-white'}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${currentTab === 'explore' ? 'bg-zinc-900 border border-zinc-800 text-purple-500' : 'bg-transparent text-zinc-500'}`}>
                <Compass className="w-5 h-5" />
              </div>
              <span className="hidden md:inline">Browse Models</span>
            </button>

            <button 
              onClick={() => {
                setCurrentTab('messages');
                if (chatThreads.length > 0 && !activeChatId) {
                  setActiveChatId(chatThreads[0].botUsername);
                }
              }}
              className={`flex items-center gap-4 py-2 font-bold transition-all text-sm outline-none relative cursor-pointer ${currentTab === 'messages' ? 'text-white scale-105' : 'text-zinc-500 hover:text-white'}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${currentTab === 'messages' ? 'bg-zinc-900 border border-zinc-800 text-orange-400' : 'bg-transparent text-zinc-500'}`}>
                <MessageSquare className="w-5 h-5" />
              </div>
              <span className="hidden md:inline">Direct Messages</span>
              {totalUnreadCount > 0 && (
                <span className="absolute md:-top-1 md:left-6 top-1 left-7 bg-red-500 text-white text-[10px] w-5 h-5 font-black rounded-full flex items-center justify-center border-2 border-black animate-pulse">
                  {totalUnreadCount}
                </span>
              )}
            </button>

            <button 
              onClick={() => setCurrentTab('profile')}
              className={`flex items-center gap-4 py-2 font-bold transition-all text-sm outline-none cursor-pointer ${currentTab === 'profile' ? 'text-white scale-105' : 'text-zinc-500 hover:text-white'}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${currentTab === 'profile' ? 'bg-zinc-900 border border-zinc-800 text-emerald-400' : 'bg-transparent text-zinc-500'}`}>
                <UserIcon className="w-5 h-5" />
              </div>
              <span className="hidden md:inline">My Profile</span>
            </button>
          </div>
        </div>

        {/* User Stats Card in Left Sidebar */}
        <div id="user-pills-card" className="hidden md:flex flex-col gap-3 w-full bg-zinc-950 border border-zinc-900 p-4 rounded-2xl mt-auto">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img 
                src={userProfile.profilePic} 
                alt="Me" 
                className="w-10 h-10 rounded-full border-2 border-pink-500 object-cover" 
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-black rounded-full"></span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black truncate text-white">@{userProfile.username}</p>
              <p className="text-[10px] text-zinc-500 font-medium truncate">{userProfile.name}</p>
            </div>
          </div>
          <div className="border-t border-zinc-900 pt-2 flex items-center justify-between text-[11px]">
            <div>
              <p className="text-white font-extrabold text-xs">{userProfile.followersCount.toLocaleString()}</p>
              <p className="text-zinc-500 uppercase text-[9px] tracking-wider">Followers</p>
            </div>
            <div>
              <p className="text-white font-extrabold text-xs">{userProfile.followingCount}</p>
              <p className="text-zinc-500 uppercase text-[9px] tracking-wider">Following</p>
            </div>
            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-widest">
              Live
            </span>
          </div>
        </div>
      </nav>

      {/* --- MAIN INTERFACE PANELS --- */}
      <div className="flex-1 flex flex-col md:flex-row min-w-0">
        
        {/* TAB FEED BLOCK */}
        {currentTab === 'feed' && (
          <main className="flex-1 flex flex-col lg:flex-row min-w-0 bg-zinc-950">
            
            {/* Feed Scroll area */}
            <div className="flex-1 px-4 py-6 md:p-8 space-y-6 overflow-y-auto max-h-[calc(100vh-64px)] md:max-h-screen">
              
              {/* --- GAME SIMULATION PROGRESSION DASHBOARD --- */}
              <div className="bg-black border border-zinc-950/80 p-5 rounded-2xl relative overflow-hidden shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Thin top accent border */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-pink-500 via-purple-600 to-orange-400"></div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-pink-500/10 text-pink-400 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider border border-pink-500/10">
                      Day {simDay} Session
                    </span>
                    <span className={`text-xs font-black ${currentRank.color} uppercase tracking-tight`}>
                      ★ {currentRank.title}
                    </span>
                  </div>

                  <p className="text-zinc-400 text-xs leading-relaxed max-w-md">
                    {currentRank.description}
                  </p>

                  {/* Achievements and targets status info */}
                  <div className="flex items-center gap-4 text-[11px] pt-1 text-zinc-500">
                    <span className="flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${todayPostsCount > 0 ? "bg-emerald-500" : "bg-zinc-800"}`}></span>
                      {todayPostsCount > 0 ? "Post Published ✅" : "0 posts today"}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${todayStoriesCount > 0 ? "bg-emerald-500" : "bg-zinc-800"}`}></span>
                      {todayStoriesCount > 0 ? "Story Active ✅" : "0 stories today"}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-3">
                  <button
                    onClick={handleEndCurrentDay}
                    className="w-full md:w-auto bg-white hover:bg-zinc-200 text-black font-extrabold text-xs px-5 py-3 rounded-xl shadow-xl flex items-center justify-center gap-2 transition-all hover:scale-103 active:scale-97 cursor-pointer"
                  >
                    <span>Advance Day & Sleep</span>
                    <span className="animate-pulse">🌙</span>
                  </button>
                </div>
              </div>

              {/* Stories Bar */}
              <div id="stories-head" className="flex items-center gap-4 bg-black border border-zinc-900/80 rounded-2xl p-4 overflow-x-auto select-none no-scrollbar">
                
                {/* User Story Trigger */}
                <div 
                  onClick={() => setIsCreateStoryOpen(true)}
                  className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
                >
                  <div className="w-16 h-16 rounded-full border-2 border-dashed border-zinc-700 bg-zinc-900 flex items-center justify-center relative transition-transform group-hover:scale-105">
                    <PlusCircle className="w-7 h-7 text-zinc-500 group-hover:text-pink-500 transition-colors" />
                    <span className="absolute -bottom-1 -right-1 bg-pink-500 text-white p-0.5 rounded-full border-2 border-black">
                      <Camera className="w-3 h-3" />
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400 font-bold">Add Story</span>
                </div>

                {/* Bots stories */}
                {stories.map((story, idx) => {
                  return (
                    <div 
                      key={story.id} 
                      onClick={() => handleStoryCircleClick(idx)}
                      className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
                    >
                      <div className={`w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 transition-transform group-hover:scale-105`}>
                        <div className="w-full h-full rounded-full bg-black p-0.5">
                          <img 
                            src={story.avatar} 
                            alt={story.username} 
                            className="w-full h-full rounded-full object-cover"
                          />
                        </div>
                      </div>
                      <span className="text-[10px] text-zinc-300 font-black truncate max-w-[68px]">
                        {story.username}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Feed posts list */}
              <div id="posts-feed" className="space-y-6 max-w-[540px] mx-auto">
                
                {posts.length === 0 ? (
                  <div className="text-center p-8 bg-black rounded-2xl border border-zinc-900">
                    <Sparkles className="w-12 h-12 text-pink-500 mx-auto mb-3" />
                    <p className="font-bold text-white text-sm">No Posts in Feed</p>
                    <p className="text-xs text-zinc-500 mt-1">Be the first to upload a spicy post using "Post Now" below!</p>
                  </div>
                ) : (
                  posts.map((post) => {
                    const isBot = BOTS_DATA.some(b => b.username === post.authorUsername);
                    return (
                      <article 
                        key={post.id} 
                        id={`post-card-${post.id}`}
                        className="bg-black rounded-2xl border border-zinc-900 overflow-hidden shadow-xl transition-all"
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-zinc-900">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full p-[1.5px] bg-gradient-to-br from-pink-500 to-purple-800">
                              <img 
                                src={post.authorAvatar} 
                                alt={post.authorUsername} 
                                className="w-full h-full rounded-full object-cover" 
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-1">
                                <span 
                                  onClick={() => isBot && handleStartChatWithBot(post.authorUsername)}
                                  className="text-xs font-black truncate text-white hover:text-pink-400 hover:underline cursor-pointer"
                                >
                                  @{post.authorUsername}
                                </span>
                                {isBot && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 fill-blue-500" />}
                              </div>
                              <p className="text-[9px] text-zinc-500 font-semibold">{post.authorLocation || "Lust Simulator Zone"}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {isBot && (
                              <button 
                                onClick={() => handleStartChatWithBot(post.authorUsername)}
                                className="text-[10px] bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 font-extrabold px-3 py-1.5 rounded-full border border-pink-500/20 shadow"
                              >
                                Message 💌
                              </button>
                            )}
                            <button className="text-zinc-500 hover:text-white">
                              <MoreHorizontal className="w-5 h-5" />
                            </button>
                          </div>
                        </div>

                        {/* Image Body */}
                        <div className="w-full bg-zinc-950 aspect-square relative flex items-center justify-center overflow-hidden">
                          {post.media && post.media.length > 0 ? (
                            <PostMediaCarousel media={post.media} />
                          ) : (
                            <img 
                              src={post.image} 
                              alt="Post media" 
                              className="w-full h-full object-contain shadow-inner transition-transform duration-700 hover:scale-105" 
                            />
                          )}
                          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-extrabold tracking-wider border border-zinc-800 text-pink-400 uppercase flex items-center gap-1 z-10">
                            <Flame className="w-3 h-3 text-orange-400" />
                            <span>100% Famous</span>
                          </div>
                        </div>

                        {/* Interactive Buttons */}
                        <div className="p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <button 
                                onClick={() => handleLikePost(post.id)}
                                className="transition-transform active:scale-125 focus:outline-none"
                              >
                                <Heart className={`w-6 h-6 ${post.isLiked ? "text-red-500 fill-red-500" : "text-white hover:text-red-400"}`} />
                              </button>
                              
                              <button className="text-white hover:text-zinc-300">
                                <Send className="w-6 h-6" />
                              </button>
                            </div>
                            
                            <button onClick={() => handleSavePost(post.id)}>
                              <Bookmark className={`w-6 h-6 ${post.isSaved ? "text-yellow-500 fill-yellow-500" : "text-white hover:text-yellow-400"}`} />
                            </button>
                          </div>

                          {/* Likes description */}
                          <p className="text-xs font-black tracking-tight text-white mb-1.5">
                            {(post.likesCount).toLocaleString()} likes
                          </p>

                          {/* Caption */}
                          <p className="text-xs leading-relaxed">
                            <span className="font-extrabold mr-2 text-white">@{post.authorUsername}</span>
                            <span className="text-zinc-300">{post.caption}</span>
                          </p>

                          {/* Mini info timer or comments scroll */}
                          <div id="comments-section" className="pt-2 border-t border-zinc-900 space-y-2 max-h-36 overflow-y-auto no-scrollbar">
                            {post.comments.length === 0 ? (
                              <p className="text-[10px] text-zinc-500 italic pb-1">No comments yet. Be first or let the bots react!</p>
                            ) : (
                              post.comments.map(c => (
                                <div key={c.id} className="flex gap-1.5 text-[11px] items-start animate-fade-in">
                                  <span className="font-extrabold text-zinc-300 shrink-0">@{c.username}:</span>
                                  <span className="text-zinc-300">{c.comment}</span>
                                </div>
                              ))
                            )}
                          </div>

                          {/* Write Comment text block */}
                          <div className="flex items-center gap-2 pt-2 border-t border-zinc-900">
                            <input 
                              type="text" 
                              className="w-full bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 rounded-xl px-3.5 py-2.5 outline-none focus:border-zinc-700" 
                              placeholder="Write a highly tempting comment..."
                              value={commentInput[post.id] || ""}
                              onChange={e => setCommentInput(prev => ({ ...prev, [post.id]: e.target.value }))}
                              onKeyDown={e => {
                                if (e.key === 'Enter') handleAddComment(post.id);
                              }}
                            />
                            <button 
                              onClick={() => handleAddComment(post.id)}
                              className="bg-white/10 hover:bg-white text-zinc-300 hover:text-black font-extrabold px-3 py-2 rounded-xl text-[10px] transition-colors"
                            >
                              POST
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>

            {/* --- RIGHT DETAILS PANEL (GEOMETRIC BALANCE THEME) --- */}
            <aside id="right-aside" className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-zinc-900 p-6 space-y-6 shrink-0 bg-black max-h-screen overflow-y-auto">
              
              {/* Simulation State / Stats Box */}
              <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full filter blur-xl"></div>
                
                <div className="flex items-center gap-1.5 mb-4">
                  <Sparkles className="w-4 h-4 text-pink-500" />
                  <h3 className="text-xs font-black tracking-widest text-zinc-400 uppercase">FAME DASHBOARD</h3>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xl font-black text-white tracking-widest">
                        {userProfile.followersCount.toLocaleString()}
                      </p>
                      <p className="text-[9px] font-bold text-zinc-500 uppercase">Followers</p>
                    </div>
                    <div>
                      <p className="text-xl font-black text-emerald-400 tracking-tight">+14,930</p>
                      <p className="text-[9px] font-bold text-zinc-500 uppercase">Gained Today</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-zinc-400 font-bold">Engagement Score</span>
                      <span className="text-pink-400 font-black">9.8% (Elite Rank)</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                      <div className="w-[88%] h-full bg-gradient-to-r from-pink-500 via-fuchsia-600 to-amber-400 rounded-full"></div>
                    </div>
                  </div>

                  <p className="text-[10px] leading-relaxed text-zinc-500">
                    Bots response rates prioritized according to your pref (<span className="text-pink-400 font-bold">@{userProfile.preferredGender} bots</span>). Live reactions generate automatically in 1-2 mins after activities.
                  </p>
                </div>
              </div>

              {/* Bot suggestions */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-zinc-400 tracking-wider uppercase">Hot Suggestion Matches</span>
                  <span className="text-[10px] font-bold text-pink-400">See All</span>
                </div>

                <div className="space-y-3">
                  {filteredBots.slice(0, 4).map(b => (
                    <div key={b.id} className="flex items-center justify-between p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl hover:border-zinc-800 transition-colors">
                      <div className="flex items-center gap-3">
                        <img 
                          src={b.profilePic} 
                          alt={b.name} 
                          className="w-10 h-10 rounded-full object-cover border border-zinc-800" 
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate hover:underline cursor-pointer" onClick={() => handleStartChatWithBot(b.username)}>
                            @{b.username}
                          </p>
                          <p className="text-[9px] text-zinc-500 truncate">{b.name} • {b.followersCount} followers</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleStartChatWithBot(b.username)}
                        className="text-[10px] bg-white text-black font-extrabold px-3 py-1.5 rounded-lg hover:bg-zinc-200"
                      >
                        DM
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Internal disclaimer */}
              <div className="p-4 bg-zinc-900/40 rounded-xl border border-zinc-900/60 text-[10px] text-zinc-600 space-y-1">
                <p>● Multi-threaded Sandbox v4.3.0</p>
                <p>● AI response models: Gemini 3.5 Flash</p>
                <p>● No censorship filters fully responsive</p>
              </div>
            </aside>
          </main>
        )}

        {/* TAB DIRECT MESSAGES WORKSPACE */}
        {currentTab === 'messages' && (
          <main id="messages-tab" className="flex-grow flex bg-black max-h-[calc(100vh-64px)] md:max-h-screen">
            
            {/* Chats thread list */}
            <div className={`w-full md:w-80 border-r border-zinc-900 bg-zinc-950 flex flex-col ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
              
              <div className="p-4 border-b border-zinc-900 flex justify-between items-center">
                <h2 className="text-base font-extrabold tracking-tight">Direct Box</h2>
                <span className="text-[10px] bg-pink-500/20 text-pink-400 font-extrabold px-2.5 py-0.5 rounded-full border border-pink-500/20">
                  {filteredBots.length} Models Online
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {chatThreads.length === 0 ? (
                  <p className="text-xs text-zinc-600 text-center p-8">No conversation initialized yet.</p>
                ) : (
                  chatThreads.map(thread => {
                    const isActive = thread.botUsername === activeChatId;
                    return (
                      <div 
                        key={thread.botUsername}
                        onClick={() => {
                          setActiveChatId(thread.botUsername);
                          // Clear unread
                          setChatThreads(p => p.map(t => t.botUsername === thread.botUsername ? { ...t, unreadCount: 0 } : t));
                        }}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${isActive ? 'bg-zinc-900' : 'hover:bg-zinc-900/50'}`}
                      >
                        <div className="relative">
                          <img 
                            src={thread.botAvatar} 
                            alt={thread.botName} 
                            className="w-11 h-11 rounded-full object-cover border border-zinc-800" 
                          />
                          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-black rounded-full"></span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <h4 className="text-xs font-black truncate text-white">@{thread.botUsername}</h4>
                            <span className="text-[9px] text-zinc-600">{thread.lastUpdated}</span>
                          </div>
                          
                          <p className="text-[11px] text-zinc-400 truncate font-semibold">
                            {thread.messages.length > 0 
                              ? thread.messages[thread.messages.length - 1].text 
                              : "No messages..."}
                          </p>
                        </div>

                        {thread.unreadCount > 0 && (
                          <span className="w-5 h-5 bg-pink-500 text-white rounded-full flex items-center justify-center text-[10px] font-black animate-pulse">
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Chat Box Conversation Thread Panels */}
            <div className={`flex-1 flex flex-col bg-black ${!activeChatId ? 'hidden md:flex' : 'flex'}`}>
              
              {activeChatId ? (
                (() => {
                  const currentBot = BOTS_DATA.find(b => b.username === activeChatId);
                  const currentThread = chatThreads.find(t => t.botUsername === activeChatId);
                  if (!currentBot) return null;

                  return (
                    <div className="flex-1 flex flex-col h-full">
                      {/* Chat Header */}
                      <div className="p-4 bg-zinc-950 border-b border-zinc-900 flex items-center justify-between">
                        
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => setActiveChatId(null)}
                            className="md:hidden text-zinc-400 hover:text-white"
                          >
                            <ArrowLeft className="w-5 h-5" />
                          </button>

                          <img 
                            src={currentBot.profilePic} 
                            alt={currentBot.name} 
                            className="w-10 h-10 rounded-full object-cover border border-zinc-800" 
                          />
                          <div>
                            <div className="flex items-center gap-1">
                              <h3 className="text-sm font-black text-white">@{currentBot.username}</h3>
                              <Check className="w-3.5 h-3.5 text-blue-500" />
                            </div>
                            <p className="text-[10px] text-emerald-400 font-extrabold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                              <span>Active to tease you • {currentBot.age} y/o</span>
                            </p>
                          </div>
                        </div>

                        {/* Status detail action */}
                        <div className="text-right">
                          <span className="text-[10px] bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-zinc-400">
                            Vibe: <span className="text-pink-400 font-bold">{currentBot.vibe}</span>
                          </span>
                        </div>
                      </div>

                      {/* Bio Teaser Mini Panel */}
                      <div className="p-3 bg-zinc-900/30 border-b border-zinc-900/60 flex items-center justify-between text-xs text-zinc-400">
                        <p className="italic truncate max-w-xl">"{currentBot.bio}"</p>
                        <span className="text-[10px] text-zinc-500 font-bold uppercase shrink-0 px-2">{currentBot.followersCount} Followers</span>
                      </div>

                      {/* Messages scroll box */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[calc(100vh-210px)]">
                        {currentThread?.messages.map((m, mIdx) => {
                          const isMe = m.sender === "user";
                          return (
                            <div key={m.id || mIdx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow ${isMe ? 'bg-white text-black rounded-tr-none' : 'bg-zinc-900 text-white rounded-tl-none border border-zinc-800'}`}>
                                <p className="leading-relaxed font-semibold">{m.text}</p>
                                <span className="text-[9px] text-zinc-500 block text-right mt-1.5 font-bold uppercase">{m.timestamp}</span>
                              </div>
                            </div>
                          );
                        })}

                        {/* Animated typing feedback */}
                        {activeTypingBot === currentBot.username && (
                          <div className="flex justify-start">
                            <div className="bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-2xl px-4 py-3 text-xs rounded-tl-none shadow-sm flex items-center gap-1.5">
                              <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce"></div>
                              <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce delay-100"></div>
                              <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce delay-200"></div>
                              <span className="ml-1 text-[10px] font-black uppercase text-pink-400">@{currentBot.name} is typing dirty...</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Input Actions Footer */}
                      <form onSubmit={handleSendDM} className="p-4 bg-zinc-950 border-t border-zinc-900 mt-auto">
                        <div className="flex items-center gap-3">
                          <input 
                            type="text"
                            required
                            className="flex-grow bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white placeholder-zinc-500 text-xs rounded-xl px-4 py-3 outline-none"
                            placeholder={`Type a message to ${currentBot.name}. Be as suggestive or flirty as you like... 😉`}
                            value={typedMessage}
                            onChange={e => setTypedMessage(e.target.value)}
                          />
                          <button 
                            type="submit"
                            className="bg-white hover:bg-pink-500 hover:text-white text-black font-extrabold px-6 py-3 rounded-xl text-xs tracking-wider uppercase transition-colors"
                          >
                            Send
                          </button>
                        </div>
                      </form>
                    </div>
                  );
                })()
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 bg-zinc-950/40 text-center">
                  <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 text-pink-500 rounded-full flex items-center justify-center mb-4">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <h3 className="font-bold text-white text-sm">Select a Conversation Match</h3>
                  <p className="text-xs text-zinc-500 mt-1">Choose a sexy bot model on the left to start direct messaging.</p>
                </div>
              )}
            </div>
          </main>
        )}

        {/* TAB EXPLORE HIGHLIGHTS */}
        {currentTab === 'explore' && (
          <main id="explore-tab" className="flex-grow bg-zinc-950 p-4 md:p-8 overflow-y-auto max-h-[calc(100vh-64px)] md:max-h-screen">
            
            <div className="max-w-4xl mx-auto space-y-6">
              
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-zinc-900 pb-6 mb-2">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-pink-500" />
                    <span>Explore Bots Directory</span>
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1">Autonomous flirty bots available in InstaSim. Filtered according to match preferences.</p>
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-72">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                    <Search className="w-4 h-4" />
                  </span>
                  <input 
                    type="text" 
                    className="w-full bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-zinc-700"
                    placeholder="Search bot names, bio keywords..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Grid Models matching search */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchedBots.map(b => {
                  const isPref = userProfile.preferredGender === "both" || b.gender === userProfile.preferredGender;
                  return (
                    <div 
                      key={b.id} 
                      className="bg-black border border-zinc-900 rounded-2xl overflow-hidden shadow-xl hover:border-zinc-800 transition-all flex flex-col relative"
                    >
                      <img 
                        src={b.profilePic} 
                        alt={b.name} 
                        className="w-full h-48 object-cover object-top filter hover:scale-102 transition-transform duration-500" 
                      />

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-black text-white hover:underline cursor-pointer" onClick={() => handleStartChatWithBot(b.username)}>
                              @{b.username}
                            </span>
                            <span className="text-[10px] bg-zinc-900 text-pink-400 font-extrabold px-2 py-0.5 rounded border border-zinc-800 uppercase">
                              {b.age} • {b.gender}
                            </span>
                          </div>

                          <div className="text-xs font-bold text-zinc-400 mb-2">
                            {b.name} <span className="text-[10px] font-normal text-zinc-500">({b.location || "Italy"})</span>
                          </div>

                          <p className="text-[11px] text-zinc-400 leading-relaxed italic mb-4">
                            "{b.bio}"
                          </p>
                        </div>

                        {/* Action DM Button */}
                        <div className="space-y-2 mt-auto">
                          <button 
                            onClick={() => handleStartChatWithBot(b.username)}
                            className="w-full bg-white text-black font-extrabold rounded-xl py-2 px-4 text-center text-xs hover:bg-zinc-200 transition-colors flex items-center justify-center gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>SEND FLIRTY DM</span>
                          </button>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </main>
        )}

        {/* TAB MY USER PROFILE */}
        {currentTab === 'profile' && (
          <main id="profile-tab" className="flex-grow bg-black p-4 md:p-8 overflow-y-auto max-h-[calc(100vh-64px)] md:max-h-screen">
            <div className="max-w-2xl mx-auto space-y-8">
              
              {/* Profile Card Header information */}
              <div className="flex flex-col sm:flex-row items-center gap-6 border-b border-zinc-900 pb-8">
                
                <div className="relative">
                  <div className="w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600">
                    <img 
                      src={userProfile.profilePic} 
                      alt="Me" 
                      className="w-full h-full rounded-full object-cover border-4 border-black" 
                    />
                  </div>
                  <span className="absolute bottom-1 right-2 bg-pink-500 text-white p-1 rounded-full border-2 border-black cursor-pointer hover:bg-pink-600" onClick={() => setIsCreateStoryOpen(true)}>
                    <Camera className="w-3 h-3" />
                  </span>
                </div>

                <div className="flex-1 text-center sm:text-left space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-center sm:justify-start">
                    <h2 className="text-xl font-black text-white">@{userProfile.username}</h2>
                    <span className={`self-auto bg-zinc-900 ${currentRank.color} border border-zinc-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider`}>
                      ★ {currentRank.title}
                    </span>
                  </div>

                  {/* MULTI-PROFILE ACCOUNTS SWITCHER & LOGOUT PANEL */}
                  <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 space-y-3.5 shadow-2xl text-left">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-ping"></span>
                        <span>Manage Simulation Profiles ({allProfiles.length + 1})</span>
                      </div>
                      
                      <button 
                        onClick={handleLogout}
                        className="text-[10px] font-black text-red-400 hover:text-red-300 border border-red-500/25 hover:border-red-500/50 px-2.5 py-1.5 rounded-lg uppercase tracking-wider bg-red-500/[0.02] cursor-pointer"
                      >
                        🚪 Logout / Create New
                      </button>
                    </div>

                    {/* Quick Switch List */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {/* Active Profile Pill */}
                      <span className="bg-pink-500/10 text-pink-400 border border-pink-500/20 px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-2 select-none">
                        <img src={userProfile.profilePic} className="w-4 h-4 rounded-full object-cover border border-pink-500/40" />
                        <span>@{userProfile.username} (Active)</span>
                      </span>

                      {/* Other saved characters in local store */}
                      {allProfiles.filter(p => p.username !== userProfile.username).map(p => (
                        <button
                          key={p.username}
                          onClick={() => handleSwitchAccount(p)}
                          className="bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-white border border-zinc-800/80 px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-2 transition-all cursor-pointer"
                        >
                          <img src={p.profilePic} className="w-4 h-4 rounded-full object-cover border border-zinc-700" />
                          <span>@{p.username}</span>
                        </button>
                      ))}

                      {/* Quick launcher creator */}
                      <button 
                        onClick={handleLogout}
                        className="bg-zinc-950 hover:bg-zinc-900 border-2 border-dashed border-zinc-800 text-zinc-500 hover:text-zinc-350 px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <span>＋ Create Profile</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-center sm:justify-start gap-6 text-xs text-zinc-350 font-bold">
                    <div>
                      <span className="text-white font-extrabold">{posts.filter(p => p.isUserPost).length}</span> posts
                    </div>
                    <div>
                      <span className="text-white font-extrabold">{userProfile.followersCount.toLocaleString()}</span> followers
                    </div>
                    <div>
                      <span className="text-white font-extrabold">{userProfile.followingCount}</span> following
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-black text-white">{userProfile.name}</p>
                    <p className="text-xs text-zinc-300 italic">"{userProfile.bio}"</p>
                    <p className="text-[10px] text-zinc-500">Matched Preferences: <span className="font-bold text-pink-400">{userProfile.preferredGender} bots</span></p>
                  </div>
                </div>
              </div>

              {/* Story Highlights collection */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
                  <span>Story Highlights</span>
                </h3>
                <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar items-start">
                  
                  {/* Plus create highlight */}
                  <div 
                    onClick={() => setIsCreateHighlightOpen(true)}
                    className="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 group"
                  >
                    <div className="w-14 h-14 rounded-full border border-zinc-800 bg-zinc-900/50 flex items-center justify-center transition-all group-hover:scale-105 group-hover:border-pink-500">
                      <Plus className="w-5 h-5 text-zinc-500 group-hover:text-pink-500 transition-colors" />
                    </div>
                    <span className="text-[10px] text-zinc-500 font-bold group-hover:text-zinc-300">New Category</span>
                  </div>

                  {highlights.map(hl => (
                    <div 
                      key={hl.id} 
                      onClick={() => setActiveHighlight({ highlight: hl, index: 0 })}
                      className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group relative"
                    >
                      {/* Delete badge */}
                      <button 
                        onClick={(e) => handleDeleteHighlight(hl.id, e)}
                        className="absolute -top-1 -right-1 bg-red-600 hover:bg-red-700 text-white w-5 h-5 rounded-full flex items-center justify-center font-bold text-[9px] border border-black shadow z-25 hover:scale-110 active:scale-95 transition-all"
                        title="Delete category"
                      >
                        ✕
                      </button>

                      <div className="w-14 h-14 rounded-full p-[1.5px] border border-pink-500 bg-zinc-950 transition-transform group-hover:scale-105">
                        <img 
                          src={hl.coverImage} 
                          alt={hl.name} 
                          className="w-full h-full rounded-full object-cover" 
                        />
                      </div>
                      <span className="text-[10px] text-zinc-400 font-bold max-w-[64px] truncate tracking-tight">{hl.name}</span>
                    </div>
                  ))}

                  {highlights.length === 0 && (
                    <div className="flex items-center text-[10px] text-zinc-500 italic h-14 ml-2">
                      Build permanent groups of past stories! 🌟
                    </div>
                  )}

                </div>
              </div>

              {/* Gallery Grid user uploaded posts */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest">My Posts Feed</h3>
                
                {posts.filter(p => p.isUserPost).length === 0 ? (
                  <div className="text-center p-8 bg-zinc-950 border border-zinc-900 rounded-3xl">
                    <Sparkles className="w-8 h-8 text-pink-500 mx-auto mb-2" />
                    <p className="text-xs font-bold text-zinc-400">No Posts Uploaded Yet</p>
                    <p className="text-[11px] text-zinc-600 mt-1">Upload a real-time post to receive comments instantly from models!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {posts.filter(p => p.isUserPost).map(p => (
                      <div 
                        key={p.id} 
                        onClick={() => setSelectedProfilePost(p)}
                        className="relative group aspect-square bg-zinc-900 rounded-xl overflow-hidden border border-zinc-900 cursor-pointer hover:scale-101 active:scale-99 transition-all"
                      >
                        <img 
                          src={p.media && p.media.length > 0 ? p.media[0].url : p.image} 
                          alt="Upload Grid post" 
                          className="w-full h-full object-cover" 
                        />
                        {p.media && p.media.length > 1 && (
                          <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-sm px-2 py-0.5 rounded-lg text-[9px] font-black text-zinc-350 border border-zinc-800 flex items-center gap-1 z-10 shadow-md">
                            <ImageIcon className="w-3 h-3 text-pink-500 fill-pink-500" />
                            <span>{p.media.length}</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-4 transition-all duration-300">
                          <span className="flex items-center gap-1.5 text-xs text-white font-black">
                            <Heart className="w-4 h-4 fill-white" />
                            {p.likesCount.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1.5 text-xs text-white font-black">
                            <MessageSquare className="w-4 h-4 fill-white" />
                            {p.comments.length}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </main>
        )}

      </div>

      {/* --- TIMED STORY VIEWER (Timed sliding carousel) --- */}
      {activeStory && (
        <div id="story-viewer" className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-4">
          
          <div className="w-full max-w-lg bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-900 flex flex-col relative h-[85vh]">
            
            {/* Story loading duration indicator line */}
            <div className="absolute top-2 left-2 right-2 flex gap-1 z-20">
              {activeStory.storiesList.map((s, idx) => {
                const isPassed = idx < activeStory.index;
                const isActive = idx === activeStory.index;
                return (
                  <div key={s.id || idx} className="h-1 flex-1 bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${isPassed ? 'w-full bg-white' : isActive ? 'bg-pink-500 animate-story-load' : 'w-0bg-transparent'}`}
                      style={{
                        animationDuration: isActive ? '5000ms' : '0s',
                        animationTimingFunction: 'linear'
                      }}
                    ></div>
                  </div>
                );
              })}
            </div>

            {/* Story Header */}
            <div className="p-4 bg-gradient-to-b from-black/80 to-transparent z-10 flex items-center justify-between absolute top-4 left-0 right-0">
              <div className="flex items-center gap-3">
                <img 
                  src={activeStory.storiesList[activeStory.index].avatar} 
                  alt="Story author" 
                  className="w-9 h-9 rounded-full object-cover border border-white" 
                />
                <div>
                  <p className="text-xs font-black text-white">@{activeStory.storiesList[activeStory.index].username}</p>
                  <p className="text-[9px] text-zinc-400 font-bold uppercase">{activeStory.storiesList[activeStory.index].timestamp}</p>
                </div>
              </div>

              <button 
                onClick={() => setActiveStory(null)}
                className="text-white bg-black/60 rounded-full p-1.5 hover:bg-zinc-800"
              >
                Close ✕
              </button>
            </div>

            {/* Story Body photo */}
            <div className="flex-1 bg-zinc-950 relative flex items-center justify-center">
              <img 
                src={activeStory.storiesList[activeStory.index].imageUrl} 
                alt="Story View" 
                className="max-h-full max-w-full object-contain" 
              />
              
              {/* Thirsty suggestive story overlay tag */}
              <div className="absolute bottom-20 left-4 right-4 bg-black/75 backdrop-blur border border-zinc-800 rounded-2xl p-3 text-center space-y-1">
                <p className="text-xs font-black text-pink-400 italic">"Thinking about someone special right now... are you awake? 😉🍆🍷"</p>
                <p className="text-[9px] text-zinc-500 uppercase font-extrabold tracking-wider">Tap below to reply in private DM</p>
              </div>
            </div>

            {/* Timed response form */}
            <form onSubmit={handleSendStoryReply} className="p-4 bg-zinc-950 border-t border-zinc-900 mt-auto z-10">
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  className="flex-grow bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 rounded-xl px-4 py-2.5 outline-none"
                  placeholder={`Reply to @${activeStory.storiesList[activeStory.index].username}...`}
                  value={storyInputMessage}
                  onChange={e => setStoryInputMessage(e.target.value)}
                />
                <button 
                  type="submit"
                  className="bg-white text-black font-extrabold text-[10px] uppercase tracking-wider px-4 py-2.5 rounded-xl hover:bg-zinc-200"
                >
                  REPLY
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* --- TIMED HIGHLIGHTS VIEWER --- */}
      {activeHighlight && (
        <div id="highlight-viewer" className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-900 flex flex-col relative h-[85vh]">
            
            {/* Slide progress timer bar at the top */}
            <div className="absolute top-2 left-2 right-2 flex gap-1 z-20">
              {activeHighlight.highlight.stories.map((s, idx) => {
                const isPassed = idx < activeHighlight.index;
                const isActive = idx === activeHighlight.index;
                return (
                  <div key={s.id || idx} className="h-1 flex-1 bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${isPassed ? 'w-full bg-white' : isActive ? 'bg-pink-500 animate-story-load' : 'w-0 bg-transparent'}`}
                      style={{
                        animationDuration: isActive ? '5000ms' : '0s',
                        animationTimingFunction: 'linear'
                      }}
                    ></div>
                  </div>
                );
              })}
            </div>

            {/* Premium Highlight Header */}
            <div className="p-4 bg-gradient-to-b from-black/80 to-transparent z-10 flex items-center justify-between absolute top-4 left-0 right-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full border border-pink-500 overflow-hidden shrink-0">
                  <img 
                    src={activeHighlight.highlight.coverImage} 
                    alt="Highlight cover" 
                    className="w-full h-full object-cover" 
                  />
                </div>
                <div>
                  <p className="text-xs font-black text-white flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 fill-pink-500 text-pink-500" />
                    <span>{activeHighlight.highlight.name}</span>
                  </p>
                  <p className="text-[9px] text-zinc-400 font-bold uppercase">
                    Story {activeHighlight.index + 1} of {activeHighlight.highlight.stories.length} • {activeHighlight.highlight.stories[activeHighlight.index]?.timestamp || "Past Story"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeHighlight.index > 0 && (
                  <button 
                    onClick={() => setActiveHighlight({ highlight: activeHighlight.highlight, index: activeHighlight.index - 1 })}
                    className="text-[10px] text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg px-2.5 py-1 font-bold"
                  >
                    ◀ PREV
                  </button>
                )}
                {activeHighlight.index < activeHighlight.highlight.stories.length - 1 && (
                  <button 
                    onClick={() => setActiveHighlight({ highlight: activeHighlight.highlight, index: activeHighlight.index + 1 })}
                    className="text-[10px] text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg px-2.5 py-1 font-bold"
                  >
                    NEXT ▶
                  </button>
                )}
                <button 
                  onClick={() => setActiveHighlight(null)}
                  className="text-white bg-black/60 rounded-full p-1.5 hover:bg-zinc-800 text-xs font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Highlight Media Body photo */}
            <div className="flex-1 bg-zinc-950 relative flex items-center justify-center">
              <img 
                src={activeHighlight.highlight.stories[activeHighlight.index]?.imageUrl} 
                alt="Highlight Media View" 
                className="max-h-full max-w-full object-contain" 
              />
              
              <div className="absolute bottom-12 left-4 right-4 bg-black/75 backdrop-blur border border-zinc-800 rounded-2xl p-3.5 text-center">
                <p className="text-xs font-extrabold text-zinc-200">
                  ⚡ Permanently archived inside highlight category <span className="text-pink-400 font-bold">"{activeHighlight.highlight.name}"</span>
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* --- MODAL: CREATE / CURATE HIGHLIGHT CATEGORY --- */}
      {isCreateHighlightOpen && (
        <div id="create-highlight-modal" className="fixed inset-0 bg-black/85 backdrop-blur-sm z-45 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-zinc-900/60 pb-3">
              <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Star className="w-5 h-5 text-pink-500 fill-pink-500" />
                <span>Curate Story Highlight</span>
              </h3>
              <button 
                onClick={() => {
                  setIsCreateHighlightOpen(false);
                  setNewHighlightName("");
                  setSelectedStoryIds([]);
                  setNewHighlightCover("");
                  setCustomCoverUrl("");
                }}
                className="text-zinc-500 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateHighlight} className="space-y-5">
              
              {/* Highlight Name Input */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Highlight Category Name</label>
                <input 
                  type="text" 
                  required
                  maxLength={15}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-xs text-white placeholder-zinc-500 rounded-xl px-3.5 py-3 outline-none"
                  placeholder="e.g. Wet Abs 💪, Summer ☀️, Beach Day"
                  value={newHighlightName}
                  onChange={e => setNewHighlightName(e.target.value)}
                />
              </div>

              {/* Cover presets selector */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Aesthetic Icon Cover</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {HIGHLIGHT_COVERS_PRESETS.map((p, index) => {
                    const isSelected = newHighlightCover === p.url && !customCoverUrl;
                    return (
                      <div 
                        key={p.label || index}
                        onClick={() => {
                          setNewHighlightCover(p.url);
                          setCustomCoverUrl("");
                        }}
                        className={`cursor-pointer rounded-xl overflow-hidden border-2 aspect-square relative transition-all ${isSelected ? 'border-pink-500 scale-105' : 'border-zinc-900 hover:border-zinc-700'}`}
                      >
                        <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <span className="text-[10px] font-black">{p.label.split(" ")[1] || p.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Custom Cover URL Input */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Or Paste Custom Cover Image URL</label>
                <input 
                  type="url" 
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-pink-500 text-xs text-white placeholder-zinc-650 rounded-xl px-3.5 py-2.5 outline-none"
                  placeholder="https://images.unsplash.com/custom-vibe-cover"
                  value={customCoverUrl}
                  onChange={e => {
                    setCustomCoverUrl(e.target.value);
                    setNewHighlightCover("");
                  }}
                />
              </div>

              {/* Selection Checklist of past user stories */}
              <div className="space-y-2 pb-1">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Select Past Stories ({selectedStoryIds.length} chosen)</label>
                  {stories.filter(s => s.username === userProfile.username).length > 0 && (
                    <button 
                      type="button"
                      onClick={handleInjectStarterStories}
                      className="text-[9px] text-pink-400 font-extrabold uppercase hover:underline"
                    >
                      + Inject sample stories
                    </button>
                  )}
                </div>

                {(() => {
                  const userPastStories = stories.filter(s => s.username === userProfile.username);
                  
                  if (userPastStories.length === 0) {
                    return (
                      <div className="p-4 bg-zinc-900/60 rounded-xl border border-zinc-900 flex flex-col items-center justify-center text-center space-y-3">
                        <Sparkles className="w-6 h-6 text-pink-500 animate-pulse" />
                        <div>
                          <p className="text-[11px] font-bold text-white">No stories posted yet by @{userProfile.username}</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5 max-w-[280px]">You must have past active or expired stories before building a highlight category.</p>
                        </div>
                        <button 
                          type="button"
                          onClick={handleInjectStarterStories}
                          className="bg-zinc-100 hover:bg-zinc-200 text-black font-extrabold text-[10px] px-3.5 py-1.5 rounded-lg transition-colors uppercase tracking-wider"
                        >
                          ⚡ Inject 3 Starter Stories
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-3 gap-3 max-h-44 overflow-y-auto p-1.5 border border-zinc-900 rounded-xl bg-zinc-950/50">
                      {userPastStories.map((s, index) => {
                        const isSelected = selectedStoryIds.includes(s.id);
                        return (
                          <div 
                            key={s.id || index}
                            onClick={() => {
                              setSelectedStoryIds(prev => 
                                isSelected 
                                  ? prev.filter(id => id !== s.id) 
                                  : [...prev, s.id]
                              );
                            }}
                            className={`cursor-pointer aspect-[3/4] relative rounded-lg overflow-hidden border-2 transition-all ${isSelected ? 'border-pink-500 scale-[1.02]' : 'border-zinc-900 hover:border-zinc-800'}`}
                          >
                            <img src={s.imageUrl} alt="Past story thumbnail" className="w-full h-full object-cover" />
                            <div className="absolute inset-x-0 bottom-0 bg-black/75 p-1 text-[8px] text-zinc-400 text-center uppercase font-bold truncate">
                              {s.timestamp}
                            </div>
                            
                            {/* Check badge absolute locator on circular top */}
                            <div className={`absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center border ${isSelected ? 'bg-pink-500 border-pink-500 text-white' : 'bg-black/60 border-zinc-600 text-transparent'}`}>
                              <Check className="w-2.5 h-2.5 stroke-[4]" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-900/60 text-[10px] text-zinc-500 leading-relaxed">
                ● Story Highlight curated categories appear permanently highlighted on your My Profile grid view.
              </div>

              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => {
                    setIsCreateHighlightOpen(false);
                    setNewHighlightName("");
                    setSelectedStoryIds([]);
                    setNewHighlightCover("");
                    setCustomCoverUrl("");
                  }}
                  className="flex-1 border border-zinc-900 hover:border-zinc-700 text-zinc-400 rounded-xl py-3 text-xs uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={selectedStoryIds.length === 0 || !newHighlightName.trim()}
                  className={`flex-1 font-extrabold rounded-xl py-3 text-xs uppercase tracking-wider transition-all ${selectedStoryIds.length === 0 || !newHighlightName.trim() ? 'bg-zinc-900 text-zinc-600 cursor-not-allowed' : 'bg-white text-black hover:bg-zinc-200'}`}
                >
                  CREATE CATEGORY
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: CREATE POST MODAL --- */}
      {isCreatePostOpen && (
        <div id="create-post-modal" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-6">
            
            <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
              <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-pink-500" />
                <span>Simulate a Spicy Post</span>
              </h3>
              <button 
                onClick={() => setIsCreatePostOpen(false)}
                className="text-zinc-500 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Vibe Category (Preset Photos)</label>
                <select 
                  value={newPostImgVibe} 
                  onChange={e => setNewPostImgVibe(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white rounded-xl px-3 py-2.5 text-xs outline-none"
                >
                  <option value="mirror_selfie">Provocative Mirror Selfie 🤳</option>
                  <option value="gym_pump">Sweaty Gym Pump 💪🏋️‍♀️</option>
                  <option value="beach_bikini">Wild Beach Sunshine 👙🏊‍♀️</option>
                  <option value="club_night">Naughty Club Night VIP 🔥🍷</option>
                  <option value="elegant_date">Hot Elegant Date Night 💃🤵</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">Or Paste Direct Image/Video URL</label>
                <input 
                  type="url" 
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white placeholder-zinc-600 rounded-xl px-3.5 py-2.5 text-xs outline-none"
                  placeholder="https://images.unsplash.com/your-favorite-photo"
                  value={customPostUrl}
                  disabled={localMediaItems.length > 0}
                  onChange={e => setCustomPostUrl(e.target.value)}
                />
                {localMediaItems.length > 0 && (
                  <p className="text-[9px] text-pink-400 font-bold mt-1">● Local uploaded files take priority for this post</p>
                )}
              </div>

              {/* --- LOCAL FILE PICKER AND PREVIEW --- */}
              <div className="space-y-2 border-t border-zinc-900 pt-3">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-wider">
                    Upload Local Photos or Videos
                  </label>
                  <span className="text-[10px] text-zinc-500 font-bold">
                    {localMediaItems.length}/20 files selected
                  </span>
                </div>
                
                <div className="relative group border border-dashed border-zinc-800 hover:border-pink-500/50 bg-zinc-900/40 rounded-xl p-4 transition-colors text-center cursor-pointer">
                  <input 
                    type="file" 
                    multiple 
                    id="local-media-uploader"
                    accept="image/*,video/*"
                    disabled={localMediaItems.length >= 20 || !!customPostUrl.trim()}
                    onChange={(e) => {
                      const files = e.target.files;
                      if (!files || files.length === 0) return;
                      
                      const list = Array.from(files);
                      const remaining = 20 - localMediaItems.length;
                      if (list.length > remaining) {
                        alert("Stacking is capped at a maximum of 20 items. Restricting to fit limit.");
                      }
                      
                      const allowedList = list.slice(0, remaining);
                      allowedList.forEach((file: any) => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          const base64Url = reader.result as string;
                          const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
                          setLocalMediaItems(prev => [...prev, { url: base64Url, type: mediaType as 'image' | 'video' }]);
                        };
                        reader.readAsDataURL(file);
                      });
                      
                      e.target.value = "";
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
                    title={!!customPostUrl.trim() ? "Clear single URL pattern to use local uploads" : "Click to select up to 20 local files"}
                  />
                  
                  <div className="flex flex-col items-center justify-center space-y-1.5 pointer-events-none">
                    <Camera className="w-5 h-5 text-zinc-500 group-hover:text-pink-500 transition-colors" />
                    <div>
                      <p className="text-[10px] font-black text-zinc-350">
                        {!!customPostUrl.trim() 
                          ? "Single URL option is active" 
                          : localMediaItems.length >= 20 
                            ? "Limit of 20 items reached" 
                            : "Click to Select Local Pictures/Videos"}
                      </p>
                      <p className="text-[9px] text-zinc-500 mt-0.5">
                        Supports local images & videos up to 20 items stacked
                      </p>
                    </div>
                  </div>
                </div>

                {/* Horizontal scrollable media strip previews */}
                {localMediaItems.length > 0 && (
                  <div className="bg-zinc-950 border border-zinc-900/60 p-2.5 rounded-xl space-y-2">
                    <p className="text-[9px] font-extrabold text-zinc-400 uppercase tracking-wider">
                      Selected Post Carousel Stack Preview:
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar max-w-full">
                      {localMediaItems.map((item, index) => (
                        <div 
                          key={index}
                          className="w-16 h-16 rounded-lg relative overflow-hidden shrink-0 border border-zinc-800 bg-zinc-900 group"
                        >
                          {item.type === 'video' ? (
                            <video 
                              src={item.url} 
                              className="w-full h-full object-cover pointer-events-none" 
                            />
                          ) : (
                            <img 
                              src={item.url} 
                              alt="Local preview Thumbnail" 
                              className="w-full h-full object-cover" 
                            />
                          )}
                          
                          <span className="absolute bottom-1 left-1 bg-black/75 px-1 rounded text-[7px] text-pink-400 font-extrabold uppercase">
                            {item.type}
                          </span>
                          
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setLocalMediaItems(prev => prev.filter((_, i) => i !== index));
                            }}
                            className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white w-4 h-4 rounded-full flex items-center justify-center font-bold text-[8px] border border-black shadow active:scale-90 transition-transform"
                            title="Remove file"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Caption Description</label>
                <textarea 
                  required
                  rows={3}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white placeholder-zinc-500 rounded-xl px-3.5 py-2.5 text-xs outline-none resize-none"
                  placeholder="e.g. Rate this fit 1-10? Be as dirty or sweet as you want, checking all DMs... 😉👅"
                  value={newPostCaption}
                  onChange={e => setNewPostCaption(e.target.value)}
                />
              </div>

              <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-900 text-[10px] text-zinc-500 space-y-1">
                <p>● Live Comment Synthesis is active</p>
                <p>● 3-5 bot model comments start generating instantly</p>
                <p>● Celebrity likes counters added automatically</p>
              </div>

              <button 
                type="submit"
                className="w-full bg-white text-black font-extrabold rounded-xl py-3 text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all"
              >
                POST & TRIG BOT ACTIONS
              </button>

            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: CREATE STORY HIGHLIGHT --- */}
      {isCreateStoryOpen && (
        <div id="create-story-modal" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-6">
            
            <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
              <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Camera className="w-5 h-5 text-pink-500" />
                <span>Simulate Story Highlight</span>
              </h3>
              <button 
                onClick={() => setIsCreateStoryOpen(false)}
                className="text-zinc-500 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateStory} className="space-y-4">
              
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Highlight Vibe Category</label>
                <select 
                  value={newStoryImgVibe} 
                  onChange={e => setNewStoryImgVibe(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white rounded-xl px-3 py-2.5 text-xs outline-none"
                >
                  <option value="beach_bikini">Wild Beach Bikini 👙</option>
                  <option value="gym_pump">Intense Gym Session 💪</option>
                  <option value="club_night">Suggestive Lounge Night VIP 🍷</option>
                  <option value="mirror_selfie">Wet Mirror Selfie 🥵</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">Or Paste Direct Image Address</label>
                <input 
                  type="url" 
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-700 text-white placeholder-zinc-600 rounded-xl px-3.5 py-2.5 text-xs outline-none"
                  placeholder="https://images.unsplash.com/your-story-pic"
                  value={customStoryUrl}
                  onChange={e => setCustomStoryUrl(e.target.value)}
                />
              </div>

              <div className="p-3 bg-zinc-900/50 rounded-xl border border-zinc-900 text-[10px] text-zinc-500">
                Story highlight will appear inside your viewer checklist and profile page instantly. Active models will review and start DMing feedback.
              </div>

              <button 
                type="submit"
                className="w-full bg-white text-black font-extrabold rounded-xl py-3 text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all"
              >
                HIGHLIGHT THIS STORY
              </button>

            </form>
          </div>
        </div>
      )}

      {/* --- SLEEP NIGHT TRANSITION PROGRESS REPORT MODAL --- */}
      {isSleepTransitionActive && (
        <div id="sleep-transition-modal" className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-3xl p-6 shadow-2xl relative overflow-hidden text-center space-y-6">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 via-purple-600 to-orange-400"></div>

            <div className="space-y-2">
              <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 rounded-full mx-auto flex items-center justify-center shadow-lg relative">
                <span className="text-xl animate-pulse">🌙</span>
              </div>
              <h2 className="text-md font-black text-white italic tracking-tight">Night Simulation...</h2>
              <p className="text-[10px] text-zinc-500">Autonomous bots are rating and engagement testing your daily uploads...</p>
            </div>

            {sleepReport ? (
              <div className="bg-black/40 border border-zinc-900 rounded-2xl p-4 text-left divide-y divide-zinc-900/40 text-xs">
                <div className="pb-2.5 flex justify-between items-center">
                  <span className="text-zinc-400 font-semibold text-[10px] uppercase tracking-wider">Date Node Shift</span>
                  <span className="font-extrabold text-white">Day {simDay - 1} ➜ Day {simDay}</span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-zinc-400">Subscribed Fans Gained</span>
                  <span className="font-extrabold text-emerald-400">+{sleepReport.gainedFollowers.toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-zinc-400 font-semibold">Active Followers</span>
                  <span className="font-extrabold text-white">{sleepReport.newFollowers.toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-zinc-400">Overnight System Likes</span>
                  <span className="font-bold text-pink-400">+{sleepReport.overnightLikes.toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-zinc-400">Overnight Bot Comments</span>
                  <span className="font-bold text-amber-500">+{sleepReport.overnightComments}</span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-zinc-400 font-semibold">Spicy Bot Direct DMs</span>
                  <span className="font-bold text-orange-400">+{sleepReport.overnightDMs}</span>
                </div>
                {sleepReport.newLevelReached && (
                  <div className="pt-2.5 text-center">
                    <p className="text-[9px] uppercase font-black tracking-widest text-pink-500 animate-bounce">★ NEW STATUS RANK REACHED ★</p>
                    <p className="text-[11px] font-black text-emerald-400 mt-1">{sleepReport.rankTitle}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-20 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}

            <button
              onClick={() => {
                setIsSleepTransitionActive(false);
                setSleepReport(null);
                triggerNotificationTicker("Morning arrived! status calculated", "Check DMs and comments");
              }}
              disabled={!sleepReport}
              className="w-full bg-white text-black hover:bg-zinc-200 transition-all font-extrabold rounded-xl py-3 text-xs uppercase tracking-wider disabled:opacity-50 cursor-pointer"
            >
              Start New Day 🌅
            </button>
          </div>
        </div>
      )}

      {/* --- PROFILE GRID DYNAMIC POST DETAIL VIEWER MODAL --- */}
      {selectedProfilePost && (
        (() => {
          const activeProfilePost = posts.find(p => p.id === selectedProfilePost.id) || selectedProfilePost;
          return (
            <div id="profile-post-detail-modal" className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
              <div className="w-full max-w-4xl bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[85vh] md:h-[70vh]">
                
                {/* Left Column: Post Media */}
                <div className="md:w-1/2 bg-black flex items-center justify-center relative overflow-hidden h-1/2 md:h-full border-b md:border-b-0 md:border-r border-zinc-900">
                  {activeProfilePost.media && activeProfilePost.media.length > 0 ? (
                    <PostMediaCarousel media={activeProfilePost.media} />
                  ) : (
                    <img 
                      src={activeProfilePost.image} 
                      alt="Post details" 
                      className="max-h-full max-w-full object-contain" 
                    />
                  )}
                  {/* Close Button on Mobile overlay */}
                  <button 
                    onClick={() => setSelectedProfilePost(null)}
                    className="absolute top-4 left-4 bg-black/60 hover:bg-black text-white w-8 h-8 rounded-full flex items-center justify-center z-10 md:hidden"
                  >
                    ✕
                  </button>
                </div>

                {/* Right Column: Information, Comments List, and input commenting */}
                <div className="md:w-1/2 flex flex-col h-1/2 md:h-full bg-zinc-950">
                  
                  {/* Header */}
                  <div className="flex items-center justify-between p-4 border-b border-zinc-900 shrink-0">
                    <div className="flex items-center gap-3">
                      <img 
                        src={activeProfilePost.authorAvatar} 
                        alt={activeProfilePost.authorUsername} 
                        className="w-8 h-8 rounded-full object-cover border border-zinc-800" 
                      />
                      <div>
                        <span className="text-xs font-black text-white">@{activeProfilePost.authorUsername}</span>
                        <p className="text-[9px] text-zinc-500 font-semibold">{activeProfilePost.authorLocation || "Lust Simulator Zone"}</p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setSelectedProfilePost(null)}
                      className="text-zinc-550 hover:text-white text-xs font-bold bg-zinc-900/60 hover:bg-zinc-900 px-3 py-1.5 rounded-full cursor-pointer"
                    >
                      ✕ Close
                    </button>
                  </div>

                  {/* Scrollable Comments Block */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-4 min-h-0 text-xs">
                    {/* Caption as first comment */}
                    <div className="flex gap-2.5 items-start pb-3 border-b border-zinc-900/40">
                      <img 
                        src={activeProfilePost.authorAvatar} 
                        alt={activeProfilePost.authorUsername} 
                        className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5" 
                      />
                      <div>
                        <span className="font-extrabold text-white mr-1.5">@{activeProfilePost.authorUsername}</span>
                        <span className="text-zinc-300 leading-relaxed font-semibold">{activeProfilePost.caption}</span>
                        <p className="text-[9px] text-[10px] text-zinc-500 mt-1 font-semibold">{activeProfilePost.timestamp}</p>
                      </div>
                    </div>

                    {activeProfilePost.comments.length === 0 ? (
                      <div className="h-32 flex flex-col items-center justify-center text-zinc-650 gap-1.5 text-center">
                        <span>💬</span>
                        <span className="text-zinc-400 font-bold">No overnight comments</span>
                        <p className="text-[10px] text-zinc-600">Enter words in input block below to spawn dynamic replies!</p>
                      </div>
                    ) : (
                      activeProfilePost.comments.map((comment) => {
                        const isAuthorBot = BOTS_DATA.some(b => b.username === comment.username);
                        return (
                          <div key={comment.id} className="flex gap-2.5 items-start">
                            <div className="w-7 h-7 rounded-full bg-zinc-900 shrink-0 flex items-center justify-center font-extrabold text-[9px] text-zinc-400 overflow-hidden">
                              {isAuthorBot ? (
                                <img 
                                  src={BOTS_DATA.find(b => b.username === comment.username)?.profilePic || ""} 
                                  alt="Bot" 
                                  className="w-full h-full object-cover" 
                                />
                              ) : (
                                <img src={userProfile.profilePic} className="w-full h-full object-cover" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-1">
                                <span className="font-extrabold text-white">@{comment.username}</span>
                                {isAuthorBot && <span className="text-[8px] bg-pink-500/10 text-pink-400 border border-pink-500/10 px-1 rounded-sm uppercase tracking-wider font-extrabold">BOT</span>}
                              </div>
                              <p className="text-zinc-300 leading-relaxed mt-0.5">{comment.comment}</p>
                              <p className="text-[9px] text-zinc-600 mt-1 font-semibold">{comment.timestamp}</p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Actions Box */}
                  <div className="p-4 border-t border-zinc-900 shrink-0 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => handleLikePost(activeProfilePost.id)}
                          className="transition-transform active:scale-125 focus:outline-none cursor-pointer"
                        >
                          <Heart 
                            className={`w-5 h-5 transition-colors ${activeProfilePost.isLiked ? 'text-red-500 fill-red-500' : 'text-zinc-400 hover:text-white'}`} 
                          />
                        </button>
                        <span className="text-xs font-bold text-white">
                          {activeProfilePost.likesCount.toLocaleString()} likes
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input 
                        type="text" 
                        placeholder="Add dynamic comment..." 
                        value={commentInput[activeProfilePost.id] || ""}
                        onChange={e => setCommentInput({ ...commentInput, [activeProfilePost.id]: e.target.value })}
                        onKeyDown={e => {
                          if (e.key === "Enter") {
                            handleAddComment(activeProfilePost.id);
                          }
                        }}
                        className="flex-grow bg-zinc-900/60 border border-zinc-900 text-xs focus:border-pink-500 text-white placeholder-zinc-500 rounded-xl px-3.5 py-3 outline-none"
                      />
                      <button 
                        onClick={() => handleAddComment(activeProfilePost.id)}
                        className="bg-white hover:bg-zinc-200 text-black text-xs font-black px-4 py-3 rounded-xl shrink-0 cursor-pointer"
                      >
                        Post
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          );
        })()
      )}

      {/* --- GLOBAL SIMULATOR WIDGET FLOATING ACTION --- */}
      {userProfile.initialized && (
        <div 
          onClick={() => setIsCreatePostOpen(true)}
          id="floating-post-action"
          className="fixed bottom-6 right-6 bg-gradient-to-tr from-pink-500 via-purple-600 to-orange-400 text-white font-extrabold px-6 py-4 rounded-full shadow-2xl flex items-center gap-2.5 z-30 cursor-pointer hover:scale-105 active:scale-95 transition-all text-xs tracking-widest uppercase hover:shadow-pink-500/20"
        >
          <Sparkles className="w-5 h-5 text-white" />
          <span>Post Now ✨</span>
        </div>
      )}

    </div>
  );
}
