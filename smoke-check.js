const fs = require('fs');
const vm = require('vm');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(__dirname + '/data/seed-data.js', 'utf8'), context);
const d = context.window.SEED_DATA;
const actual = d.actuals;
const checks = [
  ['people → registrations → attendees', actual.identifiedExternal === 3625 && actual.registrations === 2840 && actual.uniqueVerifiedExternalAttendees === 2050],
  ['attributed + unattributed attendees', actual.attributedAttendees + actual.unattributedAttendees === actual.uniqueVerifiedExternalAttendees],
  ['attributed + unattributed registrations', actual.attributedRegistrations + actual.unattributedRegistrations === actual.registrations],
  ['campaign spend reconciles', d.historicalCampaigns.reduce((s,c)=>s+c.spend,0) === actual.marketingSpend],
  ['campaign attributed attendance reconciles', d.historicalCampaigns.reduce((s,c)=>s+c.attendees,0) === actual.attributedAttendees],
  ['next-edition budget plan sums to 300000', d.bets.reduce((s,b)=>s+b.budget,0) === 300000],
  ['growth bridge sums to 2503', Math.round(2050+d.bets.reduce((s,b)=>s+(b.id==='B5' ? -515+51*b.budget/15000 : b.id==='B7' ? 0 : b.contribution*b.budget/b.baseBudget),0)) === 2503]
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok?'PASS':'FAIL'}  ${name}`); if(!ok)failed++; }
if(failed) process.exit(1);
console.log(`\n${checks.length} checks passed.`);
