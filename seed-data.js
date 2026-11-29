// Aggregated, anonymized metrics derived from the supplied Attendee Dataset.xlsx.
// No attendee names, emails, phone numbers, or person-level records are included.
window.SEED_DATA = {
  event: { name: 'CampusFest Delhi NCR', historicalEvent: 'CampusFest 2025', eventDates: '12–13 April 2025', fictional: true },
  profile: { name: 'Yash Baheti', rollNo: '23155126', branch: 'Mining Engineering', institute: 'IIT (BHU), Varanasi' },
  actuals: {
    identifiedExternal: 3625,
    registrations: 2840,
    confirmedLatest: 2540,
    cancelledLatest: 183,
    waitlistedLatest: 88,
    interestedLatest: 29,
    uniqueVerifiedExternalAttendees: 2050,
    attributedRegistrations: 2800,
    attributedAttendees: 1925,
    unattributedRegistrations: 40,
    unattributedAttendees: 125,
    impressions: 1032918,
    platformReportedReach: 668711,
    landingSessions: 24736,
    registrationStarts: 5574,
    marketingSpend: 274000,
    historicalRegistrationToAttendance: 2050 / 2840,
    identifiedToRegistration: 2840 / 3625,
    latestHistoricalTargets: { identifiedExternal: 3600, registrations: 3200, visitors: 2200, marketingBudget: 300000 }
  },
  historicalCampaigns: [
    { id:'C01', name:'Campus Ambassadors', channel:'Ambassadors', owner:'Meera Iyer', spend:42000, registrations:520, attendees:390, showRate:0.7500, costPerAttendee:107.69 },
    { id:'C02', name:'Paid Social', channel:'Paid social', owner:'Arjun Verma', spend:93000, registrations:680, attendees:340, showRate:0.5000, costPerAttendee:273.53 },
    { id:'C03', name:'Creator Partners', channel:'Creators', owner:'Nisha Rao', spend:59000, registrations:350, attendees:175, showRate:0.5000, costPerAttendee:337.14 },
    { id:'C04', name:'College Partnerships', channel:'College partners', owner:'Meera Iyer', spend:31000, registrations:450, attendees:385, showRate:0.8556, costPerAttendee:80.52 },
    { id:'C05', name:'Student Referrals', channel:'Referrals', owner:'Kabir Shah', spend:19000, registrations:350, attendees:275, showRate:0.7857, costPerAttendee:69.09 },
    { id:'C06', name:'Organic Search', channel:'Organic', owner:'Arjun Verma', spend:14000, registrations:250, attendees:195, showRate:0.7800, costPerAttendee:71.79 },
    { id:'C07', name:'Community Groups', channel:'Community', owner:'Nisha Rao', spend:16000, registrations:200, attendees:165, showRate:0.8250, costPerAttendee:96.97 }
  ],
  bets: [
    { id:'B1', name:'Referral engine', owner:'Growth PM', budget:49000, baseBudget:49000, contribution:269, reason:'Unique invite link per registrant; reward only after a referred friend is verified at check-in.', kpi:'Referral registrations per 100 registrations', status:'Double down', color:'#32b58a' },
    { id:'B2', name:'Society partnerships', owner:'Partnerships lead', budget:102000, baseBudget:102000, contribution:397, reason:'Pilot 10 societies, then scale to 60 DU/NCR societies with group codes and group passes.', kpi:'Registrations and show rate per society', status:'Double down', color:'#32b58a' },
    { id:'B3', name:'Show-up programme', owner:'Event operations', budget:20000, baseBudget:20000, contribution:107, reason:'T−7 reconfirmation, WhatsApp reminders at T−2 and T−0, route/QR pass and waitlist.', kpi:'Reconfirmation lift versus 10% holdout', status:'Double down + holdout', color:'#32b58a' },
    { id:'B4', name:'Ambassadors 2.0', owner:'Campus lead', budget:64000, baseBudget:64000, contribution:114, reason:'Recruit 50 ambassadors across nearby NCR campuses; reward verified attendee quality.', kpi:'Registrations and reconfirmations per ambassador', status:'Test cautiously', color:'#e2a33a' },
    { id:'B5', name:'Paid retargeting test', owner:'Performance marketer', budget:15000, baseBudget:15000, contribution:-464, reason:'Stop broad prospecting and flat-fee creator posts; retain a capped retargeting test. The −464 is the modelled foregone volume from cutting the old paid/creator mix, not incremental impact from retargeting.', kpi:'Cost per registration and paid reconfirm rate', status:'Cap at test budget', color:'#d65a5a' },
    { id:'B6', name:'Always-on organic', owner:'Content lead', budget:18000, baseBudget:18000, contribution:30, reason:'Maintain programme pages, search discovery and useful campus content.', kpi:'Organic registrations and cost per attendee', status:'Maintain', color:'#6e8fb7' },
    { id:'B7', name:'Contingency reserve', owner:'Growth PM', budget:32000, baseBudget:32000, contribution:0, reason:'Hold until T−6 gates show which proven bet can absorb more spend.', kpi:'Release only against a passed scale gate', status:'Hold', color:'#8c97a8' }
  ],
  targets: { base: 2503, stretch: 2801, baseBudget: 300000, stretchBudget: 330000 },
  pace: [
    {week:'T−8', planned:892, pct:30}, {week:'T−6', planned:1387, pct:46}, {week:'T−4', planned:1947, pct:65}, {week:'T−2', planned:2684, pct:90}
  ],
  rules: [
    {name:'Referral engine', scale:'≥32 referral registrations per 100 non-referral registrations at T−6', fix:'15–31', stop:'<15', action:'Scale: add ₹10k to rewards. Fix: A/B test reward. Stop: retain link, remove reward.'},
    {name:'Society partnerships', scale:'≥21 registrations per signed society', fix:'9–20', stop:'<9', action:'Scale: sign more societies. Fix: change group-pass offer. Stop: move budget to referrals.'},
    {name:'Show-up programme', scale:'≥+6.7 percentage-point lift vs 10% holdout', fix:'+2.8 to +6.7 pts', stop:'<+2.8 pts', action:'Scale: call unconfirmed registrants. Fix: change timing/channel. Stop: keep QR pass only.'},
    {name:'Ambassadors 2.0', scale:'≥18 registrations per ambassador', fix:'8–17', stop:'<8', action:'Scale: add 10 on top campuses. Fix: coach/reassign. Stop: drop low-quality ambassador.'},
    {name:'Paid retargeting', scale:'≤₹50 per registration', fix:'₹50–120', stop:'>₹120 after ₹10k', action:'Scale: use reserve. Fix: narrow audience. Stop: end paid and move money to referrals.'}
  ]
};
