// Read the catalogue from the same publication that owns the report files.
(async () => {
  const list = document.querySelector('.qtyi-report-list');
  if (!list) return;
  const source = new URL('/qtyinsight/research/index.html', location.origin);
  const localReports = new Set(Array.from(list.querySelectorAll('a[href]'), a => new URL(a.href).pathname)
    .filter(path => path.startsWith('/research/') && path.endsWith('/')));
  const allowed = new Set(['LI','P','H2','H3','A','SPAN','STRONG','B','SMALL','TIME','BR','DIV','UL','OL','EM']);
  function clean(node) {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent);
    if (!allowed.has(node.tagName)) return document.createDocumentFragment();
    const el = document.createElement(node.localName);
    el.className = node.className;
    if (node.tagName === 'A') {
      const url = new URL(node.getAttribute('href'), source);
      if (url.origin !== source.origin || !url.pathname.startsWith('/qtyinsight/research/')) return document.createTextNode(node.textContent);
      const localPath = url.pathname.slice('/qtyinsight'.length);
      if (localReports.has(localPath)) url.pathname = localPath;
      el.href = url.href;
      if (node.hasAttribute('download')) el.setAttribute('download', '');
    }
    el.append(...Array.from(node.childNodes, clean));
    return el;
  }
  try {
    const response = await fetch(source, {cache:'no-cache'});
    if (!response.ok) return;
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    const fresh = doc.querySelector('.qtyi-report-list');
    if (fresh) list.replaceChildren(...Array.from(fresh.children, clean));
  } catch { /* The server-rendered copy remains available offline. */ }
})();
