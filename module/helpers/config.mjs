export const SHINOBI = {};

SHINOBI.abilities = {
  for: "Força",
  des: "Destreza",
  agi: "Agilidade",
  per: "Percepção",
  vig: "Vigor",
  int: "Inteligência",
  esp: "Espírito",
  car: "Carisma",
  man: "Manipulação",
};

SHINOBI.abilityAbbr = {
  for: "FOR",
  des: "DES",
  agi: "AGI",
  per: "PER",
  vig: "VIG",
  int: "INT",
  esp: "ESP",
  car: "CAR",
  man: "MAN",
};

SHINOBI.combatAbilities = {
  CC: "Corpo a Corpo",
  CD: "Combate à Distância",
  ESQ: "Esquiva",
  LM: "Lançar e Moldar",
};

SHINOBI.skillLabels = {
  acrobacia: "Acrobacia",
  arte: "Arte",
  atletismo: "Atletismo",
  ciencias: "Ciências Naturais",
  concentracao: "Concentração",
  cultura: "Cultura",
  disfarce: "Disfarce",
  escapar: "Escapar",
  furtividade: "Furtividade",
  lidarAnimais: "Lidar c/ Animais*",
  mecanismo: "Mecanismo*",
  medicina: "Medicina*",
  ocultismo: "Ocultismo*",
  prestidigitacao: "Prestidigitação",
  procurar: "Procurar",
  prontidao: "Prontidão",
  rastrear: "Rastrear",
  veneficio: "Venefício*",
  voo: "Voo*",
};

SHINOBI.socialLabels = {
  atuacao: "Atuação",
  mudarAtitude: "Mudar Atitude",
  barganha: "Barganha",
  blefar: "Blefar",
  intimidacao: "Intimidação",
  obterInfo: "Obter Informação",
};

SHINOBI.tamanhos = {
  minusculo: "Minúsculo",
  diminuto: "Diminuto",
  miudo: "Miúdo",
  pequeno: "Pequeno",
  medio: "Médio",
  grande: "Grande",
  enorme: "Enorme",
  imenso: "Imenso",
  colossal: "Colossal",
  incrivel: "Incrível",
};

SHINOBI.patentes = {
  Estudante: "Estudante",
  Genin: "Genin",
  Chuunin: "Chūnin",
  TokubetsuJounin: "Tokubetsu Jōnin",
  Jounin: "Jōnin",
  Kage: "Kage",
};

SHINOBI.elementos = {
  "": "—",
  katon: "Katon (Fogo)",
  suiton: "Suiton (Água)",
  doton: "Doton (Terra)",
  fuuton: "Fūton (Vento)",
  raiton: "Raiton (Relâmpago)",
  mokuton: "Mokuton (Madeira)",
  hyoton: "Hyōton (Gelo)",
  yoton: "Yōton (Lava)",
  jiton: "Jiton (Magnético)",
  futton: "Futton (Fervura)",
  shakuton: "Shakuton (Calcinação)",
  shouton: "Shōton (Cristal)",
  bakuton: "Bakuton (Explosão)",
  meiton: "Meiton (Escuridão)",
  jinton: "Jinton (Partícula)",
  ranton: "Ranton (Tempestade)",
  ototon: "Ototon (Som)",
  outro: "Outro",
};

SHINOBI.rankings = {
  "": "—",
  E: "E",
  D: "D",
  C: "C",
  B: "B",
  A: "A",
  S: "S",
};

SHINOBI.tokenSizes = {
  minusculo: 0.3,
  diminuto: 0.4,
  miudo: 0.5,
  pequeno: 0.8,
  medio: 1,
  grande: 2,
  enorme: 3,
  imenso: 4,
  colossal: 5,
  incrivel: 6,
};

// Degree of damage thresholds for 2d8
SHINOBI.damageGrades = {
  fail: { min: 2, max: 3, label: "Falha" },
  grade1: { min: 4, max: 8, label: "Grau 1" },
  grade2: { min: 9, max: 11, label: "Grau 2" },
  grade3: { min: 12, max: 14, label: "Grau 3" },
  grade4: { min: 15, max: 16, label: "Grau 4" },
};
