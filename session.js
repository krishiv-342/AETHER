'use strict';
// Treat shared settings and saved data as untrusted. Never navigate to a pasted URL.
const sessionData = (() => {
  const completionKey = 'aether-v1';
  const learningKey = 'aether-learning';
  const empty = () => ({stats:[],logs:[]});

  function read(key, limit) {
    try {
      const raw = localStorage.getItem(key);
      return raw && raw.length <= limit ? JSON.parse(raw) : null;
    } catch {
      return null; // Storage may be disabled or contain an incomplete entry.
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Keep the current session usable when storage is full or denied.
    }
  }

  function completed() {
    const ids = read(completionKey,256);
    if (!Array.isArray(ids)) return new Set();
    return new Set(ids.filter(id => Number.isInteger(id) && id>=0 && id<15));
  }

  function validScore(row) {
    if (!Array.isArray(row) || row.length!==3) return false;
    const [tries,hits,streak] = row;
    return row.every(n=>Number.isSafeInteger(n) && n>=0 && n<=100000000)
      && tries>=hits && hits>=streak;
  }

  function restore(parseCode) {
    const saved = read(learningKey,4096);
    if (!Array.isArray(saved?.stats) || !Array.isArray(saved?.logs)) return empty();
    const stats = saved.stats.slice(0,9).map(row => validScore(row)?row:null);
    const safe = saved.logs.filter(code => typeof code==='string' && parseCode(code));
    return {stats, logs:[...new Set(safe)].slice(0,10)};
  }

  function directory(path) {
    return path.replace(/\/index\.html$/, '/');
  }

  function parse(raw, parseCode, page) {
    if (typeof raw!=='string' || raw.length>500) return null;
    const value = raw.trim();
    if (value.startsWith('#')) return parseCode(value);
    if (!/^https?:\/\//i.test(value) || /[\s\\]/.test(value)) return null;
    try {
      const url = new URL(value);
      if (url.username || url.password || url.search) return null;
      // Offline copies can import links from the original deployment.
      const source = page.protocol==='file:' ? new URL('https://krishiv-342.github.io/AETHER/') : page;
      if (url.origin!==source.origin || directory(url.pathname)!==directory(source.pathname)) return null;
      return parseCode(url.hash);
    } catch {
      return null;
    }
  }
  return {completed,restore,parse,empty,
    saveCompleted: ids=>write(completionKey,[...ids]),
    saveLearning: state=>write(learningKey,state)};
})();
if (typeof module !== 'undefined') module.exports=sessionData;
