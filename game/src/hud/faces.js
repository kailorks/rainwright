// The people on the radio, drawn from a few shapes each.
const svg = (bg, inner) => `<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="10" fill="${bg}"/>${inner}</svg>`;
const eyes = '<circle cx="25.5" cy="28" r="1.7" fill="#22203a"/><circle cx="34.5" cy="28" r="1.7" fill="#22203a"/>', smile = '<path d="M26 36q4 2.5 8 0" stroke="#8a3b34" stroke-width="1.8" fill="none"/>';
const head = (skin, more) => `<path d="M14 60c1-12 8-16 16-16s15 4 16 16z" fill="#2c3a78"/><rect x="25" y="36" width="10" height="11" rx="4" fill="${skin}"/><ellipse cx="30" cy="28" rx="12" ry="14" fill="${skin}"/>${eyes}${more}`;
const PEOPLE = {
  'Odile Marsh': svg('#ffc928', head('#e7b58f', `<path d="M16 34C12 10 24 10 30 10s18 0 14 24c-2-3-3-9-4-14-5 2-14 2-20 0-1 5-2 11-4 14z" fill="#dfe3ee"/><g fill="none" stroke="#22203a" stroke-width="1.6"><circle cx="25.5" cy="28" r="4.3"/><circle cx="34.5" cy="28" r="4.3"/></g>${smile}`)),
  'Bram Ocotillo': svg('#e2754a', head('#a9683f', '<path d="M8 21q22-7 44 0l-9-3q-1-12-13-12T17 18z" fill="#5d3a28"/><path d="M21 35q9-6 18 0-3 3-9 1-6 2-9-1z" fill="#2c1b14"/>')),
  'Dr. Ines Vale': svg('#7fc9c2', head('#c98d63', `<path d="M17 30C14 12 24 11 30 11s16 1 13 19c-3-5-6-9-8-11-5 3-13 4-16 5-1 2-1 4-2 6z" fill="#2a1a22"/><circle cx="44" cy="15" r="6" fill="#2a1a22"/>${smile}`)),
  'The bride, Suri Bell': svg('#ffb3c4', head('#8f5a3b', '<path d="M16 36C10 12 22 9 30 9s20 3 14 27c-2-4-3-12-5-16-6 1-14 1-18 0-2 4-3 12-5 16z" fill="#22141a"/><g fill="#fff"><circle cx="19" cy="14" r="3.5"/><circle cx="25" cy="10.5" r="3.5"/><circle cx="32" cy="9.5" r="3.5"/><circle cx="39" cy="12" r="3.5"/></g><path d="M25 35q5 5 10 0z" fill="#fff"/>')),
  'Pell, ground crew': svg('#9fc46a', head('#f0c7a4', `<path d="M17 22q1-12 13-12t13 12l7 2q-10 3-33-1z" fill="#c5432f"/>${smile}`)),
};
export const faceOf = (who) => PEOPLE[who] ?? PEOPLE['Odile Marsh'];
