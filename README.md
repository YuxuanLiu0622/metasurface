# Snapshot Computational Imaging with Multifunctional Metasurfaces

A project series by [Guo Lab at Purdue ECE](https://www.qiguo.org/).

The site presents a widescreen trailer and three papers on computational imaging with multifunctional metasurfaces. It runs as static HTML, CSS and JavaScript. All video, poster, paper figures and fonts are served from this repository.

## Publishing on GitHub Pages

1. Keep `index.html` at the root of the default branch. In **Settings → Pages**, select **Deploy from a branch**, then the default branch and **/(root)**. Save.
2. Open the URL shown by GitHub Pages. Test video playback, seeking, the paper figures and both links on each entry. Relative asset URLs work under a repository path and a custom domain.
3. To switch the lab domain, first save `metasurface.qiguo.org` under **Settings → Pages → Custom domain**. Keep the generated `CNAME` file in later commits.
4. Once GitHub accepts the domain, have the lab DNS administrator replace the existing `metasurface` CNAME target with `<owner>.github.io`, using the repository owner's actual GitHub username or organization name, without a path. Keep the previous target available during the transition.
5. After GitHub completes its DNS check and provisions the certificate, enable **Enforce HTTPS** and verify the custom URL. Test from a mainland China network as well as the lab network before retiring the previous host.

## Updating the page

Edit the articles in `index.html`, styles in `style.css` and video edge lighting in `site.js`. If the trailer changes, replace its first-frame poster and update both paths in the HTML. Push to the publishing branch to update the live page.

For a local preview, run `python3 -m http.server 8080` from the repository root and open [the local page](http://localhost:8080/).

Font licenses are in [fonts/OFL.txt](fonts/OFL.txt) and [fonts/roboto/OFL.txt](fonts/roboto/OFL.txt).
