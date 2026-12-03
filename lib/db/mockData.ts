export interface MockSong {
  _id: string;
  title: string;
  artist: string;
  album?: string;
  language: string;
  year?: number;
  era: string;
  duration: number;
  sourceType: "youtube" | "spotify" | "audio";
  sourceUrl: string;
  sourceId: string;
  thumbnailUrl: string;
  artworkUrl?: string;
  moods: string[];
  sceneId: string;
  playlistIds: string[];
  tags: string[];
  energy: "low" | "medium" | "high";
  shayariId?: string;
  status: "active" | "draft" | "archived";
  featured: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface MockMood {
  _id: string;
  name: string;
  slug: string;
  displayNameHindi: string;
  description: string;
  icon: string;
  order: number;
  active: boolean;
  isDefault: boolean;
}

export interface MockScene {
  _id: string;
  name: string;
  slug: string;
  displayNameHindi: string;
  description: string;
  backgroundImage: string;
  lighting: {
    ambient: string;
    bulbColor: string;
    glowRadius: number;
    dimOpacity: number;
  };
  rain: {
    enabled: boolean;
    defaultIntensity: "off" | "light" | "medium" | "heavy";
  };
  steam: {
    enabled: boolean;
    density: number;
  };
  ambientSounds: {
    id: string;
    name: string;
    url: string;
    defaultVolume: number;
  }[];
  defaultMood: string;
  timeSlotSuggestion?: "morning" | "afternoon" | "evening" | "night" | "late-night";
  active: boolean;
  order: number;
}

export interface MockShayari {
  _id: string;
  textHindi: string;
  textEnglish?: string;
  poet: string;
  moodSlug: string;
  isDaily: boolean;
  active: boolean;
}

export const INITIAL_MOODS: MockMood[] = [
  {
    _id: "mood-all",
    name: "ALL",
    slug: "all",
    displayNameHindi: "सब कुछ",
    description: "हर मूड का एक घूंट, हर लम्हे का एक तराना",
    icon: "Coffee",
    order: 1,
    active: true,
    isDefault: true,
  },
  {
    _id: "mood-baarish",
    name: "BAARISH",
    slug: "baarish",
    displayNameHindi: "बारिश",
    description: "मिट्टी की सौंधी खुशबू और टपरी की गर्म चाय",
    icon: "CloudRain",
    order: 2,
    active: true,
    isDefault: false,
  },
  {
    _id: "mood-romantic",
    name: "ROMANTIC",
    slug: "romantic",
    displayNameHindi: "इश्क़",
    description: "खामोश नज़रें, धड़कते दिल और दो कप चाय",
    icon: "Heart",
    order: 3,
    active: true,
    isDefault: false,
  },
  {
    _id: "mood-chill",
    name: "CHILL",
    slug: "chill",
    displayNameHindi: "सुकून",
    description: "ठंडी हवा, बेफ़िक्र शाम और धीमी धुनें",
    icon: "Wind",
    order: 4,
    active: true,
    isDefault: false,
  },
  {
    _id: "mood-yadein",
    name: "YADEIN",
    slug: "yadein",
    displayNameHindi: "यादें",
    description: "बीते दिनों की वो गलियां और भूली-बिसरी बातें",
    icon: "Clock",
    order: 5,
    active: true,
    isDefault: false,
  },
  {
    _id: "mood-desi-vibes",
    name: "DESI VIBES",
    slug: "desi-vibes",
    displayNameHindi: "देसी वाइब्स",
    description: "दोस्तों की महफ़िल, ठहाके और ढाबे वाली चाय",
    icon: "Users",
    order: 6,
    active: true,
    isDefault: false,
  },
  {
    _id: "mood-2am",
    name: "2 AM",
    slug: "2-am",
    displayNameHindi: "रात के २ बजे",
    description: "सन्नाटे की आवाज़ और जलता हुआ एक पीला बल्ब",
    icon: "Moon",
    order: 7,
    active: true,
    isDefault: false,
  },
  {
    _id: "mood-90s",
    name: "90s",
    slug: "90s",
    displayNameHindi: "नब्बे का दौर",
    description: "कैसेट का रिबन, रेडियो की सुई और सच्चा संगीत",
    icon: "Radio",
    order: 8,
    active: true,
    isDefault: false,
  },
  {
    _id: "mood-2000s",
    name: "2000s",
    slug: "2000s",
    displayNameHindi: "मिलेनियम",
    description: "वॉकमेन के दिन और कॉलेज कैंटीन के किस्से",
    icon: "Disc",
    order: 9,
    active: true,
    isDefault: false,
  },
  {
    _id: "mood-bhojpuri",
    name: "BHOJPURI",
    slug: "bhojpuri",
    displayNameHindi: "भोजपुरी माटी",
    description: "पूरब की माटी और लोक संगीत का अनूठा मिठास",
    icon: "Music",
    order: 10,
    active: true,
    isDefault: false,
  },
];

export const INITIAL_SCENES: MockScene[] = [
  {
    _id: "scene-main-tapri",
    name: "Main Tapri",
    slug: "main-tapri",
    displayNameHindi: "मुख्य टपरी",
    description: "सड़क किनारे की ठेठ टपरी, खौलती केतली और पुराना रेडियो",
    backgroundImage: "/scenes/main-tapri.jpg",
    lighting: {
      ambient: "rgba(18, 10, 6, 0.45)",
      bulbColor: "#FFB03A",
      glowRadius: 55,
      dimOpacity: 0.35,
    },
    rain: {
      enabled: false,
      defaultIntensity: "off",
    },
    steam: {
      enabled: true,
      density: 1.2,
    },
    ambientSounds: [
      { id: "street", name: "Roadside Ambience", url: "/sounds/street.mp3", defaultVolume: 0.25 },
      { id: "kettle", name: "Chai Kettle Boiling", url: "/sounds/kettle.mp3", defaultVolume: 0.2 },
    ],
    defaultMood: "all",
    timeSlotSuggestion: "afternoon",
    active: true,
    order: 1,
  },
  {
    _id: "scene-baarish-tapri",
    name: "Baarish Tapri",
    slug: "baarish-tapri",
    displayNameHindi: "बारिश वाली टपरी",
    description: "भीगी सड़कें, छाते, चाय की चुस्कियां और गिरती बूंदे",
    backgroundImage: "/scenes/baarish-tapri.jpg",
    lighting: {
      ambient: "rgba(10, 16, 22, 0.55)",
      bulbColor: "#FFC266",
      glowRadius: 70,
      dimOpacity: 0.3,
    },
    rain: {
      enabled: true,
      defaultIntensity: "medium",
    },
    steam: {
      enabled: true,
      density: 1.8,
    },
    ambientSounds: [
      { id: "rain", name: "Gentle Rain", url: "/sounds/rain.mp3", defaultVolume: 0.4 },
      { id: "kettle", name: "Kettle Simmer", url: "/sounds/kettle.mp3", defaultVolume: 0.15 },
    ],
    defaultMood: "baarish",
    timeSlotSuggestion: "evening",
    active: true,
    order: 2,
  },
  {
    _id: "scene-tapri-friends",
    name: "Desi Vibes",
    slug: "desi-vibes",
    displayNameHindi: "दोस्तों की महफ़िल",
    description: "शाम की चाय पर दोस्तों के ठहाके और दिलकश बातें",
    backgroundImage: "/scenes/desi-vibes.jpg",
    lighting: {
      ambient: "rgba(25, 14, 8, 0.35)",
      bulbColor: "#FFA726",
      glowRadius: 45,
      dimOpacity: 0.4,
    },
    rain: {
      enabled: false,
      defaultIntensity: "off",
    },
    steam: {
      enabled: true,
      density: 1.4,
    },
    ambientSounds: [
      { id: "street", name: "Market Ambience", url: "/sounds/street.mp3", defaultVolume: 0.3 },
    ],
    defaultMood: "desi-vibes",
    timeSlotSuggestion: "evening",
    active: true,
    order: 3,
  },
  {
    _id: "scene-night-2am",
    name: "2 AM Tapri",
    slug: "night-2am",
    displayNameHindi: "रात के २ बजे की टपरी",
    description: "गहरा सन्नाटा, खाली सड़क, दूर से आती हेडलाइट्स और सुकून",
    backgroundImage: "/scenes/night-2am.jpg",
    lighting: {
      ambient: "rgba(6, 8, 14, 0.65)",
      bulbColor: "#FF9800",
      glowRadius: 75,
      dimOpacity: 0.25,
    },
    rain: {
      enabled: false,
      defaultIntensity: "off",
    },
    steam: {
      enabled: true,
      density: 1.5,
    },
    ambientSounds: [
      { id: "crickets", name: "Night Crickets", url: "/sounds/crickets.mp3", defaultVolume: 0.35 },
    ],
    defaultMood: "2-am",
    timeSlotSuggestion: "late-night",
    active: true,
    order: 4,
  },
  {
    _id: "scene-morning-tapri",
    name: "Morning Tapri",
    slug: "morning-tapri",
    displayNameHindi: "सुबह की टपरी",
    description: "ताज़ा अख़बार, पहली धूप, खौलती चाय और नई शुरुआत",
    backgroundImage: "/scenes/morning-tapri.jpg",
    lighting: {
      ambient: "rgba(35, 25, 10, 0.2)",
      bulbColor: "#FFE082",
      glowRadius: 35,
      dimOpacity: 0.5,
    },
    rain: {
      enabled: false,
      defaultIntensity: "off",
    },
    steam: {
      enabled: true,
      density: 1.2,
    },
    ambientSounds: [
      { id: "birds", name: "Morning Birds", url: "/sounds/birds.mp3", defaultVolume: 0.35 },
    ],
    defaultMood: "all",
    timeSlotSuggestion: "morning",
    active: true,
    order: 5,
  },
  {
    _id: "scene-90s-retro",
    name: "90s Retro",
    slug: "90s-retro",
    displayNameHindi: "नब्बे का दौर",
    description: "कैसेट प्लेयर, पुराना रेडियो और भूली-बिसरी दास्तान",
    backgroundImage: "/scenes/90s-retro.jpg",
    lighting: {
      ambient: "rgba(32, 18, 8, 0.45)",
      bulbColor: "#FFB74D",
      glowRadius: 55,
      dimOpacity: 0.35,
    },
    rain: {
      enabled: false,
      defaultIntensity: "off",
    },
    steam: {
      enabled: true,
      density: 1.3,
    },
    ambientSounds: [
      { id: "street", name: "Vinyl & Tapri", url: "/sounds/street.mp3", defaultVolume: 0.25 },
    ],
    defaultMood: "90s",
    timeSlotSuggestion: "evening",
    active: true,
    order: 6,
  },
  {
    _id: "scene-romantic-shaam",
    name: "Romantic Shaam",
    slug: "romantic-shaam",
    displayNameHindi: "रोमांटिक शाम",
    description: "सुनहरी शाम, दो कप कटिंग चाय और मीठी धुनें",
    backgroundImage: "/scenes/romantic-shaam.jpg",
    lighting: {
      ambient: "rgba(45, 20, 8, 0.35)",
      bulbColor: "#FF9E40",
      glowRadius: 60,
      dimOpacity: 0.3,
    },
    rain: {
      enabled: false,
      defaultIntensity: "off",
    },
    steam: {
      enabled: true,
      density: 1.4,
    },
    ambientSounds: [
      { id: "street", name: "Evening Breeze", url: "/sounds/street.mp3", defaultVolume: 0.2 },
    ],
    defaultMood: "romantic",
    timeSlotSuggestion: "evening",
    active: true,
    order: 7,
  },
  {
    _id: "scene-yaadein",
    name: "Yaadein",
    slug: "yaadein",
    displayNameHindi: "यादें",
    description: "पुरानी तस्वीरें, कैलेंडर और गर्म टंगस्टन रोशनी",
    backgroundImage: "/scenes/yaadein.jpg",
    lighting: {
      ambient: "rgba(18, 12, 8, 0.5)",
      bulbColor: "#FFA726",
      glowRadius: 65,
      dimOpacity: 0.3,
    },
    rain: {
      enabled: false,
      defaultIntensity: "off",
    },
    steam: {
      enabled: true,
      density: 1.5,
    },
    ambientSounds: [
      { id: "crickets", name: "Quiet Evening", url: "/sounds/crickets.mp3", defaultVolume: 0.25 },
    ],
    defaultMood: "yadein",
    timeSlotSuggestion: "night",
    active: true,
    order: 8,
  },
];

export const INITIAL_PLAYLISTS = [
  {
    name: "All Tapri Songs",
    slug: "all-tapri-songs",
    displayNameHindi: "टपरी के सभी गाने",
    description: "चाय की हर चुस्की के साथ सुनने लायक सदाबहार गीत",
    coverImage: "/scenes/main-tapri.jpg",
    songIds: [],
    order: 1,
    active: true,
    isPublic: true,
    featured: true,
  },
  {
    name: "Baarish & Cutting Chai",
    slug: "baarish-cutting-chai",
    displayNameHindi: "बारिश और कटिंग चाय",
    description: "मानसून की फुहार और मिट्टी की खुशबू वाले नगमे",
    coverImage: "/scenes/baarish-tapri.jpg",
    songIds: [],
    order: 2,
    active: true,
    isPublic: true,
    featured: true,
  },
  {
    name: "2 AM Sukoon",
    slug: "2-am-sukoon",
    displayNameHindi: "रात के २ बजे का सुकून",
    description: "गहरे सन्नाटे और शांत रातों के लिए ग़ज़लें व धुनें",
    coverImage: "/scenes/night-2am.jpg",
    songIds: [],
    order: 3,
    active: true,
    isPublic: true,
    featured: true,
  },
  {
    name: "90s Yaadein",
    slug: "90s-yaadein",
    displayNameHindi: "९० के दशक की यादें",
    description: "कैसेट और रेडियो के सुनहरे दिनों की यादगार धुनें",
    coverImage: "/scenes/90s-retro.jpg",
    songIds: [],
    order: 4,
    active: true,
    isPublic: true,
    featured: false,
  },
];

export const DEFAULT_PUBLIC_SETTINGS = {
  key: "global",
  siteName: "CHAI KI TAPRI",
  tagline: "Ek chai. Ek gaana. Aur thoda sa sukoon.",
  welcomeMessage: "Chai garam hai bhai ☕",
  branding: {
    logoUrl: "/branding/tapri-logo.png",
    mobileLogoUrl: "/branding/tapri-logo.png",
    faviconUrl: "/favicon.ico",
    footerLogoUrl: "/branding/tapri-logo.png",
    footerText: "CHAI KI TAPRI • Ek chai. Ek gaana. Aur thoda sa sukoon.",
    primaryColor: "#F59E0B",
    secondaryColor: "#C68B59",
    backgroundArtworkUrl: "/scenes/main-tapri.jpg",
  },
  seo: {
    title: "CHAI KI TAPRI ☕ | Ek chai. Ek gaana. Aur thoda sa sukoon.",
    description:
      "An immersive Indian digital chai-stall music experience. Listen to handpicked retro, romantic, and sukoon tracks amidst steaming chai, warm glowing bulb, falling rain, and vintage radio.",
    ogImageUrl: "/scenes/main-tapri.jpg",
  },
  developer: {
    name: "Subhash Mourya",
    role: "Software Architect & Tapri Enthusiast",
    bio: "Crafting digital spaces that evoke nostalgia, culture, and human connection. Built with love for cutting chai, retro melodies, and late-night coding sukoon.",
    avatarUrl: "/branding/tapri-icon.png",
    github: "https://github.com/MrSubhash2005",
    linkedin: "https://www.linkedin.com/in/subhashm2005/",
    email: "contact@chaikitapri.in",
    portfolio: "https://chaikitapri.in",
  },
  socialLinks: {
    instagram: "",
    youtube: "",
    twitter: "",
    spotify: "",
    contactEmail: "contact@chaikitapri.in",
    contactPhone: "",
  },
  general: {
    maintenanceMode: false,
    maintenanceMessage: "टपरी पर अभी चाय उबल रही है, थोड़ी देर में मिलते हैं ☕",
    featuredTitle: "Tapri Specials",
    showFeaturedPlaylist: true,
    defaultScene: "main-tapri",
    defaultMood: "all",
  },
  audioDefaults: {
    musicVolume: 80,
    ambientVolume: 40,
    autoPlayPrompt: true,
  },
};

export const INITIAL_SHAYARI: MockShayari[] = [
  {
    _id: "sh-1",
    textHindi: "कुछ गाने कानों से होकर सीधे यादों तक जाते हैं।",
    textEnglish: "Some melodies pass through the ears and land straight into memories.",
    poet: "— Chai Ki Tapri",
    moodSlug: "yadein",
    isDaily: true,
    active: true,
  },
  {
    _id: "sh-2",
    textHindi: "एक हाथ में गरम चाय, कानों में पुराना नगमा, और दिल में थोड़ी सी फुर्सत।",
    textEnglish: "Hot chai in one hand, an old melody in the ears, and a moment of peace in the heart.",
    poet: "— Chai Ki Tapri",
    moodSlug: "chill",
    isDaily: false,
    active: true,
  },
  {
    _id: "sh-3",
    textHindi: "बारिश की बूंदें जब टपरी की टीन पर गिरती हैं, तो हर पुराना ग़म धुल जाता है।",
    textEnglish: "When raindrops patter on the tin roof of the tapri, every sorrow gets washed away.",
    poet: "— Chai Ki Tapri",
    moodSlug: "baarish",
    isDaily: false,
    active: true,
  },
  {
    _id: "sh-4",
    textHindi: "रात के दो बजे की वो चाय, जिसमें शहर सो जाता है और जज़्बात जाग उठते हैं।",
    textEnglish: "That 2 AM chai, where the city falls asleep and raw emotions awaken.",
    poet: "— Chai Ki Tapri",
    moodSlug: "2-am",
    isDaily: false,
    active: true,
  },
  {
    _id: "sh-5",
    textHindi: "तेरी याद और ये कुल्हड़ वाली चाय, दोनों का कोई मुकाबला नहीं।",
    textEnglish: "Your memory and this earthen cup of chai, both remain unmatched.",
    poet: "— Chai Ki Tapri",
    moodSlug: "romantic",
    isDaily: false,
    active: true,
  },
  {
    _id: "sh-6",
    textHindi: "ज़िंदगी कितनी भी तेज़ भागे, टपरी का ये कोना हमेशा ठहरा हुआ रहता है।",
    textEnglish: "No matter how fast life races, this tapri corner always stands still.",
    poet: "— Chai Ki Tapri",
    moodSlug: "all",
    isDaily: false,
    active: true,
  },
];

export const INITIAL_SONGS: MockSong[] = [
  {
    _id: "song-1",
    title: "Pal Pal Dil Ke Paas",
    artist: "Kishore Kumar",
    album: "Blackmail",
    language: "Hindi",
    year: 1973,
    era: "90s",
    duration: 326,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=0k571vYwEHQ",
    sourceId: "0k571vYwEHQ",
    thumbnailUrl: "https://img.youtube.com/vi/0k571vYwEHQ/hqdefault.jpg",
    moods: ["all", "romantic", "yadein", "90s"],
    sceneId: "scene-main-tapri",
    playlistIds: ["pl-nostalgia"],
    tags: ["classic", "kishore", "retro", "sukoon"],
    energy: "low",
    status: "active",
    featured: true,
    order: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-2",
    title: "Rimjhim Gire Saawan",
    artist: "Kishore Kumar / R.D. Burman",
    album: "Manzil",
    language: "Hindi",
    year: 1979,
    era: "90s",
    duration: 238,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=5vTqH_kUv58",
    sourceId: "5vTqH_kUv58",
    thumbnailUrl: "https://img.youtube.com/vi/5vTqH_kUv58/hqdefault.jpg",
    moods: ["all", "baarish", "yadein", "chill"],
    sceneId: "scene-baarish-tapri",
    playlistIds: ["pl-baarish"],
    tags: ["monsoon", "mumbai", "rain", "nostalgia"],
    energy: "low",
    status: "active",
    featured: true,
    order: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-3",
    title: "Hothon Se Chhoo Lo Tum",
    artist: "Jagjit Singh",
    album: "Prem Geet",
    language: "Hindi",
    year: 1981,
    era: "90s",
    duration: 295,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=c0u2N44sXg4",
    sourceId: "c0u2N44sXg4",
    thumbnailUrl: "https://img.youtube.com/vi/c0u2N44sXg4/hqdefault.jpg",
    moods: ["all", "romantic", "2-am", "chill"],
    sceneId: "scene-night-2am",
    playlistIds: ["pl-ghazal"],
    tags: ["ghazal", "jagjit singh", "sukoon", "night"],
    energy: "low",
    status: "active",
    featured: true,
    order: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-4",
    title: "Kabhi Kabhi Mere Dil Mein",
    artist: "Mukesh / Lata Mangeshkar",
    album: "Kabhi Kabhie",
    language: "Hindi",
    year: 1976,
    era: "90s",
    duration: 285,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=mD0eU3_r-xI",
    sourceId: "mD0eU3_r-xI",
    thumbnailUrl: "https://img.youtube.com/vi/mD0eU3_r-xI/hqdefault.jpg",
    moods: ["all", "romantic", "yadein"],
    sceneId: "scene-tapri-friends",
    playlistIds: ["pl-romantic"],
    tags: ["poetry", "sahir", "retro", "love"],
    energy: "low",
    status: "active",
    featured: false,
    order: 4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-5",
    title: "Chura Liya Hai Tumne Jo Dil Ko",
    artist: "Asha Bhosle & Mohammed Rafi",
    album: "Yaadon Ki Baaraat",
    language: "Hindi",
    year: 1973,
    era: "90s",
    duration: 290,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=GjF8X2k-a_g",
    sourceId: "GjF8X2k-a_g",
    thumbnailUrl: "https://img.youtube.com/vi/GjF8X2k-a_g/hqdefault.jpg",
    moods: ["all", "romantic", "90s", "desi-vibes"],
    sceneId: "scene-main-tapri",
    playlistIds: ["pl-nostalgia"],
    tags: ["acoustic", "guitar", "r.d. burman", "timeless"],
    energy: "medium",
    status: "active",
    featured: true,
    order: 5,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-6",
    title: "Pehla Nasha",
    artist: "Udit Narayan & Sadhana Sargam",
    album: "Jo Jeeta Wohi Sikandar",
    language: "Hindi",
    year: 1992,
    era: "90s",
    duration: 295,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=r0X6XpMvFwY",
    sourceId: "r0X6XpMvFwY",
    thumbnailUrl: "https://img.youtube.com/vi/r0X6XpMvFwY/hqdefault.jpg",
    moods: ["all", "90s", "romantic", "yadein"],
    sceneId: "scene-tapri-friends",
    playlistIds: ["pl-90s"],
    tags: ["90s classic", "slow motion", "first love"],
    energy: "medium",
    status: "active",
    featured: true,
    order: 6,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-7",
    title: "Chappa Chappa Charkha Chale",
    artist: "Hariharan & Suresh Wadkar",
    album: "Maachis",
    language: "Hindi",
    year: 1996,
    era: "90s",
    duration: 270,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=o0uE32N4s4w",
    sourceId: "o0uE32N4s4w",
    thumbnailUrl: "https://img.youtube.com/vi/o0uE32N4s4w/hqdefault.jpg",
    moods: ["all", "desi-vibes", "90s", "chill"],
    sceneId: "scene-tapri-friends",
    playlistIds: ["pl-desi"],
    tags: ["gulzar", "vishal bhardwaj", "bonfire", "winter chai"],
    energy: "medium",
    status: "active",
    featured: false,
    order: 7,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-8",
    title: "Woh Shaam Kuch Ajeeb Thi",
    artist: "Kishore Kumar",
    album: "Khamoshi",
    language: "Hindi",
    year: 1969,
    era: "90s",
    duration: 284,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=r8a4g2Z_05A",
    sourceId: "r8a4g2Z_05A",
    thumbnailUrl: "https://img.youtube.com/vi/r8a4g2Z_05A/hqdefault.jpg",
    moods: ["all", "2-am", "chill", "yadein"],
    sceneId: "scene-night-2am",
    playlistIds: ["pl-ghazal"],
    tags: ["evening", "melancholy", "sukoon", "hemant kumar"],
    energy: "low",
    status: "active",
    featured: false,
    order: 8,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-9",
    title: "Aanewala Pal Jaanewala Hai",
    artist: "Kishore Kumar",
    album: "Gol Maal",
    language: "Hindi",
    year: 1979,
    era: "90s",
    duration: 279,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=8K0U4Q3wM8k",
    sourceId: "8K0U4Q3wM8k",
    thumbnailUrl: "https://img.youtube.com/vi/8K0U4Q3wM8k/hqdefault.jpg",
    moods: ["all", "yadein", "chill"],
    sceneId: "scene-morning-tapri",
    playlistIds: ["pl-nostalgia"],
    tags: ["life", "morning tea", "gulzar", "r.d. burman"],
    energy: "low",
    status: "active",
    featured: true,
    order: 9,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-10",
    title: "Zara Zara Behekta Hai",
    artist: "Bombay Jayashri",
    album: "Rehnaa Hai Terre Dil Mein",
    language: "Hindi",
    year: 2001,
    era: "2000s",
    duration: 302,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=d_kXw-H2pYk",
    sourceId: "d_kXw-H2pYk",
    thumbnailUrl: "https://img.youtube.com/vi/d_kXw-H2pYk/hqdefault.jpg",
    moods: ["all", "romantic", "baarish", "2000s"],
    sceneId: "scene-baarish-tapri",
    playlistIds: ["pl-2000s"],
    tags: ["monsoon", "harris jayaraj", "sensual", "rhtdm"],
    energy: "low",
    status: "active",
    featured: true,
    order: 10,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-11",
    title: "Khaike Paan Banaraswala",
    artist: "Kishore Kumar",
    album: "Don",
    language: "Hindi",
    year: 1978,
    era: "90s",
    duration: 236,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=5V4q_kX8f2Q",
    sourceId: "5V4q_kX8f2Q",
    thumbnailUrl: "https://img.youtube.com/vi/5V4q_kX8f2Q/hqdefault.jpg",
    moods: ["all", "desi-vibes", "bhojpuri"],
    sceneId: "scene-tapri-friends",
    playlistIds: ["pl-desi"],
    tags: ["banaras", "desi", "energy", "paan"],
    energy: "high",
    status: "active",
    featured: false,
    order: 11,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: "song-12",
    title: "Tum Itna Jo Muskura Rahe Ho",
    artist: "Jagjit Singh",
    album: "Arth",
    language: "Hindi",
    year: 1982,
    era: "90s",
    duration: 320,
    sourceType: "youtube",
    sourceUrl: "https://www.youtube.com/watch?v=u3q-jVbZJ4w",
    sourceId: "u3q-jVbZJ4w",
    thumbnailUrl: "https://img.youtube.com/vi/u3q-jVbZJ4w/hqdefault.jpg",
    moods: ["all", "2-am", "chill", "yadein"],
    sceneId: "scene-night-2am",
    playlistIds: ["pl-ghazal"],
    tags: ["kaifi azmi", "ghazal", "sukoon", "night"],
    energy: "low",
    status: "active",
    featured: false,
    order: 12,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
