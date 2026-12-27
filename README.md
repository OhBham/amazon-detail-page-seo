# ListingLift — Amazon Detail Page SEO Optimizer

A browser-only tool for Amazon vendors that scores a detail page listing against Amazon's listing rules, surfaces trending keywords for the product's category, and rewrites the listing with Claude so products rank better in Amazon search and on Google.

## Live demo

Try it here: https://ohbham.github.io/amazon-detail-page-seo/

The demo runs entirely in your browser with sample data. Nothing is uploaded anywhere.

## Why I built this

I work as a Customer Success Manager at Amazon Vendor Services, managing 20 vendor accounts and an $850M+ portfolio. Detail page copy is what the vendors I work with get wrong most often, and it is also the cheapest thing to fix. I built ListingLift to score a listing against Amazon's rules and rewrite it with current trend keywords, so a vendor can see exactly what to change and why.

## Who it is for

Amazon vendors and sellers who write their own detail page copy and want a fast, repeatable way to check a listing and improve it with current search trends, without handing their catalog to a third-party service.

## How to run it

No build step, no server, no dependencies.

- **Locally:** open `index.html` in any modern browser.
- **GitHub Pages:** enable Pages on the repository (Settings → Pages → deploy from the `main` branch). The app is a static site.

All data stays in your browser. Your listing and your API key are saved only in localStorage on your own device.

## Screenshots

![ListingLift SEO score](screenshots/listinglift-score.png)

## Features

- **Listing input** — title, 5 bullet points, description, backend search terms, ASIN, brand, category (10 categories), and target keywords.
- **SEO score (0–100)** — a breakdown against real Amazon detail page rules:
  - Title under 200 characters, with the main keyword front-loaded
  - All 5 bullets filled, each a substantive 100–300 characters
  - Description present and 200+ characters
  - Backend search terms present and under 250 bytes
  - No banned or promotional phrasing ("best seller", "free shipping", "#1", "guaranteed", "lowest price", "sale", excessive caps, disallowed special characters)
  - Target keyword coverage across the listing
  - Brand name in the title
  - Every check shows pass / warn / fail with a one-line fix.
- **Trend keywords** — per-category seeded lists of trending search terms. Toggle any term to add it to your target keywords, or add your own. The seeded lists are **sample data**: verify terms against your own keyword tool before publishing. Real trend data comes from tools like Helium 10, Jungle Scout, or Amazon Brand Analytics.
- **Rewrite with Claude** — paste your own Anthropic API key (stored only in localStorage, sent only to `api.anthropic.com`) and Claude rewrites the title, 5 bullets, description, and backend terms under Amazon's rules and your selected keywords. If the API call fails, or you have no key, the **Copy Claude prompt** button builds a ready-to-paste prompt with the same rules and listing, so you can run the rewrite in Claude web or the Claude app.
- **Before / after** — side-by-side original vs optimized copy, with target keywords highlighted, plus the new SEO score for the optimized version.
- **Export** — copy the optimized listing as plain text, download it as `.txt`, or export a CSV row (ASIN, title, bullets, description, backend terms).
- **Sample product** — a stainless steel insulated water bottle (32 oz) is preloaded so the app demonstrates itself immediately. Use **Load sample** to restore it and **Clear** to start from a blank listing.

## How the Claude integration works

1. Open **Claude settings** and paste an Anthropic API key. It is saved in your browser's localStorage only.
2. Click **Rewrite with Claude**. The app calls the Claude Messages API directly from your browser (`https://api.anthropic.com/v1/messages`) with a system prompt that enforces Amazon's listing rules and your target keywords, and asks for a JSON reply with `title`, `bullets`, `description`, and `backendTerms`.
3. If anything goes wrong (bad key, rate limit, network error), the app says so in plain language and your listing is untouched. The copy-prompt fallback is always available.

Your key is never sent anywhere except `api.anthropic.com`. Remove it any time from Claude settings.

## Amazon rules — verify before publishing

The checks in this tool reflect Amazon's publicly documented detail page style guide (title length, bullet guidance, 250-byte backend search term limit, and prohibited promotional language). Amazon updates its style guide, so verify the rules against the current guide before publishing a rewritten listing.

## Sample data

All sample content (the water bottle listing and the trend keyword lists) is generic and invented. No Amazon internal data is used anywhere in this project.

## Built with AI assistance

This project was built with AI assistance (Muse) as a portfolio project.

## License

MIT — see `LICENSE`.
