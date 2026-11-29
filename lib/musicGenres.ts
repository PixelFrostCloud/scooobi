export const MUSIC_GENRES = [
  "Afrobeat","Afropop","Amapiano","Alternative","Alternative R&B","Ambient","Americana","Anatolian Rock","Arabic Pop",
  "Art Pop","Art Rock","Asian Pop","Bachata","Ballad","Bossa Nova","Breakbeat","Britpop","Blues","Boogie","Bubblegum Pop",
  "Celtic","Chillout","Chill-hop","Children's Music","Christian","Christian Rock","Classical","Classical Crossover","Cloud Rap",
  "Comedy","Country","Country Pop","Country Rock","Cumbia","Dance","Dance Pop","Dancehall","Dark Ambient","Dark Pop","Death Metal",
  "Disco","Doom Metal","Downtempo","Drill","Drum and Bass","Dub","Dubstep","EDM","Electro","Electro Pop","Electronic",
  "Emo","Emo Rap","Eurodance","Experimental","Flamenco","Folk","Folk Rock","French Pop","Funk","Future Bass","Garage",
  "Garage Rock","German Pop","Gospel","Gospel Rap","Gothic Metal","Grime","Grunge","Highlife","Hip-Hop","House",
  "Indie","Indie Folk","Indie Pop","Indie Rock","Industrial","Instrumental","Islamic","Jazz","Jazz Fusion","J-pop","J-rock",
  "K-pop","Korean Indie","Latin","Latin Pop","Latin Rock","Lo-fi","Lounge","Marching Band","Merengue","Metal","Metalcore",
  "Minimal Techno","Modern Rock","Motown","Neue Deutsche Welle","New Age","New Wave","Opera","Orchestral","Pop","Pop Rock",
  "Post-Hardcore","Post-Punk","Power Metal","Progressive House","Progressive Rock","Psychedelic Rock","Psychobilly","Punk",
  "Qawwali","R&B","Ragga","Rap","Reggae","Reggaeton","Rock","Rock and Roll","Rockabilly","Roots Reggae","Salsa","Samba",
  "Shoegaze","Singer-Songwriter","Ska","Soul","Soundtrack","South African Pop","Spanish Pop","Synth-pop","Tech House","Techno",
  "Thrash Metal","Traditional","Trap","Trip-hop","Tropical House","Urban","Vaporwave","Video Game Music","Vocal Jazz","World"
] as const;

const PALETTE = [
  "#8d67ab","#ba5d07","#8c1932","#477d95","#e61e32","#1e3264","#dc148c","#503750",
  "#477d95","#735c28","#7c3042","#2f6f7e","#a0522d","#58468a","#55703a","#2f7068",
];

export const genreColor = (name:string) =>
  PALETTE[Math.abs([...name].reduce((total,char)=>total+char.charCodeAt(0),0)) % PALETTE.length];
