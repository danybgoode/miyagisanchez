# Agent index — despachobonsai.com (Astro, Cloudflare Workers)

- **Ship:** merging to `master` deploys (`.github/workflows/deploy.yml`).
- **Two languages:** every page has a twin. The map, the header and the footer are `src/data/site.ts`; English copy is in
  `src/data/offer.ts` and `work.ts`, Spanish in `offer.es.ts` and `work.es.ts`. Change both languages together.
- **Voice and page structure:** `docs/voice.md`, `docs/landing-page-architecture.md`.
- **Campaigns (paid or organic):** before launching, scheduling or reporting on one, read the checklist in the owner's
  private `~/dobby/tally/retros/2026-12-02-campaigns-and-tracking.md`, and add what you learn there. Organic posts go
  through `~/dobby/feeder`; goals and results live in tally. `campaign/` is local only (git-ignored).
- **Artifacts (Golden Frijoles rule #7):** anything you make for a person to look at (plans, boards, mockups, decks,
  ad creatives, brand pieces, research write-ups) goes to the private artifacts hub `~/dobby/artifacts/despachobonsai/`
  as `<YYYY-MM-DD-slug>/` with an `artifact.json` card, pushed to its `main`. Read its `README.md` first. Never into
  `campaign/`, `gtm/`, `reports/` or `research_notes/` here. Tally's Library shows it on the phone.
