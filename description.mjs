// Build a fresh tree. Never insert document attributes or active elements.
const tags = new Set('p div br strong b em i u s strike del sub sup small mark span code pre blockquote ol ul li h1 h2 h3 h4 h5 h6 hr table thead tbody tr th td'.split(' '));
const styles = ['font-weight','font-style','text-decoration-line','text-align','vertical-align','color','background-color'];
export function formattedNotes(source) {
  const template = document.createElement('template');
  template.innerHTML = source;
  const result = document.createElement('div');
  function copy(parent, node) {
    if (node.nodeType === 3) return parent.append(node.data);
    if (node.nodeType !== 1 || node.matches('script,style,template,svg,math,iframe,object')) return;
    if (tags.has(node.localName)) {
      const el = document.createElement(node.localName);
      for (const prop of styles) {
        const value = node.style.getPropertyValue(prop);
        if (value && !value.includes('var(')) el.style.setProperty(prop, value);
      }
      if (node.localName === 'ol' && node.hasAttribute('start')) el.start = node.start;
      parent.append(el);
      parent = el;
    }
    for (const child of node.childNodes) copy(parent, child);
  }
  for (const child of template.content.childNodes) copy(result, child);
  return result.innerHTML;
}
