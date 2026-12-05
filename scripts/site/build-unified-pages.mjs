import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {dirname} from 'node:path';
import {parse} from 'parse5';
import {routeGroups,languageCode,SITE_LANGUAGES} from '../../src/site/route-inventory.mjs';
import {completeTopicGroups} from '../../src/site/unified-topics.mjs';
import {renderPressCoverage,renderPressReferences} from '../../src/site/press-coverage.mjs';
import {PAGINE} from '../../src/site/fr-content.mjs';
import {LANGUAGE_NAMES,SOCIAL_LOCALES} from '../../src/site/language-names.mjs';
import {currentAvailability,currentDictionary} from '../../src/site/language-availability.mjs';

const read=file=>readFileSync(file,'utf8').replace(/^\uFEFF/,'');
const write=(file,value)=>{mkdirSync(dirname(file),{recursive:true});writeFileSync(file,value);};
const config=JSON.parse(read('scripts/seo/routes.config.json'));
config.pairs=completeTopicGroups(routeGroups(config));config.enOnly=[];config.frForEn={};
config.$comment='Complete topic equivalents in every declared site language. Existing URLs preserved. /play/ is noindex.';
const groups=config.pairs,origin=config.site.replace(/\/$/,''),version=JSON.parse(read('package.json')).version;
const names=LANGUAGE_NAMES;
const locale=SOCIAL_LOCALES;
const labels={it:['Lingue','Menu','Gioca','Impara','Docenti','AI Act','Organizzazioni','Privacy'],en:['Languages','Menu','Play','Learn','Teachers','AI Act','Organisations','Privacy'],fr:['Langues','Menu','Jouer','Apprendre','Enseignants','AI Act','Organisations','Confidentialité'],de:['Sprachen','Menü','Spielen','Lernen','Lehrkräfte','KI-Verordnung','Organisationen','Datenschutz'],es:['Idiomas','Menú','Jugar','Aprender','Docentes','Reglamento de IA','Organizaciones','Privacidad'],pt:['Idiomas','Menu','Jogar','Aprender','Docentes','Regulamento de IA','Organizações','Privacidade']};
const attr=(node,key)=>node.attrs?.find(a=>a.name===key)?.value;
const flatten=(node,out=[])=>{out.push(node);for(const child of node.childNodes??[])flatten(child,out);return out;};
const escape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const file=dir=>dir?`${dir}/index.html`:'index.html';
const href=dir=>`/${dir?`${dir}/`:''}`;
const canonical=dir=>origin+href(dir);
labels.nl=['Talen','Menu','Spelen','Leren','Docenten','AI-verordening','Organisaties','Privacy'];
const dictionaries=Object.fromEntries(['it',...SITE_LANGUAGES.filter(lang=>!['it','en'].includes(lang))].map(lang=>[lang,currentDictionary(JSON.parse(read(`src/site/unified/${lang}.json`)),lang)]));
const normal=text=>text.replaceAll(version,'__GAME_VERSION__').replaceAll('5.2.2','__GAME_VERSION__');
const get=(text,lang,required=true)=>{
 const key=text.trim(),value=dictionaries[lang]?.[normal(key)]??dictionaries[lang]?.[key];
 if(value!==undefined){
  const expected=normal(key).split('__GAME_VERSION__').length-1,actual=value.split('__GAME_VERSION__').length-1;
  if(expected!==actual)throw new Error(`Release version must stay literal [${lang}]: ${key}`);
  return text.replace(key,value.replaceAll('__GAME_VERSION__',version).replaceAll('5.2.2',version));
 }
 if(required&&/[A-Za-z]/.test(key)&&!/^https?:|^NO AI ACT$|^Matteo Angeloni$/.test(key))throw new Error(`Missing editorial translation [${lang}]: ${key}`);
 return text;
};
function ancestor(node,check){for(let parent=node.parentNode;parent;parent=parent.parentNode)if(check(parent))return true;return false;}
// I blocchi `pre.cite-block` del press kit sono PROSA da copiare e
// ripubblicare — descrizione, dichiarazione privacy, biografia — non codice.
// La regola precedente saltava tutto cio' che sta dentro `code`/`pre` con una
// sola eccezione, riconosciuta dalle prime parole di una frase: tradotto il
// blocco della descrizione, gli altri TRE restavano in inglese in tedesco,
// spagnolo, portoghese e olandese. Un giornalista tedesco copiava e
// ripubblicava una frase inglese, e la frase era quella sulla privacy.
// Le citazioni di `how-to-cite` (APA, BibTeX) usano la stessa classe e NON
// vanno tradotte: la distinzione e' la pagina, non la prima parola.
const PROSA_RIUSABILE = /\/en\/press-kit\//;
function invariant(node,base=''){
 if(ancestor(node,n=>['script','style','noscript'].includes(n.tagName)))return true;
 const riusabile=PROSA_RIUSABILE.test(base)&&ancestor(node,n=>attr(n,'class')==='cite-block');
 if(ancestor(node,n=>['code','pre'].includes(n.tagName))&&!riusabile)return true;
 if(ancestor(node,n=>n.tagName==='a'&&attr(n,'rel')?.includes('external'))&&ancestor(node,n=>n.tagName==='h3'||attr(n,'id')==='press-references'))return true;
 if(ancestor(node,n=>attr(n,'class')==='press-outlet'))return true;
 if(ancestor(node,n=>attr(n,'class')==='locale-links'))return true;
 if(ancestor(node,n=>n.tagName==='a'&&attr(n,'hreflang')&&attr(n,'href')?.includes('/play/')))return true;
 return false;
}
// The generic social card exists in every site language; the thematic ones
// (play, education, guide, glossary) are shared. Without this, the English
// card fronted every page of the five languages added after English.
// Only canonical and alternate links are absolute URLs on the production
// domain. Making every <link> absolute sent the stylesheet, the icon and the
// preloads to https://www.no-ai-act.eu/..., where Vite cannot see them: the
// five languages generated this way shipped in dist with a stylesheet that is
// not in dist at all, so their pages rendered unstyled.
const assoluto=node=>node.tagName==='link'&&/\b(canonical|alternate)\b/.test(attr(node,'rel')??'');
function cartaSociale(value,lang){
 return value.replace(/no-ai-act-en-og\.png/g,lang==='it'?'no-ai-act-og.png':lang==='en'?'no-ai-act-en-og.png':`no-ai-act-${lang}-og.png`);
}
function ownLink(value,base,lang,absolute=false,multi=false){
 let url;try{url=new URL(value,base);}catch{return value;}
 if(url.origin===origin){
  const route=url.pathname.replace(/^\//,'').replace(/\/(?:index\.html)?$/,'');
  const group=groups.find(g=>Object.values(g).includes(route));
  if(group)url.pathname=href(group[lang]);
  if(url.pathname==='/play/'&&!multi)url.searchParams.set('lang',lang);
  if(url.pathname==='/game-statistics.html'&&!multi)url.hash=lang;
  return absolute?url.href:url.pathname+url.search+url.hash;
 }
 if(url.hostname==='github.com'&&url.pathname.includes('/-NO-AI-ACT/')){
  url.pathname=url.pathname.replace(/\/docs\/v5\/(?:en\/|fr\/|de\/|es\/|pt\/)?([A-Z_]+\.md)/,`/docs/v5/${lang==='it'?'':lang+'/'}$1`);
  url.pathname=url.pathname.replace(/\/README(?:\.(?:en|fr|de|es|pt))?\.md$/,`/README${lang==='it'?'':'.'+lang}.md`);
  return url.href;
 }
 if(url.hostname==='eur-lex.europa.eu'){
  const code={it:'ita',en:'eng',fr:'fra',de:'deu',es:'spa',pt:'por',nl:'nld'}[lang];
  url.pathname=url.pathname.replace(/\/legal-content\/(EN|IT|FR|DE|ES|PT)\//,`/legal-content/${lang.toUpperCase()}/`).replace(/\/oj(?:\/(?:eng|ita|fra|deu|spa|por))?$/,`/oj/${code}`).replace(/\/2026-07-27\/(?:eng|ita|fra|deu|spa|por)(?=\/|$)/,`/2026-07-27/${code}`);
  return url.href;
 }
 return value;
}
function translate(source,base,lang,{italianShell=false}={}){
 const all=flatten(parse(source,{sourceCodeLocationInfo:true})),edits=[];
 const add=(start,end,text)=>edits.push({start,end,text});
 for(const node of all){
  const location=node.sourceCodeLocation;if(!location)continue;
  const shell=ancestor(node,n=>n.tagName==='header')||node.tagName==='header'||italianShell&&(ancestor(node,n=>n.tagName==='footer')||node.tagName==='footer');
  if(node.nodeName==='#text'&&!invariant(node,base)&&!shell)add(location.startOffset,location.endOffset,escape(get(node.value,lang)));
  if(node.tagName==='script'&&attr(node,'type')==='application/ld+json'){
   const data=JSON.parse(node.childNodes.map(n=>n.value??'').join(''));
   const update=value=>{if(!value||typeof value!=='object')return;for(const[key,child]of Object.entries(value)){
    if(typeof child==='string'){
     if(['name','description','headline','text','caption'].includes(key))value[key]=get(child,lang,false);
     if(child.startsWith(origin+'/'))value[key]=cartaSociale(ownLink(child,base,lang,true),lang);
     if(key==='inLanguage'&&!['SoftwareApplication','VideoGame','WebSite'].includes(value['@type']))value[key]=languageCode(lang);
    }else if(child&&typeof child==='object')update(child);
   }};update(data);add(location.startTag.endOffset,location.endTag.startOffset,'\n'+JSON.stringify(data,null,2)+'\n');
  }
  for(const attribute of node.attrs??[]){
   let next=attribute.value;
   if(['href','src','action','poster'].includes(attribute.name)&&!next.startsWith('#'))next=ownLink(next,base,lang,assoluto(node),Boolean(attr(node,'hreflang')&&next.includes('/play/')));
   if(['alt','title','aria-label','placeholder'].includes(attribute.name)&&!shell)next=get(next,lang);
   if(node.tagName==='meta'&&attribute.name==='content'){
    const name=attr(node,'name')??attr(node,'property');
    if(['description','og:title','og:description','og:image:alt','twitter:title','twitter:description','twitter:image:alt'].includes(name))next=get(next,lang);
    if(['og:url','og:image','og:image:secure_url','twitter:image'].includes(name))next=cartaSociale(ownLink(next,base,lang,true),lang);
    if(name==='og:locale')next=locale[lang];
   }
   if(node.tagName==='html'&&attribute.name==='lang')next=languageCode(lang);
   if(attribute.name==='hreflang'&&next==='en'&&!attr(node,'rel')?.includes('external'))next=languageCode(lang);
   if(next!==attribute.value){const range=location.attrs?.[attribute.name];if(range)add(range.startOffset,range.endOffset,`${attribute.name}="${escape(next)}"`);}
  }
 }
 let html=source;for(const edit of edits.sort((a,b)=>b.start-a.start))html=html.slice(0,edit.start)+edit.text+html.slice(edit.end);return html;
}

// Existing source articles carry current availability, while the immutable
// release notes and the research dossier retain their historical counts.
for(const group of groups)for(const lang of ['it','en','fr'])if(existsSync(file(group[lang])))write(file(group[lang]),currentAvailability(read(file(group[lang])),lang));
// Fill the four Italian equivalents without replacing the existing 33 articles.
const italianTemplate=read('ai-act-per-docenti/index.html');
for(const group of groups.filter(g=>!existsSync(file(g.it)))){
 let source=read(file(group.en));
 for(const tag of ['header','footer'])source=source.replace(new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}>`),italianTemplate.match(new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}>`))[0].replace(/(?:href|src)="(\.\.[^"]+)"/g,(match,value)=>match.replace(value,ownLink(value,canonical('ai-act-per-docenti'),'it'))));
 write(file(group.it),translate(source,canonical(group.en),'it',{italianShell:true}));
}
for(const group of groups)for(const lang of SITE_LANGUAGES.filter(lang=>!['it','en','fr'].includes(lang)))write(file(group[lang]),translate(read(file(group.en)).replace(/<section id="localized-materials"[\s\S]*?<\/section>/g,'').replace(/<p class="shared-play-languages"[\s\S]*?<\/p>/g,''),canonical(group.en),lang));
// The former thirteen French summaries now carry the complete English
// reference content. Preserve the other 24 full editorial translations.
for(const page of PAGINE){
 const group=groups.find(g=>g.en===page.en.replace(/\/$/,'')),previous=read(file(group.fr));
 let html=translate(read(file(group.en)).replace(/<p class="shared-play-languages"[\s\S]*?<\/p>/g,''),canonical(group.en),'fr');
 const previousMain=flatten(parse(previous)).find(node=>node.tagName==='main');
 const oldIds=flatten(previousMain).map(node=>attr(node,'id')).filter(Boolean),newIds=new Set(flatten(parse(html)).map(node=>attr(node,'id')).filter(Boolean));
 const aliases=oldIds.filter(id=>!newIds.has(id)).map(id=>`<span id="${escape(id)}" aria-hidden="true"></span>`).join('');
 html=html.replace(/(<main\b[^>]*>)/,'$1'+aliases);write(file(group.fr),html);
}

const navGroups=[
 ['en','en/how-it-works','en/for-educators','en/ai-act-serious-game','en/press-kit','en/how-to-cite','en/matteo-angeloni'],
 ['en/education','en/ai-literacy','en/digital-citizenship-ai-regulation','en/serious-games-for-ai-regulation','en/research-and-methodology','en/privacy-conscious-learning','en/faq'],
 ['en/ai-act-for-teachers','en/classroom-activities','en/lesson-plan-introduction-to-the-ai-act','en/lesson-plan-risk-based-approach','en/lesson-plan-transparency-and-users','en/ai-act-classroom-lab'],
 ['en/eu-ai-act-guide','en/ai-act-risk-categories','en/prohibited-ai-practices','en/high-risk-ai-systems','en/transparency-obligations','en/general-purpose-ai','en/ai-act-penalties','en/ai-act-and-gdpr','en/glossary'],
 ['en/ai-act-for-business','en/ai-act-public-administration','en/provider-deployer-ai-act','en/ai-in-recruitment-and-employment','en/fria-ai-act-fundamental-rights-impact-assessment','en/deepfakes-and-transparency','en/ai-act-application-timeline']
];
const titles={};for(const group of groups)for(const lang of SITE_LANGUAGES){const doc=flatten(parse(read(file(group[lang])))),h1=doc.find(n=>n.tagName==='h1');titles[group[lang]]=group.en==='en'?'NO AI ACT':flatten(h1).filter(n=>n.nodeName==='#text').map(n=>n.value).join('').trim();}
for(const group of groups)for(const lang of SITE_LANGUAGES){
 let html=read(file(group[lang]));const ui=labels[lang],current=group[lang];
 const header=`<header class="topbar"><div class="wrap"><a class="brand" href="${href(groups[0][lang])}">NO AI ACT</a><nav class="site-nav" aria-label="${ui[1]}"><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-menu" aria-label="${ui[1]}">${ui[1]}</button><ul class="nav-menu" id="site-menu">${navGroups.map((routes,index)=>`<li class="has-sub"><button class="nav-sub-btn" type="button" aria-expanded="false" aria-controls="topics-${index}">${ui[index+2]}</button><ul class="nav-sub" id="topics-${index}">${routes.map(en=>{const destination=groups.find(g=>g.en===en)[lang];return`<li><a href="${href(destination)}"${destination===current?' aria-current="page"':''}>${escape(titles[destination])}</a></li>`;}).join('')}</ul></li>`).join('')}<li><a href="${href(groups.find(g=>g.en==='en/privacy-by-design')[lang])}">${ui[7]}</a></li></ul></nav></div></header>`;
 html=html.replace(/<header\b[\s\S]*?<\/header>/,header);
 const switcher=`<nav class="locale-links" aria-label="${ui[0]}"><div class="wrap">${SITE_LANGUAGES.map(code=>`<a href="${href(group[code])}" hreflang="${languageCode(code)}" lang="${languageCode(code)}"${code===lang?' aria-current="page"':''}><img src="/assets/flags/${code==='en'?'gb':code}.${code==='nl'?'svg':'png'}" width="28" height="20" alt="" /><span>${names[code]}</span></a>`).join('')}</div></nav>`;
 html=html.replace(/<nav class="locale-links"[\s\S]*?<\/nav>/g,'').replace('</header>','</header>\n'+switcher);
 html=html.replace(/\s*<link\b(?=[^>]*\brel="alternate")(?=[^>]*\bhreflang=)[^>]+>/g,'');
 const alternates=SITE_LANGUAGES.map(code=>`  <link rel="alternate" hreflang="${languageCode(code)}" href="${canonical(group[code])}" />`).join('\n')+`\n  <link rel="alternate" hreflang="x-default" href="${canonical(group.it)}" />\n`;
 html=html.replace('</head>',alternates+'</head>');
 html=html.replace(/\s*<meta property="og:locale:alternate"[^>]*>/g,'').replace('</head>',SITE_LANGUAGES.filter(code=>code!==lang).map(code=>`  <meta property="og:locale:alternate" content="${locale[code]}" />`).join('\n')+'\n</head>');
 if(group.en==='en')html=html.replace(/<section\b[^>]*aria-labelledby="press-title"[\s\S]*?<\/section>/,renderPressCoverage(lang,'04'));
 if(group.en==='en/press-kit')html=html.replace(/<ul class="plain" id="press-references">[\s\S]*?<\/ul>/,renderPressReferences(lang));
 html=html.replace(/<p class="shared-play-languages"[\s\S]*?<\/p>/g,'').replace('</footer>',`<p class="shared-play-languages">${ui[2]}: ${SITE_LANGUAGES.map(code=>`<a href="/play/?lang=${code}" hreflang="${languageCode(code)}" lang="${languageCode(code)}">${names[code]}</a>`).join(' · ')}</p></footer>`);
 write(file(current),html.replace(/(?:[\t ]*\r?\n){3,}/g,'\n\n'));
}
const social=JSON.parse(read('scripts/social/meta.config.json'));
// Copying the English page's category verbatim also copied the English social
// card onto every other language, Italian included. The thematic categories
// are shared; the generic one belongs to each language.
const categoriaSociale=(cat,lang)=>/^(?:[a-z]{2}-)?default$/.test(cat)?(lang==='it'?'default':`${lang}-default`):cat;
for(const group of groups)for(const lang of SITE_LANGUAGES)social.pageCategory[group[lang]]=categoriaSociale(social.pageCategory[group.en],lang);
write('scripts/social/meta.config.json',JSON.stringify(social,null,2)+'\n');
write('scripts/seo/routes.config.json',JSON.stringify(config,null,2)+'\n');
for(const lang of SITE_LANGUAGES)write(`public/sitemap-${lang}.xml`,`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${groups.map(g=>`  <url><loc>${canonical(g[lang])}</loc><lastmod>2026-11-23</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${SITE_LANGUAGES.map(lang=>`  <sitemap><loc>${origin}/sitemap-${lang}.xml</loc><lastmod>2026-11-23</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`);
const release=JSON.parse(read('release.config.json'));release.publicUrls={...Object.fromEntries(SITE_LANGUAGES.map(lang=>[lang,groups.length])),total:groups.length*SITE_LANGUAGES.length};write('release.config.json',JSON.stringify(release,null,2)+'\n');
// Not every page is rewritten from the English source on every run — some
// French pages are preserved editorial translations — so the generic social
// card is reconciled here, over the pages as they stand.
let carteCorrette=0;
for(const group of groups)for(const lang of SITE_LANGUAGES){
 const path=file(group[lang]);if(!existsSync(path))continue;
 // Only the metadata in <head>: the press kit lists every cover image in its
 // body, including the English one, and those links must stay as written.
 const before=read(path),taglio=before.indexOf('</head>');if(taglio<0)continue;
 const after=cartaSociale(before.slice(0,taglio),lang)+before.slice(taglio);
 if(after!==before){write(path,after);carteCorrette++;}
}
if(carteCorrette)console.log(`Social cards: ${carteCorrette} page(s) moved to their own language's card.`);

const {DUTCH_PRIVACY_SECTION}=await import('../../src/site/nl-privacy.mjs');
// Togliendo la sezione restavano le sue righe vuote, e rimettendola se ne
// aggiungeva una: il file cresceva di una riga a ogni rigenerazione.
let privacy=read('public/game-statistics.html').replace(/<section id="nl"[\s\S]*?<\/section>/g,'').replace(/\n{3,}/g,'\n\n');
if(!privacy.includes('href="#nl"'))privacy=privacy.replace('<a href="/play/">NO AI ACT</a>','<a href="#nl">Nederlands</a><a href="/play/">NO AI ACT</a>');
write('public/game-statistics.html',privacy.replace('</body>',DUTCH_PRIVACY_SECTION+'\n</body>'));
console.log(`Generated shared content: ${groups.length} full sections in each of ${SITE_LANGUAGES.length} languages; ${release.publicUrls.total} public URLs.`);
