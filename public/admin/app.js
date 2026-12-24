const SUPABASE_URL = 'https://yuezzhdrhukfuuxvrnza.supabase.co';
const SUPABASE_KEY = 'sb_publishable_LsbpdiYI6GHwS4xRBManZg_S4qiuEEJ';
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let profile = null, savedRange = null;
const app = document.getElementById('app'), nav = document.getElementById('nav');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean = h => DOMPurify.sanitize(h);
const role = () => profile?.role;
const isAdmin = () => role() === 'admin';
const isStaff = () => ['admin', 'editor', 'moderator'].includes(role());
const canWrite = () => !!profile && (profile.can_post || ['admin', 'editor'].includes(role()));
const canEdit = p => profile && (p.author_id === profile.id || ['admin', 'editor'].includes(role()));
const canDelete = p => profile && (p.author_id === profile.id || isAdmin());
const date = d => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
const BRAND = 'Goldfish Cryptopedia', DEFAULT_DESC = 'Goldfish Cryptopedia explains Bitcoin, Ethereum, DeFi and Web3 with clear guides, daily news and analysis.';
function setSeo(title, desc) {
  document.title = title ? `${title} | ${BRAND}` : `${BRAND} | Crypto News, Guides and Explainers`;
  document.querySelector('meta[name=description]')?.setAttribute('content', (desc || DEFAULT_DESC).slice(0, 155));
}
const spinner = '<div class="text-center py-5"><div class="spinner-border text-primary" role="status"></div></div>';
const denied = () => app.innerHTML = '<div class="alert alert-warning">You don’t have access to this page.</div>';

function toast(msg, type = 'danger') {
  const t = document.createElement('div');
  t.className = `alert alert-${type} shadow-sm`; t.textContent = msg;
  document.getElementById('toasts').append(t);
  setTimeout(() => t.remove(), 4500);
}
function needLogin(action) {
  if (profile) return true;
  toast(`Log in or create an account to ${action}.`, 'warning');
  location.hash = '#/auth'; return false;
}

async function loadProfile() {
  const { data: { session } } = await sb.auth.getSession();
  profile = session ? (await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle()).data : null;
  nav.innerHTML = `<ul class="navbar-nav me-auto">
    <li class="nav-item"><a class="nav-link" href="/">View site</a></li>
    ${canWrite() ? '<li class="nav-item"><a class="nav-link" href="#/new">Write</a></li>' : ''}
    ${canWrite() || isStaff() ? '<li class="nav-item"><a class="nav-link" href="#/dashboard">Dashboard</a></li>' : ''}
    ${isAdmin() ? '<li class="nav-item"><a class="nav-link" href="#/users">Manage roles</a></li>' : ''}
  </ul>
  <div class="d-flex align-items-center gap-2">${profile
    ? `<span class="small text-body-secondary">${esc(profile.username)} (${role()})</span><button class="btn btn-outline-secondary btn-sm" data-act="logout">Log out</button>`
    : '<a class="btn btn-primary btn-sm" href="#/auth">Log in / Sign up</a>'}</div>`;
}

/* ---------- views ---------- */
async function home() {
  app.innerHTML = spinner;
  const { data, error } = await sb.from('posts').select('id,title,excerpt,cover_url,created_at,profiles!author_id(username)')
    .eq('status', 'published').order('created_at', { ascending: false }).limit(40);
  if (error) return app.innerHTML = `<div class="alert alert-danger">${esc(error.message)}</div>`;
  app.innerHTML = `<div class="row g-4">${data.map(p => `
    <article class="col-12"><a href="#/post/${p.id}" class="text-decoration-none text-reset">
    <div class="card post-card pb-4"><div class="row g-3 align-items-center">
      ${p.cover_url ? `<div class="col-md-4"><img class="w-100" src="${esc(p.cover_url)}" alt="" loading="lazy"></div>` : ''}
      <div class="col"><h2 class="h3">${esc(p.title)}</h2><p class="mb-1">${esc(p.excerpt)}</p>
      <small class="text-body-secondary">${esc(p.profiles?.username)} on ${date(p.created_at)}</small></div>
    </div></div></a></article>`).join('') || '<p class="lead">No posts yet. Check back soon.</p>'}</div>`;
}

async function postView(id) {
  app.innerHTML = spinner;
  const { data: p } = await sb.from('posts').select('*,profiles!author_id(username)').eq('id', id).maybeSingle();
  if (!p) return app.innerHTML = '<div class="alert alert-warning">Post not found.</div>';
  setSeo(p.title, p.excerpt);
  const [{ count }, mine, { data: cs }] = await Promise.all([
    sb.from('likes').select('*', { count: 'exact', head: true }).eq('post_id', id),
    profile ? sb.from('likes').select('post_id').eq('post_id', id).eq('user_id', profile.id).maybeSingle() : { data: null },
    sb.from('comments').select('*,profiles(username)').eq('post_id', id).order('created_at')]);
  const tree = pid => (cs || []).filter(c => c.parent_id === pid).map(c => `
    <div class="${pid ? 'reply' : 'border-bottom'} py-2"><strong>${esc(c.profiles?.username)}</strong>
    <small class="text-body-secondary ms-1">${date(c.created_at)}</small>
    <p class="mb-1" style="white-space:pre-wrap">${esc(c.body)}</p>
    <button class="btn btn-link btn-sm p-0" data-act="reply" data-id="${c.id}">Reply</button>
    ${profile && (c.user_id === profile.id || ['admin', 'moderator'].includes(role())) ? `<button class="btn btn-link btn-sm text-danger p-0 ms-2" data-act="delcomment" data-id="${c.id}">Delete</button>` : ''}
    <form class="d-none mt-2" data-form="reply" data-post="${id}" data-parent="${c.id}"><textarea class="form-control mb-2" rows="2" required maxlength="2000"></textarea><button class="btn btn-primary btn-sm">Post reply</button></form>
    ${tree(c.id)}</div>`).join('');
  app.innerHTML = `<article><header class="text-center mb-4"><h1 class="display-5">${esc(p.title)}</h1>
    <p class="text-body-secondary">${esc(p.profiles?.username)} on ${date(p.created_at)}${p.status !== 'published' ? ` <span class="badge text-bg-secondary">${p.status}</span>` : ''}</p>
    ${canEdit(p) ? `<a class="btn btn-outline-primary btn-sm" href="#/edit/${p.id}">Edit</a>` : ''}</header>
    <div class="post-body">${clean(p.content)}</div>
    <div class="post-body mt-4"><button class="btn ${mine.data ? 'btn-primary' : 'btn-outline-primary'}" data-act="like" data-id="${id}" data-liked="${mine.data ? 1 : 0}">${mine.data ? 'Liked' : 'Like'} (${count || 0})</button></div></article>
    <section class="mt-5 mx-auto" style="max-width:42rem"><h2 class="h4">Comments</h2>
    ${profile ? `<form data-form="reply" data-post="${id}" data-parent="" class="mb-3"><textarea class="form-control mb-2" rows="3" placeholder="Add a comment" required maxlength="2000"></textarea><button class="btn btn-primary">Post comment</button></form>`
      : '<p><a href="#/auth">Log in</a> to like, comment, or reply.</p>'}
    ${tree(null) || '<p class="text-body-secondary">No comments yet.</p>'}</section>`;
}

function authView() {
  app.innerHTML = `<div class="mx-auto" style="max-width:26rem"><ul class="nav nav-tabs mb-3">
    <li class="nav-item"><button class="nav-link active" data-bs-toggle="tab" data-bs-target="#t-in">Log in</button></li>
    <li class="nav-item"><button class="nav-link" data-bs-toggle="tab" data-bs-target="#t-up">Sign up</button></li></ul>
    <div class="tab-content"><form class="tab-pane fade show active" id="t-in" data-form="login">
      <input class="form-control mb-2" type="email" name="email" placeholder="Email" required>
      <input class="form-control mb-3" type="password" name="password" placeholder="Password" required>
      <button class="btn btn-primary w-100">Log in</button></form>
    <form class="tab-pane fade" id="t-up" data-form="signup">
      <input class="form-control mb-2" name="username" placeholder="Display name" required maxlength="30">
      <input class="form-control mb-2" type="email" name="email" placeholder="Email" required>
      <input class="form-control mb-3" type="password" name="password" placeholder="Password (min 6 characters)" minlength="6" required>
      <button class="btn btn-primary w-100">Create account</button></form></div></div>`;
}

async function editor(id) {
  if (!canWrite()) return denied();
  let p = { title: '', content: '', status: 'draft' };
  if (id) {
    ({ data: p } = await sb.from('posts').select('*').eq('id', id).maybeSingle());
    if (!p || !canEdit(p)) return denied();
  }
  const btn = (c, l) => `<button type="button" class="btn btn-outline-secondary btn-sm" data-cmd="${c}">${l}</button>`;
  app.innerHTML = `<form data-form="post" data-id="${id || ''}" class="mx-auto" style="max-width:48rem">
    <input class="form-control form-control-lg mb-3" name="title" placeholder="Title" value="${esc(p.title)}" required>
    <div class="d-flex flex-wrap gap-1 mb-2">${btn('bold', 'Bold')}${btn('italic', 'Italic')}${btn('h2', 'Heading')}${btn('p', 'Paragraph')}${btn('ul', 'List')}${btn('link', 'Link')}
      <button type="button" class="btn btn-secondary btn-sm" data-act="pickimg">Insert image</button>
      <input type="file" id="imgfile" accept="image/*" hidden></div>
    <div id="ed" contenteditable="true" aria-label="Post content">${clean(p.content)}</div>
    <div class="d-flex gap-2 mt-3 align-items-center">
      <select name="category" class="form-select w-auto">${['Basics','Bitcoin','Ethereum','DeFi','Security','News'].map(c => `<option>${c}</option>`).join('')}</select>
      <select name="status" class="form-select w-auto"><option value="draft">Draft</option><option value="published">Published</option>${isStaff() ? '<option value="hidden">Hidden</option>' : ''}</select>
      <button class="btn btn-primary">Save post</button><a class="btn btn-link" href="#/dashboard">Cancel</a></div></form>`;
  app.querySelector('[name=status]').value = p.status;
  app.querySelector('[name=category]').value = p.category || 'Basics';
  const ed = document.getElementById('ed');
  const keep = () => { const s = getSelection(); if (s.rangeCount && ed.contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange(); };
  ['keyup', 'mouseup', 'blur'].forEach(ev => ed.addEventListener(ev, keep));
  document.getElementById('imgfile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    const path = `${profile.id}/${Date.now()}-${f.name.replace(/[^\w.-]/g, '_')}`;
    const { error } = await sb.storage.from('post-images').upload(path, f);
    if (error) return toast(error.message);
    const url = sb.storage.from('post-images').getPublicUrl(path).data.publicUrl;
    ed.focus();
    if (savedRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); }
    else { const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); getSelection().addRange(r); }
    document.execCommand('insertImage', false, url);
    document.execCommand('insertParagraph');
    e.target.value = '';
  });
}

async function dashboard() {
  if (!canWrite() && !isStaff()) return denied();
  app.innerHTML = spinner;
  let q = sb.from('posts').select('id,title,status,created_at,author_id,profiles!author_id(username)').order('created_at', { ascending: false });
  if (!isStaff()) q = q.eq('author_id', profile.id);
  const { data = [] } = await q;
  app.innerHTML = `<div class="d-flex justify-content-between mb-3"><h1 class="h3">${isStaff() ? 'All posts' : 'My posts'}</h1>
    ${canWrite() ? '<a class="btn btn-primary" href="#/new">New post</a>' : ''}</div>
    <div class="table-responsive"><table class="table align-middle"><thead><tr><th>Title</th><th>Author</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>
    ${data.map(p => `<tr><td><a href="#/post/${p.id}">${esc(p.title)}</a></td><td>${esc(p.profiles?.username)}</td>
    <td><span class="badge text-bg-${p.status === 'published' ? 'success' : 'secondary'}">${p.status}</span></td><td>${date(p.created_at)}</td>
    <td class="text-end text-nowrap">${canEdit(p) ? `<a class="btn btn-sm btn-outline-primary" href="#/edit/${p.id}">Edit</a> ` : ''}
    ${isStaff() ? `<button class="btn btn-sm btn-outline-secondary" data-act="togglehide" data-id="${p.id}" data-status="${p.status}">${p.status === 'hidden' ? 'Unhide' : 'Hide'}</button> ` : ''}
    ${canDelete(p) ? `<button class="btn btn-sm btn-outline-danger" data-act="delpost" data-id="${p.id}">Delete</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5">No posts yet.</td></tr>'}
    </tbody></table></div>`;
}

async function users() {
  if (!isAdmin()) return denied();
  app.innerHTML = spinner;
  const { data = [] } = await sb.from('profiles').select('*').order('created_at');
  app.innerHTML = `<h1 class="h3 mb-3">Manage roles</h1><div class="table-responsive"><table class="table align-middle">
    <thead><tr><th>User</th><th>Role</th><th>Can post</th></tr></thead><tbody>
    ${data.map(u => `<tr><td>${esc(u.username)}</td><td><select class="form-select form-select-sm w-auto" data-user="${u.id}" data-field="role" ${u.id === profile.id ? 'disabled' : ''}>
      ${['user', 'moderator', 'editor', 'admin'].map(r => `<option ${r === u.role ? 'selected' : ''}>${r}</option>`).join('')}</select></td>
    <td><input class="form-check-input" type="checkbox" data-user="${u.id}" data-field="can_post" ${u.can_post ? 'checked' : ''}></td></tr>`).join('')}
    </tbody></table></div>
    <p class="small text-body-secondary">Moderators hide posts and delete comments. Editors edit any post. Admins manage everything. “Can post” lets a regular user write their own posts.</p>`;
}

/* ---------- events ---------- */
const acts = {
  async logout() { await sb.auth.signOut(); location.hash = '#/'; },
  pickimg() { document.getElementById('imgfile').click(); },
  reply(b) { if (needLogin('reply')) b.parentElement.querySelector('[data-form=reply]').classList.toggle('d-none'); },
  async like(b) {
    if (!needLogin('like posts')) return;
    const q = b.dataset.liked === '1'
      ? sb.from('likes').delete().eq('post_id', b.dataset.id).eq('user_id', profile.id)
      : sb.from('likes').insert({ post_id: b.dataset.id, user_id: profile.id });
    const { error } = await q; error ? toast(error.message) : postView(b.dataset.id);
  },
  async delcomment(b) {
    if (!confirm('Delete this comment and its replies?')) return;
    const { error } = await sb.from('comments').delete().eq('id', b.dataset.id);
    error ? toast(error.message) : route();
  },
  async delpost(b) {
    if (!confirm('Delete this post permanently?')) return;
    const { error } = await sb.from('posts').delete().eq('id', b.dataset.id);
    error ? toast(error.message) : dashboard();
  },
  async togglehide(b) {
    const status = b.dataset.status === 'hidden' ? 'published' : 'hidden';
    const { error } = await sb.from('posts').update({ status }).eq('id', b.dataset.id);
    error ? toast(error.message) : dashboard();
  }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) acts[b.dataset.act]?.(b); });
app.addEventListener('mousedown', e => {
  const b = e.target.closest('[data-cmd]'); if (!b) return;
  e.preventDefault();
  const c = b.dataset.cmd;
  if (c === 'h2' || c === 'p') document.execCommand('formatBlock', false, c);
  else if (c === 'ul') document.execCommand('insertUnorderedList');
  else if (c === 'link') { const u = prompt('Link URL (https://…)'); if (u) document.execCommand('createLink', false, u); }
  else document.execCommand(c);
});
app.addEventListener('change', async e => {
  const el = e.target.closest('[data-user]'); if (!el) return;
  const val = el.type === 'checkbox' ? el.checked : el.value;
  const { error } = await sb.from('profiles').update({ [el.dataset.field]: val }).eq('id', el.dataset.user);
  error ? (toast(error.message), users()) : toast('Saved', 'success');
});
app.addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  const kind = f.dataset.form, v = Object.fromEntries(new FormData(f));
  let error;
  if (kind === 'login') ({ error } = await sb.auth.signInWithPassword(v)), error || (location.hash = '#/');
  if (kind === 'signup') {
    let r = await sb.auth.signUp({ email: v.email, password: v.password, options: { data: { username: v.username } } });
    error = r.error;
    if (!error) r.data.session ? location.hash = '#/' : toast('Check your email to confirm your account, then log in.', 'success');
  }
  if (kind === 'reply') {
    const body = f.querySelector('textarea').value.trim();
    if (!needLogin('comment')) return;
    ({ error } = await sb.from('comments').insert({ post_id: f.dataset.post, user_id: profile.id, parent_id: f.dataset.parent || null, body }));
    if (!error) return route();
  }
  if (kind === 'post') {
    const ed = document.getElementById('ed'), content = clean(ed.innerHTML);
    const row = { title: v.title.trim(), content, status: v.status, category: v.category, excerpt: ed.innerText.trim().slice(0, 160),
      cover_url: ed.querySelector('img')?.src || null };
    const q = f.dataset.id ? sb.from('posts').update(row).eq('id', f.dataset.id)
      : sb.from('posts').insert({ ...row, author_id: profile.id });
    ({ error } = await q);
    if (!error) { toast('Saved', 'success'); location.hash = '#/dashboard'; }
  }
  if (error) toast(error.message);
});

/* ---------- router ---------- */
async function route() {
  const [, page, id] = (location.hash || '#/').split('/');
  window.scrollTo(0, 0);
  setSeo();
  if (page === 'post') return postView(id);
  if (page === 'auth') return authView();
  if (page === 'new') return editor();
  if (page === 'edit') return editor(id);
  if (page === 'dashboard') return dashboard();
  if (page === 'users') return users();
  return home();
}
window.addEventListener('hashchange', route);
let lastUid;
sb.auth.onAuthStateChange((ev, session) => {
  const uid = session?.user?.id || null;
  if (uid === lastUid) return;          // ignore repeat events (e.g. tab refocus)
  lastUid = uid;
  setTimeout(async () => { await loadProfile(); route(); }, 0); // run outside the callback
});
