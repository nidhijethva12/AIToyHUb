# Sample content for local testing

This folder holds the sample posts, reviews, authors and photos from the design demo,
so the site has something to show while it is being built.

**The sample text is placeholder copy.** It mentions real brands and made-up test
results, so it must never go into the live (`production`) dataset. It goes into a
separate `development` dataset instead.

## Load it (one time)

1. Log the Sanity command-line tool in to your account:
   `npx sanity login`
2. Create the development dataset (public, like production):
   `npx sanity datasets create development --visibility public`
3. Import the sample content and photos:
   `npm run seed:import`
4. Point your local site at it: in `.env.local`, set
   `NEXT_PUBLIC_SANITY_DATASET=development`, then restart `npm run dev`.

Run step 3 again at any time to reset the sample content. Set the dataset back to
`production` in `.env.local` when you want to work with the client's real content.

Sanity's free plan allows two datasets, so `production` plus `development` fits.

## What is in it

- 3 authors, 3 categories (News, Safety, Guides), site settings
- 17 blog posts with key takeaways, FAQs and a parent tip
- 9 toy reviews with scores, pros and cons, and specs
- 5 best-picks lists and 3 comparisons
- 1 post scheduled three days after the import, to test scheduling

`sample-data.js` is the demo's content; `build-seed.mjs` turns it into
`seed.ndjson` (generated, not committed).
