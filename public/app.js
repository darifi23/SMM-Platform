'use strict';
const I18N = {
  en: { appName:'SMM Planner', logout:'Logout', welcome:'Plan your social media, simply.', welcomeSub:'Brands, content calendar and posts for Moroccan sellers and agencies. Real planning — no fake followers, ever.', login:'Login', signup:'Sign up', name:'Name', email:'Email', password:'Password', dashboard:'Dashboard', calendar:'Calendar', posts:'Posts', brands:'Brands', pricing:'Pricing', today:'Today', overdue:'Overdue', thisWeek:'This week', upcoming:'Upcoming', honestTitle:'Honest status', autoPublish:'Auto-publish: NOT connected', reminders:'Publish reminders: in-app only (no email/WhatsApp/push)', analytics:'Analytics: manual entry (official APIs NOT connected)', agenda:'Agenda', newPost:'+ New post', newBrand:'+ New brand', brand:'Brand', title:'Title', caption:'Caption', platform:'Platform', platforms:'Platforms', status:'Status', scheduledAt:'Scheduled date & time', mediaUrl:'Media link (optional)', publishedUrl:'Published link (optional)', manualPublish:'You publish manually — auto-publish is not connected.', save:'Save', cancel:'Cancel', brandName:'Brand name', colour:'Colour', handle:'Main handle', edit:'Edit', del:'Delete', none:'Nothing here yet.', pricingNote:'Pricing idea — to confirm, not a promise. No payment connected yet.', free:'Free', pro:'Pro', agency:'Agency', perMonth:'/month', confirmDelete:'Delete this? This cannot be undone.' },
  fr: { appName:'SMM Planner', logout:'Déconnexion', welcome:'Planifiez vos réseaux sociaux, simplement.', welcomeSub:'Marques, calendrier de contenu et publications pour vendeurs et agences marocains. Vraie planification — jamais de faux abonnés.', login:'Connexion', signup:"S'inscrire", name:'Nom', email:'Email', password:'Mot de passe', dashboard:'Tableau de bord', calendar:'Calendrier', posts:'Publications', brands:'Marques', pricing:'Tarifs', today:"Aujourd'hui", overdue:'En retard', thisWeek:'Cette semaine', upcoming:'À venir', honestTitle:'Statut honnête', autoPublish:'Publication auto : NON connectée', reminders:'Rappels de publication : dans l\'app seulement (pas email/WhatsApp/push)', analytics:'Statistiques : saisie manuelle (APIs officielles NON connectées)', agenda:'Agenda', newPost:'+ Nouvelle publication', newBrand:'+ Nouvelle marque', brand:'Marque', title:'Titre', caption:'Texte', platform:'Plateforme', platforms:'Plateformes', status:'Statut', scheduledAt:'Date et heure prévues', mediaUrl:'Lien média (optionnel)', publishedUrl:'Lien publié (optionnel)', manualPublish:'Vous publiez manuellement — la publication auto n\'est pas connectée.', save:'Enregistrer', cancel:'Annuler', brandName:'Nom de la marque', colour:'Couleur', handle:'Compte principal', edit:'Modifier', del:'Supprimer', none:'Rien pour le moment.', pricingNote:'Idée de prix — à confirmer, pas une promesse. Aucun paiement connecté.', free:'Gratuit', pro:'Pro', agency:'Agence', perMonth:'/mois', confirmDelete:'Supprimer ? Action irréversible.' },
  ar: { appName:'مخطط السوشيال ميديا', logout:'تسجيل الخروج', welcome:'خطط لوسائل التواصل ديالك ببساطة.', welcomeSub:'علامات تجارية، تقويم محتوى ومنشورات للبائعين والوكالات المغربية. تخطيط حقيقي — بلا متابعين وهميين، أبداً.', login:'تسجيل الدخول', signup:'إنشاء حساب', name:'الاسم', email:'البريد الإلكتروني', password:'كلمة المرور', dashboard:'لوحة التحكم', calendar:'التقويم', posts:'المنشورات', brands:'العلامات', pricing:'الأسعار', today:'اليوم', overdue:'متأخر', thisWeek:'هذا الأسبوع', upcoming:'القادم', honestTitle:'الحالة بصراحة', autoPublish:'النشر التلقائي: غير متصل', reminders:'تذكيرات النشر: داخل التطبيق فقط (بلا بريد/واتساب/إشعارات)', analytics:'الإحصائيات: إدخال يدوي (الواجهات الرسمية غير متصلة)', agenda:'الأجندة', newPost:'+ منشور جديد', newBrand:'+ علامة جديدة', brand:'العلامة', title:'العنوان', caption:'النص', platform:'المنصة', platforms:'المنصات', status:'الحالة', scheduledAt:'تاريخ ووقت النشر', mediaUrl:'رابط الوسائط (اختياري)', publishedUrl:'رابط المنشور (اختياري)', manualPublish:'أنت تنشر يدوياً — النشر التلقائي غير متصل.', save:'حفظ', cancel:'إلغاء', brandName:'اسم العلامة', colour:'اللون', handle:'الحساب الرئيسي', edit:'تعديل', del:'حذف', none:'لا شيء هنا بعد.', pricingNote:'فكرة أسعار — للتأكيد، ليست وعداً. لا دفع متصل بعد.', free:'مجاني', pro:'برو', agency:'وكالة', perMonth:'/شهر', confirmDelete:'حذف؟ لا يمكن التراجع.' },
};

Object.assign(I18N.en,{templates:'Templates',weekPlanner:'Week planner',insertTemplate:'Insert template',copyCaption:'Copy caption',copied:'Copied!',duplicate:'Duplicate',duplicatePost:'Duplicate post',newTemplate:'+ My template',niche:'Niche',language:'Language',hashtags:'Hashtags',useTemplate:'Use in post',builtin:'Built-in',myTemplate:'Mine',remindersTitle:'⏰ Publish reminders (in-app only)',postNow:'Post now',overdueReady:'Overdue ready',snooze:'Snooze 1 day',markPublished:'Mark published',noReminders:'No ready posts due. Good job!',bulkWeek:'Add posts for the week',addWeekPosts:'Add week posts',copyWeek:'Copy week → next week',time:'Time',clientApproval:'Client approval',approvalSub:'Review the planned posts. Approve, or ask for a change with a comment. No login needed.',approve:'✅ Approve',requestChanges:'✏️ Request changes',commentPlaceholder:'What should change?',approved:'Approved',changesRequested:'Changes requested',pendingApproval:'Waiting approval',approvalLink:'Client approval link',generateLink:'Generate link',regenerateLink:'Regenerate link',revokeLink:'Revoke',copyLink:'Copy link',linkActive:'Link active',linkNone:'No link yet',linkOnce:'Copy it now — shown once for safety.',weekAdded:'posts added for the week ✅',weekCopied:'posts copied to next week ✅',yourName:'Your name (optional)',linkInvalid:'This approval link is invalid or was revoked.',thanksApproval:'Saved ✅ Thank you!'});
Object.assign(I18N.fr,{templates:'Modèles',weekPlanner:'Planning semaine',insertTemplate:'Insérer le modèle',copyCaption:'Copier le texte',copied:'Copié !',duplicate:'Dupliquer',duplicatePost:'Dupliquer la publication',newTemplate:'+ Mon modèle',niche:'Niche',language:'Langue',hashtags:'Hashtags',useTemplate:'Utiliser',builtin:'Intégré',myTemplate:'À moi',remindersTitle:'⏰ Rappels de publication (dans l\'app seulement)',postNow:'Publier maintenant',overdueReady:'Prêt en retard',snooze:'Reporter 1 jour',markPublished:'Marquer publié',noReminders:'Aucune publication prête due. Bravo !',bulkWeek:'Ajouter les publications de la semaine',addWeekPosts:'Ajouter la semaine',copyWeek:'Copier → semaine suivante',time:'Heure',clientApproval:'Approbation client',approvalSub:'Vérifiez les publications prévues. Approuvez, ou demandez un changement avec un commentaire. Sans connexion.',approve:'✅ Approuver',requestChanges:'✏️ Demander un changement',commentPlaceholder:'Que faut-il changer ?',approved:'Approuvé',changesRequested:'Changement demandé',pendingApproval:'En attente',approvalLink:'Lien d\'approbation client',generateLink:'Créer le lien',regenerateLink:'Recréer le lien',revokeLink:'Révoquer',copyLink:'Copier le lien',linkActive:'Lien actif',linkNone:'Pas encore de lien',linkOnce:'Copiez-le maintenant — affiché une seule fois.',weekAdded:'publications ajoutées ✅',weekCopied:'publications copiées à la semaine suivante ✅',yourName:'Votre nom (optionnel)',linkInvalid:'Ce lien est invalide ou révoqué.',thanksApproval:'Enregistré ✅ Merci !'});
Object.assign(I18N.ar,{templates:'القوالب',weekPlanner:'مخطط الأسبوع',insertTemplate:'إدخال القالب',copyCaption:'نسخ النص',copied:'تم النسخ!',duplicate:'تكرار',duplicatePost:'تكرار المنشور',newTemplate:'+ قالبي',niche:'المجال',language:'اللغة',hashtags:'الهاشتاغات',useTemplate:'استعمال في منشور',builtin:'جاهز',myTemplate:'ديالي',remindersTitle:'⏰ تذكيرات النشر (داخل التطبيق فقط)',postNow:'انشر الآن',overdueReady:'جاهز ومتأخر',snooze:'تأجيل يوم',markPublished:'تم النشر',noReminders:'لا منشورات جاهزة مستحقة. أحسنت!',bulkWeek:'أضف منشورات الأسبوع',addWeekPosts:'إضافة منشورات الأسبوع',copyWeek:'نسخ الأسبوع → الأسبوع القادم',time:'الوقت',clientApproval:'موافقة العميل',approvalSub:'راجع المنشورات المخططة. وافق، أو اطلب تغييراً بتعليق. بلا تسجيل دخول.',approve:'✅ موافقة',requestChanges:'✏️ طلب تغيير',commentPlaceholder:'شنو خاصو يتبدل؟',approved:'تمت الموافقة',changesRequested:'طلب تغيير',pendingApproval:'في انتظار الموافقة',approvalLink:'رابط موافقة العميل',generateLink:'إنشاء الرابط',regenerateLink:'إعادة إنشاء الرابط',revokeLink:'إلغاء الرابط',copyLink:'نسخ الرابط',linkActive:'الرابط مفعّل',linkNone:'لا رابط بعد',linkOnce:'انسخه الآن — يظهر مرة واحدة فقط.',weekAdded:'منشورات أُضيفت للأسبوع ✅',weekCopied:'منشورات نُسخت للأسبوع القادم ✅',yourName:'اسمك (اختياري)',linkInvalid:'هذا الرابط غير صالح أو تم إلغاؤه.',thanksApproval:'تم الحفظ ✅ شكراً!'});

let lang = localStorage.getItem('smm_lang') || 'en';
const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let me = null, brands = [], posts = [], templates = [], approvalUrls = {};
let authMode = 'login';
let calCursor = new Date(); calCursor.setDate(1);

async function api(path, opts = {}) {
  const r = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || ('HTTP ' + r.status));
  return data;
}
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('#langSelect').value = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  renderPricing();
  if (me) { renderDashboard(); renderPosts(); renderBrands(); renderCalendar(); renderTemplates(); renderWeek(); fillTemplateSelect(); renderAnalytics(); renderPlans(); if (me.role === 'admin') renderAdmin(); }
}
$('#langSelect').addEventListener('change', (e) => { lang = e.target.value; localStorage.setItem('smm_lang', lang); applyLang(); });

function renderPricing() {
  const card = (key, name, price, desc) => `<div class="price ${key === 'pro' ? 'pro' : ''}"><h3>${esc(name)}</h3><b>${price}</b>${key !== 'free' ? '<span>' + esc(t('perMonth')) + '</span>' : ''}<p class="muted">${desc}</p>${me && key !== 'free' ? `<button class="btn primary" data-upgrade="${key}">${esc(t('upgrade'))}</button>` : ''}</div>`;
  const html = `<p class="muted">${esc(t('pricingNote'))}</p><div class="pricegrid">
    ${card('free', t('free'), '0 DH', '1 brand · 30 posts/month · built-in templates')}
    ${card('pro', t('pro'), '99 DH', '5 brands · unlimited posts · own templates · approval links')}
    ${card('agency', t('agency'), '249 DH', 'Unlimited brands · everything')}</div>`;
  $('#pricingAuth').innerHTML = html; $('#pricingApp').innerHTML = html;
  document.querySelectorAll('[data-upgrade]').forEach((b) => b.onclick = () => upgradePlan(b.dataset.upgrade));
}

// ----- auth -----
function setAuthMode(mode) {
  authMode = mode;
  $('#tabLogin').classList.toggle('active', mode === 'login');
  $('#tabSignup').classList.toggle('active', mode === 'signup');
  $('#nameRow').classList.toggle('hidden', mode === 'login');
  $('#authSubmit').textContent = t(mode === 'login' ? 'login' : 'signup');
}
$('#tabLogin').onclick = () => setAuthMode('login');
$('#tabSignup').onclick = () => setAuthMode('signup');
$('#authForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#authError').textContent = '';
  try {
    const body = { name: $('#authName').value, email: $('#authEmail').value, password: $('#authPassword').value };
    const data = await api('/api/auth/' + authMode, { method: 'POST', body: JSON.stringify(body) });
    me = data.user; await enterApp();
  } catch (err) { $('#authError').textContent = err.message; }
});
$('#logoutBtn').onclick = async () => { await api('/api/auth/logout', { method: 'POST' }); location.reload(); };

async function enterApp() {
  $('#authView').classList.add('hidden'); $('#appView').classList.remove('hidden');
  $('#logoutBtn').classList.remove('hidden');
  const chip = $('#userChip'); chip.textContent = me.name; chip.classList.remove('hidden');
  await refresh();
}
async function refresh() {
  [brands, posts, templates] = await Promise.all([
    api('/api/brands').then((d) => d.brands),
    api('/api/posts').then((d) => d.posts),
    api('/api/templates').then((d) => d.templates),
  ]);
  renderDashboard(); renderPosts(); renderBrands(); renderCalendar(); renderTemplates(); renderWeek(); fillBrandSelect(); fillTemplateSelect();
  renderAnalytics(); renderPlans();
  if (me.role === 'admin') { $('#adminNavBtn').classList.remove('hidden'); renderAdmin(); }
}
const brandOf = (id) => brands.find((b) => b.id === id);
function postCard(p, withActions) {
  const b = brandOf(p.brandId);
  const when = p.scheduledAt ? new Date(p.scheduledAt).toLocaleString(lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
  return `<article class="post" style="border-inline-start-color:${esc(b ? b.colour : '#7c4dff')}">
    <strong>${esc(p.title)}</strong>
    <div class="meta"><span>${esc(b ? b.name : '')}</span><span>${esc(p.platform)}</span><span>${esc(when)}</span><span class="badge ${esc(p.status)}">${esc(p.status)}</span></div>
    ${p.caption ? `<p>${esc(p.caption)}</p>` : ''}
    ${p.approval && p.approval.status !== 'pending' ? `<p><span class="badge ${p.approval.status === 'approved' ? 'ready' : 'idea'}">${esc(p.approval.status === 'approved' ? t('approved') : t('changesRequested'))}</span>${p.approval.comment ? ' ' + esc(p.approval.comment) : ''}${p.approval.clientName ? ' — ' + esc(p.approval.clientName) : ''}</p>` : ''}
    ${p.publishedUrl ? `<p><a href="${esc(p.publishedUrl)}" target="_blank" rel="noopener">${esc(p.publishedUrl)}</a></p>` : ''}
    ${withActions ? `<div class="actions"><button class="btn ghost small" data-edit-post="${p.id}">${esc(t('edit'))}</button><button class="btn ghost small" data-copy-post="${p.id}">${esc(t('copyCaption'))}</button><button class="btn ghost small" data-dup-post="${p.id}">${esc(t('duplicate'))}</button><button class="btn danger small" data-del-post="${p.id}">${esc(t('del'))}</button></div>` : ''}
  </article>`;
}
async function renderDashboard() {
  if (!me) return;
  const d = await api('/api/dashboard');
  $('#statGrid').innerHTML = `
    <div class="stat today"><b>${d.counts.today}</b>${esc(t('today'))}</div>
    <div class="stat overdue"><b>${d.counts.overdue}</b>${esc(t('overdue'))}</div>
    <div class="stat"><b>${d.counts.thisWeek}</b>${esc(t('thisWeek'))}</div>
    <div class="stat"><b>${d.counts.upcoming}</b>${esc(t('upcoming'))}</div>`;
  const list = (title, arr) => `<h3>${esc(title)}</h3>` + (arr.length ? arr.map((p) => postCard(p, false)).join('') : `<p class="muted">${esc(t('none'))}</p>`);
  $('#dashLists').innerHTML = list(t('today'), d.today) + list(t('overdue'), d.overdue) + list(t('upcoming'), d.upcoming);
  renderReminders();
}
function renderPosts() {
  $('#postList').innerHTML = posts.length ? posts.map((p) => postCard(p, true)).join('') : `<p class="muted">${esc(t('none'))}</p>`;
  document.querySelectorAll('[data-edit-post]').forEach((btn) => btn.onclick = () => openPostForm(posts.find((p) => p.id === btn.dataset.editPost)));
  document.querySelectorAll('[data-del-post]').forEach((btn) => btn.onclick = async () => { if (confirm(t('confirmDelete'))) { await api('/api/posts/' + btn.dataset.delPost, { method: 'DELETE' }); refresh(); } });
  document.querySelectorAll('[data-copy-post]').forEach((btn) => btn.onclick = () => copyText((posts.find((p) => p.id === btn.dataset.copyPost) || {}).caption || '', btn));
  document.querySelectorAll('[data-dup-post]').forEach((btn) => btn.onclick = () => openDuplicate(posts.find((p) => p.id === btn.dataset.dupPost)));
}
function fillBrandSelect() {
  $('#postBrand').innerHTML = brands.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join('');
  $('#weekBrand').innerHTML = $('#postBrand').innerHTML;
}
function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso); const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function openPostForm(p) {
  $('#postForm').classList.remove('hidden');
  $('#postId').value = p ? p.id : '';
  if (p) { $('#postBrand').value = p.brandId || ''; $('#postTitle').value = p.title; $('#postCaption').value = p.caption || ''; $('#postPlatform').value = p.platform; $('#postStatus').value = p.status; $('#postWhen').value = toLocalInput(p.scheduledAt); $('#postMedia').value = p.mediaUrl || ''; $('#postPublishedUrl').value = p.publishedUrl || ''; }
  else { $('#postForm').reset(); $('#postWhen').value = toLocalInput(new Date(Date.now() + 3600e3).toISOString()); }
  $('#postForm').scrollIntoView({ behavior: 'smooth' });
}
$('#newPostBtn').onclick = () => openPostForm(null);
$('#postCancel').onclick = () => $('#postForm').classList.add('hidden');
$('#postForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#postError').textContent = '';
  const body = { brandId: $('#postBrand').value || null, title: $('#postTitle').value, caption: $('#postCaption').value, platform: $('#postPlatform').value, status: $('#postStatus').value, scheduledAt: $('#postWhen').value ? new Date($('#postWhen').value).toISOString() : null, mediaUrl: $('#postMedia').value, publishedUrl: $('#postPublishedUrl').value };
  try {
    const id = $('#postId').value;
    await api(id ? '/api/posts/' + id : '/api/posts', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
    $('#postForm').classList.add('hidden'); refresh();
  } catch (err) { $('#postError').textContent = err.message; }
});

// ----- brands -----
const PLATFORMS = ['instagram', 'facebook', 'tiktok', 'youtube', 'whatsapp', 'x', 'linkedin'];
$('#brandPlatforms').innerHTML = PLATFORMS.map((p) => `<label><input type="checkbox" value="${p}"> ${p}</label>`).join('');
function renderBrands() {
  $('#brandList').innerHTML = brands.length ? brands.map((b) => `
    <article class="brand"><strong><span class="dot" style="background:${esc(b.colour)}"></span>${esc(b.name)}</strong>
    <p class="muted">${esc((b.platforms || []).join(' · '))}<br>${esc(Object.values(b.handles || {}).join(' · '))}</p>
    <div class="actions row"><button class="btn ghost small" data-edit-brand="${b.id}">${esc(t('edit'))}</button><button class="btn danger small" data-del-brand="${b.id}">${esc(t('del'))}</button></div>
    <div class="approval-box"><strong>🔗 ${esc(t('approvalLink'))}</strong>
    <p class="muted small">${esc(b.approvalLink && b.approvalLink.active ? t('linkActive') : t('linkNone'))}</p>
    ${approvalUrls[b.id] ? `<input readonly value="${esc(approvalUrls[b.id])}" onclick="this.select()"><p class="muted small">${esc(t('linkOnce'))}</p>` : ''}
    <div class="actions row">
      <button class="btn ghost small" data-gen-link="${b.id}">${esc(b.approvalLink && b.approvalLink.active ? t('regenerateLink') : t('generateLink'))}</button>
      ${approvalUrls[b.id] ? `<button class="btn ghost small" data-copy-link="${b.id}">${esc(t('copyLink'))}</button>` : ''}
      ${b.approvalLink && b.approvalLink.active ? `<button class="btn danger small" data-revoke-link="${b.id}">${esc(t('revokeLink'))}</button>` : ''}
    </div></div></article>`).join('')
    : `<p class="muted">${esc(t('none'))}</p>`;
  document.querySelectorAll('[data-edit-brand]').forEach((btn) => btn.onclick = () => openBrandForm(brands.find((b) => b.id === btn.dataset.editBrand)));
  document.querySelectorAll('[data-del-brand]').forEach((btn) => btn.onclick = async () => { if (confirm(t('confirmDelete'))) { await api('/api/brands/' + btn.dataset.delBrand, { method: 'DELETE' }); refresh(); } });
  document.querySelectorAll('[data-gen-link]').forEach((btn) => btn.onclick = async () => {
    const d = await api('/api/brands/' + btn.dataset.genLink + '/approval-link', { method: 'POST' });
    approvalUrls[btn.dataset.genLink] = location.origin + d.url; refresh();
  });
  document.querySelectorAll('[data-copy-link]').forEach((btn) => btn.onclick = () => copyText(approvalUrls[btn.dataset.copyLink], btn));
  document.querySelectorAll('[data-revoke-link]').forEach((btn) => btn.onclick = async () => {
    await api('/api/brands/' + btn.dataset.revokeLink + '/approval-link', { method: 'DELETE' });
    delete approvalUrls[btn.dataset.revokeLink]; refresh();
  });
}
function openBrandForm(b) {
  $('#brandForm').classList.remove('hidden');
  $('#brandId').value = b ? b.id : '';
  $('#brandName').value = b ? b.name : '';
  $('#brandColour').value = b ? b.colour : '#7c4dff';
  $('#brandHandle').value = b ? (Object.values(b.handles || {})[0] || '') : '';
  document.querySelectorAll('#brandPlatforms input').forEach((cb) => { cb.checked = !!(b && (b.platforms || []).includes(cb.value)); });
  $('#brandForm').scrollIntoView({ behavior: 'smooth' });
}
$('#newBrandBtn').onclick = () => openBrandForm(null);
$('#brandCancel').onclick = () => $('#brandForm').classList.add('hidden');
$('#brandForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#brandError').textContent = '';
  const platforms = [...document.querySelectorAll('#brandPlatforms input:checked')].map((cb) => cb.value);
  const handle = $('#brandHandle').value.trim();
  const body = { name: $('#brandName').value, colour: $('#brandColour').value, platforms, handles: handle && platforms[0] ? { [platforms[0]]: handle } : {} };
  try {
    const id = $('#brandId').value;
    await api(id ? '/api/brands/' + id : '/api/brands', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
    $('#brandForm').classList.add('hidden'); refresh();
  } catch (err) { $('#brandError').textContent = err.message; }
});

// ----- calendar -----
async function renderCalendar() {
  if (!me) return;
  const y = calCursor.getFullYear(), m = calCursor.getMonth() + 1;
  $('#calTitle').textContent = calCursor.toLocaleDateString(lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric' });
  const d = await api(`/api/calendar?year=${y}&month=${m}`);
  const first = new Date(y, m - 1, 1);
  const startOffset = (first.getDay() + 6) % 7; // Mon first
  const daysInMonth = new Date(y, m, 0).getDate();
  const todayStr = new Date().toDateString();
  const heads = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((h) => `<div class="calhead">${h}</div>`).join('');
  let cells = '<div class="calday empty"></div>'.repeat(startOffset);
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(y, m - 1, day);
    const evs = d.posts.filter((p) => new Date(p.scheduledAt).toDateString() === date.toDateString());
    cells += `<div class="calday ${date.toDateString() === todayStr ? 'today' : ''}"><span class="num">${day}</span>` +
      evs.map((p) => { const b = brandOf(p.brandId); return `<span class="ev" style="background:${esc(b ? b.colour : '#7c4dff')}">${esc(p.title)}</span>`; }).join('') + '</div>';
  }
  $('#calGrid').innerHTML = heads + cells;
  $('#calAgenda').innerHTML = d.posts.length ? d.posts.map((p) => postCard(p, false)).join('') : `<p class="muted">${esc(t('none'))}</p>`;
}
$('#calPrev').onclick = () => { calCursor.setMonth(calCursor.getMonth() - 1); renderCalendar(); };
$('#calNext').onclick = () => { calCursor.setMonth(calCursor.getMonth() + 1); renderCalendar(); };

// ----- nav -----
document.querySelectorAll('.navbtn').forEach((btn) => btn.onclick = () => {
  document.querySelectorAll('.navbtn').forEach((b) => b.classList.toggle('active', b === btn));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('hidden', v.id !== 'view-' + btn.dataset.view));
});


// ----- Phase 2: copy, reminders, templates, duplicate, week, approval -----
async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text || ''); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text || '';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  if (btn) { const old = btn.textContent; btn.textContent = t('copied'); setTimeout(() => { btn.textContent = old; }, 1500); }
}
async function renderReminders() {
  if (!me) return;
  const d = await api('/api/reminders');
  const item = (post, label) => `<article class="post reminder">
    <strong>${label}: ${esc(post.title)}</strong>
    <div class="meta"><span>${esc((brandOf(post.brandId) || {}).name || '')}</span><span>${esc(post.platform)}</span></div>
    ${post.caption ? `<p>${esc(post.caption)}</p>` : ''}
    <div class="actions row wrap-row">
      <button class="btn primary small" data-rem-pub="${post.id}">${esc(t('markPublished'))}</button>
      <button class="btn ghost small" data-rem-copy="${post.id}">${esc(t('copyCaption'))}</button>
      <button class="btn ghost small" data-rem-snooze="${post.id}">${esc(t('snooze'))}</button>
    </div></article>`;
  $('#reminderBox').innerHTML = `<div class="card reminder-card"><h3>${esc(t('remindersTitle'))}</h3>` +
    (d.counts.total
      ? d.overdueReady.map((x) => item(x, '🔴 ' + t('overdueReady'))).join('') + d.postNow.map((x) => item(x, '🟢 ' + t('postNow'))).join('')
      : `<p class="muted">${esc(t('noReminders'))}</p>`) + '</div>';
  const all = [...d.overdueReady, ...d.postNow];
  document.querySelectorAll('[data-rem-pub]').forEach((b) => b.onclick = async () => { await api(`/api/posts/${b.dataset.remPub}/mark-published`, { method: 'POST', body: '{}' }); refresh(); });
  document.querySelectorAll('[data-rem-snooze]').forEach((b) => b.onclick = async () => { await api(`/api/posts/${b.dataset.remSnooze}/snooze`, { method: 'POST', body: JSON.stringify({ hours: 24 }) }); refresh(); });
  document.querySelectorAll('[data-rem-copy]').forEach((b) => b.onclick = () => copyText((all.find((x) => x.id === b.dataset.remCopy) || {}).caption || '', b));
}
const templateCaption = (tpl) => tpl.text + (tpl.hashtags && tpl.hashtags.length ? '\n' + tpl.hashtags.join(' ') : '');
function fillTemplateSelect() {
  const sel = $('#postTemplate'); if (!sel) return;
  sel.innerHTML = templates.map((x) => `<option value="${x.id}">${esc(x.niche)} · ${esc(x.language)} · ${esc(x.title)}</option>`).join('');
}
$('#insertTemplateBtn').onclick = () => {
  const tpl = templates.find((x) => x.id === $('#postTemplate').value);
  if (!tpl) return;
  const box = $('#postCaption');
  box.value = box.value.trim() ? box.value.trim() + '\n' + templateCaption(tpl) : templateCaption(tpl);
  box.focus();
};
$('#copyCaptionBtn').onclick = (e) => copyText($('#postCaption').value, e.target);

function renderTemplates() {
  if (!me) return;
  const niche = $('#tplNicheFilter').value, language = $('#tplLangFilter').value;
  const list = templates.filter((x) => (!niche || x.niche === niche) && (!language || x.language === language));
  $('#templateList').innerHTML = list.length ? list.map((x) => `<article class="post">
    <strong>${esc(x.title)}</strong>
    <div class="meta"><span class="badge">${esc(x.niche)}</span><span class="badge">${esc(x.language)}</span><span class="badge">${esc(x.builtin ? t('builtin') : t('myTemplate'))}</span></div>
    <p>${esc(x.text)}</p><p class="muted">${esc((x.hashtags || []).join(' '))}</p>
    <div class="actions row wrap-row">
      <button class="btn primary small" data-use-tpl="${x.id}">${esc(t('useTemplate'))}</button>
      <button class="btn ghost small" data-copy-tpl="${x.id}">${esc(t('copyCaption'))}</button>
      ${x.builtin ? '' : `<button class="btn ghost small" data-edit-tpl="${x.id}">${esc(t('edit'))}</button><button class="btn danger small" data-del-tpl="${x.id}">${esc(t('del'))}</button>`}
    </div></article>`).join('') : `<p class="muted">${esc(t('none'))}</p>`;
  document.querySelectorAll('[data-use-tpl]').forEach((b) => b.onclick = () => {
    const tpl = templates.find((x) => x.id === b.dataset.useTpl);
    document.querySelector('[data-view="posts"]').click();
    openPostForm(null); $('#postCaption').value = templateCaption(tpl);
  });
  document.querySelectorAll('[data-copy-tpl]').forEach((b) => b.onclick = () => copyText(templateCaption(templates.find((x) => x.id === b.dataset.copyTpl)), b));
  document.querySelectorAll('[data-edit-tpl]').forEach((b) => b.onclick = () => openTemplateForm(templates.find((x) => x.id === b.dataset.editTpl)));
  document.querySelectorAll('[data-del-tpl]').forEach((b) => b.onclick = async () => { if (confirm(t('confirmDelete'))) { await api('/api/templates/' + b.dataset.delTpl, { method: 'DELETE' }); refresh(); } });
}
$('#tplNicheFilter').addEventListener('change', renderTemplates);
$('#tplLangFilter').addEventListener('change', renderTemplates);
function openTemplateForm(x) {
  $('#templateForm').classList.remove('hidden');
  $('#templateId').value = x ? x.id : '';
  $('#templateTitle').value = x ? x.title : '';
  $('#templateNiche').value = x ? x.niche : 'general';
  $('#templateLanguage').value = x ? x.language : 'darija';
  $('#templateText').value = x ? x.text : '';
  $('#templateHashtags').value = x ? (x.hashtags || []).join(' ') : '';
  $('#templateForm').scrollIntoView({ behavior: 'smooth' });
}
$('#newTemplateBtn').onclick = () => openTemplateForm(null);
$('#templateCancel').onclick = () => $('#templateForm').classList.add('hidden');
$('#templateForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#templateError').textContent = '';
  const body = { title: $('#templateTitle').value, niche: $('#templateNiche').value, language: $('#templateLanguage').value, text: $('#templateText').value, hashtags: $('#templateHashtags').value };
  try {
    const id = $('#templateId').value;
    await api(id ? '/api/templates/' + id : '/api/templates', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
    $('#templateForm').classList.add('hidden'); refresh();
  } catch (err) { $('#templateError').textContent = err.message; }
});

function openDuplicate(post) {
  if (!post) return;
  $('#duplicateForm').classList.remove('hidden');
  $('#duplicateId').value = post.id;
  $('#duplicateTitle').textContent = post.title;
  const base = post.scheduledAt ? new Date(post.scheduledAt) : new Date();
  base.setDate(base.getDate() + 1);
  $('#duplicateWhen').value = toLocalInput(base.toISOString());
  $('#duplicatePlatform').value = post.platform;
  $('#duplicateForm').scrollIntoView({ behavior: 'smooth' });
}
$('#duplicateCancel').onclick = () => $('#duplicateForm').classList.add('hidden');
$('#duplicateForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#duplicateError').textContent = '';
  try {
    await api('/api/posts/' + $('#duplicateId').value + '/duplicate', {
      method: 'POST',
      body: JSON.stringify({ scheduledAt: $('#duplicateWhen').value ? new Date($('#duplicateWhen').value).toISOString() : null, platform: $('#duplicatePlatform').value }),
    });
    $('#duplicateForm').classList.add('hidden'); refresh();
  } catch (err) { $('#duplicateError').textContent = err.message; }
});

const dayName = (d) => d.toLocaleDateString(lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
async function renderWeek() {
  if (!me) return;
  const d = await api('/api/week');
  $('#weekTitle').textContent = dayName(new Date(d.weekStart)) + ' → ' + dayName(new Date(new Date(d.weekEnd) - 864e5));
  $('#weekDays').innerHTML = d.days.map((day) => `<div class="card week-day"><strong>${esc(dayName(new Date(day.date)))}</strong>` +
    (day.posts.length ? day.posts.map((x) => postCard(x, false)).join('') : `<p class="muted small">${esc(t('none'))}</p>`) + '</div>').join('');
  const monday = new Date(d.weekStart);
  $('#weekInputs').innerHTML = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday); date.setDate(date.getDate() + i);
    return `<label><span>${esc(dayName(date))}</span><input data-week-day="${i}" placeholder="${esc(t('title'))}…"></label>`;
  }).join('');
}
$('#weekForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#weekError').textContent = ''; $('#weekOk').textContent = '';
  const items = [...document.querySelectorAll('[data-week-day]')]
    .map((input) => ({ dayOffset: Number(input.dataset.weekDay), title: input.value.trim() }))
    .filter((x) => x.title);
  try {
    const d = await api('/api/week/bulk', { method: 'POST', body: JSON.stringify({ brandId: $('#weekBrand').value, platform: $('#weekPlatform').value, time: $('#weekTime').value, status: 'draft', items }) });
    $('#weekOk').textContent = d.count + ' ' + t('weekAdded');
    refresh();
  } catch (err) { $('#weekError').textContent = err.message; }
});
$('#copyWeekBtn').onclick = async () => {
  $('#weekError').textContent = ''; $('#weekOk').textContent = '';
  try {
    const d = await api('/api/week/copy', { method: 'POST', body: '{}' });
    $('#weekOk').textContent = d.count + ' ' + t('weekCopied');
    refresh();
  } catch (err) { $('#weekError').textContent = err.message; }
};

// ----- public client approval page (/approve/<token>, no login) -----
async function renderApprove(token) {
  $('#authView').classList.add('hidden'); $('#appView').classList.add('hidden');
  $('#approveView').classList.remove('hidden');
  let data;
  try { data = await api('/api/approve/' + encodeURIComponent(token)); }
  catch { $('#approveContent').innerHTML = `<div class="card"><p class="error">${esc(t('linkInvalid'))}</p></div>`; return; }
  const b = data.brand;
  $('#approveContent').innerHTML = `<div class="card"><strong><span class="dot" style="background:${esc(b.colour)}"></span>${esc(b.name)}</strong>
    <p class="muted">${esc((b.platforms || []).join(' · '))}</p>
    <label><span>${esc(t('yourName'))}</span><input id="clientName"></label></div>` +
    (data.posts.length ? data.posts.map((post) => `<article class="post" style="border-inline-start-color:${esc(b.colour)}">
      <strong>${esc(post.title)}</strong>
      <div class="meta"><span>${esc(post.platform)}</span><span>${esc(post.scheduledAt ? new Date(post.scheduledAt).toLocaleString() : '—')}</span>
      <span class="badge ${post.approval.status === 'approved' ? 'ready' : 'idea'}">${esc(post.approval.status === 'approved' ? t('approved') : post.approval.status === 'changes_requested' ? t('changesRequested') : t('pendingApproval'))}</span></div>
      ${post.caption ? `<p>${esc(post.caption)}</p>` : ''}
      ${post.approval.comment ? `<p class="muted">💬 ${esc(post.approval.comment)}</p>` : ''}
      <label><span>${esc(t('commentPlaceholder'))}</span><input data-approve-comment="${post.id}"></label>
      <p class="ok" data-approve-ok="${post.id}"></p>
      <div class="actions row wrap-row">
        <button class="btn primary" data-approve="${post.id}">${esc(t('approve'))}</button>
        <button class="btn ghost" data-changes="${post.id}">${esc(t('requestChanges'))}</button>
      </div></article>`).join('') : `<p class="muted">${esc(t('none'))}</p>`);
  const act = async (postId, action) => {
    const comment = document.querySelector(`[data-approve-comment="${postId}"]`).value;
    try {
      await api(`/api/approve/${encodeURIComponent(token)}/posts/${postId}`, {
        method: 'POST',
        body: JSON.stringify({ action, comment, clientName: $('#clientName').value }),
      });
      document.querySelector(`[data-approve-ok="${postId}"]`).textContent = t('thanksApproval');
      setTimeout(() => renderApprove(token), 900);
    } catch (err) { alert(err.message); }
  };
  document.querySelectorAll('[data-approve]').forEach((btn) => btn.onclick = () => act(btn.dataset.approve, 'approve'));
  document.querySelectorAll('[data-changes]').forEach((btn) => btn.onclick = () => act(btn.dataset.changes, 'request_changes'));
}


// ----- Phase 3: analytics, plans, admin, reset -----
Object.assign(I18N.en,{analyticsNav:'Analytics',analyticsNote:'Manual entry only — official Meta/TikTok/YouTube APIs are NOT connected. Type the numbers you see in each app.',addMetric:'Add numbers (snapshot)',date:'Date',followers:'Followers',reach:'Reach',engagement:'Engagement',clicks:'Clicks',orders:'Orders',bestPosts:'Best posts (manual results)',publishedPost:'Published post',weeklyReport:'Weekly report (WhatsApp-ready)',generateReport:'Generate',copyReport:'Copy report',upgrade:'Upgrade (manual payment)',currentPlan:'Your plan',usage:'Usage',upgradeOrders:'Upgrade orders',admin:'Admin',adminNote:'Demo staging admin — remove before launch. Email not connected (reset links shared manually).',users:'Users',backupWarn:'Backup contains password hashes — keep it secret.',resetPassword:'Reset password',newPassword:'New password',suspend:'Suspend',unsuspend:'Unsuspend',resetLink:'Reset link',confirm:'Confirm payment',reject:'Reject',pending:'Pending',confirmed:'Confirmed',rejected:'Rejected',demoData:'demo data',noPublished:'No published posts yet — mark a post published first.',orderCreated:'Order created. Keep this reference; admin activates after manual payment confirmation (payment not connected).'});
Object.assign(I18N.fr,{analyticsNav:'Statistiques',analyticsNote:'Saisie manuelle seulement — APIs officielles Meta/TikTok/YouTube NON connectées. Tapez les chiffres vus dans chaque app.',addMetric:'Ajouter des chiffres',date:'Date',followers:'Abonnés',reach:'Portée',engagement:'Engagement',clicks:'Clics',orders:'Commandes',bestPosts:'Meilleures publications (résultats manuels)',publishedPost:'Publication publiée',weeklyReport:'Rapport hebdomadaire (prêt WhatsApp)',generateReport:'Générer',copyReport:'Copier le rapport',upgrade:'Passer au supérieur (paiement manuel)',currentPlan:'Votre formule',usage:'Utilisation',upgradeOrders:'Commandes de mise à niveau',admin:'Admin',adminNote:'Admin démo staging — à retirer avant lancement. Email non connecté (liens partagés manuellement).',users:'Utilisateurs',backupWarn:'La sauvegarde contient les hashes de mots de passe — gardez-la secrète.',resetPassword:'Réinitialiser le mot de passe',newPassword:'Nouveau mot de passe',suspend:'Suspendre',unsuspend:'Réactiver',resetLink:'Lien de réinitialisation',confirm:'Confirmer le paiement',reject:'Rejeter',pending:'En attente',confirmed:'Confirmée',rejected:'Rejetée',demoData:'données démo',noPublished:'Aucune publication publiée — marquez-en une publiée d\'abord.',orderCreated:'Commande créée. Gardez cette référence ; l\'admin active après confirmation manuelle du paiement (paiement non connecté).'});
Object.assign(I18N.ar,{analyticsNav:'الإحصائيات',analyticsNote:'إدخال يدوي فقط — الواجهات الرسمية Meta/TikTok/YouTube غير متصلة. اكتب الأرقام التي تراها في كل تطبيق.',addMetric:'أضف الأرقام',date:'التاريخ',followers:'المتابعون',reach:'الوصول',engagement:'التفاعل',clicks:'النقرات',orders:'الطلبات',bestPosts:'أفضل المنشورات (نتائج يدوية)',publishedPost:'منشور منشور',weeklyReport:'تقرير الأسبوع (جاهز لواتساب)',generateReport:'إنشاء',copyReport:'نسخ التقرير',upgrade:'الترقية (دفع يدوي)',currentPlan:'خطتك',usage:'الاستعمال',upgradeOrders:'طلبات الترقية',admin:'المشرف',adminNote:'مشرف تجريبي — يُحذف قبل الإطلاق. البريد غير متصل (روابط إعادة التعيين تُشارك يدوياً).',users:'المستخدمون',backupWarn:'النسخة الاحتياطية تحتوي على تجزئات كلمات المرور — حافظ على سريتها.',resetPassword:'إعادة تعيين كلمة المرور',newPassword:'كلمة مرور جديدة',suspend:'إيقاف',unsuspend:'إعادة تفعيل',resetLink:'رابط إعادة التعيين',confirm:'تأكيد الدفع',reject:'رفض',pending:'في الانتظار',confirmed:'مؤكدة',rejected:'مرفوضة',demoData:'بيانات تجريبية',noPublished:'لا منشورات منشورة بعد — علّم منشوراً كمنشور أولاً.',orderCreated:'تم إنشاء الطلب. احتفظ بهذا المرجع؛ المشرف يفعّل بعد تأكيد الدفع يدوياً (الدفع غير متصل).'});

let analyticsData = null;
const fmtDelta = (n) => (n === null || n === undefined ? '' : ` <span class="${n >= 0 ? 'ok' : 'error'}">(${n >= 0 ? '+' : ''}${n})</span>`);
async function renderAnalytics() {
  if (!me || !$('#analyticsBrand')) return;
  const sel = $('#analyticsBrand');
  const keep = sel.value;
  sel.innerHTML = brands.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join('');
  if (keep && brands.some((b) => b.id === keep)) sel.value = keep;
  const brandId = sel.value;
  const platform = $('#analyticsPlatform').value;
  const qs = new URLSearchParams();
  if (brandId) qs.set('brandId', brandId);
  if (platform) qs.set('platform', platform);
  try { analyticsData = await api('/api/analytics?' + qs.toString()); } catch { return; }
  const latest = analyticsData.latest;
  $('#analyticsSummary').innerHTML = latest.length ? latest.map((m) => {
    const b = brandOf(m.brandId);
    return `<div class="card"><strong><span class="dot" style="background:${esc(b ? b.colour : '#7c4dff')}"></span>${esc(b ? b.name : '')} · ${esc(m.platform)}</strong>
      <span class="muted small"> ${esc(m.date)}${m.demo ? ' · ' + esc(t('demoData')) : ''}</span>
      <div class="statgrid">
        <div class="stat"><b>${m.followers}</b>${esc(t('followers'))}${m.delta ? fmtDelta(m.delta.followers) : ''}</div>
        <div class="stat"><b>${m.reach}</b>${esc(t('reach'))}${m.delta ? fmtDelta(m.delta.reach) : ''}</div>
        <div class="stat"><b>${m.engagement}</b>${esc(t('engagement'))}${m.delta ? fmtDelta(m.delta.engagement) : ''}</div>
        <div class="stat"><b>${m.orders}</b>${esc(t('orders'))}${m.delta ? fmtDelta(m.delta.orders) : ''}</div>
      </div></div>`;
  }).join('') : `<p class="muted">${esc(t('none'))}</p>`;
  // SVG bar chart: followers over time (selected brand/platform series)
  const series = analyticsData.metrics;
  if (series.length) {
    const max = Math.max(...series.map((m) => m.followers), 1);
    const w = 640, h = 180, bw = Math.max(18, Math.floor(w / series.length) - 8);
    const bars = series.map((m, i) => {
      const bh = Math.max(4, Math.round((m.followers / max) * (h - 40)));
      const x = 10 + i * (bw + 8), y = h - 24 - bh;
      return `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="#7c4dff"><title>${esc(m.date)}: ${m.followers}</title></rect>
        <text x="${x + bw / 2}" y="${h - 8}" fill="#9aa3b8" font-size="10" text-anchor="middle">${esc(m.date.slice(5))}</text>
        <text x="${x + bw / 2}" y="${y - 4}" fill="#f2f4fa" font-size="11" text-anchor="middle">${m.followers}</text>`;
    }).join('');
    $('#analyticsChart').innerHTML = `<div class="card"><strong>${esc(t('followers'))}</strong><svg viewBox="0 0 ${Math.max(w, series.length * (bw + 8) + 20)} ${h}" style="width:100%;height:auto" role="img">${bars}</svg></div>`;
  } else $('#analyticsChart').innerHTML = '';
  $('#metricList').innerHTML = [...series].reverse().map((m) => `<article class="post">
    <strong>${esc(m.date)} · ${esc(m.platform)}</strong>${m.demo ? ` <span class="badge">${esc(t('demoData'))}</span>` : ''}
    <div class="meta"><span>${esc(t('followers'))} ${m.followers}${m.delta ? fmtDelta(m.delta.followers) : ''}</span><span>${esc(t('reach'))} ${m.reach}</span><span>${esc(t('engagement'))} ${m.engagement}</span><span>${esc(t('clicks'))} ${m.clicks}</span><span>${esc(t('orders'))} ${m.orders}</span></div>
    <div class="actions row"><button class="btn ghost small" data-edit-metric="${m.id}">${esc(t('edit'))}</button><button class="btn danger small" data-del-metric="${m.id}">${esc(t('del'))}</button></div>
  </article>`).join('');
  document.querySelectorAll('[data-edit-metric]').forEach((b) => b.onclick = () => {
    const m = series.find((x) => x.id === b.dataset.editMetric); if (!m) return;
    $('#metricId').value = m.id; $('#metricDate').value = m.date; $('#metricPlatform').value = m.platform;
    $('#metricFollowers').value = m.followers; $('#metricReach').value = m.reach; $('#metricEngagement').value = m.engagement;
    $('#metricClicks').value = m.clicks; $('#metricOrders').value = m.orders;
    $('#metricCancel').classList.remove('hidden');
    $('#metricForm').scrollIntoView({ behavior: 'smooth' });
  });
  document.querySelectorAll('[data-del-metric]').forEach((b) => b.onclick = async () => {
    if (confirm(t('confirmDelete'))) { await api('/api/metrics/' + b.dataset.delMetric, { method: 'DELETE' }); renderAnalytics(); }
  });
  const published = posts.filter((x) => x.status === 'published');
  $('#statsPost').innerHTML = published.length
    ? published.map((x) => `<option value="${x.id}">${esc(x.title)} (${esc(x.platform)})</option>`).join('')
    : `<option value="">${esc(t('noPublished'))}</option>`;
  $('#bestPostList').innerHTML = analyticsData.bestPosts.length ? analyticsData.bestPosts.map((x, i) => `<article class="post">
    <strong>${i + 1}. 🏆 ${esc(x.post.title)}</strong>${x.demo ? ` <span class="badge">${esc(t('demoData'))}</span>` : ''}
    <div class="meta"><span>${esc(x.post.platform)}</span><span>${x.views} views</span><span>${x.likes} likes</span><span>${x.comments} comments</span><span>${x.shares || 0} shares</span></div>
    ${x.post.publishedUrl ? `<p><a href="${esc(x.post.publishedUrl)}" target="_blank" rel="noopener">${esc(x.post.publishedUrl)}</a></p>` : ''}
  </article>`).join('') : `<p class="muted">${esc(t('none'))}</p>`;
}
$('#analyticsBrand').addEventListener('change', renderAnalytics);
$('#analyticsPlatform').addEventListener('change', renderAnalytics);
$('#metricDate').value = new Date().toISOString().slice(0, 10);
$('#metricCancel').onclick = () => { $('#metricForm').reset(); $('#metricId').value = ''; $('#metricDate').value = new Date().toISOString().slice(0, 10); $('#metricCancel').classList.add('hidden'); };
$('#metricForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#metricError').textContent = '';
  const body = { brandId: $('#analyticsBrand').value, platform: $('#metricPlatform').value, date: $('#metricDate').value,
    followers: Number($('#metricFollowers').value), reach: Number($('#metricReach').value || 0),
    engagement: Number($('#metricEngagement').value || 0), clicks: Number($('#metricClicks').value || 0), orders: Number($('#metricOrders').value || 0) };
  try {
    const id = $('#metricId').value;
    await api(id ? '/api/metrics/' + id : '/api/metrics', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
    $('#metricCancel').click(); renderAnalytics();
  } catch (err) { $('#metricError').textContent = err.message; }
});
$('#postStatsForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('#statsError').textContent = '';
  try {
    await api('/api/post-stats', { method: 'POST', body: JSON.stringify({ postId: $('#statsPost').value,
      views: Number($('#statsViews').value || 0), likes: Number($('#statsLikes').value || 0),
      comments: Number($('#statsComments').value || 0), shares: Number($('#statsShares').value || 0) }) });
    renderAnalytics();
  } catch (err) { $('#statsError').textContent = err.message; }
});
async function generateReport() {
  const qs = new URLSearchParams({ lang: $('#reportLang').value });
  if ($('#analyticsBrand').value) qs.set('brandId', $('#analyticsBrand').value);
  const d = await api('/api/analytics/report?' + qs.toString());
  $('#reportText').value = d.report;
  return d.report;
}
$('#reportBtn').onclick = () => generateReport().catch((e) => { $('#reportText').value = e.message; });
$('#reportCopyBtn').onclick = async (e) => { if (!$('#reportText').value) await generateReport(); copyText($('#reportText').value, e.target); };

// ----- plans -----
async function upgradePlan(plan) {
  try {
    const d = await api('/api/plans/order', { method: 'POST', body: JSON.stringify({ plan }) });
    alert(t('orderCreated') + '\n' + d.order.reference + ' — ' + (d.order.amountCentimes / 100) + ' DH');
    renderPlans();
  } catch (err) { alert(err.message); }
}
async function renderPlans() {
  if (!me || !$('#planCurrent')) return;
  renderPricing();
  try {
    const d = await api('/api/plans');
    $('#planCurrent').innerHTML = `<div class="card"><strong>${esc(t('currentPlan'))}: ${esc(d.current.toUpperCase())}</strong>
      ${d.planExpiresAt ? `<span class="muted"> · until ${esc(d.planExpiresAt.slice(0, 10))}</span>` : ''}
      <p class="muted">${esc(t('usage'))}: ${d.usage.brands}${d.limits.brands ? ' / ' + d.limits.brands : ''} brands · ${d.usage.postsThisMonth}${d.limits.postsPerMonth ? ' / ' + d.limits.postsPerMonth : ''} posts this month · ${esc(d.payment)}</p></div>`;
    $('#planOrders').innerHTML = d.orders.length ? `<h3>${esc(t('upgradeOrders'))}</h3>` + d.orders.map((o) => `<article class="post">
      <strong>${esc(o.reference)}</strong> <span class="badge">${esc(o.plan)}</span> <span class="badge">${esc(t(o.status) || o.status)}</span>
      <div class="meta"><span>${o.amountCentimes / 100} DH</span><span>${esc(o.createdAt.slice(0, 10))}</span></div></article>`).join('') : '';
  } catch { /* not logged in */ }
}

// ----- admin -----
async function renderAdmin() {
  if (!me || me.role !== 'admin') return;
  const [stats, users, orders] = await Promise.all([api('/api/admin/stats'), api('/api/admin/users'), api('/api/admin/orders')]);
  $('#adminStats').innerHTML = `<div class="statgrid">
    <div class="stat"><b>${stats.counts.users}</b>${esc(t('users'))}</div>
    <div class="stat"><b>${stats.counts.brands}</b>${esc(t('brands'))}</div>
    <div class="stat"><b>${stats.counts.posts}</b>${esc(t('posts'))}</div>
    <div class="stat"><b>${stats.counts.pendingOrders}</b>${esc(t('pending'))}</div></div>
    <p class="muted small">Store: ${esc(stats.store)} · Free ${stats.plans.free} · Pro ${stats.plans.pro} · Agency ${stats.plans.agency}</p>`;
  $('#adminOrders').innerHTML = orders.orders.length ? orders.orders.map((o) => `<article class="post">
    <strong>${esc(o.reference)}</strong> <span class="badge">${esc(o.plan)}</span> <span class="badge">${esc(t(o.status) || o.status)}</span>
    <div class="meta"><span>${esc(o.userEmail || '')}</span><span>${o.amountCentimes / 100} DH</span><span>${esc(o.createdAt.slice(0, 10))}</span></div>
    ${o.status === 'pending' ? `<div class="actions row"><button class="btn primary small" data-confirm-order="${o.id}">${esc(t('confirm'))}</button><button class="btn danger small" data-reject-order="${o.id}">${esc(t('reject'))}</button></div>` : ''}
  </article>`).join('') : `<p class="muted">${esc(t('none'))}</p>`;
  $('#adminUsers').innerHTML = users.users.map((u) => `<article class="post">
    <strong>${esc(u.name)}</strong> <span class="badge">${esc(u.role)}</span>${u.suspended ? ' <span class="badge idea">suspended</span>' : ''}
    <div class="meta"><span>${esc(u.email)}</span><span>${esc(u.workspace ? u.workspace.plan : '')}</span><span>${u.workspace ? u.workspace.brands : 0} brands</span></div>
    <div class="actions row wrap-row">
      <button class="btn ghost small" data-suspend-user="${u.id}" data-suspended="${u.suspended ? '1' : ''}">${esc(u.suspended ? t('unsuspend') : t('suspend'))}</button>
      <button class="btn ghost small" data-reset-user="${u.id}">${esc(t('resetLink'))}</button>
    </div><p class="ok small" data-reset-out="${u.id}"></p></article>`).join('');
  document.querySelectorAll('[data-confirm-order]').forEach((b) => b.onclick = async () => { await api('/api/admin/orders/' + b.dataset.confirmOrder + '/confirm', { method: 'POST', body: '{}' }); renderAdmin(); renderPlans(); });
  document.querySelectorAll('[data-reject-order]').forEach((b) => b.onclick = async () => { await api('/api/admin/orders/' + b.dataset.rejectOrder + '/reject', { method: 'POST', body: '{}' }); renderAdmin(); });
  document.querySelectorAll('[data-suspend-user]').forEach((b) => b.onclick = async () => {
    try { await api('/api/admin/users/' + b.dataset.suspendUser + '/suspend', { method: 'POST', body: JSON.stringify({ suspended: !b.dataset.suspended }) }); renderAdmin(); }
    catch (err) { alert(err.message); }
  });
  document.querySelectorAll('[data-reset-user]').forEach((b) => b.onclick = async () => {
    const d = await api('/api/admin/users/' + b.dataset.resetUser + '/reset-link', { method: 'POST', body: '{}' });
    document.querySelector(`[data-reset-out="${b.dataset.resetUser}"]`).textContent = location.origin + d.resetLink + ' (' + d.email + ')';
  });
}
$('#backupExportBtn').onclick = async () => {
  const d = await api('/api/admin/backup');
  const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'smm-platform-backup.json'; a.click(); URL.revokeObjectURL(a.href);
  $('#backupMsg').textContent = d.warning;
};
$('#backupImportFile').addEventListener('change', async (e) => {
  const file = e.target.files[0]; if (!file) return;
  if (!confirm(t('confirmDelete'))) return;
  try {
    const parsed = JSON.parse(await file.text());
    const d = await api('/api/admin/backup/import', { method: 'POST', body: JSON.stringify({ data: parsed.data || parsed }) });
    $('#backupMsg').textContent = 'Imported ✅ ' + JSON.stringify(d.counts);
    refresh();
  } catch (err) { $('#backupMsg').textContent = err.message; }
});

// ----- password reset page (/reset/<token>) -----
function renderReset(token) {
  $('#authView').classList.add('hidden'); $('#appView').classList.add('hidden');
  $('#resetView').classList.remove('hidden');
  $('#resetForm').addEventListener('submit', async (e) => {
    e.preventDefault(); $('#resetError').textContent = ''; $('#resetOk').textContent = '';
    try {
      await api('/api/auth/reset', { method: 'POST', body: JSON.stringify({ token, newPassword: $('#resetPassword').value }) });
      $('#resetOk').textContent = '✅ ' + t('login');
      setTimeout(() => { location.href = '/'; }, 1200);
    } catch (err) { $('#resetError').textContent = err.message; }
  });
}

// ----- boot -----
(async () => {
  applyLang(); setAuthMode('login');
  const approvePath = location.pathname.match(/^\/approve\/(.+)$/);
  if (approvePath) { renderApprove(decodeURIComponent(approvePath[1])); return; }
  const resetPath = location.pathname.match(/^\/reset\/(.+)$/);
  if (resetPath) { renderReset(decodeURIComponent(resetPath[1])); return; }
  try { const d = await api('/api/me'); me = d.user; await enterApp(); }
  catch { $('#authView').classList.remove('hidden'); }
})();
