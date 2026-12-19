'use client';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function Engagement({ postId }) {
  const [me, setMe] = useState(null), [likes, setLikes] = useState(0), [liked, setLiked] = useState(false);
  const [cs, setCs] = useState([]), [text, setText] = useState(''), [reply, setReply] = useState(null), [note, setNote] = useState('');
  const [email, setEmail] = useState(''), [pw, setPw] = useState('');

  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const uid = session?.user?.id || null; setMe(uid);
    const [l, m, c] = await Promise.all([
      supabase.from('likes').select('*', { count: 'exact', head: true }).eq('post_id', postId),
      uid ? supabase.from('likes').select('post_id').eq('post_id', postId).eq('user_id', uid).maybeSingle() : { data: null },
      supabase.from('comments').select('*,profiles(username)').eq('post_id', postId).order('created_at')]);
    setLikes(l.count || 0); setLiked(!!m.data); setCs(c.data || []);
  }, [postId]);
  useEffect(() => {
    load();
    const { data } = supabase.auth.onAuthStateChange(() => load());
    return () => data.subscription.unsubscribe();
  }, [load]);

  const need = () => me || (setNote('Log in or sign up below to like and comment.'), false);
  async function like() {
    if (!need()) return;
    liked ? await supabase.from('likes').delete().eq('post_id', postId).eq('user_id', me)
          : await supabase.from('likes').insert({ post_id: postId, user_id: me });
    load();
  }
  async function send(e, parent = null) {
    e.preventDefault(); if (!need()) return;
    const { error } = await supabase.from('comments').insert({ post_id: postId, user_id: me, parent_id: parent, body: text.trim() });
    if (error) setNote(error.message); else { setText(''); setReply(null); setNote(''); load(); }
  }
  async function auth(mode) {
    const { data, error } = mode === 'in' ? await supabase.auth.signInWithPassword({ email, password: pw })
      : await supabase.auth.signUp({ email, password: pw });
    setNote(error ? error.message : mode === 'up' && !data.session ? 'Check your email to confirm, then log in.' : '');
  }
  const form = (parent) => (
    <form onSubmit={e => send(e, parent)} className="my-2">
      <textarea className="form-control mb-2" rows="2" required maxLength="2000" value={text} onChange={e => setText(e.target.value)} placeholder={parent ? 'Write a reply' : 'Add a comment'} />
      <button className="btn btn-primary btn-sm">{parent ? 'Post reply' : 'Post comment'}</button>
    </form>);
  const tree = pid => cs.filter(c => c.parent_id === pid).map(c => (
    <div key={c.id} className={pid ? 'reply py-2' : 'border-bottom py-2'}>
      <strong>{c.profiles?.username}</strong> <small className="text-body-secondary">{new Date(c.created_at).toLocaleDateString()}</small>
      <p className="mb-1" style={{ whiteSpace: 'pre-wrap' }}>{c.body}</p>
      <button className="btn btn-link btn-sm p-0" onClick={() => me ? setReply(reply === c.id ? null : c.id) : need()}>Reply</button>
      {me === c.user_id && <button className="btn btn-link btn-sm text-danger p-0 ms-2" onClick={async () => { await supabase.from('comments').delete().eq('id', c.id); load(); }}>Delete</button>}
      {reply === c.id && form(c.id)}
      {tree(c.id)}
    </div>));

  return (
    <section className="mx-auto mt-4" style={{ maxWidth: '42rem' }}>
      <button className={`btn ${liked ? 'btn-primary' : 'btn-outline-primary'}`} onClick={like}>{liked ? 'Liked' : 'Like'} ({likes})</button>
      <h2 className="h4 mt-4">Comments</h2>
      {note && <div className="alert alert-warning py-2">{note}</div>}
      {me ? <>{form(null)}<button className="btn btn-link btn-sm p-0" onClick={() => supabase.auth.signOut()}>Log out</button></> : (
        <div className="border rounded p-3 mb-3">
          <p className="small mb-2">Reading is free. Log in or sign up to like, comment and reply.</p>
          <input className="form-control mb-2" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <input className="form-control mb-2" type="password" placeholder="Password (min 6)" value={pw} onChange={e => setPw(e.target.value)} />
          <button className="btn btn-primary btn-sm me-2" onClick={() => auth('in')}>Log in</button>
          <button className="btn btn-outline-primary btn-sm" onClick={() => auth('up')}>Sign up</button>
        </div>)}
      {tree(null).length ? tree(null) : <p className="text-body-secondary">No comments yet.</p>}
    </section>
  );
}
