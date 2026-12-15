# codesite

A static personal site with four independent pages and no build step.

| Page | Edit content in |
| --- | --- |
| [Home](home/index.html) | `data/home_data.js` for the bio, branding, links, and footer |
| [Work](work/index.html) | `data/work_data.js` for projects, repository URLs, statuses, and tech stacks |
| [Escapes](escapes/index.html) | `data/escape_data.js` for books and interests |
| [Writeups](writeups/index.html) | `data/writeups_data.js` for articles and blog posts |

To add a post, insert an object with `date`, `title`, and `body` in the writing array. Each string in `body` becomes a paragraph. The array order controls the display order. To make a project title clickable, set its `url` to the repository URL.

Shared styling, background, and behavior live in `site/`. Edit those files once to update all four pages. Each public route is a folder with its own `index.html`. Both the repository landing page and `site/index.html` forward to Home.

To preview locally, run `python -m http.server 8000` from the repository root and open `http://localhost:8000/`.

Publish from the repository named `code8286.github.io`. In GitHub Pages settings select **Deploy from a branch**, then choose the publishing branch and **/(root)**. Keep the `.nojekyll` file. Once configured, push content changes to that branch. The live pages are `/home/`, `/work/`, `/escapes/`, and `/writeups/`.

