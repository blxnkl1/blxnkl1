import type { Localized } from "@/content/types";
import type { Locale } from "@/i18n/config";

/**
 * Narrative content for the scroll experience.
 *
 * The section order, deck composition and copy follow `docs/prototype.html` and
 * the founder corrections in `docs/brief.md`. Persian copy is written as
 * Persian — not transliterated English — while brand and project names stay in
 * Latin script.
 */

export type ChapterId =
  | "intro"
  | "philosophy"
  | "divisions"
  | "projects"
  | "research"
  | "about"
  | "updates"
  | "finale";

export interface NarrativeChapter {
  id: ChapterId;
  name: Localized;
}

export interface DeckItem {
  id: string;
  /** Brand name — never translated. */
  name: string;
  tag: Localized;
  description: Localized;
  /** Dark-theme accent from the approved brand palette. */
  color: string;
  /** Card shader pattern index. */
  pattern: number;
  /** Baked graphic identifier; `grid` draws the Infinite Toolbox tile motif. */
  mark?: "F" | "D" | "T" | "grid";
}

export interface ResearchTopic {
  title: Localized;
  body: Localized;
}

export interface UpdateItem {
  id: string;
  label: Localized;
  text: Localized;
  kind: "milestone" | "next";
}

export interface NarrativeContent {
  chapters: NarrativeChapter[];
  intro: {
    titleBefore: Localized;
    titleWord: Localized;
    titleAfter: Localized;
    description: Localized;
    scrollHint: Localized;
  };
  philosophy: {
    principles: { title: Localized; body: Localized }[];
  };
  divisions: {
    titleLines: Localized<string[]>;
    items: DeckItem[];
  };
  projects: {
    titleLines: Localized<string[]>;
    items: DeckItem[];
  };
  research: {
    title: Localized;
    lead: Localized;
    topics: ResearchTopic[];
  };
  about: {
    title: Localized;
    statement: Localized;
    missionTitle: Localized;
    mission: Localized;
    directionTitle: Localized;
    direction: Localized;
  };
  updates: {
    title: Localized;
    items: UpdateItem[];
  };
  finale: {
    title: Localized;
    copyright: Localized;
  };
  menu: {
    footer: Localized;
  };
  ui: {
    menuOpen: Localized;
    menuClose: Localized;
    menuLabel: Localized;
    chaptersLabel: Localized;
    reduceMotion: Localized;
    reduceMotionOn: Localized;
    reduceMotionOff: Localized;
    loading: Localized;
    loadingLabel: Localized;
    skip: Localized;
    themeLight: Localized;
    themeDark: Localized;
    language: Localized;
    sceneNotice: Localized;
  };
}

export const DIVISION_ACCENTS = {
  apps: "#42E69A",
  labs: "#3D8BFF",
  games: "#9B6CFF",
  sec: "#FFA21F",
} as const;

/** Light-theme equivalents: same hues, darkened for contrast on pale glass. */
export const DIVISION_ACCENTS_LIGHT = {
  apps: "#0F7A55",
  labs: "#2456C7",
  games: "#6B33C7",
  sec: "#A15C00",
} as const;

const chapters: NarrativeChapter[] = [
  { id: "intro", name: { en: "Introduction", fa: "مقدمه" } },
  { id: "philosophy", name: { en: "Philosophy", fa: "فلسفه" } },
  { id: "divisions", name: { en: "Divisions", fa: "بخش‌ها" } },
  { id: "projects", name: { en: "Featured Projects", fa: "پروژه‌های شاخص" } },
  { id: "research", name: { en: "Research", fa: "پژوهش" } },
  { id: "about", name: { en: "About", fa: "درباره" } },
  { id: "updates", name: { en: "Updates", fa: "به‌روزرسانی‌ها" } },
  { id: "finale", name: { en: "Start from blank", fa: "شروع از خالی" } },
];

const divisionItems: DeckItem[] = [
  {
    id: "apps",
    name: "blxnkl1 apps",
    tag: { en: "Software and applications", fa: "نرم‌افزار و اپلیکیشن" },
    description: {
      en: "Digital products, desktop and web applications, utilities and platforms.",
      fa: "محصولات دیجیتال، اپلیکیشن‌های دسکتاپ و وب، ابزارها و پلتفرم‌ها.",
    },
    color: DIVISION_ACCENTS.apps,
    pattern: 0,
  },
  {
    id: "labs",
    name: "blxnkl1 labs",
    tag: { en: "Research and development", fa: "پژوهش و توسعه" },
    description: {
      en: "Experimental technologies, advanced computing, AI and research-driven projects.",
      fa: "فناوری‌های آزمایشی، محاسبات پیشرفته، هوش مصنوعی و پروژه‌های پژوهش‌محور.",
    },
    color: DIVISION_ACCENTS.labs,
    pattern: 1,
  },
  {
    id: "games",
    name: "blxnkl1 games",
    tag: { en: "Game development", fa: "توسعهٔ بازی" },
    description: {
      en: "Original games, interactive worlds and experimental gameplay concepts.",
      fa: "بازی‌های اصیل، دنیاهای تعاملی و مفاهیم گیم‌پلی آزمایشی.",
    },
    color: DIVISION_ACCENTS.games,
    pattern: 2,
  },
  {
    id: "sec",
    name: "blxnkl1 sec",
    tag: { en: "Information security", fa: "امنیت اطلاعات" },
    description: {
      en: "Cybersecurity, security research, privacy and secure systems.",
      fa: "امنیت سایبری، پژوهش امنیتی، حریم خصوصی و سیستم‌های امن.",
    },
    color: DIVISION_ACCENTS.sec,
    pattern: 3,
  },
];

const projectItems: DeckItem[] = [
  {
    id: "fukan",
    name: "Fukan",
    tag: { en: "blxnkl1 apps", fa: "blxnkl1 apps" },
    description: {
      en: "An application project in the blxnkl1 apps portfolio.",
      fa: "یک پروژهٔ اپلیکیشن در مجموعهٔ blxnkl1 apps.",
    },
    color: DIVISION_ACCENTS.apps,
    pattern: 4,
    mark: "F",
  },
  {
    id: "damyar",
    name: "Damyar",
    tag: { en: "blxnkl1 apps", fa: "blxnkl1 apps" },
    description: {
      en: "A personal and family life-management application.",
      fa: "اپلیکیشنی برای مدیریت زندگی شخصی و خانوادگی.",
    },
    color: DIVISION_ACCENTS.apps,
    pattern: 5,
    mark: "D",
  },
  {
    id: "tachyonity",
    name: "Tachyonity",
    tag: { en: "blxnkl1 labs", fa: "blxnkl1 labs" },
    description: {
      en: "An advanced technology research initiative.",
      fa: "یک طرح پژوهشی فناوری پیشرفته.",
    },
    color: DIVISION_ACCENTS.labs,
    pattern: 7,
    mark: "T",
  },
  {
    id: "infinite-toolbox",
    name: "Infinite Toolbox",
    tag: { en: "blxnkl1 apps", fa: "blxnkl1 apps" },
    description: {
      en: "A collection of developer tools and utilities. 1000+ downloads.",
      fa: "مجموعه‌ای از ابزارها و امکانات توسعه‌دهندگان. بیش از ۱۰۰۰ بار دانلود.",
    },
    color: DIVISION_ACCENTS.apps,
    pattern: 6,
    mark: "grid",
  },
];

export const narrativeContent: Record<Locale, NarrativeContent> = {
  en: {
    chapters,
    intro: {
      titleBefore: { en: "Start from", fa: "شروع از" },
      titleWord: { en: "blank", fa: "خالی" },
      titleAfter: { en: "", fa: "" },
      description: {
        en: "blxnkl1, Blank the First, is an independent technology group building original apps, research, games and security technology.",
        fa: "blxnkl1، بلنکِ نخست، گروه فناوری مستقلی است که اپلیکیشن، پژوهش، بازی و فناوری امنیتی اصیل می‌سازد.",
      },
      scrollHint: { en: "Scroll to begin", fa: "برای شروع پایین بروید" },
    },
    philosophy: {
      principles: [
        {
          title: { en: "Create", fa: "خلق" },
          body: {
            en: "Turn ideas into meaningful products and experiences.",
            fa: "ایده‌ها را به محصول و تجربه‌ای معنادار تبدیل کن.",
          },
        },
        {
          title: { en: "Explore", fa: "کاوش" },
          body: {
            en: "Research new technologies and challenge conventional approaches.",
            fa: "فناوری‌های تازه را پژوهش کن و رویکردهای متعارف را به چالش بکش.",
          },
        },
        {
          title: { en: "Experiment", fa: "آزمایش" },
          body: {
            en: "Test unconventional ideas and explore what is possible.",
            fa: "ایده‌های نامتعارف را بیازما و مرزهای ممکن را کشف کن.",
          },
        },
        {
          title: { en: "Evolve", fa: "تحول" },
          body: {
            en: "Continuously improve, learn, and move beyond existing limitations.",
            fa: "پیوسته بهتر شو، بیاموز و از محدودیت‌های موجود فراتر برو.",
          },
        },
      ],
    },
    divisions: {
      titleLines: {
        en: ["Four divisions.", "One starting point."],
        fa: ["چهار بخش.", "یک نقطهٔ شروع."],
      },
      items: divisionItems,
    },
    projects: {
      titleLines: {
        en: ["Products and research,", "started blank."],
        fa: ["محصولات و پژوهش،", "از خالی آغاز شده."],
      },
      items: projectItems,
    },
    research: {
      title: { en: "Research and exploration", fa: "پژوهش و کاوش" },
      lead: {
        en: "The technologies and ideas we are testing right now. Copy here is placeholder and meant to be replaced with real research notes.",
        fa: "فناوری‌ها و ایده‌هایی که همین حالا در حال آزمون آن‌هاییم. این متن جای‌نگهدار است و با یادداشت‌های واقعی پژوهش جایگزین می‌شود.",
      },
      topics: [
        {
          title: { en: "Artificial intelligence", fa: "هوش مصنوعی" },
          body: {
            en: "Experimental systems and research-driven prototypes from blxnkl1 labs.",
            fa: "سیستم‌های آزمایشی و نمونه‌های پژوهش‌محور از blxnkl1 labs.",
          },
        },
        {
          title: { en: "Advanced computing", fa: "محاسبات پیشرفته" },
          body: {
            en: "New ways of processing information. Tachyonity lives here.",
            fa: "روش‌های تازه برای پردازش اطلاعات. Tachyonity اینجاست.",
          },
        },
        {
          title: { en: "Innovative architectures", fa: "معماری‌های نوآورانه" },
          body: {
            en: "Rethinking how software is structured before it is built.",
            fa: "بازاندیشی در ساختار نرم‌افزار پیش از ساختن آن.",
          },
        },
        {
          title: { en: "Interactive worlds", fa: "دنیاهای تعاملی" },
          body: {
            en: "Game and simulation experiments from blxnkl1 games.",
            fa: "آزمایش‌های بازی و شبیه‌سازی از blxnkl1 games.",
          },
        },
        {
          title: { en: "Security and privacy", fa: "امنیت و حریم خصوصی" },
          body: {
            en: "Technologies that protect digital environments, from blxnkl1 sec.",
            fa: "فناوری‌هایی که از محیط‌های دیجیتال محافظت می‌کنند، از blxnkl1 sec.",
          },
        },
      ],
    },
    about: {
      title: { en: "About blxnkl1", fa: "دربارهٔ blxnkl1" },
      statement: {
        en: "blxnkl1 is not a software agency. It is a product-driven technology group that develops and evolves its own ideas, products and technologies.",
        fa: "blxnkl1 یک آژانس نرم‌افزاری نیست. گروهی محصول‌محور است که ایده‌ها، محصولات و فناوری‌های خودش را توسعه می‌دهد و تکامل می‌بخشد.",
      },
      missionTitle: { en: "Mission", fa: "مأموریت" },
      mission: {
        en: "To create original technology, explore unexplored possibilities, and build products that move beyond conventional boundaries.",
        fa: "ساختن فناوری اصیل، کاوش امکان‌های نادیده و ساخت محصولاتی که از مرزهای متعارف فراتر می‌روند.",
      },
      directionTitle: { en: "Direction", fa: "مسیر" },
      direction: {
        en: "An evolving technology ecosystem rather than a conventional company: independent, experimental, minimal and purposeful.",
        fa: "یک زیست‌بوم فناوری در حال تکامل، نه یک شرکت متعارف: مستقل، آزمایشی، کمینه و هدفمند.",
      },
    },
    updates: {
      title: { en: "Updates", fa: "به‌روزرسانی‌ها" },
      items: [
        {
          id: "infinite-toolbox-milestone",
          kind: "milestone",
          label: { en: "Milestone", fa: "نقطهٔ عطف" },
          text: {
            en: "Infinite Toolbox passes 1,000 downloads.",
            fa: "Infinite Toolbox از مرز ۱٬۰۰۰ دانلود گذشت.",
          },
        },
        {
          id: "fukan-next",
          kind: "next",
          label: { en: "Coming next", fa: "در راه" },
          text: { en: "Fukan - coming soon", fa: "Fukan - به‌زودی" },
        },
        {
          id: "damyar-next",
          kind: "next",
          label: { en: "Coming next", fa: "در راه" },
          text: { en: "Damyar - coming soon", fa: "Damyar - به‌زودی" },
        },
      ],
    },
    finale: {
      title: { en: "Start from blank. Build what comes next.", fa: "از خالی شروع کن. آنچه بعد می‌آید را بساز." },
      copyright: { en: "© 2026 blxnkl1", fa: "© 2026 blxnkl1" },
    },
    menu: {
      footer: {
        en: "Start from blank. Build what comes next.",
        fa: "از خالی شروع کن. آنچه بعد می‌آید را بساز.",
      },
    },
    ui: {
      menuOpen: { en: "Menu", fa: "منو" },
      menuClose: { en: "Close", fa: "بستن" },
      menuLabel: { en: "Sections", fa: "بخش‌ها" },
      chaptersLabel: { en: "Chapters", fa: "فصل‌ها" },
      reduceMotion: { en: "Reduce motion", fa: "کاهش حرکت" },
      reduceMotionOn: { en: "Reduce motion on", fa: "کاهش حرکت روشن است" },
      reduceMotionOff: { en: "Reduce motion off", fa: "کاهش حرکت خاموش است" },
      loading: { en: "Loading", fa: "در حال بارگذاری" },
      loadingLabel: { en: "Initializing", fa: "در حال آماده‌سازی" },
      skip: { en: "Skip to content", fa: "رفتن به محتوا" },
      themeLight: { en: "Switch to light theme", fa: "تغییر به حالت روشن" },
      themeDark: { en: "Switch to dark theme", fa: "تغییر به حالت تاریک" },
      language: { en: "Switch language", fa: "تغییر زبان" },
      sceneNotice: {
        en: "The 3D scene could not start. The content below still works.",
        fa: "صحنهٔ سه‌بعدی آغاز نشد. محتوای پایین همچنان در دسترس است.",
      },
    },
  },
  fa: {
    chapters,
    intro: {
      titleBefore: { en: "Start from", fa: "شروع از" },
      titleWord: { en: "blank", fa: "خالی" },
      titleAfter: { en: "", fa: "" },
      description: {
        en: "blxnkl1, Blank the First, is an independent technology group building original apps, research, games and security technology.",
        fa: "blxnkl1، بلنکِ نخست، گروه فناوری مستقلی است که اپلیکیشن، پژوهش، بازی و فناوری امنیتی اصیل می‌سازد.",
      },
      scrollHint: { en: "Scroll to begin", fa: "برای شروع پایین بروید" },
    },
    philosophy: {
      principles: [
        {
          title: { en: "Create", fa: "خلق" },
          body: {
            en: "Turn ideas into meaningful products and experiences.",
            fa: "ایده‌ها را به محصول و تجربه‌ای معنادار تبدیل کن.",
          },
        },
        {
          title: { en: "Explore", fa: "کاوش" },
          body: {
            en: "Research new technologies and challenge conventional approaches.",
            fa: "فناوری‌های تازه را پژوهش کن و رویکردهای متعارف را به چالش بکش.",
          },
        },
        {
          title: { en: "Experiment", fa: "آزمایش" },
          body: {
            en: "Test unconventional ideas and explore what is possible.",
            fa: "ایده‌های نامتعارف را بیازما و مرزهای ممکن را کشف کن.",
          },
        },
        {
          title: { en: "Evolve", fa: "تحول" },
          body: {
            en: "Continuously improve, learn, and move beyond existing limitations.",
            fa: "پیوسته بهتر شو، بیاموز و از محدودیت‌های موجود فراتر برو.",
          },
        },
      ],
    },
    divisions: {
      titleLines: {
        en: ["Four divisions.", "One starting point."],
        fa: ["چهار بخش.", "یک نقطهٔ شروع."],
      },
      items: divisionItems,
    },
    projects: {
      titleLines: {
        en: ["Products and research,", "started blank."],
        fa: ["محصولات و پژوهش،", "از خالی آغاز شده."],
      },
      items: projectItems,
    },
    research: {
      title: { en: "Research and exploration", fa: "پژوهش و کاوش" },
      lead: {
        en: "The technologies and ideas we are testing right now. Copy here is placeholder and meant to be replaced with real research notes.",
        fa: "فناوری‌ها و ایده‌هایی که همین حالا در حال آزمون آن‌هاییم. این متن جای‌نگهدار است و با یادداشت‌های واقعی پژوهش جایگزین می‌شود.",
      },
      topics: [
        {
          title: { en: "Artificial intelligence", fa: "هوش مصنوعی" },
          body: {
            en: "Experimental systems and research-driven prototypes from blxnkl1 labs.",
            fa: "سیستم‌های آزمایشی و نمونه‌های پژوهش‌محور از blxnkl1 labs.",
          },
        },
        {
          title: { en: "Advanced computing", fa: "محاسبات پیشرفته" },
          body: {
            en: "New ways of processing information. Tachyonity lives here.",
            fa: "روش‌های تازه برای پردازش اطلاعات. Tachyonity اینجاست.",
          },
        },
        {
          title: { en: "Innovative architectures", fa: "معماری‌های نوآورانه" },
          body: {
            en: "Rethinking how software is structured before it is built.",
            fa: "بازاندیشی در ساختار نرم‌افزار پیش از ساختن آن.",
          },
        },
        {
          title: { en: "Interactive worlds", fa: "دنیاهای تعاملی" },
          body: {
            en: "Game and simulation experiments from blxnkl1 games.",
            fa: "آزمایش‌های بازی و شبیه‌سازی از blxnkl1 games.",
          },
        },
        {
          title: { en: "Security and privacy", fa: "امنیت و حریم خصوصی" },
          body: {
            en: "Technologies that protect digital environments, from blxnkl1 sec.",
            fa: "فناوری‌هایی که از محیط‌های دیجیتال محافظت می‌کنند، از blxnkl1 sec.",
          },
        },
      ],
    },
    about: {
      title: { en: "About blxnkl1", fa: "دربارهٔ blxnkl1" },
      statement: {
        en: "blxnkl1 is not a software agency. It is a product-driven technology group that develops and evolves its own ideas, products and technologies.",
        fa: "blxnkl1 یک آژانس نرم‌افزاری نیست. گروهی محصول‌محور است که ایده‌ها، محصولات و فناوری‌های خودش را توسعه می‌دهد و تکامل می‌بخشد.",
      },
      missionTitle: { en: "Mission", fa: "مأموریت" },
      mission: {
        en: "To create original technology, explore unexplored possibilities, and build products that move beyond conventional boundaries.",
        fa: "ساختن فناوری اصیل، کاوش امکان‌های نادیده و ساخت محصولاتی که از مرزهای متعارف فراتر می‌روند.",
      },
      directionTitle: { en: "Direction", fa: "مسیر" },
      direction: {
        en: "An evolving technology ecosystem rather than a conventional company: independent, experimental, minimal and purposeful.",
        fa: "یک زیست‌بوم فناوری در حال تکامل، نه یک شرکت متعارف: مستقل، آزمایشی، کمینه و هدفمند.",
      },
    },
    updates: {
      title: { en: "Updates", fa: "به‌روزرسانی‌ها" },
      items: [
        {
          id: "infinite-toolbox-milestone",
          kind: "milestone",
          label: { en: "Milestone", fa: "نقطهٔ عطف" },
          text: {
            en: "Infinite Toolbox passes 1,000 downloads.",
            fa: "Infinite Toolbox از مرز ۱٬۰۰۰ دانلود گذشت.",
          },
        },
        {
          id: "fukan-next",
          kind: "next",
          label: { en: "Coming next", fa: "در راه" },
          text: { en: "Fukan - coming soon", fa: "Fukan - به‌زودی" },
        },
        {
          id: "damyar-next",
          kind: "next",
          label: { en: "Coming next", fa: "در راه" },
          text: { en: "Damyar - coming soon", fa: "Damyar - به‌زودی" },
        },
      ],
    },
    finale: {
      title: { en: "Start from blank. Build what comes next.", fa: "از خالی شروع کن. آنچه بعد می‌آید را بساز." },
      copyright: { en: "© 2026 blxnkl1", fa: "© 2026 blxnkl1" },
    },
    menu: {
      footer: {
        en: "Start from blank. Build what comes next.",
        fa: "از خالی شروع کن. آنچه بعد می‌آید را بساز.",
      },
    },
    ui: {
      menuOpen: { en: "Menu", fa: "منو" },
      menuClose: { en: "Close", fa: "بستن" },
      menuLabel: { en: "Sections", fa: "بخش‌ها" },
      chaptersLabel: { en: "Chapters", fa: "فصل‌ها" },
      reduceMotion: { en: "Reduce motion", fa: "کاهش حرکت" },
      reduceMotionOn: { en: "Reduce motion on", fa: "کاهش حرکت روشن است" },
      reduceMotionOff: { en: "Reduce motion off", fa: "کاهش حرکت خاموش است" },
      loading: { en: "Loading", fa: "در حال بارگذاری" },
      loadingLabel: { en: "Initializing", fa: "در حال آماده‌سازی" },
      skip: { en: "Skip to content", fa: "رفتن به محتوا" },
      themeLight: { en: "Switch to light theme", fa: "تغییر به حالت روشن" },
      themeDark: { en: "Switch to dark theme", fa: "تغییر به حالت تاریک" },
      language: { en: "Switch language", fa: "تغییر زبان" },
      sceneNotice: {
        en: "The 3D scene could not start. The content below still works.",
        fa: "صحنهٔ سه‌بعدی آغاز نشد. محتوای پایین همچنان در دسترس است.",
      },
    },
  },
};

export function getNarrativeContent(locale: Locale): NarrativeContent {
  return narrativeContent[locale];
}
