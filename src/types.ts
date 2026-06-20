export interface BotProfile {
  id: string;
  username: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  age: number;
  bio: string;
  profilePic: string; // URL matching their aesthetic
  lookDetail: string; // Detail about appearance for Gemini context
  vibe: string;       // Emotional/conversational vibe
  followersCount: string; // E.g., '1.4M' or '891K'
  followingCount: string;
  verified: boolean;
  location?: string;
}

export interface Comment {
  id: string;
  username: string;
  comment: string;
  timestamp: string;
}

export interface Post {
  id: string;
  authorUsername: string;
  authorAvatar: string;
  authorLocation?: string;
  image: string; // URL
  caption: string;
  likesCount: number;
  comments: Comment[];
  timestamp: string;
  isLiked: boolean;
  isSaved: boolean;
  isUserPost?: boolean;
  media?: PostMedia[]; // Support multiple stacked photos & videos (up to 20)
}

export interface PostMedia {
  url: string;
  type: 'image' | 'video';
}

export interface Story {
  id: string;
  username: string;
  avatar: string;
  imageUrl: string;
  timestamp: string;
  isSeen: boolean;
  isHighlight?: boolean;
}

export interface DirectMessage {
  id: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
  timestamp: string;
}

export interface ChatThread {
  botUsername: string;
  botName: string;
  botAvatar: string;
  messages: DirectMessage[];
  lastUpdated: string;
  unreadCount: number;
}

export interface UserProfile {
  name: string;
  username: string;
  gender: 'male' | 'female' | 'other';
  preferredGender: 'male' | 'female' | 'both';
  profilePic: string;
  bio: string;
  followersCount: number;
  followingCount: number;
  initialized: boolean;
  simDay?: number;
}

export interface Highlight {
  id: string;
  name: string;
  coverImage: string;
  stories: Story[];
}

