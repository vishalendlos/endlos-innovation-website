(function () {
  function replace(value) {
    return value.replace(/Rapidue Technologies Pvt\. Ltd\./gi, 'Endlos Technologies Pvt. Ltd.').replace(/recykal/gi, function (match) {
      return match === match.toUpperCase() ? 'ENDLOS' : match === match.toLowerCase() ? 'endlos' : 'Endlos';
    });
  }
  function update(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.parentElement.tagName)) return;
      var next = replace(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      ['alt', 'title', 'aria-label', 'placeholder'].forEach(function (attr) {
        if (node.hasAttribute(attr)) {
          var value = node.getAttribute(attr), next = replace(value);
          if (value !== next) node.setAttribute(attr, next);
        }
      });
      if (node.tagName === 'META' && /^(description|og:title|og:description|og:site_name|twitter:title|twitter:description)$/i.test(node.getAttribute('name') || node.getAttribute('property') || '')) {
        var content = node.getAttribute('content');
        if (content) node.setAttribute('content', replace(content));
      }
      if (!/^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.tagName)) Array.from(node.childNodes).forEach(update);
    }
  }
  function start() {
    update(document.documentElement);
    new MutationObserver(function (changes) {
      changes.forEach(function (change) {
        if (change.type === 'characterData' || change.type === 'attributes') update(change.target);
        else change.addedNodes.forEach(update);
      });
    }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['alt', 'title', 'aria-label', 'placeholder'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
