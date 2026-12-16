(() => {
'use strict';
const d=window.HOME_DATA, $=s=>document.querySelector(s);
const siteRoot = new URL('../', document.currentScript.src);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const safeURL=value=>{try{const u=new URL(value);return ['https:','http:','mailto:'].includes(u.protocol)?u.href:null;}catch{return null;}};
function sketch(card){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 600 300');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.classList.add('sketch-border');svg.innerHTML='<path d="M2 8 L596 4 L598 295 L5 298 Z"/><path class="secondary" d="M8 2 L591 9 L594 299 M1 289 L9 5"/><path class="ticks" d="M0 17 H20 M17 0 V20 M580 0 V20 M580 17 H600 M0 282 H20 M17 280 V300 M580 280 V300 M580 282 H600"/>';card.append(svg);}
function card(key){const c=el('article','sketch-card '+key+'-card');c.append(el('h2','card-title',d.headings[key][0]),el('p','card-subtitle','('+d.headings[key][1]+')'));sketch(c);return c;}
function list(items){const ul=el('ul','entry-list');items.forEach(t=>ul.append(el('li','',t)));return ul;}
function projects(card, entries, expanded) {
  const items = el('ul', 'entry-list');
  for (const project of entries) {
    const item = el('li', 'project');
    const url = safeURL(project.url);
    if (expanded) item.id = project.id;
    const title = el(expanded && !url ? 'span' : 'a', 'project-title', project.title);
    if (title.tagName === 'A') title.href = url || new URL('projects/#' + encodeURIComponent(project.id), siteRoot);
    item.append(title, el('p', 'muted', project.description));
    if (expanded) {
      item.append(el('p', 'repo-path', project.path), el('span', 'pill', project.status));
      project.stack.forEach(tech => item.append(el('span', 'pill', tech)));
    }
    items.append(item);
  }
  card.append(items);
}

function linkCard(card, href) {
  const heading = card.querySelector('h2');
  const link = el('a', 'card-link', heading.textContent);
  link.href = href;
  heading.replaceChildren(link);
  card.classList.add('linked-card');
}
const reader=$('#reader');let opener;
function openPost(p,button){opener=button;const body=$('.reader-content');body.replaceChildren(el('p','eyebrow',p.date),el('h2','',p.title));body.querySelector('h2').id='reader-title';p.body.forEach(t=>body.append(el('p','',t)));reader.showModal();}
function writing(c){const ul=el('ul','entry-list');section.writing.forEach(p=>{const li=el('li');const b=el('button','post-link',p.date+': '+p.title);b.addEventListener('click',()=>openPost(p,b));li.append(b);ul.append(li);});c.append(ul);}
$('.hero-title').textContent=d.title;$('.hero-subtitle').textContent=d.subtitle;$('#eyebrow').textContent=d.eyebrow;d.tagline.forEach((t,i)=>{if(i)$('.tagline').append(el('br'));$('.tagline').append(document.createTextNode(t));});
const page = document.body.dataset.page;
const section = window.SECTION_DATA;
if (page === 'home') {
  const about = $('#about-toggle');
  let aboutOpen = true;
  function updateAbout() {
    about.setAttribute('aria-expanded', String(aboutOpen));
    about.textContent = d.aboutLabel + (aboutOpen ? '  [ - ]' : '  [ + ]');
    $('#about-card').hidden = !aboutOpen;
    $('#home-grid').hidden = aboutOpen;
  }
  about.addEventListener('click', () => {
    aboutOpen = !aboutOpen;
    updateAbout();
  });
  const bio=$('#about-card');bio.append(el('h2','card-title',d.aboutMe.title));const copy=el('div','bio-copy');d.aboutMe.paragraphs.forEach(t=>copy.append(el('p','',t)));bio.append(copy,list(d.aboutMe.metadata));bio.lastChild.classList.add('metadata');sketch(bio);
  for (const key of ['projects', 'writing', 'interests', 'books']) {
    const preview = card(key);
    linkCard(preview, new URL((key === 'writing' ? 'writeups' : key) + '/', siteRoot));
    if (key === 'projects') projects(preview, d.projects, false);
    else if (key !== 'writing') preview.append(list(d[key]));
    $('#home-grid').append(preview);
  }
  updateAbout();
}

if (section?.cards) {
  const grid = el('div', 'archive-grid');
  for (const entry of section.cards) {
    const preview = el('article', 'sketch-card');
    preview.append(el('h2', 'card-title', entry.title));
    sketch(preview);
    linkCard(preview, entry.href);
    if (entry.description) preview.append(el('p', 'muted', entry.description));
    if (entry.items?.length) preview.append(list(entry.items));
    grid.append(preview);
  }
  $('#' + page).append(grid);
}

if (page === 'projects') {
  const archive = card('projects');
  projects(archive, section.projects, true);
  $('#projects').append(archive);
}

if (section?.writing) {
  const archive = card('writing');
  if (page === 'articles') archive.querySelector('h2').textContent = 'Articles';
  if (section.writing.length) writing(archive);
  else archive.append(el('p', 'muted', 'No articles yet.'));
  $('#' + page).append(archive);
}

if (section?.entries) {
  const archive = page === 'research' ? el('article', 'sketch-card') : card(page);
  if (section.title) {
    archive.append(el('h2', 'card-title', section.title));
    sketch(archive);
  }
  archive.append(section.entries.length ? list(section.entries) : el('p', 'muted', 'No entries yet.'));
  $('#' + page).append(archive);
}
// Project entries are inserted after the browser first resolves the fragment.
if (page === 'projects' && window.location.hash) {
  const entry = document.getElementById(window.location.hash.slice(1));
  entry?.scrollIntoView();
}
const icons={github:'M9 19c-4 1-4-2-6-2m12 5v-4c0-1-.3-2-1-2 4-.5 7-2 7-6 0-2-.5-3-1.5-4 .4-1 .4-2-.2-3-2 0-3 1-4 1-2-.5-4-.5-6 0-1 0-2-1-4-1-.6 1-.6 2-.2 3C4 7 3.5 8 3.5 10c0 4 3 5.5 7 6-.7.5-1 1-1 2v4',x:'M4 3l16 18M20 3L4 21M4 3h4l12 18h-4',instagram:'M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4M16 12a4 4 0 11-8 0 4 4 0 018 0M17 7h.01',email:'M3 5h18v14H3zM3 5l9 8 9-8'};
d.socials.forEach(s=>{const url=safeURL(s.url),a=el(url?'a':'button','social-link');if(url)a.href=url;else{a.disabled=true;a.title=s.label+' — '+d.labels.unconfigured;}a.setAttribute('aria-label',s.label+(url?'':' — '+d.labels.unconfigured));const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',icons[s.icon]);svg.append(path);a.append(svg);$('.social-dock').append(a);});
$('.footer-note').textContent=d.footer;if (reader) {
$('.reader-close').textContent=d.labels.close;$('.reader-close').addEventListener('click',()=>reader.close());reader.addEventListener('click',e=>{if(e.target===reader){const r=reader.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)reader.close();}});reader.addEventListener('close',()=>opener?.focus());
}
})();
