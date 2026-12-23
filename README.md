# Second Church of the Kykeon

Static site for [kykeon.church](https://kykeon.church), built with [Hugo](https://gohugo.io) and hosted on Cloudflare Pages. Signups are stored in Cloudflare D1 via Pages Functions.

## Development

```
npm run dev
```

The signup form needs Cloudflare Functions and doesn't work locally.

## Deployment

Connect the repository to Cloudflare Pages with build command `npm run build` (typechecks, then runs `hugo --minify`) and output directory `public`. Bind a D1 database as `DB` and run `migrations/0001_init.sql` in it.

Create a Cloudflare Turnstile widget for kykeon.church. Put its site key in `hugo.toml` (`turnstileSiteKey`) and add its secret key as the Pages secret `TURNSTILE_SECRET`.

## Testimonials

Each trip report is a JSON file in `data/trials/`, named `<participant>-<occasion>.json` (for example `1-1.json`). A report is identified by its `participant` id and `occasion` number (1 for a participant's first trial, 2 for the next), which also form its permalink (`/#trial=1/1`). Set `"draft": true` to leave a report out of the table while keeping it reachable by its link (drafts are still in the page source, so don't put anything private in them). The other fields are `name`, `age`, `sex_assigned_at_birth`, `weight_lb`, `dose`, and `body`. Hugo embeds the files in the home page, so adding or curating a report is a commit.

## Daily Report

`scripts/cron-member-report.sh` runs `scripts/member-report.ts`, which prints a change in the number of members, and prints nothing otherwise, so cron mails only when there is news. Output is also appended to `~/.local/state/kykeon/member-report.log`. Pass `--force` to print the current count regardless. It queries D1 through the Cloudflare REST API with credentials from `~/.config/kykeon/d1-credentials`, which must export `D1_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `D1_KYKEON_ID`. Add it with `crontab -e`:

```
0 8 * * * /home/joshua/kykeon/scripts/cron-member-report.sh
```

## Art References

https://medium.com/@noopurshalini/ancient-decorative-motifs-of-greek-architecture-2df386b8eb74

## Copyright

© 2026 Joshua N. Pritikin. All rights reserved.

It is my intention to gift this work, including its copyright, to Matt Stahl.
