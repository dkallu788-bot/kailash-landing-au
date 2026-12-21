# Kailash Mansarovar Yatra 2027 from Australia

This static Cloudflare Workers site uses the family Yatra design. Edit `index.html`
and `assets/` directly. The older country generator skips this page. The previous
templates in `src/` are excluded from deployment.

Keep USD prices in the route cards, structured data and `assets/trip.js` in sync.
The planner rounds A$ estimates to the nearest A$10 using `audPerUsd`. Update the
rate and static estimates in `index.html` together. All dates are provisional.

Campaign links support `?tour=tat`, `?tour=heli`, `?tour=jeep` and `?tour=lhasa`.
GTM events use market `AU`, landing page `au_2027` and enquiry references
starting with `KTP-AU-`.

Deploy from this directory with `npx wrangler deploy`.
