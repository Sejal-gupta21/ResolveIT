# ResolveIT Frontend Performance

## Baseline

- JavaScript: 976.48 KB
- JavaScript gzip: 286.32 KB
- Bundle warning: initial JavaScript chunk exceeded 500 KB

## Optimized Build

- Core JavaScript: 375.65 KB
- Core JavaScript gzip: 121.17 KB
- Largest chart chunk: 347.54 KB
- Chart chunk gzip: 97.72 KB
- CSS: 26.61 KB
- CSS gzip: 5.85 KB

The core JavaScript reduction was approximately 61.5 percent, and gzip
reduction was approximately 57.7 percent.

## Implemented Optimizations

- Route-level React lazy loading.
- Suspense loading fallback for page chunks.
- Separate lazy chart bundles.
- Server-derived dashboard counts instead of downloading 100 or more tickets.
- Agent status and priority distributions calculated through MongoDB aggregation.
- Customer dashboard totals calculated through the customer analytics API.
- Memoized reusable ticket table.
- RTK Query 60-second unused-data retention.
- Cookie credentials limited to one configured API base URL.
- Recent-ticket pages use server pagination and a limit of five where possible.

## Avoided Optimizations

- Virtualization was not introduced for tables with modest server-paged sizes.
- Charts remain maintainable, responsive components rather than canvas-specific
  replacements.
- No presentation behavior was removed to achieve marginal bundle reductions.
