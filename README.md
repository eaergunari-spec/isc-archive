# ISC Archive

Official archive, edition hub and participation platform for the International Song Contest.

Current edition: **ISC 157 — THE SEASON OF SONG** · December 2026.

- Homepage: `/`
- Permanent edition hub: `/editions/157/`
- Official ISC 157 entry desk: `/submit.html`
- Submission deadline: **13 December 2026, 23:00 Europe/Istanbul (20:00 UTC)**; the authoritative window is stored in Supabase.
- Accepted links: YouTube, YouTube Music and Spotify track.
- One active entry per delegation. Permanent delegation codes and remembered browser sessions carry forward.
- ISC 156 results: `/editions/156/`, `/results.html?revealed=1` and `/results-reveal.html`.
- Voting for ISC 157 remains closed until the line-up and scoring scheme are finalized.
- Permanent edition archive: `/archive.html`.

Entry submissions and submission windows are edition-scoped. The homepage and edition hub read the ISC 157 window from the public submission context; the entry desk explicitly targets edition 157 for all RPCs. Do not copy previous editions' submissions or ballots.

### ISC 157 participation and scoring
- Seven confirmed delegations; Verde Verano is **not_participating** for edition 157 only. Permanent membership and codes are unchanged.
- Submissions closed; seven submissions preserved. The official entries and running order must be finalized before voting opens.
- Database scheme: 12–10–8–6–4–2, no self-vote, six distinct slots, 42 points per ballot; 294 points if all seven vote.
- Edition-scoped participation is stored in public.edition_participation (RLS enabled; no direct public access). Submission RPCs enforce exclusions; official voting requires entries of the current edition.

- ISC 157 voting room: `/vote.html`; results and reveal: `/editions/157/results.html` and `/editions/157/results-reveal.html`. These use current-edition server data and reject another edition or unrevealed ballots. Legacy ISC 156 root result and replay URLs remain archived. On archiving 157, create its immutable final snapshot as for 156.
- Official entry writes reject any country with edition status not_participating or withdrawn.

### ISC 157 line-up launch — 15 December
Official entries are published in running order (GD, UK, SUPERLAND, RLP, CABURYA, KIRMIZI, STJOHN). Voting opens with no closing time specified; set it in the control room when announced. Playlist links are supplied by the organizer; individual entry links remain available.
