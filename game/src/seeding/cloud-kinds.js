// The five clouds a rainwright can work, what each wants sown into it and what it does if you get greedy.
export const CLOUD_KINDS = {
  fair: { id: 'fair', name: 'Fair cumulus', wants: 'salt', need: 1, lift: 2.6, rough: 0.4, r: 300, base: 400, tall: 1, rainR: 450, rainFor: 42, wets: 0.044, hailAt: 1.4, tone: '#fff7ea', dark: '#8a93b8' },
  tower: { id: 'tower', name: 'Towering cumulus', wants: 'silver', need: 1.35, lift: 4.2, rough: 1.2, r: 360, base: 450, tall: 2.1, rainR: 580, rainFor: 60, wets: 0.044, hailAt: 1.2, bolts: true, tone: '#ffeeda', dark: '#59618f' },
  hail: { id: 'hail', name: 'Hail tower', wants: 'silver', need: 0.6, lift: 5, rough: 1.8, r: 350, base: 440, tall: 2.4, rainR: 500, rainFor: 45, wets: 0.038, hailAt: 1.6, bolts: true, tone: '#e4f0dc', dark: '#3f5a66' },
  fog: { id: 'fog', name: 'Valley fog', wants: 'salt', need: 0.42, lift: 0, rough: 0.1, r: 330, base: 6, tall: 0.22, rainR: 0, rainFor: 0, wets: 0, hailAt: 9, tone: '#f3f0f4', dark: '#c8c5d8' },
  snow: { id: 'snow', name: 'Snow cloud', wants: 'silver', need: 1.1, lift: 2, rough: 0.8, r: 360, base: 520, tall: 0.9, rainR: 520, rainFor: 60, wets: 0.042, hailAt: 1.6, cold: true, tone: '#f4f6ff', dark: '#8b95b5' },
};
export const SALTS = {
  silver: { name: 'Silver iodide', short: 'AgI', say: 'for tall, cold cloud', light: '#ff5a4a' },
  salt: { name: 'Sea salt', short: 'NaCl', say: 'for warm cloud and fog', light: '#ffd23e' },
};
