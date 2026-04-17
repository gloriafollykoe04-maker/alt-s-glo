// ═══════════════════════════════════════════════
//  SHARED DATA LAYER — Mon Alternance GEII
// ═══════════════════════════════════════════════

const DB_KEY = 'alt_geii_v1';

function dbLoad() {
  try {
    const s = localStorage.getItem(DB_KEY);
    if (s) return JSON.parse(s);
  } catch(e) {}
  return defaultDB();
}

function dbSave(db) {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); return true; }
  catch(e) { alert('⚠️ Stockage plein ! Exportez vos données.'); return false; }
}

function defaultDB() {
  return {
    profil: {
      nom: '', formation: 'BUT GEII — Automatisme et Informatique Industrielle',
      ville: '', budget: 0, revenus: 0, distmax: 80,
      comps: ['TIA Portal','Grafcet','Ladder','Profibus','SCADA','Électrotechnique'],
      anglais: 'B1 — Intermédiaire'
    },
    cands: [
      {
        id: 1, ci: 0,
        nom: 'SNCF', site: 'https://www.sncf.com',
        secteur: 'Énergie / Automatisme ferroviaire', region: 'Île-de-France',
        adresse: 'Saint-Denis, 93200', km: '25', duree: '40 min', transport: 'Train',
        lieu: 'Site SNCF Recrutement', date: '2026-04-10', email: 'recrutement@sncf.fr',
        r1: '2026-04-20', r2: '',
        statut: 'Entretien', entretien: 'Oui',
        prereq: 'BUT GEII, bases automates, travail en équipe, habilitation électrique',
        missions: 'Maintenance réseau électrique ferroviaire, supervision systèmes automatisés, diagnostic pannes',
        logiciels: 'TIA Portal, SAP PM, AutoCAD Électrique',
        lien_form: 'Automates programmables, électrotechnique HT/BT, réseaux Profibus, maintenance industrielle',
        type_entret: 'technique',
        sante: 'oui',
        tests_list: ['Simulation conduite trains', 'Test bille réactivité', 'Logique combinatoire', 'Électricité industrielle', 'Comportemental'],
        entretiens: [
          { num: 1, date: '2026-04-15', type_format: 'présentiel', lieu_entret: '16 av. de la Porte de Clichy, Paris', lien_visio: '', contact: 'Marie Dupont (RH)', retour_prevu: '2026-04-22', avis_note: '3/5', avis_texte: 'Bonne impression générale. Quelques doutes sur mes connaissances en maintenance HT. La RH était très sympa et bienveillante. Je dois retravailler les consignes de sécurité électrique.', avis_emoji: '🙂' },
          { num: 2, date: '2026-04-25', type_format: 'présentiel', lieu_entret: 'Centre technique SNCF, Saint-Denis', lien_visio: '', contact: 'Thomas Bernard (Ingénieur)', retour_prevu: '2026-05-05', avis_note: '4/5', avis_texte: 'Tests techniques bien préparés grâce à l\'IA ! La simulation de conduite était stressante mais j\'ai bien géré. Le test bille m\'a surprise au début.', avis_emoji: '😊' }
        ],
        avantages: [
          { texte: '13ème mois', emoji_avis: '🤩', commentaire: '' },
          { texte: 'Remboursement transport 100%', emoji_avis: '🤩', commentaire: 'Pratique pour le trajet quotidien' },
          { texte: 'Tickets resto 9€/jour', emoji_avis: '😊', commentaire: '' },
          { texte: 'Mutuelle avantageuse', emoji_avis: '😊', commentaire: 'Surtout utile vu mes soucis de santé' },
          { texte: 'Formation continue interne', emoji_avis: '🤩', commentaire: '' }
        ],
        forts: '', demarquer: '', avis: '😊', avis_txt: 'Grande entreprise, missions très concrètes. Je dois absolument préparer ma visite médicale et vérifier mon niveau d\'hémoglobine.',
        love: 75, salaire: '900€/mois', tuteur: 'Pierre Martin',
        notes: '⚠️ Bien vérifier mon bilan sanguin AVANT la visite médicale !',
        photos: [], rapports: [], scores_tests: [], scores_entret: []
      }
    ]
  };
}

// Calcul auto du score d'envie
function calcLove(cand, profil) {
  let score = 50;
  // Salaire
  const sal = parseInt((cand.salaire || '').replace(/\D/g, '')) || 0;
  if (sal >= 1000) score += 10;
  else if (sal >= 700) score += 5;
  // Avantages sociaux
  const avs = (cand.avantages || []).length;
  score += Math.min(avs * 3, 15);
  // Lien formation
  if (cand.lien_form && cand.lien_form.length > 20) score += 10;
  // Distance
  const km = parseInt(cand.km) || 0;
  const distmax = parseInt(profil.distmax) || 80;
  if (km <= 20) score += 10;
  else if (km <= distmax) score += 5;
  else score -= 10;
  // Avis emoji
  const emojiScores = { '😞': -10, '😐': 0, '🙂': 5, '😊': 10, '🤩': 15 };
  score += emojiScores[cand.avis] || 0;
  // Entretiens positifs
  const ents = cand.entretiens || [];
  ents.forEach(e => {
    const n = parseInt(e.avis_note) || 0;
    if (n >= 4) score += 5;
    else if (n <= 2) score -= 3;
  });
  return Math.max(0, Math.min(100, score));
}

// Match compétences
function calcMatch(cand, profil) {
  const comps = profil.comps || [];
  if (!comps.length) return 0;
  const req = ((cand.prereq || '') + ' ' + (cand.missions || '') + ' ' + (cand.logiciels || '')).toLowerCase();
  const matched = comps.filter(c => req.includes(c.toLowerCase()));
  return Math.round(matched.length / Math.max(comps.length, 1) * 100);
}

// Afficher les rapports seulement si statut le permet
function showRapports(statut) {
  return ['Accepté', 'Stage', 'Immersion'].includes(statut);
}

function fd(d) {
  if (!d) return '—';
  const p = d.split('-');
  return p.length === 3 ? p[2]+'/'+p[1]+'/'+p[0] : d;
}

function nid(arr) {
  return arr.length ? Math.max(...arr.map(x => x.id || 0)) + 1 : 1;
}

function loveColor(v) {
  const n = parseInt(v) || 0;
  if (n < 30) return '#dc2626';
  if (n < 55) return '#f97316';
  if (n < 75) return '#eab308';
  return '#10b981';
}

const GRAD = [
  'linear-gradient(135deg,#7c3aed,#4f46e5)',
  'linear-gradient(135deg,#059669,#0891b2)',
  'linear-gradient(135deg,#d97706,#dc2626)',
  'linear-gradient(135deg,#db2777,#7c3aed)',
  'linear-gradient(135deg,#0ea5e9,#6366f1)',
  'linear-gradient(135deg,#10b981,#84cc16)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#6366f1,#ec4899)',
];

const COLORS = [
  {bg:'#ede9fe',fg:'#5b21b6'},{bg:'#d1fae5',fg:'#065f46'},
  {bg:'#fef3c7',fg:'#92400e'},{bg:'#fce7f3',fg:'#9d174d'},
  {bg:'#dbeafe',fg:'#1e40af'},{bg:'#f3e8ff',fg:'#6b21a8'},
  {bg:'#fff7ed',fg:'#9a3412'},{bg:'#dcfce7',fg:'#166534'},
];

function ini(n) { return (n||'?').split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,2); }

// Appel Claude API
async function callClaude(prompt, maxTokens = 1500) {
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }]
    })
  });
  if (!resp.ok) throw new Error('API error ' + resp.status);
  const data = await resp.json();
  return (data.content && data.content[0] && data.content[0].text) || '';
}

window.DB_FUNCS = { dbLoad, dbSave, defaultDB, calcLove, calcMatch, showRapports, fd, nid, loveColor, GRAD, COLORS, ini, callClaude };
