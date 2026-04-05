/* ============================================================
   BLITZ LEGACY — app.js
   Datos reales de wisdom warfare.xlsx + lógica completa
   ============================================================ */

// ── FACTION CONFIG ──────────────────────────────────────────
const FACTION_COLORS = {
  'Iron Order':   '#4a90d9',
  'Val Kyn':      '#9b59d9',
  'Wild Root':    '#2db34a',
  'The Hollowed': '#c0392b',
  'Mecha Legion': '#e67e22',
  'default':      '#4a90d9'
};

const FACTION_ICONS = {
  'Iron Order':   '⚙',
  'Val Kyn':      '✦',
  'Wild Root':    '🌿',
  'The Hollowed': '💀',
  'Mecha Legion': '🤖',
};

const TYPE_ICONS = { 'Heroe':'⚔', 'Tropa':'🛡' };

const RARITY_ORDER = { 'Standard':1, 'Advanced':2, 'Elite':3, 'Legacy':4 };

// ── CHARACTER IMAGES (extracted from Excel column M / NUEVO) ─
let CHAR_IMAGES = {};

async function loadCharImages() {
  try {
    const res = await fetch('assets/chars/char_images.json');
    if (!res.ok) throw new Error('Not found');
    CHAR_IMAGES = await res.json();
    console.log('✓ Loaded', Object.keys(CHAR_IMAGES).length, 'character images');
  } catch(e) {
    console.warn('Could not load char_images.json:', e.message);
  }
}

function getCharImg(charId) {
  const imgFile = CHAR_IMAGES[charId];
  return imgFile ? `assets/chars/${imgFile}` : null;
}

// ── CHARACTER DATA (wisdom warfare.xlsx → BD sheet) ─────────
// Columnas: id, name (original), newname, arena, type, atk, vida, trigger, skill, faction, rarity, desc
const SEED_CHARACTERS = [
  // ── HÉROES ──────────────────────────────────────────────
  { id:'H1',  name:'BUKK',          newname:'Bruk',         arena:1,  type:'Heroe', atk:20,  vida:360, trigger:'Sin habilidad',        skill:'Sin habilidad especial.',                                                                                faction:'Iron Order',   rarity:'Standard', desc:'Orco grande y musculoso, apariencia intimidante cartoon 3D, armadura de hierro.' },
  { id:'H2',  name:'PIPER',         newname:'Piren',        arena:1,  type:'Heroe', atk:20,  vida:300, trigger:'Final de ronda',       skill:'Cada 3 rondas hace +20 DMG al héroe enemigo.',                                                          faction:'Iron Order',   rarity:'Standard', desc:'Personaje alegre y colorido estilo cartoon 3D.' },
  { id:'H3',  name:'LYON',          newname:'Nixleon',      arena:1,  type:'Heroe', atk:20,  vida:280, trigger:'Inicio de ronda',      skill:'Cuando una tropa aliada entra a la arena, recibe un bonus de ataque.',                                   faction:'Iron Order',   rarity:'Standard', desc:'Personaje musculoso estilizado, diseño de guerrero.' },
  { id:'H4',  name:'GROTH',         newname:'Gragg',        arena:1,  type:'Heroe', atk:20,  vida:300, trigger:'Al entrar tropa',      skill:'Cuando una tropa aliada entra en la arena, gana bonus.',                                                faction:'Wild Root',    rarity:'Standard', desc:'Pequeña figura caricatura de pez con barba, estilo cartoon 3D.' },
  { id:'H5',  name:'BLUE',          newname:'Blum',         arena:2,  type:'Heroe', atk:20,  vida:300, trigger:'Al entrar',            skill:'Cuando una tropa aliada entra a la arena, activa un efecto especial.',                                   faction:'Val Kyn',      rarity:'Standard', desc:'Personaje feroz tipo lobo estilizado, cartoon 3D.' },
  { id:'H6',  name:'LUSBAAL',       newname:'Luviel',       arena:3,  type:'Heroe', atk:20,  vida:300, trigger:'Final de ronda',       skill:'Si el héroe enemigo tiene 35% HP o menos, causa daño adicional.',                                       faction:'The Hollowed', rarity:'Standard', desc:'Personaje oscuro con aura de poder arcano, diseño intimidante.' },
  { id:'H7',  name:'MIRANDA',       newname:'Myndra',       arena:4,  type:'Heroe', atk:20,  vida:300, trigger:'Final de ronda',       skill:'Si hay 5 tropas en la arena, Miranda inflige daño a todas las tropas enemigas.',                        faction:'Val Kyn',      rarity:'Advanced', desc:'Femenina adorable y estilizada, diseño de heroína arcana.' },
  { id:'H8',  name:'KROGNAR',       newname:'Kromar',       arena:5,  type:'Heroe', atk:30,  vida:280, trigger:'Sin habilidad',        skill:'Sin habilidad especial — estadísticas base superiores.',                                                faction:'The Hollowed', rarity:'Advanced', desc:'Personaje feroz estilo cartoon con diseño grotesco y poderoso.' },
  { id:'H9',  name:'BLURP',         newname:'Glump',        arena:6,  type:'Heroe', atk:20,  vida:300, trigger:'Inicio de ronda',      skill:'En las rondas 1 y 8, mejora las habilidades de las tropas aliadas.',                                    faction:'Wild Root',    rarity:'Advanced', desc:'Rana verde regordeta con aspecto simpático, cartoon 3D.' },
  { id:'H10', name:'JARKOS',        newname:'Zarkos',       arena:7,  type:'Heroe', atk:20,  vida:320, trigger:'Inicio de ronda',      skill:'Mejora las Tropas y criaturas en combate al inicio de cada ronda.',                                     faction:'Iron Order',   rarity:'Advanced', desc:'Guerrero caricatura con armor medieval estilizado.' },
  { id:'H11', name:'WAKAN',         newname:'Wakkai',       arena:7,  type:'Heroe', atk:20,  vida:300, trigger:'Inicio de ronda',      skill:'Cura +10 HP a la primera tropa dañada con más HP al inicio de ronda.',                                  faction:'Wild Root',    rarity:'Advanced', desc:'Personaje alegre tipo druida con habilidades de curación.' },
  { id:'H12', name:'JIN',           newname:'Jin',          arena:8,  type:'Heroe', atk:20,  vida:300, trigger:'Final de ronda',       skill:"Si Jin no lucha en una ronda, obtiene +20 ATK hasta el final del turno.",                               faction:'Iron Order',   rarity:'Elite',    desc:'Figura blanca tipo hormiga estilizada, guerrero disciplinado.' },
  { id:'H13', name:'HINDAYA',       newname:'Vindra',       arena:9,  type:'Heroe', atk:20,  vida:300, trigger:'Inicio de ronda',      skill:'Lanza un encanto a la primera tropa enemiga reduciendo su ataque.',                                      faction:'Val Kyn',      rarity:'Elite',    desc:'Personaje femenino ágil y encantador, diseño de maga.' },
  { id:'H14', name:'GIDROCK',       newname:'Gadrum',       arena:10, type:'Heroe', atk:0,   vida:310, trigger:'Después del combate',  skill:'Gidrock matará a todas las tropas enemigas que tengan un efecto negativo.',                             faction:'Mecha Legion', rarity:'Elite',    desc:'Robot poderoso estilo cartoon con diseño pesado y temible.' },
  { id:'H15', name:'RODERICH',      newname:'Rodrick',      arena:11, type:'Heroe', atk:20,  vida:300, trigger:'Antes del combate',    skill:'Cuando baja a luchar, si Roderich tiene más tropas, gana +30 ATK.',                                     faction:'Iron Order',   rarity:'Elite',    desc:'Guerrero medieval caricatura con armadura élite.' },
  { id:'H16', name:'HARUAKI',       newname:'Xikaru',       arena:11, type:'Heroe', atk:20,  vida:280, trigger:'Final de ronda',       skill:'Cura 10 HP a las unidades (héroe y tropas) aliadas más dañadas.',                                       faction:'Wild Root',    rarity:'Elite',    desc:'Guardián de la naturaleza con poderes curativos ancestrales.' },
  { id:'H17', name:'STINKY',        newname:'Skunky',       arena:12, type:'Heroe', atk:20,  vida:290, trigger:'Final de ronda',       skill:'Si no ha luchado en esa ronda, hace +10 DMG al héroe enemigo.',                                        faction:'Val Kyn',      rarity:'Legacy',   desc:'Personaje femenino estilizado con poderes venenosos.' },
  { id:'H18', name:'SICKSY TD',     newname:'Sixy ML',      arena:13, type:'Heroe', atk:20,  vida:300, trigger:'Antes del combate',    skill:'Inflige 30 de daño si lucha contra la misma tropa en el mismo slot.',                                   faction:'Mecha Legion', rarity:'Legacy',   desc:'Androide amenazante estilo cartoon con diseño oscuro.' },
  { id:'H19', name:'SICKSY',        newname:'Sixy',         arena:13, type:'Heroe', atk:20,  vida:320, trigger:'Antes del combate',    skill:'Hace +20 DMG si lucha contra el mismo enemigo más de una vez.',                                         faction:'Mecha Legion', rarity:'Legacy',   desc:'Androide femenina estilizada con aspecto intimidante.' },
  { id:'H20', name:'KADRIA',        newname:'Kendra',       arena:14, type:'Heroe', atk:20,  vida:300, trigger:'Final de ronda',       skill:'Si no ha luchado contra el héroe enemigo, inflige daño a todas las tropas.',                            faction:'The Hollowed', rarity:'Legacy',   desc:'Personaje oscuro con poderes necróticos y diseño siniestro.' },
  { id:'H21', name:'HARALK',        newname:'Harlok',       arena:14, type:'Heroe', atk:20,  vida:280, trigger:'Después del combate',  skill:'Deja 2 acumulaciones de Injury. Injury: las tropas con este efecto reciben daño extra.',                faction:'Mecha Legion', rarity:'Legacy',   desc:'Personaje musculoso de combate con diseño de cazador implacable.' },
  { id:'H22', name:'STINKY TD',     newname:'Skunky VK',    arena:15, type:'Heroe', atk:20,  vida:300, trigger:'Final de ronda',       skill:'Inflige daño acumulativo (hasta 20) a las tropas al salir de batalla.',                                faction:'Val Kyn',      rarity:'Legacy',   desc:'Versión alternativa con diseño Val Kyn del personaje Stinky.' },
  { id:'H23', name:'WAKAN DOOMED',  newname:'Wakkani TH',   arena:15, type:'Heroe', atk:20,  vida:300, trigger:'Inicio de ronda',      skill:'Inflige 10 de daño a todas las tropas enemigas al inicio de ronda.',                                   faction:'The Hollowed', rarity:'Legacy',   desc:'Versión corrupta de Wakan, ahora al servicio de los Hollowed.' },

  // ── TROPAS ──────────────────────────────────────────────
  { id:'T1',  name:'AVERY',         newname:'Avaris',       arena:1,  type:'Tropa', atk:60,  vida:20,  trigger:'Inicio de ronda',      skill:'Activa un efecto al inicio de cada ronda.',                                                            faction:'Mecha Legion', rarity:'Standard', desc:'Personaje 3D estilizado, soldado mecha básico.' },
  { id:'T2',  name:'GLOB',          newname:'Gluben',       arena:1,  type:'Tropa', atk:50,  vida:40,  trigger:'—',                    skill:'Sin habilidad pasiva.',                                                                                  faction:'Mecha Legion', rarity:'Standard', desc:'Personaje 3D estilizado tipo blob mecánico.' },
  { id:'T3',  name:'JACKIE',        newname:'Jocka',        arena:1,  type:'Tropa', atk:20,  vida:120, trigger:'—',                    skill:'Sin habilidad pasiva — alta resistencia.',                                                               faction:'Val Kyn',      rarity:'Standard', desc:'Personaje 3D estilizado, guerrera de Val Kyn.' },
  { id:'T4',  name:'MURBI',         newname:'Muzly',        arena:1,  type:'Tropa', atk:30,  vida:80,  trigger:'—',                    skill:'Sin habilidad pasiva.',                                                                                  faction:'Wild Root',    rarity:'Standard', desc:'Pequeña criatura de la naturaleza estilizada 3D.' },
  { id:'T5',  name:'VICENT',        newname:'Vinzent',      arena:1,  type:'Tropa', atk:40,  vida:50,  trigger:'—',                    skill:'Sin habilidad pasiva.',                                                                                  faction:'Iron Order',   rarity:'Standard', desc:'Soldado Iron Order básico, diseño cartoon 3D.' },
  { id:'T6',  name:'WYN',           newname:'Winy',         arena:1,  type:'Tropa', atk:10,  vida:170, trigger:'—',                    skill:'Sin habilidad — máxima resistencia base.',                                                               faction:'Wild Root',    rarity:'Standard', desc:'Criatura Wild Root con gran resistencia natural.' },
  { id:'T7',  name:'BONNIE',        newname:'Bonix',        arena:1,  type:'Tropa', atk:20,  vida:60,  trigger:'Inicio de ronda',      skill:'Mientras Bonnie esté en la arena, todas las tropas aliadas reciben bonus.',                            faction:'Val Kyn',      rarity:'Standard', desc:'Personaje 3D estilizado tipo soporte de Val Kyn.' },
  { id:'T8',  name:'CLAUDINE',      newname:'Clodyne',      arena:1,  type:'Tropa', atk:20,  vida:50,  trigger:'Antes del combate',    skill:'Se protege con +20 de escudo.',                                                                         faction:'Val Kyn',      rarity:'Standard', desc:'Valquiria pequeña con armadura lustrada, diseño cartoon.' },
  { id:'T9',  name:'DYNAMY',        newname:'Dynax',        arena:1,  type:'Tropa', atk:40,  vida:40,  trigger:'Después del combate',  skill:'Gana +10 de ataque cada vez que ataca al héroe enemigo.',                                              faction:'Iron Order',   rarity:'Standard', desc:'Personaje robusto con aspecto de bombardero Iron Order.' },
  { id:'T10', name:'FLITUS',        newname:'Feliux',       arena:1,  type:'Tropa', atk:20,  vida:50,  trigger:'Al entrar',            skill:'Da +20 ATK al héroe aliado hasta el final de la ronda.',                                               faction:'Wild Root',    rarity:'Standard', desc:'Pequeña criatura veloz y simpática de Wild Root.' },
  { id:'T11', name:'IVUR VG',       newname:'Yvor',         arena:1,  type:'Tropa', atk:20,  vida:40,  trigger:'Al cambiar',           skill:'Gana +20 ATK y +20 HP hasta el final de la ronda.',                                                    faction:'Val Kyn',      rarity:'Standard', desc:'Pequeño guerrero Val Kyn con espada brillante.' },
  { id:'T12', name:'LIAM',          newname:'Luyn',         arena:1,  type:'Tropa', atk:10,  vida:80,  trigger:'Al cambiar',           skill:'Gana +30 de ataque hasta el final de la ronda.',                                                       faction:'Val Kyn',      rarity:'Standard', desc:'Joven guerrero low-poly con aspecto noble.' },
  { id:'T13', name:'LILY',          newname:'Linya',        arena:1,  type:'Tropa', atk:10,  vida:90,  trigger:'Inicio de ronda',      skill:'Hace 10 DMG a la tropa enemiga más fuerte.',                                                           faction:'Val Kyn',      rarity:'Standard', desc:'Guerrera mística pequeña de Val Kyn.' },
  { id:'T14', name:'SCALDRAX',      newname:'Skaldor',      arena:1,  type:'Tropa', atk:10,  vida:80,  trigger:'En combate',           skill:'Si Scaldrax mata a la tropa enemiga y sobrevive, recibe un bonus especial.',                           faction:'Mecha Legion', rarity:'Standard', desc:'Pequeño robot asesino estilizado de Mecha Legion.' },
  { id:'T15', name:'SVEN',          newname:'Venz',         arena:1,  type:'Tropa', atk:20,  vida:50,  trigger:'En combate',           skill:'Si hay tres o más tropas (enemigas o aliadas), activa un efecto.',                                     faction:'Iron Order',   rarity:'Standard', desc:'Guerrero caricatura musculoso de Iron Order.' },
  { id:'T16', name:'TWEEKS',        newname:'Tweax',        arena:1,  type:'Tropa', atk:0,   vida:60,  trigger:'Inicio de ronda',      skill:'Gana +30 ATK cada vez que una tropa aliada entra a la arena.',                                         faction:'Mecha Legion', rarity:'Standard', desc:'Robot soporte estilizado de Mecha Legion.' },
  { id:'T17', name:'SOPHIE',        newname:'Saffix',       arena:2,  type:'Tropa', atk:20,  vida:50,  trigger:'Antes del combate',    skill:'Protege a las tropas aliadas adyacentes con un escudo.',                                               faction:'Val Kyn',      rarity:'Standard', desc:'Protectora Val Kyn con habilidades de escudo.' },
  { id:'T18', name:'SHYOR',         newname:'Shyre',        arena:2,  type:'Tropa', atk:0,   vida:70,  trigger:'Antes del combate',    skill:'Protege a las tropas aliadas adyacentes con un escudo mayor.',                                         faction:'Wild Root',    rarity:'Standard', desc:'Criatura natural con capacidad de protección.' },
  { id:'T19', name:'NEYON UR',      newname:'Nayis',        arena:2,  type:'Tropa', atk:0,   vida:70,  trigger:'Al morir',             skill:'Da +10 ATK y -20 HP al héroe aliado al morir.',                                                        faction:'The Hollowed', rarity:'Standard', desc:'Espectro pequeño estilizado de The Hollowed.' },
  { id:'T20', name:'GRANTMOR',      newname:'Gramorth',     arena:2,  type:'Tropa', atk:10,  vida:60,  trigger:'Antes del combate',    skill:'Se protege con +30 de escudo.',                                                                         faction:'Wild Root',    rarity:'Standard', desc:'Criatura robusta de Wild Root con gran resistencia.' },
  { id:'T21', name:'FRIDA',         newname:'Freya',        arena:3,  type:'Tropa', atk:10,  vida:40,  trigger:'Al entrar',            skill:'Hace +30 DMG a la tropa de la línea más lejana al entrar.',                                            faction:'Val Kyn',      rarity:'Standard', desc:'Arquera pequeña y estilizada de Val Kyn.' },
  { id:'T22', name:'HIKA',          newname:'Hiraki',       arena:3,  type:'Tropa', atk:10,  vida:50,  trigger:'Inicio de ronda',      skill:'Hace 30 DMG a la tropa enemiga en la misma posición al inicio de cada ronda.',                        faction:'Val Kyn',      rarity:'Standard', desc:'Guerrera feroz tipo ninja de Val Kyn.' },
  { id:'T23', name:'MONJ',          newname:'Mank',         arena:3,  type:'Tropa', atk:0,   vida:80,  trigger:'Al recibir daño',      skill:'Refleja +30 DMG.',                                                                                      faction:'Mecha Legion', rarity:'Standard', desc:'Robot reflector estilizado de Mecha Legion.' },
  { id:'T24', name:'RAGOR',         newname:'Ragnax',       arena:3,  type:'Tropa', atk:10,  vida:60,  trigger:'Al recibir daño',      skill:'Cada vez que recibe daño, gana +20 ATK.',                                                               faction:'Wild Root',    rarity:'Standard', desc:'Criatura salvaje que se fortalece al recibir golpes.' },
  { id:'T25', name:'AMBER',         newname:'Ambarix',      arena:4,  type:'Tropa', atk:30,  vida:50,  trigger:'Antes del combate',    skill:'Se protege con 10 de escudo.',                                                                          faction:'Val Kyn',      rarity:'Advanced', desc:'Guerrera femenina Val Kyn con escudo arcano.' },
  { id:'T26', name:'IVUR VC',       newname:'Yvor WR',      arena:4,  type:'Tropa', atk:20,  vida:50,  trigger:'Al cambiar',           skill:'Inflige 30 DMG al héroe enemigo.',                                                                      faction:'Wild Root',    rarity:'Advanced', desc:'Versión Wild Root del guerrero Ivur.' },
  { id:'T27', name:'NEYON VC',      newname:'Nayis IO',     arena:4,  type:'Tropa', atk:20,  vida:50,  trigger:'Al morir',             skill:'Explota y hace +30 DMG al enemigo de enfrente al morir.',                                              faction:'Iron Order',   rarity:'Advanced', desc:'Espectro Iron Order con explosión al morir.' },
  { id:'T28', name:'VUNAKA',        newname:'Vulkana',      arena:4,  type:'Tropa', atk:30,  vida:50,  trigger:'Al recibir daño',      skill:'Refleja +10 de daño a su atacante.',                                                                    faction:'Val Kyn',      rarity:'Advanced', desc:'Guerrera de fuego Val Kyn con reflejo de daño.' },
  { id:'T29', name:'TASHA',         newname:'Tisho',        arena:4,  type:'Tropa', atk:20,  vida:100, trigger:'Después del combate',  skill:'Si golpea al héroe enemigo, inflige 10 daño adicional.',                                               faction:'Mecha Legion', rarity:'Advanced', desc:'Robot ágil de Mecha Legion con gran cantidad de vida.' },
  { id:'T30', name:'GRIBER',        newname:'Groover',      arena:4,  type:'Tropa', atk:10,  vida:30,  trigger:'Inicio de ronda',      skill:'Hace +30 DMG a su enemigo al inicio de ronda.',                                                        faction:'Iron Order',   rarity:'Advanced', desc:'Personaje 3D estilizado de Iron Order.' },
  { id:'T31', name:'FLITUS VC',     newname:'Feliux TH',    arena:5,  type:'Tropa', atk:0,   vida:10,  trigger:'Al entrar',            skill:'Inflige 40 DMG al héroe enemigo al entrar.',                                                            faction:'The Hollowed', rarity:'Advanced', desc:'Versión The Hollowed del Flitus, mortalmente rápido.' },
  { id:'T32', name:'DESHAWN',       newname:'Dishon',       arena:5,  type:'Tropa', atk:20,  vida:90,  trigger:'Inicio de ronda',      skill:'Si hay 2 o más tropas aliadas en la arena, activa un efecto de ataque.',                               faction:'Iron Order',   rarity:'Advanced', desc:'Soldado robusto Iron Order con gran presencia.' },
  { id:'T33', name:'CHOMPER',       newname:'Musher',       arena:5,  type:'Tropa', atk:10,  vida:70,  trigger:'Al morir',             skill:'Chomper hace +20 DMG a todos los enemigos al morir.',                                                  faction:'Val Kyn',      rarity:'Advanced', desc:'Criatura devoradora estilizada de Val Kyn.' },
  { id:'T34', name:'SKIVER',        newname:'Ravyer',       arena:5,  type:'Tropa', atk:20,  vida:80,  trigger:'Inicio de ronda',      skill:'Si hay 2 tropas aliadas más en la arena, activa bonificación.',                                        faction:'Mecha Legion', rarity:'Advanced', desc:'Robot ágil de Mecha Legion, diseño antropomórfico estilizado.' },
  { id:'T35', name:'THRAGOS',       newname:'TRAGOR',       arena:5,  type:'Tropa', atk:10,  vida:80,  trigger:'Después del combate',  skill:'Si golpea al héroe enemigo, inflige 30 daño adicional.',                                               faction:'The Hollowed', rarity:'Advanced', desc:'Bestia The Hollowed musculosa y amenazante.' },
  { id:'T36', name:'SHAMEERA',      newname:'Shimpy',       arena:5,  type:'Tropa', atk:10,  vida:80,  trigger:'Final de ronda',       skill:'Cura +30 HP a la tropa aliada más dañada.',                                                            faction:'Wild Root',    rarity:'Advanced', desc:'Sanadora verde brillante de Wild Root, diseño vibrante.' },
  { id:'T37', name:'JEN',           newname:'Jacksy',       arena:6,  type:'Tropa', atk:20,  vida:80,  trigger:'Final de ronda',       skill:'Cura +20 HP a la tropa aliada más dañada.',                                                            faction:'The Hollowed', rarity:'Advanced', desc:'Personaje The Hollowed con poderes de curación oscura.' },
  { id:'T38', name:'HUK',           newname:'Honk',         arena:6,  type:'Tropa', atk:20,  vida:90,  trigger:'Al entrar',            skill:'Hace 20 DMG a la tropa de la línea más larga al entrar.',                                              faction:'Iron Order',   rarity:'Advanced', desc:'Personaje 3D estilizado robusto de Iron Order.' },
  { id:'T39', name:'BRUNGILDA',     newname:'Broxilia',     arena:6,  type:'Tropa', atk:10,  vida:70,  trigger:'En combate',           skill:'Inflige 10 de daño extra a las tropas enemigas en combate.',                                           faction:'Val Kyn',      rarity:'Advanced', desc:'Guerrera fuerte Val Kyn con habilidades de combate.' },
  { id:'T40', name:'DROGDOR VC',    newname:'Drakkos',      arena:6,  type:'Tropa', atk:30,  vida:60,  trigger:'Después del combate',  skill:'Si golpea al héroe enemigo, inflige 20 daño adicional.',                                               faction:'The Hollowed', rarity:'Advanced', desc:'Dragón pequeño estilizado The Hollowed color púrpura.' },
  { id:'T41', name:'GRETA',         newname:'Grethax',      arena:6,  type:'Tropa', atk:10,  vida:40,  trigger:'Al morir una tropa',   skill:'Gana +10 ATK y +10 HP por cada tropa que muera (aliada o enemiga).',                                   faction:'Val Kyn',      rarity:'Advanced', desc:'Guerrera agresiva Val Kyn que se fortalece con la muerte.' },
  { id:'T42', name:'KOTTON',        newname:'Kanote',       arena:6,  type:'Tropa', atk:20,  vida:70,  trigger:'Después del combate',  skill:'Hace 10 DMG a todas las tropas enemigas al terminar combate.',                                         faction:'Wild Root',    rarity:'Advanced', desc:'Criatura Wild Root con espinas defensivas y ataque en área.' },
  { id:'T43', name:'WILLIAM',       newname:'Wilack',       arena:7,  type:'Tropa', atk:20,  vida:50,  trigger:'Antes del combate',    skill:'Si no hay tropas aliadas en la arena, gana bonus de ataque masivo.',                                   faction:'Mecha Legion', rarity:'Advanced', desc:'Soldado solitario Mecha Legion con alto daño individual.' },
  { id:'T44', name:'SGRAG',         newname:'Drisax',       arena:7,  type:'Tropa', atk:30,  vida:60,  trigger:'En combate',           skill:'Si Sgrag mata a la tropa enemiga y sobrevive, activa un efecto especial.',                             faction:'Mecha Legion', rarity:'Advanced', desc:'Robot agresivo de Mecha Legion con diseño de cazador.' },
  { id:'T45', name:'GYZORBOTS',     newname:'Gyxorkas',     arena:7,  type:'Tropa', atk:10,  vida:70,  trigger:'Inicio de ronda',      skill:'Si hay 2 o más tropas aliadas en la arena, activa mejora de daño.',                                    faction:'Mecha Legion', rarity:'Advanced', desc:'Trío de robots idénticos small low-poly de Mecha Legion.' },
  { id:'T46', name:'FERGOR',        newname:'WRagoz',       arena:7,  type:'Tropa', atk:20,  vida:30,  trigger:'Inicio de ronda',      skill:'Hace +30 DMG al héroe enemigo al inicio de ronda.',                                                    faction:'The Hollowed', rarity:'Advanced', desc:'Espectro de ataque The Hollowed estilizado.' },
  { id:'T47', name:'SHAWMIT',       newname:'Shamix',       arena:7,  type:'Tropa', atk:0,   vida:40,  trigger:'Al entrar',            skill:'Hace +40 DMG a la tropa en la línea más lejana al entrar.',                                            faction:'The Hollowed', rarity:'Advanced', desc:'Asesino espectral The Hollowed con ataque a distancia.' },
  { id:'T48', name:'DROGDOR JK',    newname:'Drakkos TH',   arena:8,  type:'Tropa', atk:30,  vida:60,  trigger:'Antes del combate',    skill:'Si el enemigo tiene un efecto negativo, aumenta el daño masivamente.',                                 faction:'The Hollowed', rarity:'Elite',    desc:'Versión élite del Drogdor The Hollowed, más poderoso y oscuro.' },
  { id:'T49', name:'KENBARI',       newname:'Kinbaris',     arena:8,  type:'Tropa', atk:30,  vida:50,  trigger:'En combate',           skill:'Deja 1 marca de cazador en el enemigo por cada ataque.',                                               faction:'Val Kyn',      rarity:'Elite',    desc:'Pequeño cazador Val Kyn con marcas de rastreo.' },
  { id:'T50', name:'MAHOMOT',       newname:'Mamuth',       arena:8,  type:'Tropa', atk:10,  vida:80,  trigger:'Después del combate',  skill:'Si el enemigo tiene un efecto negativo, inflige daño adicional.',                                      faction:'Mecha Legion', rarity:'Elite',    desc:'Robot élite de Mecha Legion con capacitadores de daño.' },
  { id:'T51', name:'SIRO',          newname:'Pirox',        arena:8,  type:'Tropa', atk:20,  vida:80,  trigger:'En combate',           skill:'Cada vez que ataca, la tropa enemiga recibe marca de cazador.',                                         faction:'Iron Order',   rarity:'Elite',    desc:'Personaje 3D Iron Order de élite con sistema de rastreo.' },
  { id:'T52', name:'ULGAR',         newname:'Junglyr',      arena:8,  type:'Tropa', atk:20,  vida:80,  trigger:'Antes del combate',    skill:'Si el enemigo tiene un efecto negativo, obtiene bonus masivo.',                                        faction:'Mecha Legion', rarity:'Elite',    desc:'Robot élite de Mecha Legion, aspecto imponente y feroz.' },
  { id:'T53', name:'VELKRIS',       newname:'Valkor',       arena:8,  type:'Tropa', atk:10,  vida:50,  trigger:'Final de ronda',       skill:'Inflige +30 de daño a la tropa con menos HP al final de ronda.',                                       faction:'Wild Root',    rarity:'Elite',    desc:'Criatura Wild Root élite con venenos letales.' },
  { id:'T54', name:'SPIKE',         newname:'Spykus',       arena:9,  type:'Tropa', atk:20,  vida:50,  trigger:'Al morir una tropa',   skill:'Gana +30 ATK hasta el final del turno.',                                                               faction:'Wild Root',    rarity:'Elite',    desc:'Criatura de espinas Wild Root que gana poder con la muerte.' },
  { id:'T55', name:'LUMINA',        newname:'Liumis',       arena:9,  type:'Tropa', atk:0,   vida:80,  trigger:'Final de ronda',       skill:'Cura +30 HP al héroe aliado al final de ronda.',                                                       faction:'Val Kyn',      rarity:'Elite',    desc:'Ángel de luz Val Kyn con capacidades de curación élite.' },
  { id:'T56', name:'CEDRICK',       newname:'Kendrix',      arena:9,  type:'Tropa', atk:10,  vida:90,  trigger:'Final de ronda',       skill:'Cura +20 HP al héroe aliado.',                                                                         faction:'Iron Order',   rarity:'Elite',    desc:'Caballero Iron Order élite con poderes de curación.' },
  { id:'T57', name:'MAKARU',        newname:'Mekanu',       arena:9,  type:'Tropa', atk:20,  vida:100, trigger:'Final de ronda',       skill:'Cura +10 HP a la tropa aliada más herida.',                                                            faction:'Mecha Legion', rarity:'Elite',    desc:'Robot médico vibrante de Mecha Legion, diseño llamativo.' },
];

// Add unique IDs for local storage
const withIds = SEED_CHARACTERS.map(c => ({ ...c, _uid: c.id + '_' + c.name.replace(/\s/g,'') }));

// ── STORAGE ─────────────────────────────────────────────────
const SK = 'blitzlegacy_v2';

let characters = [];
let filterType = 'all';
let filterFaction = 'all';
let searchQ = '';
let viewMode = 'grid';
let editingUid = null;

function loadData() {
  try {
    const saved = localStorage.getItem(SK);
    characters = saved ? JSON.parse(saved) : withIds;
    if (!saved) save();
  } catch(e) {
    characters = withIds;
  }
}
function save() { localStorage.setItem(SK, JSON.stringify(characters)); }

// ── HELPERS ─────────────────────────────────────────────────
function factionColor(faction) { return FACTION_COLORS[faction] || FACTION_COLORS.default; }

function rarityClass(r) {
  if (!r) return 'badge-standard';
  return 'badge-' + r.toLowerCase();
}

function normalize(str) { return (str||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }

function getFiltered() {
  return characters.filter(c => {
    const matchType    = filterType === 'all' || c.type === filterType;
    const matchFaction = filterFaction === 'all' || c.faction === filterFaction;
    const q = normalize(searchQ);
    const matchSearch  = !q ||
      normalize(c.name).includes(q) ||
      normalize(c.newname||'').includes(q) ||
      normalize(c.faction||'').includes(q) ||
      normalize(c.skill||'').includes(q) ||
      normalize(c.trigger||'').includes(q) ||
      normalize(c.id||'').includes(q);
    return matchType && matchFaction && matchSearch;
  });
}

// ── RENDER ───────────────────────────────────────────────────
function render() {
  const filtered = getFiltered();
  const heroes = filtered.filter(c => c.type === 'Heroe');
  const troops = filtered.filter(c => c.type === 'Tropa');

  // Counters
  document.getElementById('cnt-heroes').textContent = characters.filter(c=>c.type==='Heroe').length;
  document.getElementById('cnt-troops').textContent = characters.filter(c=>c.type==='Tropa').length;
  document.getElementById('heroes-count').textContent = heroes.length;
  document.getElementById('troops-count').textContent = troops.length;

  renderSection('heroes-grid', 'heroes-empty', heroes);
  renderSection('troops-grid', 'troops-empty', troops);
}

function renderSection(gridId, emptyId, items) {
  const grid  = document.getElementById(gridId);
  const empty = document.getElementById(emptyId);

  if (items.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  grid.innerHTML = items.map(cardHTML).join('');

  // Animate bars after paint
  requestAnimationFrame(() => {
    items.forEach(c => {
      const atkPct = Math.min(100, Math.round((c.atk / 100) * 100));
      const vidPct = Math.min(100, Math.round((c.vida / 400) * 100));
      animBar(`bar-atk-${c._uid}`, atkPct);
      animBar(`bar-vid-${c._uid}`, vidPct);
    });
  });
}

function animBar(id, pct) {
  const el = document.getElementById(id);
  if (el) setTimeout(() => { el.style.width = pct + '%'; }, 80);
}

function cardHTML(c) {
  const col = factionColor(c.faction);
  const imgSrc = c.img || getCharImg(c.id);

  const imgSection = imgSrc
    ? `<div class="card-img-wrap"><img src="${imgSrc}" alt="${c.name}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=card-img-placeholder>${TYPE_ICONS[c.type]||String.fromCodePoint(0x2694)}</div>'" /></div>`
    : `<div class="card-img-wrap"><div class="card-img-placeholder">${TYPE_ICONS[c.type]||'⚔'}</div></div>`;

  const atkPct = Math.min(100, Math.round((c.atk / 100) * 100));
  const vidPct = Math.min(100, Math.round((c.vida / 400) * 100));

  return `
  <article class="char-card" style="--card-color:${col}" data-uid="${c._uid}" id="card-${c._uid}" onclick="openView('${c._uid}')">
    ${imgSection}
    <div class="card-top">
      <span class="card-char-id">${c.id}</span>
      <div class="card-badges">
        <span class="badge badge-${c.type.toLowerCase()}">${c.type.toUpperCase()}</span>
        ${c.rarity ? `<span class="badge ${rarityClass(c.rarity)}">${c.rarity.toUpperCase()}</span>` : ''}
      </div>
    </div>
    <div class="card-body">
      <h2 class="card-name">${c.name}</h2>
      ${c.newname ? `<p class="card-newname">↳ ${c.newname}</p>` : ''}
      <p class="card-faction">${FACTION_ICONS[c.faction]||''} <strong>${c.faction||'—'}</strong>${c.arena?' · Arena '+c.arena:''}</p>
      <div class="card-stats">
        <div class="cstat">
          <span class="cstat-label">ATK</span>
          <div class="cstat-bar"><div class="cstat-fill" id="bar-atk-${c._uid}" style="width:0%"></div></div>
          <span class="cstat-val">${c.atk}</span>
        </div>
        <div class="cstat">
          <span class="cstat-label">HP</span>
          <div class="cstat-bar"><div class="cstat-fill" id="bar-vid-${c._uid}" style="width:0%"></div></div>
          <span class="cstat-val">${c.vida}</span>
        </div>
      </div>
      ${c.trigger && c.trigger !== '—' ? `<p class="card-trigger"><span class="trigger-label">TRIGGER</span> ${c.trigger}</p>` : ''}
      ${c.skill ? `<p class="card-skill">${c.skill}</p>` : ''}
    </div>
    <div class="card-footer" onclick="event.stopPropagation()">
      <button class="cbtn cbtn-view"  onclick="openView('${c._uid}')">VER</button>
      <button class="cbtn cbtn-edit"  onclick="openEdit('${c._uid}')">EDITAR</button>
      <button class="cbtn cbtn-del"   onclick="deleteChar('${c._uid}')">✕</button>
    </div>
  </article>`;
}

// ── VIEW MODAL ───────────────────────────────────────────────
function openView(uid) {
  const c = characters.find(x => x._uid === uid);
  if (!c) return;
  const col = factionColor(c.faction);
  const imgSrc = c.img || getCharImg(c.id);

  const atkPct = Math.min(100, Math.round((c.atk / 100) * 100));
  const vidPct = Math.min(100, Math.round((c.vida / 400) * 100));

  const imgHTML = imgSrc
    ? `<img src="${imgSrc}" alt="${c.name}" style="width:100%;height:100%;object-fit:cover;object-position:center top" onerror="this.outerHTML='<span style=font-size:3.5rem>${TYPE_ICONS[c.type]||String.fromCodePoint(0x2694)}</span>'" />`
    : `<span style="font-size:3.5rem">${TYPE_ICONS[c.type]||'⚔'}</span>`;

  document.getElementById('view-content').innerHTML = `
    <div class="view-card-header">
      <div class="view-avatar">${imgHTML}</div>
      <div class="view-meta-col">
        <h2 class="view-name">${c.name}</h2>
        ${c.newname ? `<p class="view-newname" style="color:${col}">Nombre oficial: ${c.newname}</p>` : ''}
        <div class="view-tag-row">
          <span class="vtag" style="color:${col};border-color:${col}40;background:${col}15">${c.type.toUpperCase()}</span>
          ${c.faction ? `<span class="vtag" style="color:${col};border-color:${col}40;background:${col}15">${FACTION_ICONS[c.faction]} ${c.faction}</span>` : ''}
          ${c.rarity  ? `<span class="vtag" style="color:var(--gold-lt);border-color:var(--border-gold);background:rgba(201,147,42,0.08)">${c.rarity.toUpperCase()}</span>` : ''}
          ${c.arena   ? `<span class="vtag" style="color:var(--steel-lt);border-color:rgba(138,153,179,0.3)">Arena ${c.arena}</span>` : ''}
          ${c.id      ? `<span class="vtag" style="color:var(--text2);border-color:var(--border)">${c.id}</span>` : ''}
        </div>
      </div>
    </div>

    <div class="view-section-h">ESTADÍSTICAS</div>
    <div class="view-stats-2col">
      ${vsRow('ATAQUE', c.atk, 100, col, 'vs-atk')}
      ${vsRow('VIDA (HP)', c.vida, 400, col, 'vs-vid')}
    </div>

    ${c.trigger && c.trigger !== '—' ? `
      <div class="view-section-h">HABILIDAD</div>
      <p class="view-body-text">
        <strong style="color:var(--gold-lt)">${c.trigger}:</strong> ${c.skill||'—'}
      </p>` : ''}

    ${c.desc ? `
      <div class="view-section-h">DESCRIPCIÓN VISUAL</div>
      <p class="view-body-text">${c.desc}</p>` : ''}
  `;

  document.getElementById('view-overlay').classList.add('open');

  requestAnimationFrame(() => {
    setTimeout(() => {
      animViewBar('vs-atk', Math.min(100, Math.round((c.atk/100)*100)));
      animViewBar('vs-vid', Math.min(100, Math.round((c.vida/400)*100)));
    }, 60);
  });
}

function vsRow(label, val, max, col, id) {
  const pct = Math.min(100, Math.round((val/max)*100));
  return `
  <div class="vsrow">
    <span class="vsrow-label">${label} — <strong style="color:${col}">${val}</strong></span>
    <div class="vsbar"><div class="vsfill" id="${id}" style="width:0%;background:${col};box-shadow:0 0 8px ${col}"></div></div>
  </div>`;
}

function animViewBar(id, pct) {
  const el = document.getElementById(id);
  if (el) el.style.width = pct + '%';
}

// ── ADD / EDIT MODAL ─────────────────────────────────────────
function openAdd() {
  editingUid = null;
  document.getElementById('modal-title').textContent = 'NUEVO PERSONAJE';
  document.getElementById('char-form').reset();
  document.getElementById('edit-id').value = '';
  document.getElementById('f-atk-v').textContent = '20';
  document.getElementById('modal-overlay').classList.add('open');
}

function openEdit(uid) {
  const c = characters.find(x => x._uid === uid);
  if (!c) return;
  editingUid = uid;
  document.getElementById('modal-title').textContent = 'EDITAR: ' + c.name;
  document.getElementById('edit-id').value   = uid;
  document.getElementById('f-id').value      = c.id      || '';
  document.getElementById('f-name').value    = c.name    || '';
  document.getElementById('f-newname').value = c.newname || '';
  document.getElementById('f-type').value    = c.type    || '';
  document.getElementById('f-faction').value = c.faction || '';
  document.getElementById('f-rarity').value  = c.rarity  || '';
  document.getElementById('f-arena').value   = c.arena   || '';
  document.getElementById('f-atk').value     = c.atk     || 20;
  document.getElementById('f-atk-v').textContent = c.atk || 20;
  document.getElementById('f-vida').value    = c.vida    || '';
  document.getElementById('f-trigger').value = c.trigger || '';
  document.getElementById('f-skill').value   = c.skill   || '';
  document.getElementById('f-desc').value    = c.desc    || '';
  document.getElementById('f-img').value     = c.img     || '';
  document.getElementById('modal-overlay').classList.add('open');
}

document.getElementById('char-form').addEventListener('submit', e => {
  e.preventDefault();
  const nameVal = document.getElementById('f-name').value.trim().toUpperCase();
  const idVal   = document.getElementById('f-id').value.trim().toUpperCase() || 'C' + Date.now();

  const char = {
    _uid:    editingUid || (idVal + '_' + nameVal.replace(/\s/g,'')),
    id:      idVal,
    name:    nameVal,
    newname: document.getElementById('f-newname').value.trim(),
    type:    document.getElementById('f-type').value,
    faction: document.getElementById('f-faction').value,
    rarity:  document.getElementById('f-rarity').value,
    arena:   parseInt(document.getElementById('f-arena').value) || 1,
    atk:     parseInt(document.getElementById('f-atk').value)   || 20,
    vida:    parseInt(document.getElementById('f-vida').value)   || 300,
    trigger: document.getElementById('f-trigger').value.trim(),
    skill:   document.getElementById('f-skill').value.trim(),
    desc:    document.getElementById('f-desc').value.trim(),
    img:     document.getElementById('f-img').value.trim(),
  };

  if (editingUid) {
    const idx = characters.findIndex(x => x._uid === editingUid);
    if (idx !== -1) characters[idx] = char;
    showToast('✓ Personaje actualizado');
  } else {
    characters.unshift(char);
    showToast('✓ ' + char.name + ' añadido al Codex');
  }

  save(); render();
  document.getElementById('modal-overlay').classList.remove('open');
});

function deleteChar(uid) {
  const c = characters.find(x => x._uid === uid);
  if (!c || !confirm(`¿Eliminar a "${c.name}"?`)) return;
  characters = characters.filter(x => x._uid !== uid);
  save(); render();
  showToast('Personaje eliminado', true);
}

// ── CSV IMPORT ──────────────────────────────────────────────
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) { showToast('CSV vacío', true); return; }
  const headers = lines[0].split(',').map(h=>h.trim().toLowerCase().replace(/["]/g,'').replace(/\s+/g,'_'));
  let count = 0;
  for (let i = 1; i < lines.length; i++) {
    const vals = lines[i].match(/(".*?"|[^,]+)(?=,|$)/g) || lines[i].split(',');
    const row = {};
    headers.forEach((h,idx) => { row[h] = (vals[idx]||'').replace(/^"|"$/g,'').trim(); });
    if (!row.name && !row.nombre) continue;

    const nm   = (row.name || row.nombre || '').toUpperCase();
    const idV  = (row.id || row.id_char || 'C' + Date.now()).toUpperCase();
    const uid  = idV + '_' + nm.replace(/\s/g,'');
    if (characters.find(c => c._uid === uid)) continue;

    const typeV = (row.type || row.tipo || 'Tropa');
    const typeN = typeV.toLowerCase().startsWith('h') ? 'Heroe' : 'Tropa';

    characters.push({
      _uid:    uid,
      id:      idV,
      name:    nm,
      newname: row.newname || row.nombre_oficial || '',
      type:    typeN,
      faction: row.faction  || row.faccion  || '',
      rarity:  row.rarity   || row.rareza   || 'Standard',
      arena:   parseInt(row.arena) || 1,
      atk:     parseInt(row.atk || row.ataque) || 20,
      vida:    parseInt(row.vida || row.hp) || 300,
      trigger: row.trigger || row.momentum || '',
      skill:   row.skill || row.habilidad || '',
      desc:    row.desc || row.descripcion || '',
      img:     row.img || row.imagen || '',
    });
    count++;
  }
  save(); render();
  showToast(`✓ ${count} personaje(s) importados`);
}

document.getElementById('csv-input').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = ev => parseCSV(ev.target.result);
  reader.readAsText(f, 'UTF-8');
  e.target.value = '';
});

// ── FILTERS & SEARCH ────────────────────────────────────────
document.getElementById('search-input').addEventListener('input', e => {
  searchQ = e.target.value; render();
});

document.getElementById('type-filters').addEventListener('click', e => {
  const btn = e.target.closest('.ftab[data-type]'); if (!btn) return;
  document.querySelectorAll('#type-filters .ftab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  filterType = btn.dataset.type;
  render();
});

document.getElementById('faction-filters').addEventListener('click', e => {
  const btn = e.target.closest('.ftab[data-faction]'); if (!btn) return;
  document.querySelectorAll('#faction-filters .ftab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  filterFaction = btn.dataset.faction;
  render();
});

// ── VIEW TOGGLE ──────────────────────────────────────────────
document.getElementById('vgrid').addEventListener('click', () => {
  viewMode = 'grid';
  document.getElementById('vgrid').classList.add('active');
  document.getElementById('vlist').classList.remove('active');
  document.querySelectorAll('.char-grid').forEach(g => g.classList.remove('list-mode'));
});

document.getElementById('vlist').addEventListener('click', () => {
  viewMode = 'list';
  document.getElementById('vlist').classList.add('active');
  document.getElementById('vgrid').classList.remove('active');
  document.querySelectorAll('.char-grid').forEach(g => g.classList.add('list-mode'));
});

// ── MODAL EVENTS ─────────────────────────────────────────────
document.getElementById('btn-open-modal').addEventListener('click', openAdd);
document.getElementById('modal-close').addEventListener('click', () => document.getElementById('modal-overlay').classList.remove('open'));
document.getElementById('btn-cancel').addEventListener('click', () => document.getElementById('modal-overlay').classList.remove('open'));
document.getElementById('view-close').addEventListener('click', () => document.getElementById('view-overlay').classList.remove('open'));
document.getElementById('btn-import').addEventListener('click', () => document.getElementById('csv-input').click());

['modal-overlay','view-overlay'].forEach(id => {
  document.getElementById(id).addEventListener('click', e => {
    if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
  });
});

// ── HEADER SCROLL ────────────────────────────────────────────
window.addEventListener('scroll', () => {
  const header = document.getElementById('site-header');
  header.classList.toggle('scrolled', window.scrollY > 60);
});

// ── NAV ACTIVE ───────────────────────────────────────────────
function initNavObserver() {
  const sections = ['hero','factions','heroes-sec','troops-sec','about'];
  const links = document.querySelectorAll('.nav-link');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const match = document.querySelector(`.nav-link[data-section="${en.target.id}"]`);
        if (match) match.classList.add('active');
      }
    });
  }, { threshold: 0.35 });
  sections.forEach(id => { const el = document.getElementById(id); if(el) obs.observe(el); });
}

// ── PARTICLES ────────────────────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let W,H;

  const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
  resize();
  window.addEventListener('resize', resize);

  const COLS = ['rgba(37,99,199,', 'rgba(123,63,197,', 'rgba(201,147,42,'];

  const particles = Array.from({length: 90}, () => ({
    x: Math.random()*window.innerWidth,
    y: Math.random()*window.innerHeight,
    r: Math.random()*1.4 + 0.3,
    dx: (Math.random()-0.5)*0.25,
    dy: (Math.random()-0.5)*0.25,
    col: COLS[Math.floor(Math.random()*COLS.length)],
    a: Math.random()*0.5 + 0.15,
  }));

  function draw() {
    ctx.clearRect(0,0,W,H);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = p.col + p.a + ')';
      ctx.fill();
      p.x += p.dx; p.y += p.dy;
      if (p.x < -5) p.x = W+5;
      if (p.x > W+5) p.x = -5;
      if (p.y < -5) p.y = H+5;
      if (p.y > H+5) p.y = -5;
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// ── TOAST ────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, isErr = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show' + (isErr ? ' err' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast'; }, 3000);
}

// ── HERO SIDE CHARS ─────────────────────────────────────────
function buildHeroSideChars() {
  const delays = ['3.5s','4.8s','4.1s'];

  // Left side: heroes from Iron Order / Wild Root / Val Kyn
  const leftFactions = ['Iron Order','Wild Root','Val Kyn'];
  const leftChars = characters.filter(c => leftFactions.includes(c.faction) && c.type === 'Heroe').slice(0, 3);

  // Right side: heroes from The Hollowed / Mecha Legion
  const rightFactions = ['The Hollowed','Mecha Legion'];
  const rightChars = characters.filter(c => rightFactions.includes(c.faction) && c.type === 'Heroe').slice(0, 3);

  function buildPins(el, chars) {
    if (!el) return;
    el.innerHTML = chars.map((c, i) => {
      const imgSrc = c.img || getCharImg(c.id);
      if (!imgSrc) return '';
      return `<div class="hero-char-pin" style="--delay:${delays[i]}">
        <img src="${imgSrc}" alt="${c.name}" loading="lazy"
             onerror="this.parentElement.style.display='none'" />
        <span class="pin-name">${c.newname || c.name}</span>
      </div>`;
    }).join('');
  }

  buildPins(document.getElementById('hero-chars-left'), leftChars);
  buildPins(document.getElementById('hero-chars-right'), rightChars);
}

// ── FACTION SLIDER ──────────────────────────────────────────
const FACTION_SHOWCASE_IDS = {
  'Iron Order':   'showcase-iron',
  'Val Kyn':      'showcase-valkyn',
  'Wild Root':    'showcase-wildroot',
  'The Hollowed': 'showcase-hollowed',
  'Mecha Legion': 'showcase-mecha',
};

function buildFactionShowcases() {
  const factionOrder = ['Iron Order','Val Kyn','Wild Root','The Hollowed','Mecha Legion'];
  factionOrder.forEach(faction => {
    const showcaseId = FACTION_SHOWCASE_IDS[faction];
    const el = document.getElementById(showcaseId);
    if (!el) return;
    const fc = FACTION_COLORS[faction] || '#4a90d9';
    const icon = FACTION_ICONS[faction] || '⚔';
    // Get up to 6 chars from faction (heroes first)
    const factionChars = characters
      .filter(c => c.faction === faction)
      .sort((a,b) => (a.type === 'Heroe' ? 0 : 1) - (b.type === 'Heroe' ? 0 : 1))
      .slice(0, 6);

    el.innerHTML = factionChars.map(c => {
      const imgSrc = c.img || getCharImg(c.id);
      const imgEl = imgSrc
        ? `<img class="fshow-img" src="${imgSrc}" alt="${c.name}" loading="lazy" onerror="this.outerHTML='<div class=fshow-placeholder>${icon}</div>'" />`
        : `<div class="fshow-placeholder">${icon}</div>`;
      return `<a class="fshow-card" style="--fc:${fc}" href="#codex" onclick="gotoFaction('${faction}')" title="${c.name} — ${c.newname||''}">\n        ${imgEl}\n        <div class="fshow-info">\n          <span class="fshow-name">${c.newname || c.name}</span>\n          <span class="fshow-id">${c.id} · ${c.type}</span>\n        </div>\n      </a>`;
    }).join('');
  });
}

function gotoFaction(faction) {
  // Activate faction filter
  filterFaction = faction;
  document.querySelectorAll('#faction-filters .ftab').forEach(b => {
    b.classList.toggle('active', b.dataset.faction === faction);
  });
  // Reset type filter to all
  filterType = 'all';
  document.querySelectorAll('#type-filters .ftab').forEach(b => {
    b.classList.toggle('active', b.dataset.type === 'all');
  });
  render();
  setTimeout(() => {
    const codex = document.getElementById('codex');
    if (codex) codex.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

// Wire faction slider CTA buttons
function initSliderFactionButtons() {
  document.querySelectorAll('.fslide-btn[data-goto-faction]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      gotoFaction(btn.dataset.gotoFaction);
    });
  });
}

// ── FACTION SLIDER INIT ──────────────────────────────────────
function initFactionSlider() {
  const track = document.getElementById('fslider-track');
  const dots  = document.querySelectorAll('.fdot');
  const slides = document.querySelectorAll('.fslide');
  let current = 0;
  const total = slides.length;

  function goTo(idx) {
    current = (idx + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d,i) => d.classList.toggle('active', i === current));
  }

  document.getElementById('fslider-prev').addEventListener('click', () => goTo(current - 1));
  document.getElementById('fslider-next').addEventListener('click', () => goTo(current + 1));
  dots.forEach(d => d.addEventListener('click', () => goTo(parseInt(d.dataset.idx))));

  // Auto-play
  let autoplay = setInterval(() => goTo(current + 1), 6000);
  document.querySelector('.fslider-wrap')?.addEventListener('mouseenter', () => clearInterval(autoplay));
  document.querySelector('.fslider-wrap')?.addEventListener('mouseleave', () => {
    autoplay = setInterval(() => goTo(current + 1), 6000);
  });

  // Keyboard
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });
}

// ── BOOT ─────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
  await loadCharImages();  // Load Excel image map first
  loadData();
  render();
  buildHeroSideChars();
  buildFactionShowcases();
  initFactionSlider();
  initSliderFactionButtons();
  initParticles();
  initNavObserver();
});
