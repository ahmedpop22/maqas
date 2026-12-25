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
  /* الدخول بجوجل: نفس الجلسة ونفس الحساب، بس من غير باسورد */
  function providerOn(name) {
    if (!enabled()) return Promise.resolve(false);
    return fetch(URL + '/auth/v1/settings', { headers: { apikey: KEY } })
      .then(function (r) { return r.json(); })
      .then(function (j) { return !!(j && j.external && j.external[name]); })
      .catch(function () { return false; });
  }
  function signInWithGoogle(redirectTo) {
    if (!ready || !client) return Promise.reject(new Error('not ready'));
    var to = redirectTo || (location.origin + location.pathname);
    return client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: to, queryParams: { prompt: 'select_account' } }
    }).then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }
  /* لو رجع من جوجل بخطأ، بنقراه من العنوان */
  function oauthError() {
    var h = (location.hash || '') + '&' + (location.search || '');
    if (!/error=/.test(h)) return '';
    var m = h.match(/error_description=([^&]*)/) || h.match(/error=([^&]*)/);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : 'oauth';
  }
  function signOut() {
    return client.auth.signOut().then(function () { user = null; });
  }
  /* حالة الاشتراك بتيجي من السيرفر (my_access): الخطة والحد ملك السيرفر، العميل بيقرا بس */
  function access() {
    if (!user) return Promise.resolve({ plan: 'free', used: 0, limit: null, expires_at: null });
    return client.rpc('my_access').then(function (r) {
      if (r.error) return { plan: 'free', used: 0, limit: null, expires_at: null };
      return r.data || { plan: 'free', used: 0, limit: null, expires_at: null };
    });
  }
  function ensureProfile() { return user ? access() : Promise.resolve(null); }
  function profile() { return access(); }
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
    return client.rpc('save_project', { p_id: p.id, p_name: p.name || 'مشروع', p_board: p.board || {} })
      .then(function (r) {
        if (r.error) throw r.error;
        return r.data || { ok: false, reason: 'unknown' };
      });
  }
  /* الإدارة: قراءة الحسابات وتغيير الخطة — السيرفر بيرفض أي حد مش أدمن */
  function adminUsers() {
    if (!user) return Promise.resolve({ ok: false, reason: 'auth' });
    return client.rpc('admin_users').then(function (r) {
      if (r.error) throw r.error;
      return r.data || { ok: false, reason: 'unknown' };
    });
  }
  function adminSetPlan(id, days) {
    if (!user) return Promise.resolve({ ok: false, reason: 'auth' });
    return client.rpc('admin_set_plan', { p_user: id, p_days: days }).then(function (r) {
      if (r.error) throw r.error;
      return r.data || { ok: false, reason: 'unknown' };
    });
  }
  function createShare(board, project) {
    return client.rpc('create_share', { p_board: board, p_project: project || '' })
      .then(function (r) {
        if (r.error) throw r.error;
        return r.data || { ok: false };
      });
  }
  function getShare(slug) {
    return client.rpc('get_share', { p_slug: slug })
      .then(function (r) {
        if (r.error) throw r.error;
        return r.data || { ok: false };
      });
  }
  function track(dev) {
    if (!client || !dev) return Promise.resolve(false);
    return client.rpc('track_usage', { p_kind: 'device', p_device: dev }).then(function () {
      return client.rpc('track_usage', { p_kind: 'open', p_device: dev });
    }).then(function () { return true; }).catch(function () { return false; });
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
    access: access, profile: profile, ensureProfile: ensureProfile,
    listProjects: listProjects, saveProject: saveProject, deleteProject: deleteProject,
    adminUsers: adminUsers, adminSetPlan: adminSetPlan, track: track, createShare: createShare, getShare: getShare,
    providerOn: providerOn, signInWithGoogle: signInWithGoogle, oauthError: oauthError
  };
})();
