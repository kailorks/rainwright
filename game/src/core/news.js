// What just happened, told once to everyone who cares: callouts, sounds, feats and the log.
export function openNewsdesk() {
  const readers = [];
  return {
    read: (fn) => { readers.push(fn); return () => readers.splice(readers.indexOf(fn), 1); },
    tell: (what, about = {}) => readers.slice().forEach((fn) => fn(what, about)),
  };
}
