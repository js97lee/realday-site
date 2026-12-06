// Preserve homepage bookmarks to sections now represented in Our Project.
if (['#capabilities', '#expertise', '#content', '#software', '#design'].includes(location.hash) && document.querySelector('.landing-film')) {
 location.replace('#ventures');
}

// Preserve links to the former press section in each language.
if (location.hash === '#press' && document.querySelector('.project-index')) {
 const pressPage = document.querySelector('#navigation a[href$="/press/"]');
 if (pressPage) location.replace(pressPage.href);
}
const header=document.querySelector('.site-header');
const menu=document.querySelector('.menu-toggle');
function setMenuOpen(open) {
 header.classList.toggle('is-open', open);
 menu.setAttribute('aria-expanded', String(open));
 menu.setAttribute('aria-label', open ? menu.dataset.closeLabel : menu.dataset.openLabel);
}
function closeMenu(){setMenuOpen(false);}
menu.addEventListener('click', () => setMenuOpen(!header.classList.contains('is-open')));
document.querySelectorAll('#navigation a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('is-open')){closeMenu();menu.focus();}});
window.matchMedia('(min-width:841px)').addEventListener('change',e=>{if(e.matches)closeMenu();});

const tabs=[...document.querySelectorAll('[role="tab"]')];
function activateTab(tab,focus=false){tabs.forEach(t=>{const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!selected;});if(focus)tab.focus();}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>activateTab(tab));tab.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;if(e.key==='ArrowLeft')next=(i-1+tabs.length)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();activateTab(tabs[next],true);}});});

document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{const f=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;document.querySelectorAll('.work-card').forEach(card=>{card.hidden=f!=='all'&&card.dataset.category!==f;if(!card.hidden)count++;});const countEl=document.getElementById('work-count');if(countEl)countEl.textContent=String(count).padStart(2,'0');}));

const dialog=document.querySelector('.work-dialog');
if(dialog){
 let trigger=null;
 const escape=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const siteRoot = new URL('.', document.currentScript.src);
 const dataURL = new URL('./work-data.json', document.querySelector('.logo').href);
 const dataPromise=fetch(dataURL).then(r=>{if(!r.ok)throw Error(dialog.dataset.errorLabel);return r.json();});
 document.querySelectorAll('[data-work]').forEach(button=>button.addEventListener('click',async()=>{
  trigger=button;button.setAttribute('aria-busy','true');
  try{
   const works=await dataPromise,w=works.find(w=>w.id===button.dataset.work);if(!w)return;
   const imageURL=new URL('./assets/'+w.image,siteRoot);
   document.getElementById('work-dialog-content').innerHTML=`<img class="dialog-photo" src="${imageURL.href}" alt="${escape(w.alt)}"><div class="dialog-body"><span class="micro">${escape(w.tag)}</span><h2 id="work-dialog-title">${escape(w.title)}</h2><p>${escape(w.detail)}</p>${w.metric?`<p class="case-metric">${escape(w.metric)}</p>`:''}<dl><dt>${escape(dialog.dataset.roleLabel)}</dt><dd>${escape(w.role)}</dd><dt>${escape(dialog.dataset.outputLabel)}</dt><dd>${escape(w.output)}</dd></dl><p class="note">${escape(w.scope)}</p></div>`;
   dialog.showModal();document.documentElement.style.overflow='hidden';
  }catch(error){document.getElementById('work-dialog-content').textContent=dialog.dataset.errorLabel;dialog.showModal();}
  finally{button.removeAttribute('aria-busy');}
 }));
 dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{document.documentElement.style.overflow='';trigger?.focus();});
}

const languageMenu = document.querySelector('.language-menu');
languageMenu.querySelectorAll('a').forEach(link => {
 link.addEventListener('click', () => { link.hash = location.hash; });
});
document.addEventListener('click', event => {
 if (!languageMenu.contains(event.target)) languageMenu.open = false;
});
languageMenu.addEventListener('keydown', event => {
 if (event.key === 'Escape') {
  languageMenu.open = false;
  languageMenu.querySelector('summary').focus();
 }
});



const contactDialog = document.querySelector('.contact-dialog');
const contactForm = contactDialog.querySelector('form');
const contactLinks = document.querySelectorAll('[data-contact-open]');
for (const link of contactLinks) {
 link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  closeMenu();
  languageMenu.open = false;
  contactDialog.showModal();
  contactForm.elements.subject.focus();
 });
}
contactDialog.querySelector('.contact-close').addEventListener('click', () => contactDialog.close());
contactForm.addEventListener('submit', event => {
 event.preventDefault();
 const subject = encodeURIComponent(contactForm.elements.subject.value.trim());
 const body = encodeURIComponent(contactForm.elements.message.value.trim());
 location.href = contactLinks[0].href + '?subject=' + subject + '&body=' + body;
});
