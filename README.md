# Personal Website

A simple personal website hosted on AWS with links to professional profiles, resume, and a contact form with spam protection.

Live at: [yourdomain.com](https://yourdomain.com)

## What This Is

This is my personal website that acts as a central hub for my professional presence. Instead of building out a full portfolio site (which felt overengineered), I went with a streamlined approach - just a single page with links to LinkedIn, GitHub, my resume, and a contact form.

## How It's Built

### Frontend
- Static HTML/CSS/JavaScript - no frameworks, just vanilla JS
- Hosted on S3 with CloudFront for CDN
- Custom domain through Route 53

### Backend (Contact Form)
- API Gateway HTTP API for the form endpoint
- Lambda function (Python 3.12) handles email sending via SES
- Google reCAPTCHA v3 for invisible spam protection

## Design Decisions

**Why keep it simple?**
The v1 of this site had multiple pages including a blog, way more CSS/JS, and a bunch of features I never actually used. It was overengineered for what I needed. This version is cleaner, loads instantly, and works great on mobile. Plus it's way easier to maintain - just one HTML file.

**Resume display**
The resume opens in a modal as a JPG image instead of a PDF. I tried using the browser's built-in PDF viewer first, but it was a mess - different browsers showed different toolbars, there was a sidebar with page thumbnails for a one-page resume, and the whole thing just looked inconsistent. Converting to JPG gives me full control over the presentation.

**Spam prevention**
The contact form uses reCAPTCHA v3, which runs invisibly in the background. Users don't see any challenges or checkboxes, but automated spam gets filtered out. The Lambda function verifies the reCAPTCHA token server-side before sending any emails. There's also a client-side rate limit that uses localStorage to enforce a 6-hour cooldown between submissions - pretty primitive since anyone can just clear their browser data to bypass it, but it works well enough for a personal site.

## Features

- Animated background (heavy blur GIF)
- Responsive design
- Modal system for resume and contact form
- Toast notifications for user feedback
- Dark theme with deeper blue accents

## Security

- HTTPS enforced via CloudFront
- CORS configured on API Gateway (only accepts requests from my domain)
- reCAPTCHA v3 verification
- No exposed secrets (environment variables in Lambda)
- Rate limiting on form submissions

## Project Structure

```
personal-site/
├── index.html
├── assets/
│   ├── images/
│   │   ├── bg_heavy_blur.gif
│   │   ├── me.webp
│   │   └── Hunter_Lane_Cloud_Admin_Resume.jpg
│   └── files/
│       └── resume.pdf
└── lambda/
    └── contact_form.py
```

## Deployment

Pretty straightforward with AWS CLI:

```bash
# Upload to S3
aws s3 sync . s3://your-bucket-name --exclude ".git/*"

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

## Things I Learned

1. Browser PDF viewers are inconsistent and you can't reliably control their UI. Converting to images is cleaner.
2. reCAPTCHA v3 is actually pretty slick - completely invisible to users but effective at filtering spam.
3. Sometimes simple is better. Don't overengineer things just because you can.
4. Always invalidate CloudFront after updates and remember to clear your browser's cache, too.

## Tech Stack

- HTML5, CSS3, JavaScript
- AWS: S3, CloudFront, Route 53, API Gateway, Lambda, SES
- Google reCAPTCHA v3
- Python 3.12 (Lambda runtime)

## License

Personal project code shared for reference. Feel free to use as inspiration for your own stuff.
