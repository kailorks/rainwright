export const villageBegs = {
  id: 'plea', seconds: 15,
  when: (s) => s.spec.plea && s.stage >= (s.spec.plea.stage ?? 1) && s.thirst.share(...place(s)) < 0.3,
  write(s) {
    const f = s.land.fields.find((x) => x.id === s.spec.plea.field);
    return {
      title: `${f.name} is asking`, say: s.spec.plea.say,
      one: { label: `Promise ${f.name} rain`, cost: '+800, and one more cloud to work', then: (t) => { t.bonus.push({ type: 'green', field: f.id, to: 0.4, worth: 800, promised: true }); } },
      two: { label: 'Stay on the job', cost: 'No promise, no bonus', then: (t) => { t.refused++; } },
    };
  },
};
const place = (s) => { const f = s.land.fields.find((x) => x.id === s.spec.plea.field); return [f.x, f.z, f.r * 0.8]; };
