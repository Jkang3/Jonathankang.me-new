type Picture = { src: string; alt: string; width: number; height: number; caption?: string };
type Link = { label: string; href: string };

export type Highlight = {
  slug: string;
  title: string;
  subtitle: string;
  /** A picture, or the redrawn Trends screens. */
  cover: Picture | 'trends';
  summary: string;
  background: string;
  contributions: string[];
  facts: { label: string; value: string }[];
  results?: { value: string; label: string }[];
  gallery?: Picture[];
  links?: Link[];
  /** Where the pictures come from. */
  credit: string;
};

const META_CREDIT = 'Images: Meta. They show the whole feature, which was a team effort.';

const NEWSROOM = 'https://about.fb.com/news/2025/10/introducing-threads-communities-find-your-people/';

export const highlights: Highlight[] = [
  {
    slug: 'threads-communities',
    title: 'Threads Communities',
    subtitle: 'Meta, Threads for iOS',
    cover: {
      src: '/highlights/communities.jpg',
      alt: 'Threads screens showing NBA Threads and Book Threads, with community tags on posts and profiles',
      width: 1440,
      height: 1080,
    },
    summary: 'I built core iOS features for the launch of Communities, including the badges and icons that mark them across the app.',
    background:
      'Communities are public spaces on Threads for talking about one topic, like basketball, TV or books. When you join one, it shows on your profile and gets a spot in your feeds. Meta launched them in October 2025 with more than 100 topics, when Threads had over 400 million monthly users.',
    contributions: [
      'Shipped core frontend features for Communities in Swift.',
      'Implemented the community badges and icons across the major surfaces of the app.',
    ],
    facts: [
      { label: 'Role', value: 'Software Engineer, iOS' },
      { label: 'Built with', value: 'Swift' },
      { label: 'Launched', value: 'October 2025' },
    ],
    gallery: [
      {
        src: '/highlights/communities-search.jpg',
        alt: 'Searching for “nba” on Threads, with the NBA Threads community at the top of the results',
        width: 1400,
        height: 1214,
        caption: 'Communities come up in search',
      },
      {
        src: '/highlights/communities-like.jpg',
        alt: 'A post in NBA Threads with a basketball in place of the heart',
        width: 1400,
        height: 1214,
        caption: 'Each one has its own Like, such as a basketball for NBA Threads',
      },
    ],
    links: [
      { label: 'Meta’s announcement', href: NEWSROOM },
      {
        label: 'TechCrunch on the launch',
        href: 'https://techcrunch.com/2025/10/02/threads-takes-on-x-with-new-communities-feature/',
      },
    ],
    credit: META_CREDIT,
  },
  {
    slug: 'community-champions',
    title: 'Community Champions',
    subtitle: 'Meta, Threads for iOS',
    cover: {
      src: '/highlights/champions.jpg',
      alt: 'A post in Film Threads with a Community champion label under the author’s name',
      width: 680,
      height: 510,
    },
    summary: 'I built and launched the program that recognizes the people who keep a Threads community going.',
    background:
      'Champions are members who post often in a community, are widely followed there and keep the replies moving. They get a badge that shows it. Meta announced the first test in December 2025, then gave the status to more people in June 2026.',
    contributions: [
      'Built and launched the Community Champion program.',
      'Supported recognition for 165 creators across 27 communities.',
    ],
    facts: [
      { label: 'Role', value: 'Software Engineer, iOS' },
      { label: 'Built with', value: 'Swift' },
      { label: 'Announced', value: 'December 2025' },
    ],
    results: [
      { value: '+15%', label: 'community-tagged posts' },
      { value: '+5.3%', label: 'daily active users' },
    ],
    links: [
      { label: 'Meta’s announcement', href: NEWSROOM },
      {
        label: 'TechCrunch on the badges',
        href: 'https://techcrunch.com/2025/12/15/threads-adds-new-communities-tests-badges-for-highly-engaged-members/',
      },
    ],
    credit: META_CREDIT,
  },
  {
    slug: 'trends-redesign',
    title: 'Trends Redesign',
    subtitle: 'Meta, Threads for iOS',
    cover: 'trends',
    summary: 'I implemented the redesign of trending topics in Threads search, which got more people tapping into them.',
    background:
      'Trending now sits at the top of search on Threads. The old version was a long list under a quiet grey title. The new one highlights the title, shows five trends with a Show more button, and fits each trend into a shorter row, which leaves room for follow suggestions below.',
    contributions: [
      'Implemented the Threads Trends UI redesign on iOS.',
      'Set it up for multi-variant experiments, so different versions could be tested against each other.',
    ],
    facts: [
      { label: 'Role', value: 'Software Engineer, iOS' },
      { label: 'Tested with', value: 'Multi-variant experiments' },
    ],
    results: [{ value: '+8.8%', label: 'search trends click-through, at its highest' }],
    credit: 'Screens redrawn for this page with sample trends.',
  },
];
