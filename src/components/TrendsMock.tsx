const trends = [
  { name: 'Season opener', text: 'brings fans back to the arena.', posts: '3K', color: '#5b7a99' },
  { name: 'Film cameras', text: 'are having another moment with new photographers.', posts: '22K', color: '#d9824b' },
  { name: 'Matcha', text: 'recipes take over the morning feed.', posts: '18K', color: '#7fa05a' },
  { name: 'Marathon training', text: 'tips from first-time runners.', posts: '25K', color: '#4aa3c7' },
  { name: 'Indie games', text: 'get surprise release dates all at once.', posts: '9K', color: '#7a63b8' },
  { name: 'Book clubs', text: 'swap their winter reading lists.', posts: '12K', color: '#b85c6b' },
];

type Version = 'before' | 'after';

/** The Threads search screen, redrawn with sample trends. Sized in container units, so it scales as one piece. */
export function TrendsPhone({ version }: { version: Version }) {
  const after = version === 'after';
  return (
    <div
      role="img"
      aria-label={
        after
          ? 'The new screen: a highlighted Trending now title, five compact trends, a Show more button and follow suggestions'
          : 'The old screen: a grey Trending now title above a long list of tall trends'
      }
      className="trends-phone"
      data-version={version}
    >
      <div className="trends-screen">
        <p className="trends-status">9:41</p>
        <p className="trends-heading">Search</p>
        <p className="trends-search">Search</p>
        <p className="trends-title">
          <span>Trending now</span>
        </p>
        <p className="trends-note">What people are saying, summarized by AI</p>
        {trends.slice(0, after ? 5 : 6).map(({ name, text, posts, color }) => (
          <div key={name} className="trends-cell">
            <p>
              <b>{name}</b> {text} <span className="trends-posts">{posts} posts</span>
            </p>
            <i style={{ background: color }} />
          </div>
        ))}
        {after && (
          <>
            <p className="trends-more">
              Show more
              <svg viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M1 1l4 4 4-4" />
              </svg>
            </p>
            <p className="trends-title trends-follow">Follow suggestions</p>
            <div className="trends-person">
              <i />
              <p>
                <b>trailnotes</b>
                <br />
                10K followers
              </p>
              <span>Follow</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function TrendsCover() {
  return (
    <div className="trends-cover" aria-hidden="true">
      <TrendsPhone version="before" />
      <TrendsPhone version="after" />
    </div>
  );
}

export function TrendsComparison() {
  return (
    <div className="trends-comparison">
      {(['before', 'after'] as const).map((version) => (
        <figure key={version}>
          <TrendsPhone version={version} />
          <figcaption>{version === 'before' ? 'Before' : 'After'}</figcaption>
        </figure>
      ))}
    </div>
  );
}
