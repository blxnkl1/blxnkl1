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
  /** Dark-theme accent: the division's logo colour for divisions, the
   * approved brand-palette accent for project cards. */
  color: string;
  /** Card shader pattern index. */
  pattern: number;
  /** Baked graphic identifier; `grid` draws the Infinite Toolbox tile motif. */
  mark?: "F" | "D" | "T" | "grid";
  /** Official division logo rendered as the card's central identifier. */
  logo?: string;
  /** Division palette derived from the official logo artwork. */
  palette?: DivisionPaletteId;
}

/**
 * A project shown in the Research section: name, a single-sentence description,
 * then the owning division as subtle metadata.
 */
export interface ResearchProject {
  /** Project name — never translated. */
  name: string;
  /** One concise sentence; no marketing copy, dates or status claims. */
  description: Localized;
  /** Owning division, shown as secondary metadata. */
  division: Localized;
}

/**
 * A Milestones row: project name on the left, its achievement or status on the
 * right. Completed rows keep a subtle accent on the right-hand text only.
 */
export interface MilestoneItem {
  id: string;
  /** Project name — never translated. */
  name: string;
  /** Achievement for a completed project, or its queued status. */
  detail: Localized;
  state: "done" | "next";
}

export interface NarrativeContent {
  chapters: NarrativeChapter[];
  intro: {
    /** Text before the bracket word; a "\n" starts a new headline line. */
    titleBefore: Localized;
    titleWord: Localized;
    titleAfter: Localized;
    description: Localized;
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
    items: ResearchProject[];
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
    items: MilestoneItem[];
  };
  finale: {
    title: Localized;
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
    /** Section 08's closing cue, immediately before the footer. */
    continueCue: Localized;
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

/**
 * Division card palettes, sampled from the official logo artwork in
 * `public/brand/`: the dominant mark colour (primary), its deeper shadow
 * (secondary), a dark canvas tint, a pale canvas tint for light theme, and a
 * border/edge-light colour. The 3D card no longer assumes the brand mint
 * surrounds every division mark.
 */
export type DivisionPaletteId = "apps" | "labs" | "games" | "sec";

export interface DivisionPalette {
  /** Dominant colour of the division mark. */
  primary: string;
  /** Darkened primary for labels on the pale light-theme card. */
  primaryLight: string;
  /** Deeper supporting colour for interior depth. */
  secondary: string;
  /** Dark-theme card canvas tint. */
  tint: string;
  /** Light-theme card canvas tint. */
  tintLight: string;
  /** Border and edge-light colour. */
  edge: string;
}

export const DIVISION_PALETTES: Record<DivisionPaletteId, DivisionPalette> = {
  apps: {
    primary: "#F04A78",
    primaryLight: "#B81D4B",
    secondary: "#9E1B40",
    tint: "#3A1624",
    tintLight: "#FBE9EF",
    edge: "#FF8EAD",
  },
  labs: {
    primary: "#A8B5F5",
    primaryLight: "#3A55C7",
    secondary: "#2742AF",
    tint: "#18244A",
    tintLight: "#EAEFFD",
    edge: "#C9D3FF",
  },
  games: {
    primary: "#E2A5F2",
    primaryLight: "#8A3FC2",
    secondary: "#5E2499",
    tint: "#2C1540",
    tintLight: "#F5EAFB",
    edge: "#F0C4FA",
  },
  sec: {
    primary: "#F1A171",
    primaryLight: "#B35F26",
    secondary: "#A85724",
    tint: "#3A1F0E",
    tintLight: "#FBEFE4",
    edge: "#F8C7A4",
  },
};

const chapters: NarrativeChapter[] = [
  { id: "intro", name: { en: "Introduction", fa: "مقدمه" } },
  { id: "philosophy", name: { en: "Philosophy", fa: "فلسفه" } },
  { id: "divisions", name: { en: "Divisions", fa: "بخش‌ها" } },
  { id: "projects", name: { en: "Featured Projects", fa: "پروژه‌های شاخص" } },
  { id: "research", name: { en: "Research", fa: "پژوهش" } },
  { id: "about", name: { en: "About", fa: "درباره" } },
  { id: "updates", name: { en: "Milestones", fa: "دستاوردها" } },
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
    color: DIVISION_PALETTES.apps.primary,
    pattern: 0,
    logo: "/brand/blxnkl1-apps.webp",
    palette: "apps",
  },
  {
    id: "labs",
    name: "blxnkl1 labs",
    tag: { en: "Research and development", fa: "پژوهش و توسعه" },
    description: {
      en: "Experimental technologies, advanced computing, AI and research-driven projects.",
      fa: "فناوری‌های آزمایشی، محاسبات پیشرفته، هوش مصنوعی و پروژه‌های پژوهش‌محور.",
    },
    color: DIVISION_PALETTES.labs.primary,
    pattern: 1,
    logo: "/brand/blxnkl1-labs.webp",
    palette: "labs",
  },
  {
    id: "games",
    name: "blxnkl1 games",
    tag: { en: "Game development", fa: "توسعهٔ بازی" },
    description: {
      en: "Original games, interactive worlds and experimental gameplay concepts.",
      fa: "بازی‌های نوآورانه، دنیاهای تعاملی و مفاهیم گیم‌پلی آزمایشی.",
    },
    color: DIVISION_PALETTES.games.primary,
    pattern: 2,
    logo: "/brand/blxnkl1-games.webp",
    palette: "games",
  },
  {
    id: "sec",
    name: "blxnkl1 sec",
    tag: { en: "Information security", fa: "امنیت اطلاعات" },
    description: {
      en: "Cybersecurity, security research, privacy and secure systems.",
      fa: "امنیت سایبری، پژوهش امنیتی، حریم خصوصی و سیستم‌های امن.",
    },
    color: DIVISION_PALETTES.sec.primary,
    pattern: 3,
    logo: "/brand/blxnkl1-sec.webp",
    palette: "sec",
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

/**
 * Research projects, in the owner-supplied order. Official project names and
 * division assignments are fixed; descriptions are the approved one-liners and
 * only the copy below them is localised.
 */
const researchProjects: ResearchProject[] = [
  {
    name: "MCCI",
    description: {
      en: "An AI model research project exploring the development of intelligent models and AI capabilities.",
      fa: "پروژه‌ای پژوهشی در حوزهٔ مدل‌های هوش مصنوعی که توسعهٔ مدل‌های هوشمند و توانمندی‌های هوش مصنوعی را بررسی می‌کند.",
    },
    division: { en: "blxnkl1 labs", fa: "آزمایشگاه‌های blxnkl1" },
  },
  {
    name: "Tachyon",
    description: {
      en: "A research initiative focused on a lightweight, high-performance browser engine with a strong emphasis on memory efficiency, startup speed, and security.",
      fa: "طرحی پژوهشی در زمینهٔ یک موتور مرورگر سبک و پربازده، با تمرکز جدی بر بهره‌وری حافظه، سرعت راه‌اندازی و امنیت.",
    },
    division: { en: "blxnkl1 labs", fa: "آزمایشگاه‌های blxnkl1" },
  },
  {
    name: "Fukan",
    description: {
      en: "A local-first project intelligence platform that brings project context, knowledge, and workflows together.",
      fa: "پلتفرمی برای هوشمندی پروژه با رویکرد محلی‌محور که زمینه، دانش و گردش‌کارهای پروژه را کنار هم جمع می‌کند.",
    },
    division: { en: "blxnkl1 apps", fa: "اپلیکیشن‌های blxnkl1" },
  },
  {
    name: "A Law of Surprise",
    description: {
      en: "A solo, story-driven 2D open-world RPG combining exploration, real-time combat, and challenging Soulslike gameplay.",
      fa: "یک نقش‌آفرینی دوبعدی با دنیای باز و روایت داستانی، ساخته‌شده به‌صورت انفرادی، که کاوش، نبرد بی‌درنگ و چالش‌های سبک سولزلایک را در هم می‌آمیزد.",
    },
    division: { en: "blxnkl1 games", fa: "بازی‌های blxnkl1" },
  },
];

const milestoneItems: MilestoneItem[] = [
  {
    id: "infinite-toolbox-milestone",
    name: "Infinite Toolbox",
    detail: { en: "Passes 1000 downloads", fa: "از مرز ۱۰۰۰ دانلود گذشت" },
    state: "done",
  },
  {
    id: "fukan-next",
    name: "Fukan",
    detail: { en: "Coming soon", fa: "به‌زودی" },
    state: "next",
  },
  {
    id: "damyar-next",
    name: "Damyar",
    detail: { en: "Coming soon", fa: "به‌زودی" },
    state: "next",
  },
];

export const narrativeContent: Record<Locale, NarrativeContent> = {
  en: {
    chapters,
    intro: {
      titleBefore: { en: "Start from", fa: "شروع همه‌چیز\nاز" },
      titleWord: { en: "blank", fa: "خالی" },
      titleAfter: { en: "", fa: "" },
      description: {
        en: "blxnkl1, Blank the First, is an independent technology group building original apps, research, games and security technology.",
        fa: "blxnkl1، بلنک، گروه فناوری مستقلی است که اپلیکیشن، پژوهش، بازی و فناوری امنیتی اصیل می‌سازد.",
      },
    },
    philosophy: {
      principles: [
        {
          title: { en: "Create", fa: "خلق" },
          body: {
            en: "Turn ideas into meaningful products and experiences.",
            fa: "ایده‌ها را به محصول و تجربه‌ای معنادار تبدیل می‌کنیم.",
          },
        },
        {
          title: { en: "Explore", fa: "کاوش" },
          body: {
            en: "Research new technologies and challenge conventional approaches.",
            fa: "فناوری‌های تازه را پژوهش می‌کنیم و رویکردهای متعارف را به چالش می‌کشیم.",
          },
        },
        {
          title: { en: "Experiment", fa: "آزمایش" },
          body: {
            en: "Test unconventional ideas and explore what is possible.",
            fa: "ایده‌های نامتعارف را آزمایش می‌کنیم و مرزهای ممکن را کشف می‌کنیم.",
          },
        },
        {
          title: { en: "Evolve", fa: "تحول" },
          body: {
            en: "Continuously improve, learn, and move beyond existing limitations.",
            fa: "پیوسته بهتر می‌شویم، می‌آموزیم و از محدودیت‌های موجود فراتر می‌رویم.",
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
      items: researchProjects,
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
      title: { en: "Milestones", fa: "دستاوردها" },
      items: milestoneItems,
    },
    finale: {
      title: { en: "Start from blank. Build what comes next.", fa: "از خالی شروع کن. آنچه بعد می‌آید را بساز." },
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
      continueCue: { en: "It's not over yet", fa: "هنوز تمام نشده است" },
    },
  },
  fa: {
    chapters,
    intro: {
      titleBefore: { en: "Start from", fa: "شروع همه‌چیز\nاز" },
      titleWord: { en: "blank", fa: "خالی" },
      titleAfter: { en: "", fa: "" },
      description: {
        en: "blxnkl1, Blank the First, is an independent technology group building original apps, research, games and security technology.",
        fa: "blxnkl1، بلنک، گروه فناوری مستقلی است که اپلیکیشن، پژوهش، بازی و فناوری امنیتی اصیل می‌سازد.",
      },
    },
    philosophy: {
      principles: [
        {
          title: { en: "Create", fa: "خلق" },
          body: {
            en: "Turn ideas into meaningful products and experiences.",
            fa: "ایده‌ها را به محصول و تجربه‌ای معنادار تبدیل می‌کنیم.",
          },
        },
        {
          title: { en: "Explore", fa: "کاوش" },
          body: {
            en: "Research new technologies and challenge conventional approaches.",
            fa: "فناوری‌های تازه را پژوهش می‌کنیم و رویکردهای متعارف را به چالش می‌کشیم.",
          },
        },
        {
          title: { en: "Experiment", fa: "آزمایش" },
          body: {
            en: "Test unconventional ideas and explore what is possible.",
            fa: "ایده‌های نامتعارف را آزمایش می‌کنیم و مرزهای ممکن را کشف می‌کنیم.",
          },
        },
        {
          title: { en: "Evolve", fa: "تحول" },
          body: {
            en: "Continuously improve, learn, and move beyond existing limitations.",
            fa: "پیوسته بهتر می‌شویم، می‌آموزیم و از محدودیت‌های موجود فراتر می‌رویم.",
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
      items: researchProjects,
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
      title: { en: "Milestones", fa: "دستاوردها" },
      items: milestoneItems,
    },
    finale: {
      title: { en: "Start from blank. Build what comes next.", fa: "از خالی شروع کن. آنچه بعد می‌آید را بساز." },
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
      continueCue: { en: "It's not over yet", fa: "هنوز تمام نشده است" },
    },
  },
};

export function getNarrativeContent(locale: Locale): NarrativeContent {
  return narrativeContent[locale];
}
