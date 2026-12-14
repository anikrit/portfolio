# Bri's cybersecurity portfolio (v2)

A static, no-build portfolio. All your content lives in **`data/data.js`**. Writeups are Markdown files.

## What's new in v2

- Light / dark theme toggle (remembers the visitor's choice)
- Interactive terminal (`help`, `about`, `skills`, `projects`, `writeups`, `ctf`...), driven by your data
- Writeup pages: write in Markdown, get a full page with table of contents, copy buttons and search
- Pro finish: SEO tags, social share image, favicon, 404 page, sitemap, accessibility fixes

## Folder map

```
portfolio/
  index.html            main page
  writeup.html          template that shows writeups/<slug>.md
  404.html              custom "not found" page
  admin.html            local-only editor (do NOT publish)
  favicon.svg  robots.txt  sitemap.xml
  css/style.css         design + themes
  js/                   main.js, terminal.js, theme.js, markdown.js, writeup.js, admin.js
  data/data.js          YOUR CONTENT: edit this
  writeups/*.md         one Markdown file per writeup (_template.md = starter)
  assets/
    og-image.png               social preview image (1200x630)
    profile/photo.jpg          your photo
    certificates/*.jpg         certificate images
    projects/*.jpg             project screenshots
    cv/cv.pdf                  your CV
  add.sh                helper script (local only)
```

## Run it locally

```bash
cd portfolio
python3 -m http.server 8000
```

Open http://localhost:8000 . Writeup pages need this server (browsers block `fetch` from `file://`).

## Add your files

```bash
./add.sh photo   ~/Downloads/IMG_2363.HEIC
./add.sh cv      ~/Downloads/my-cv.pdf
./add.sh cert    ~/Downloads/thm-certificate.png
./add.sh project ~/Downloads/network-diagram.png
```

Certificate and project commands print the exact `image:` line to paste into `data/data.js`.

## Write a new writeup

```bash
./add.sh newwriteup my-first-ctf "My First CTF"
nano writeups/my-first-ctf.md
```

The script prints a snippet to paste inside `writeups: [ ... ]` in `data/data.js`. The `slug` must match the file name. Remove `draft: true` when it is finished.

Supported Markdown: headings, **bold**, *italic*, `code`, fenced code blocks, lists, tables, links, images, quotes.
To add screenshots, put them in `assets/projects/` and use `![alt text](assets/projects/shot.jpg)`.

## Finish checklist

- [ ] Replace everything marked `sample: true` (orange SAMPLE badge), then delete that line
- [ ] Fill in the two draft writeups (the *(your steps)* sections), then delete `draft: true`
- [ ] Real email and links in `contact` (no `you@example.com`)
- [ ] Photo, CV and certificate images added
- [ ] Update the `og:title` / `og:description` lines in `index.html` to match your text
- [ ] Set or clear `profile.status` (the green badge in the hero)
- [ ] If your site URL is not `https://anikritshrestha.github.io/`, change it in `index.html`, `sitemap.xml` and `robots.txt`
- [ ] Check it on your phone and in both themes

## Publish (GitHub Pages)

Keep local-only files out of the public repo:

```bash
printf "admin.html\njs/admin.js\nadd.sh\n" > .gitignore
```

Then:

```bash
git add .
git commit -m "Portfolio v2"
git push
```

Or upload the changed files in the GitHub web page (Add file, then Upload files). Do not upload `admin.html`, `add.sh` or `.git`.

## Admin page

`admin.html` edits certificates, projects, writeups, achievements and education with forms, previews them in your browser, and exports a new `data/data.js`. It cannot upload files or protect a login (a static site has no server), so keep it local.
