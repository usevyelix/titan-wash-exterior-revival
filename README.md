# Titan Wash Website

Static marketing site for Titan Wash Exterior Revival.

## Files

- `index.html` - main SEO landing page
- `thank-you.html` - form submission destination for static hosting
- `styles.css` - responsive design, animations, and layout
- `script.js` - mobile menu, scroll reveals, counters, comparison slider, and local form preview
- `robots.txt` and `sitemap.xml` - SEO support files
- `assets/` - logo and optimized website images

## Deployment Notes

The quote form is set up with Netlify form attributes:

```html
data-netlify="true"
```

When deployed to Netlify, submissions can be captured in the Netlify Forms dashboard. After the live domain is chosen, update `sitemap.xml` from `https://your-domain.com/` to the final URL. The page metadata avoids a hard-coded canonical domain until that is known.
