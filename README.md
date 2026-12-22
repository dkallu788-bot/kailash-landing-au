# Kailash Mansarovar Yatra 2027 from Australia

This static Cloudflare Workers / Pages site uses the same design as the UK and Canada
pages: a hero callback and email form, route cards that open WhatsApp with a
route-specific message, and a trip planner that drafts a WhatsApp enquiry for a quote
in AUD. Edit `index.html` and `assets/` directly. No build step is required. Older
templates in `src/` and the itinerary PDFs in `pdf/` are not linked from the page.

Campaign links `?tour=tat`, `?tour=heli`, `?tour=jeep` and `?tour=lhasa` preselect
that route in the planner. GTM events use market `AU`, landing page `au_2027` and
enquiry references starting with `KTP-AU-`.

Deploy from this directory:

    npx wrangler deploy
    npx wrangler pages deploy <clean copy of the site files> --project-name kailash-landing-au --branch main
