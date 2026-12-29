# Loftwatt

A static content site for renters: heating, cooling and electric bills. No framework and no packages to install. You need Node 20 or newer.

    npm run build     # writes the finished site to dist/
    npm run slots     # same, with the ad positions outlined (for checking only)
    npm run launch    # same as build, but stops if a launch setting is missing

Upload everything inside `dist/` to any static host, such as Cloudflare Pages, Netlify or GitHub Pages.

## Vercel

`vercel.json` holds all the settings. Every push to `main` updates the site. It also sends `loftwatt.com` and `loft-watt.vercel.app` to `https://www.loftwatt.com`, so search engines see one address. In the Vercel project, keep `www.loftwatt.com` as the main domain. If you ever make the version without www the main one, change `url` in `site.config.json` and the redirects in `vercel.json` first, or the two will loop.

## Where things are

| Path | What it holds |
| --- | --- |
| `site.config.json` | Name, address, editorial email, sister site (TenantClaim), ad settings |
| `src/guides/<topic>/*.md` | The guides, one file each. The file name is the page address |
| `src/articles.mjs`, `src/guides/more/` | The six illustrated guides and their extra sections |
| `src/sources.mjs` | Every source, with a short key that guides refer to |
| `src/photos.json`, `src/photos/` | Images, and the description of each one for screen readers |
| `src/site.mjs` | Topics, and what appears on the home page |
| `src/data.mjs` | Electricity prices by state. Update these when new EIA figures come out |
| `src/policies.mjs` | About, Contact, Privacy, Terms, Editorial policy |
| `src/art.mjs`, `src/brand/` | Icons and logo files |
| `src/styles.css`, `src/app.js` | Design, menu, calculator and checklist |

## Adding a guide

Copy a file in `src/guides/`, change the text and run `npm run build`. The build stops if a link, source or token is wrong. `{rate}` prints the current electricity price, and `{run 1500 8}` prints what 1,500 watts costs for 8 hours, so costs update by themselves when the prices do.

## Going live

1. Check `url` and the three email addresses in `site.config.json`. The editorial one appears in the corrections section and on the Contact page, the support one on the Contact page, and the privacy one in the privacy policy.
2. Run `npm run launch`. It stops if any are missing. It also creates `sitemap.xml` and the canonical addresses.
3. Upload everything in `dist/`, then add the site to Google Search Console and submit `sitemap.xml`.
4. To hold a guide back, move its file out of `src/guides/` and rebuild. The build names any link that still points to it.

## Google Tag Manager

`tagManagerId` in `site.config.json` adds the container to every page. Blank removes it, along with its section in the privacy policy. Analytics and advertising storage is off by default for visitors in the EEA, UK and Switzerland. It stays off until a consent message updates it, so turn on your ad network's consent message before ads go live.

## Telling Bing about changes

`npm run indexnow` sends every address in the live sitemap to IndexNow, which passes them to Bing and other search engines that take part. Run it after a deployment that adds or changes guides, not after every small edit. To send only some pages, name them: `npm run indexnow -- bills.html contact.html`.

## Turning ads on

Every guide has four ad containers: after the first section, halfway down, at the end, and in the sidebar on large screens. Until ads are on, they are empty and hidden and contain no ad code. **Never paste ad code into a hidden container.** Google advises against it and RevBid bans it. The settings below add the code and show the container together.

**RevBid or another network**

1. Set `adPartner` to its name, such as `RevBid`. The privacy policy switches to its advertising version.
2. If they ask for a script in the page head, paste it into `adHead`.
3. Save the ads.txt lines they give you as `src/ads.txt`.
4. After approval, paste the four ad tags into `adCode`, set `adsEnabled` to `true`, build and upload.

**Google AdSense**

1. Set `adsenseClient` to your `ca-pub-...` id and leave `adsEnabled` as `false`. This adds the AdSense code to every page, creates `ads.txt` and updates the privacy policy. Turn Auto ads off, then request review.
2. After approval, create four ad units, paste their ids into `adSlots`, set `adsEnabled` to `true`, build and upload.

With either one, turn on a consent message for visitors in the UK, the European Economic Area and Switzerland before ads go live. The privacy policy says visitors there are asked.

In JSON, write a double quote inside an ad tag as `\"` and keep each tag on one line.

## Images

Every guide, topic and banner has its own generated image. Each needs `src/photos/<guide>.jpg` (1200 x 800), `src/photos/<guide>-s.webp` (600 x 400) and a line in `src/photos.json`. The build stops if one is missing. The editorial policy tells readers the images are AI-generated, so keep that line unless you replace them with real photos.
