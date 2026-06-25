# Titan Wash Website

Static marketing site for Titan Wash Exterior Revival.

## Files

- `index.html` - main SEO landing page
- `thank-you.html` - form submission destination for static hosting
- `styles.css` - responsive design, animations, and layout
- `script.js` - mobile menu, scroll reveals, counters, comparison slider, and quote form submission
- `api/contact.js` - Vercel Function that sends quote requests by email
- `robots.txt` and `sitemap.xml` - SEO support files
- `assets/` - logo and optimized website images

## Deployment Notes

The quote form posts to `/api/contact`, which sends lead details through Resend using Vercel environment variables:

```text
RESEND_API_KEY
CONTACT_FROM_EMAIL
CONTACT_TO_EMAIL
SITE_NAME
```

After the live domain is chosen, update `sitemap.xml` from `https://your-domain.com/` to the final URL. The page metadata avoids a hard-coded canonical domain until that is known.
