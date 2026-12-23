/* ahmod — طبقة الحساب والسحابة (Supabase). لو مفيش مفاتيح، كل حاجة بترجع "مش متفعل". */
(function () {
  'use strict';
  var CFG = window.AHMOD_CONFIG || {};
  var URL = (CFG.supabaseUrl || '').trim();
  var KEY = (CFG.supabaseAnonKey || '').trim();
  var SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  var client = null, user = null, ready = false;

  function enabled() { return !!(URL && KEY); }
  function loadSdk() {
    return new Promise(function (res, rej) {
      if (window.supabase && window.supabase.createClient) { res(); return; }
      var s = document.createElement('script');
      s.src = SDK;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('sdk')); };
      document.head.appendChild(s);
    });
  }
  function init() {
    if (!enabled()) return Promise.resolve(false);
    if (ready) return Promise.resolve(true);
    return loadSdk().then(function () {
      client = window.supabase.createClient(URL, KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      ready = true;
      return client.auth.getSession().then(function (r) {
        user = (r && r.data && r.data.session) ? r.data.session.user : null;
        return true;
      });
    }).catch(function () { ready = false; return false; });
  }
  function currentUser() { return user; }
  function signUp(email, pass) {
    return client.auth.signUp({ email: email, password: pass }).then(function (r) {
      if (r.error) throw r.error;
      var s = r.data.session || null;
      if (!s) {
        // الحساب اتعمل بس محتاج تفعيل من الإيميل — مش داخل بجلسة، فمش بنعتبره مسجل
        var e = new Error('Email not confirmed');
        e.code = 'needs_confirm';
        throw e;
      }
      user = s.user || r.data.user || null;
      return user;
    });
  }
  function signIn(email, pass) {
    return client.auth.signInWithPassword({ email: email, password: pass }).then(function (r) {
      if (r.error) throw r.error;
      user = r.data.user || null;
      return user;
    });
  }
  function signOut() {
    return client.auth.signOut().then(function () { user = null; });
  }
  function profile() {
    if (!user) return Promise.resolve(null);
    return client.from('profiles').select('*').eq('id', user.id).maybeSingle().then(function (r) {
      if (r.error) return null;
      return r.data || null;
    });
  }
  function ensureProfile() {
    if (!user) return Promise.resolve(null);
    return profile().then(function (p) {
      if (p) return p;
      return client.from('profiles').insert({ id: user.id, used: 0, plan: 'free' }).select().maybeSingle()
        .then(function (r) { return (r.data || { id: user.id, used: 0, plan: 'free' }); });
    });
  }
  function bumpUsed() {
    if (!user) return Promise.resolve(0);
    return ensureProfile().then(function (p) {
      var used = ((p && p.used) || 0) + 1;
      return client.from('profiles').update({ used: used }).eq('id', user.id)
        .then(function () { return used; });
    });
  }
  function listProjects() {
    if (!user) return Promise.resolve([]);
    return client.from('projects').select('id,name,board,updated_at').order('updated_at', { ascending: false })
      .then(function (r) {
        if (r.error) throw r.error;
        return r.data || [];
      });
  }
  function saveProject(p) {
    if (!user) return Promise.resolve(null);
    var row = { id: p.id, user_id: user.id, name: p.name || 'مشروع', board: p.board, updated_at: new Date().toISOString() };
    return client.from('projects').upsert(row, { onConflict: 'id' }).then(function (r) {
      if (r.error) throw r.error;
      return row;
    });
  }
  function redeemCode(code) {
    if (!user) return Promise.resolve({ ok: false, reason: 'auth' });
    return client.rpc('redeem_code', { p_code: code }).then(function (r) {
      if (r.error) throw r.error;
      return r.data || { ok: false, reason: 'unknown' };
    });
  }
  function deleteProject(id) {
    if (!user) return Promise.resolve(null);
    return client.from('projects').delete().eq('id', id).then(function (r) {
      if (r.error) throw r.error;
      return true;
    });
  }
  window.Cloud = {
    enabled: enabled, init: init, user: currentUser, signUp: signUp, signIn: signIn, signOut: signOut,
    profile: profile, ensureProfile: ensureProfile, bumpUsed: bumpUsed,
    listProjects: listProjects, saveProject: saveProject, deleteProject: deleteProject,
    redeemCode: redeemCode
  };
})();
