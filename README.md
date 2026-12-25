# edogdu.github.io

Personal academic site of Erdoğan Doğdu. A static site with **no build step**: plain HTML, CSS and JavaScript
that renders everything from JSON files in `data/`. GitHub Pages serves it as is.

## Updating content (no code needed)

Edit the JSON files in `data/`, commit, and push. The site updates in about a minute.

| File | What it controls |
|---|---|
| `data/profile.json` | Name, title, bio, interests, contact, links, **h-index and citation count** (`metrics`), honors |
| `data/publications.json` | Every publication. Add an object at the top: `type` (journal, conference, book, chapter, report), `authors`, `title`, `venue`, `year`, optional `award`, `status`, `url` |
| `data/grants.json` | Funded projects. `status` is `awarded` or `pending`; amounts feed the headline numbers |
| `data/students.json` | Theses and dissertations advised |
| `data/lab.json` | AI Lab section: mission, projects, news, members, alumni, links |
| `data/teaching.json`, `programs.json` | Courses, experiential learning, programs launched |
| `data/experience.json`, `service.json`, `talks.json` | Career timeline, service, talks |

The numbers on the front page are computed from these files (publications, grants since 2021, theses, best-paper
awards), except the h-index and citations, which you set in `profile.json`.

## Preview locally

```
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` directly will not work, because browsers block `fetch` for local files.)

## Structure

```
index.html            page skeleton
assets/css/style.css  design system, light and dark themes
assets/js/app.js      renders the data, filters, animations
assets/js/graph.js    animated knowledge-graph hero background
assets/img/           portrait and favicon
data/*.json           all content
```
