// ============================================================================
//  sprites.js - every piece of pixel art in the game
// ============================================================================
//
//  HOW TO EDIT A SPRITE
//  Each sprite is a list of strings. One character = one pixel. Change letters,
//  save, refresh. Keep every row in a sprite the same length.
//  All characters and weapons are drawn FACING RIGHT; the game mirrors them.
//
//  COLOR KEY
//  .  transparent
//  K  outline black      D  dark slate      S  slate          C  concrete
//  L  light grey         W  hot white       N  dark brown     B  dusty brown
//  T  tan                P  skin            Y  yellow         O  orange
//  R  red                M  maroon          G  jungle green   U  sky blue
//
//  Change a color here and it changes everywhere.
// ============================================================================

export const PALETTE = {
  K: '#141013', D: '#2b2a38', S: '#4c4e5e', C: '#7c7d86',
  L: '#b9b6b0', W: '#fff8e0', N: '#3d2a26', B: '#6b4a37',
  T: '#a47a50', P: '#e8b088', Y: '#ffd23f', O: '#ff8a1f',
  R: '#d9352c', M: '#7a1f2b', G: '#56803a', U: '#2f9bd0',
};

// Used for the "dug out" wall you see after a block is destroyed:
// each color is swapped for a darker one from the same palette.
const DARKER = {
  K: 'K', D: 'K', S: 'D', C: 'D', L: 'S', W: 'L', N: 'K', B: 'N',
  T: 'N', P: 'B', Y: 'B', O: 'N', R: 'M', M: 'K', G: 'N', U: 'S',
};

// ============================================================================
//  THE MATRICES
//  Bro and enemy naming: <sprite>_idle, _run1, _run2, _jump (Bros also _flex)
// ============================================================================
export const SPRITES = {

  // ---- BRO 1: SHOTGUNNER - red bandana, bandolier ----
  shotgunner_idle: [
    '................',
    '.....KKKKKK.....',
    '....KNNNNBNK....',
    '...KRRRRRRORK...',
    '.KKKMRRRRRRRK...',
    'KRRKNPPPKPKPK...',
    '.KRKNPPPKPKPK...',
    '..K.KPPNNNPK....',
    '...KPPTPYPPPK...',
    '...KPKPTYPKPK...',
    '...KTKPPTYKPK...',
    '....KBBBBBBK....',
    '....KBBKNBBK....',
    '....KBBKKBBK....',
    '....KDDKKDDDK...',
    '....KKKKKKKKK...',
  ],
  shotgunner_run1: [
    '................',
    '.....KKKKKK.....',
    '....KNNNNBNK....',
    '...KRRRRRRORK...',
    '.KKKMRRRRRRRK...',
    'KRRKNPPPKPKPK...',
    '.KRKNPPPKPKPK...',
    '..K.KPPNNNPK....',
    '...KPPTPYPPPK...',
    '...KPKPTYPKPK...',
    '...KTKPPTYKPK...',
    '....KBBBBBBK....',
    '...KBBBKNBBBK...',
    '..KDBBK..KBBDK..',
    '..KDDK....KDDDK.',
    '..KKK.....KKKKK.',
  ],
  shotgunner_run2: [
    '.....KKKKKK.....',
    '....KNNNNBNK....',
    '...KRRRRRRORK...',
    '.KKKMRRRRRRRK...',
    'KRRKNPPPKPKPK...',
    '.KRKNPPPKPKPK...',
    '..K.KPPNNNPK....',
    '...KPPTPYPPPK...',
    '...KPKPTYPKPK...',
    '...KTKPPTYKPK...',
    '....KBBBBBBK....',
    '....KBBBBBBK....',
    '....KBBNNBBK....',
    '.....KBBNBK.....',
    '.....KDDDDKK....',
    '.....KKKKKKK....',
  ],
  shotgunner_jump: [
    '................',
    '.....KKKKKK.....',
    '....KNNNNBNK....',
    '...KRRRRRRORK...',
    '.KKKMRRRRRRRK...',
    'KRRKNPPPKPKPK...',
    '.KKKNPPPKPKPK...',
    'KPPKKPPNNNPK....',
    '.KPPKPTPYPPPK...',
    '..KPPKPTYPKPK...',
    '...KTKPPTYKPK...',
    '....KBBBBBBK....',
    '...KBBBBNBBBK...',
    '..KDBBKKKBBDDK..',
    '..KDDK..KKDDDK..',
    '...KK.....KKK...',
  ],
  shotgunner_flex: [
    '................',
    '.....KKKKKK.....',
    '....KNNNNBNK....',
    '...KRRRRRRORK...',
    '.KKKMRRRRRRRKKK.',
    'KPPKNPPPKPKPKPPK',
    'KPPKNPPPKPKPKPPK',
    'KPPPKPPNNNPKPPPK',
    '.KPPPPTPYPPPPPK.',
    '..KKKKPTYPKKKK..',
    '...KTKPPTYKPK...',
    '....KBBBBBBK....',
    '....KBBKNBBK....',
    '....KBBKKBBK....',
    '....KDDKKDDDK...',
    '....KKKKKKKKK...',
  ],

  // ---- BRO 2: JETPACKER - blue flight suit, gold visor, twin tanks ----
  jetpacker_idle: [
    '................',
    '.....KKKKKK.....',
    '....KUUUUUWK....',
    '...KUUUUUUUWK...',
    '...KUUKKKKKKK...',
    '...KUKYYYYWWK...',
    '.KKKUKOYYYYYK...',
    'KLLKKUKKKKKK....',
    'KLCKUUWWWUUUK...',
    'KLCKUKUUUUKUK...',
    'KOOKLKUUUUKLK...',
    '....KUUUUUUK....',
    '....KUUKSUUK....',
    '....KUUKKUUK....',
    '....KLLKKLLLK...',
    '....KKKKKKKKK...',
  ],
  jetpacker_run1: [
    '................',
    '.....KKKKKK.....',
    '....KUUUUUWK....',
    '...KUUUUUUUWK...',
    '...KUUKKKKKKK...',
    '...KUKYYYYWWK...',
    '.KKKUKOYYYYYK...',
    'KLLKKUKKKKKK....',
    'KLCKUUWWWUUUK...',
    'KLCKUKUUUUKUK...',
    'KOOKLKUUUUKLK...',
    '....KUUUUUUK....',
    '...KUUUKSUUUK...',
    '..KLUUK..KUULK..',
    '..KLLK....KLLLK.',
    '..KKK.....KKKKK.',
  ],
  jetpacker_run2: [
    '.....KKKKKK.....',
    '....KUUUUUWK....',
    '...KUUUUUUUWK...',
    '...KUUKKKKKKK...',
    '...KUKYYYYWWK...',
    '.KKKUKOYYYYYK...',
    'KLLKKUKKKKKK....',
    'KLCKUUWWWUUUK...',
    'KLCKUKUUUUKUK...',
    'KOOKLKUUUUKLK...',
    '....KUUUUUUK....',
    '....KUUUUUUK....',
    '....KUUSSUUK....',
    '.....KUUSUK.....',
    '.....KLLLLKK....',
    '.....KKKKKKK....',
  ],
  jetpacker_jump: [
    '................',
    '.....KKKKKK.....',
    '....KUUUUUWK....',
    '...KUUUUUUUWK...',
    '...KUUKKKKKKK...',
    '...KUKYYYYWWK...',
    '.KKKUKOYYYYYK...',
    'KUUKKUKKKKKK....',
    'KKUUKUWWWUUUK...',
    'KLKUUKUUUUKUK...',
    'KOOKLKUUUUKLK...',
    '....KUUUUUUK....',
    '...KUUUUSUUUK...',
    '..KLUUKKKUULLK..',
    '..KLLK..KKLLLK..',
    '...KK.....KKK...',
  ],
  jetpacker_flex: [
    '................',
    '.....KKKKKK.....',
    '....KUUUUUWK....',
    '...KUUUUUUUWK...',
    '.KKKUUKKKKKKKKK.',
    'KUUKUKYYYYWWKUUK',
    'KUUKUKOYYYYYKUUK',
    'KUUUKUKKKKKKUUUK',
    'KKUUUUWWWUUUUUK.',
    'KLKKKKUUUUKKKK..',
    'KOOKLKUUUUKLK...',
    '....KUUUUUUK....',
    '....KUUKSUUK....',
    '....KUUKKUUK....',
    '....KLLKKLLLK...',
    '....KKKKKKKKK...',
  ],

  // ---- BRO 3: GRENADIER - green helmet, big beard, lit cigar ----
  grenadier_idle: [
    '................',
    '.....KKKKKK.....',
    '....KGGGTTGK....',
    '...KGGTGGGGGK...',
    '..KKKKKKKKKKKK..',
    '...KBPPPKPKPK...',
    '...KBBPPPPPPK...',
    '...KBBBBBBLLO...',
    '...KGGBBBBGGK...',
    '...KPKYGGYKPK...',
    '...KTKGGGGKPK...',
    '....KTTTTTTK....',
    '....KTTKBTTK....',
    '....KTTKKTTK....',
    '....KNNKKNNNK...',
    '....KKKKKKKKK...',
  ],
  grenadier_run1: [
    '................',
    '.....KKKKKK.....',
    '....KGGGTTGK....',
    '...KGGTGGGGGK...',
    '..KKKKKKKKKKKK..',
    '...KBPPPKPKPK...',
    '...KBBPPPPPPK...',
    '...KBBBBBBLLO...',
    '...KGGBBBBGGK...',
    '...KPKYGGYKPK...',
    '...KTKGGGGKPK...',
    '....KTTTTTTK....',
    '...KTTTKBTTTK...',
    '..KNTTK..KTTNK..',
    '..KNNK....KNNNK.',
    '..KKK.....KKKKK.',
  ],
  grenadier_run2: [
    '.....KKKKKK.....',
    '....KGGGTTGK....',
    '...KGGTGGGGGK...',
    '..KKKKKKKKKKKK..',
    '...KBPPPKPKPK...',
    '...KBBPPPPPPK...',
    '...KBBBBBBLLO...',
    '...KGGBBBBGGK...',
    '...KPKYGGYKPK...',
    '...KTKGGGGKPK...',
    '....KTTTTTTK....',
    '....KTTTTTTK....',
    '....KTTBBTTK....',
    '.....KTTBTK.....',
    '.....KNNNNKK....',
    '.....KKKKKKK....',
  ],
  grenadier_jump: [
    '................',
    '.....KKKKKK.....',
    '....KGGGTTGK....',
    '...KGGTGGGGGK...',
    '..KKKKKKKKKKKK..',
    '...KBPPPKPKPK...',
    '.KKKBBPPPPPPK...',
    'KGGKBBBBBBLLO...',
    '.KGGKGBBBBGGK...',
    '..KGGKYGGYKPK...',
    '...KTKGGGGKPK...',
    '....KTTTTTTK....',
    '...KTTTTBTTTK...',
    '..KNTTKKKTTNNK..',
    '..KNNK..KKNNNK..',
    '...KK.....KKK...',
  ],
  grenadier_flex: [
    '................',
    '.....KKKKKK.....',
    '....KGGGTTGK....',
    '...KGGTGGGGGK...',
    '.KKKKKKKKKKKKKK.',
    'KGGKBPPPKPKPKGGK',
    'KGGKBBPPPPPPKGGK',
    'KGGGKBBBBBLKGGGK',
    '.KGGGGBBBBGGGGK.',
    '..KKKKYGGYKKKK..',
    '...KTKGGGGKPK...',
    '....KTTTTTTK....',
    '....KTTKBTTK....',
    '....KTTKKTTK....',
    '....KNNKKNNNK...',
    '....KKKKKKKKK...',
  ],

  // ---- BRO 4: KATANA - topknot, white headband, white gi ----
  katana_idle: [
    '......KKK.......',
    '.....KNNK.......',
    '....KKNNKKK.....',
    '...KNNNNNNNNK...',
    '.KKKWWWWWWWWK...',
    'KWWKNPPPKPKPK...',
    '.KWKPPPPKPKPK...',
    '..K.KPPPPPPK....',
    '...KWWWPPWWWK...',
    '...KWKWWPWKWK...',
    '...KLKRRRRKLK...',
    '....KLLLLLLK....',
    '....KLLKCLLK....',
    '....KLLKKLLK....',
    '....KDDKKDDDK...',
    '....KKKKKKKKK...',
  ],
  katana_run1: [
    '......KKK.......',
    '.....KNNK.......',
    '....KKNNKKK.....',
    '...KNNNNNNNNK...',
    '.KKKWWWWWWWWK...',
    'KWWKNPPPKPKPK...',
    '.KWKPPPPKPKPK...',
    '..K.KPPPPPPK....',
    '...KWWWPPWWWK...',
    '...KWKWWPWKWK...',
    '...KLKRRRRKLK...',
    '....KLLLLLLK....',
    '...KLLLKCLLLK...',
    '..KDLLK..KLLDK..',
    '..KDDK....KDDDK.',
    '..KKK.....KKKKK.',
  ],
  katana_run2: [
    '......KKK.......',
    '.....KNNK.......',
    '....KKNNKKK.....',
    '...KNNNNNNNNK...',
    '.KKKWWWWWWWWK...',
    'KWWKNPPPKPKPK...',
    '.KWKPPPPKPKPK...',
    '..K.KPPPPPPK....',
    '...KWWWPPWWWK...',
    '...KWKWWPWKWK...',
    '...KLKRRRRKLK...',
    '....KLLLLLLK....',
    '....KLLCCLLK....',
    '.....KLLCLK.....',
    '.....KDDDDKK....',
    '.....KKKKKKK....',
  ],
  katana_jump: [
    '......KKK.......',
    '.....KNNK.......',
    '....KKNNKKK.....',
    '...KNNNNNNNNK...',
    '.KKKWWWWWWWWK...',
    'KWWKNPPPKPKPK...',
    '.KKKPPPPKPKPK...',
    'KWWKKPPPPPPK....',
    '.KWWKWWPPWWWK...',
    '..KWWKWWPWKWK...',
    '...KLKRRRRKLK...',
    '....KLLLLLLK....',
    '...KLLLLCLLLK...',
    '..KDLLKKKLLDDK..',
    '..KDDK..KKDDDK..',
    '...KK.....KKK...',
  ],
  katana_flex: [
    '......KKK.......',
    '.....KNNK.......',
    '....KKNNKKK.....',
    '...KNNNNNNNNK...',
    '.KKKWWWWWWWWKKK.',
    'KWWKNPPPKPKPKWWK',
    'KWWKPPPPKPKPKWWK',
    'KWWWKPPPPPPKWWWK',
    '.KWWWWWPPWWWWWK.',
    '..KKKKWWPWKKKK..',
    '...KLKRRRRKLK...',
    '....KLLLLLLK....',
    '....KLLKCLLK....',
    '....KLLKKLLK....',
    '....KDDKKDDDK...',
    '....KKKKKKKKK...',
  ],

  // ---- ENEMY: GRUNT - rifle trooper ----
  grunt_idle: [
    '................',
    '.....KKKKKK.....',
    '....KMMMMRRK....',
    '...KMMMMMMMRK...',
    '...KMMMMMMMMK...',
    '...KMKKKKKKKK...',
    '...KMKYYKYYKK...',
    '....KMKKKKKK....',
    '...KMMDDDDMMK...',
    '...KMKDCCDKMK...',
    '...KDKDDDDKDK...',
    '....KSSSSSSK....',
    '....KSSKDSSK....',
    '....KSSKKSSK....',
    '....KNNKKNNNK...',
    '....KKKKKKKKK...',
  ],
  grunt_run1: [
    '................',
    '.....KKKKKK.....',
    '....KMMMMRRK....',
    '...KMMMMMMMRK...',
    '...KMMMMMMMMK...',
    '...KMKKKKKKKK...',
    '...KMKYYKYYKK...',
    '....KMKKKKKK....',
    '...KMMDDDDMMK...',
    '...KMKDCCDKMK...',
    '...KDKDDDDKDK...',
    '....KSSSSSSK....',
    '...KSSSKDSSSK...',
    '..KNSSK..KSSNK..',
    '..KNNK....KNNNK.',
    '..KKK.....KKKKK.',
  ],
  grunt_run2: [
    '.....KKKKKK.....',
    '....KMMMMRRK....',
    '...KMMMMMMMRK...',
    '...KMMMMMMMMK...',
    '...KMKKKKKKKK...',
    '...KMKYYKYYKK...',
    '....KMKKKKKK....',
    '...KMMDDDDMMK...',
    '...KMKDCCDKMK...',
    '...KDKDDDDKDK...',
    '....KSSSSSSK....',
    '....KSSSSSSK....',
    '....KSSDDSSK....',
    '.....KSSDSK.....',
    '.....KNNNNKK....',
    '.....KKKKKKK....',
  ],
  grunt_jump: [
    '................',
    '.....KKKKKK.....',
    '....KMMMMRRK....',
    '...KMMMMMMMRK...',
    '...KMMMMMMMMK...',
    '...KMKKKKKKKK...',
    '.KKKMKYYKYYKK...',
    'KMMKKMKKKKKK....',
    '.KMMKMDDDDMMK...',
    '..KMMKDCCDKMK...',
    '...KDKDDDDKDK...',
    '....KSSSSSSK....',
    '...KSSSSDSSSK...',
    '..KNSSKKKSSNNK..',
    '..KNNK..KKNNNK..',
    '...KK.....KKK...',
  ],

  // ---- ENEMY: KAMIKAZE - wears the dynamite ----
  kamikaze_idle: [
    '..........KYK...',
    '.....KKKKKNOK...',
    '....KTTTTTNK....',
    '...KTTTTTTTTK...',
    '...KTTWWKTWWK...',
    '...KTTWKKTWKK...',
    '...KTTTTTTTTK...',
    '....KTKWKWKK....',
    '...KRRKRRKRRK...',
    '...KROKROKROK...',
    '...KNNNNYNNNK...',
    '....KSSSSSSK....',
    '....KSSKDSSK....',
    '....KSSKKSSK....',
    '....KNNKKNNNK...',
    '....KKKKKKKKK...',
  ],
  kamikaze_run1: [
    '..........KYK...',
    '.....KKKKKNOK...',
    '....KTTTTTNK....',
    '...KTTTTTTTTK...',
    '...KTTWWKTWWK...',
    '...KTTWKKTWKK...',
    '...KTTTTTTTTK...',
    '....KTKWKWKK....',
    '...KRRKRRKRRK...',
    '...KROKROKROK...',
    '...KNNNNYNNNK...',
    '....KSSSSSSK....',
    '...KSSSKDSSSK...',
    '..KNSSK..KSSNK..',
    '..KNNK....KNNNK.',
    '..KKK.....KKKKK.',
  ],
  kamikaze_run2: [
    '..........KYK...',
    '.....KKKKKNOK...',
    '....KTTTTTNK....',
    '...KTTTTTTTTK...',
    '...KTTWWKTWWK...',
    '...KTTWKKTWKK...',
    '...KTTTTTTTTK...',
    '....KTKWKWKK....',
    '...KRRKRRKRRK...',
    '...KROKROKROK...',
    '...KNNNNYNNNK...',
    '....KSSSSSSK....',
    '....KSSDDSSK....',
    '.....KSSDSK.....',
    '.....KNNNNKK....',
    '.....KKKKKKK....',
  ],
  kamikaze_jump: [
    '..........KYK...',
    '.....KKKKKNOK...',
    '....KTTTTTNK....',
    '...KTTTTTTTTK...',
    '...KTTWWKTWWK...',
    '...KTTWKKTWKK...',
    '.KKKTTTTTTTTK...',
    'KTTKKTKWKWKK....',
    '.KTTKRKRRKRRK...',
    '..KTTOKROKROK...',
    '...KNNNNYNNNK...',
    '....KSSSSSSK....',
    '...KSSSSDSSSK...',
    '..KNSSKKKSSNNK..',
    '..KNNK..KKNNNK..',
    '...KK.....KKK...',
  ],

  // ---- ENEMY: BRUTE - armoured rocket carrier ----
  brute_idle: [
    '....KKKKKKKK....',
    '...KCCCCCCLLK...',
    '...KCKKKKKKKK...',
    '...KCKRWKRWKK...',
    '.KKKCCCCCCCCKKK.',
    'KCLLKKKKKKKKLLCK',
    'KCCLMMMMMMRMLCCK',
    'KCCKMMRMMMMMKCCK',
    'KKKKMMMRMMMMKKKK',
    'KSSKDDDDDDDDKSSK',
    'KSSKSSSSYSSSKSSK',
    '.KKKSSSSSSSSKKK.',
    '...KSSSKKSSSK...',
    '...KSSSKKSSSK...',
    '..KDDDDKKDDDDK..',
    '..KKKKKKKKKKKK..',
  ],
  brute_run1: [
    '....KKKKKKKK....',
    '...KCCCCCCLLK...',
    '...KCKKKKKKKK...',
    '...KCKRWKRWKK...',
    '.KKKCCCCCCCCKKK.',
    'KCLLKKKKKKKKLLCK',
    'KCCLMMMMMMRMLCCK',
    'KCCKMMRMMMMMKCCK',
    'KKKKMMMRMMMMKKKK',
    'KSSKDDDDDDDDKSSK',
    'KSSKSSSSYSSSKSSK',
    '.KKKSSSSSSSSKKK.',
    '...KSSSKKSSSK...',
    '..KSSSK..KSSSK..',
    '.KDDDDK..KDDDDK.',
    '.KKKKKK..KKKKKK.',
  ],
  brute_run2: [
    '....KKKKKKKK....',
    '...KCCCCCCLLK...',
    '...KCKKKKKKKK...',
    '...KCKRWKRWKK...',
    '.KKKCCCCCCCCKKK.',
    'KCLLKKKKKKKKLLCK',
    'KCCLMMMMMMRMLCCK',
    'KCCKMMRMMMMMKCCK',
    'KKKKMMMRMMMMKKKK',
    'KSSKDDDDDDDDKSSK',
    'KSSKSSSSYSSSKSSK',
    '.KKKSSSSSSSSKKK.',
    '....KSSSSSSK....',
    '....KSSSSSSK....',
    '....KDDDDDDDK...',
    '....KKKKKKKKK...',
  ],
  brute_jump: [
    '....KKKKKKKK....',
    '...KCCCCCCLLK...',
    '...KCKKKKKKKK...',
    '...KCKRWKRWKK...',
    '.KKKCCCCCCCCKKK.',
    'KCLLKKKKKKKKLLCK',
    'KCCLMMMMMMRMLCCK',
    'KCCKMMRMMMMMKCCK',
    'KKKKMMMRMMMMKKKK',
    'KSSKDDDDDDDDKSSK',
    'KSSKSSSSYSSSKSSK',
    '.KKKSSSSSSSSKKK.',
    '...KSSSKKSSSK...',
    '..KSSSK..KSSSK..',
    '.KDDDDK..KDDDDK.',
    '.KKKKKK..KKKKKK.',
  ],

  // ---- ENEMY: DRONE - 2 frames, rotors spin ----
  drone_idle: [
    '................',
    '................',
    'KKKKKKK.KKKKKKK.',
    'KLLLLLK.KLLLLLK.',
    'KKKSKKK.KKKSKKK.',
    '..KSK.....KSK...',
    '..KSSSSSSSSSK...',
    '.....KSSSSK.....',
    '....KSCCCCSK....',
    '...KSCKKKKCSK...',
    '...KSCKRWKCSK...',
    '...KSCKRRKCSK...',
    '....KSCCCCSK....',
    '.....KKSSKK.....',
    '......KYYK......',
    '.......KK.......',
  ],
  drone_run1: [
    '................',
    '................',
    '..KKK.....KKK...',
    '..KLK.....KLK...',
    '..KSK.....KSK...',
    '..KSK.....KSK...',
    '..KSSSSSSSSSK...',
    '.....KSSSSK.....',
    '....KSCCCCSK....',
    '...KSCKKKKCSK...',
    '...KSCKRWKCSK...',
    '...KSCKRRKCSK...',
    '....KSCCCCSK....',
    '.....KKSSKK.....',
    '......KYYK......',
    '.......KK.......',
  ],

  // ---- WEAPONS - all point right, held in front of the body ----
  w_shotgun: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '....KKKKKKKKKKKK',
    '.KKKSCCLCCLLLLLK',
    'KBBBSSKTTTKKKKKK',
    'KTBKKKKKKKK.....',
    'KKKK............',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  w_smg: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '......KK........',
    '..KKKKKKKKKK....',
    '.KSSCCCCLLCKKKK.',
    '..KKSKSKKSSLLLK.',
    '....KK.KCKKKKK..',
    '.......KCK......',
    '.......KKK......',
    '................',
    '................',
    '................',
    '................',
  ],
  w_launcher: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '...KKKKKKKKKKK..',
    '..KGGGTGGCGGLLK.',
    '.KKGGGGGGCGGKKLK',
    '.KBKGGGGGCGGLLK.',
    '.KTBKKKKKKKKKK..',
    '.KKK.KBK........',
    '.....KKK........',
    '................',
    '................',
    '................',
    '................',
  ],
  w_katana: [
    '................',
    '.............KKK',
    '............KWLK',
    '...........KWLK.',
    '..........KWLK..',
    '.........KWLK...',
    '........KWLK....',
    '....KK.KWLK.....',
    '....KYKWLK......',
    '.....KYLK.......',
    '....KRKYK.......',
    '...KRK.KK.......',
    '...KK...........',
    '................',
    '................',
    '................',
  ],
  w_rifle: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '......KKK.......',
    '..KKKKSSKKKKKK..',
    '.KNNSCCCSSLLLLK.',
    '.KNKKKSKKKKKKK..',
    '.KK..KSK........',
    '.....KKK........',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  w_rpg: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '..KKKKKKKKKKK...',
    '.KSSCSSSRSSSKKK.',
    'KDKSSSSSRSSSKOOK',
    '.KDDDDDDMDDDKKK.',
    '..KKKKKKKKKKK...',
    '.....KSK........',
    '.....KKK........',
    '................',
    '................',
    '................',
    '................',
  ],
  // sword arc, 28x28
  slash: [
    '.......UUUUU................',
    '..........UUUUU.............',
    '...........LLLUU............',
    '.............LLUUU..........',
    '..............WLLUU.........',
    '..............WWLLUU........',
    '...............WWLLU........',
    '................WWLUU.......',
    '................WWLLU.......',
    '................WWWLUU......',
    '.................WWLLU......',
    '.................WWWLU......',
    '.................WWWLU......',
    '.................WWWLU......',
    '.................WWWLU......',
    '.................WWWLU......',
    '.................WWWLU......',
    '.................WWLLU......',
    '................WWWLUU......',
    '................WWLLU.......',
    '................WWLUU.......',
    '...............WWLLU........',
    '..............WWLLUU........',
    '..............WLLUU.........',
    '.............LLUUU..........',
    '...........LLLUU............',
    '..........UUUUU.............',
    '.......UUUUU................',
  ],

  // ---- PROJECTILES AND SMALL BITS ----
  bullet: [
    '.OOYYY.',
    'OOYYWWW',
    '.OOYYY.',
  ],
  pellet: [
    'OOY.',
    'OYWW',
    'OOY.',
  ],
  // red orb = dangerous
  foeBullet: [
    '.KKKKK.',
    'KRRRRRK',
    'KROOWRK',
    'KROWWRK',
    'KROOORK',
    'KRRRRRK',
    '.KKKKK.',
  ],
  grenade: [
    '...KYK.',
    '..KLK..',
    '.KGGGK.',
    'KGTGGGK',
    'KGGGGGK',
    'KGGGGNK',
    '.KKKKK.',
  ],
  rocket: [
    'KK..KKKKK..',
    'KMKKLLLRRK.',
    'OKMCCLLRRRK',
    'KMKKSCCMMK.',
    'KK..KKKKK..',
  ],
  // shotgun casing
  shellRed: [
    'KKKK',
    'RRYK',
    'KKKK',
  ],
  // SMG casing
  shellBrass: [
    'YYO',
  ],
  // splatter speck
  blood: [
    'RM',
    'MR',
  ],
  heart: [
    '.KK.KK.',
    'KRRKRRK',
    'KRWRRRK',
    'KRRRRRK',
    '.KRRRK.',
    '..KRK..',
    '...K...',
  ],
  heartEmpty: [
    '.KK.KK.',
    'KDDKDDK',
    'KDDDDDK',
    'KDDDDDK',
    '.KDDDK.',
    '..KDK..',
    '...K...',
  ],
  // the "!" over a grunt
  alert: [
    'KKKK',
    'KYYK',
    'KYYK',
    'KYYK',
    'KKKK',
    'KYYK',
    'KKKK',
  ],

  // ---- FIRE AND SMOKE PUFFS (fire is drawn with additive blending) ----
  fire1: [
    '..YY..',
    '.YWWY.',
    'YWWWWY',
    'YWWWWY',
    '.YWWY.',
    '..YY..',
  ],
  fire2: [
    '.OY.O.',
    'OYYYO.',
    '.YWYYO',
    'OYYYY.',
    '.OYYO.',
    '..O.O.',
  ],
  fire3: [
    '..O...',
    '.OR.O.',
    '..OOR.',
    '.ROO..',
    '..R.O.',
    '......',
  ],
  smoke1: [
    '..CCC...',
    '.CLLCCS.',
    'CLLCCCSS',
    'CLCCCSSS',
    'CCCCSSSS',
    '.SCSSSS.',
    '..SSSS..',
    '........',
  ],
  smoke2: [
    '........',
    '..CC.S..',
    '.CCCSSS.',
    '.CCSSSS.',
    '..SSSSD.',
    '.SSSDD..',
    '...SD...',
    '........',
  ],
  smoke3: [
    '........',
    '...S....',
    '..S..S..',
    '.SSS....',
    '...SD.D.',
    '.D.DD...',
    '....D...',
    '........',
  ],
  // muzzle flash, drawn additive
  muzzle1: [
    '................',
    '................',
    '................',
    '.....O....Y.....',
    '.OO..YO.OY......',
    '..OYYYYYY..OO...',
    'YYYWWWWWYYYYYO..',
    'WWWWWWWWWWWWYYYO',
    'YYYWWWWWYYYYYO..',
    '..OYYYYYY..OO...',
    '.OO..YO.OY......',
    '.....O....Y.....',
    '................',
    '................',
    '................',
    '................',
  ],
  muzzle2: [
    '................',
    '................',
    '................',
    '................',
    '...O...O........',
    '..OYYYY..O......',
    'YYWWWWYYYO......',
    'WWWWWWWWYYYO....',
    'YYWWWWYYYO......',
    '..OYYYY..O......',
    '...O...O........',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],

  // ---- PROPS ----
  crate: [
    'KKKKKKKKKKKKKKKK',
    'KTTTTTTTTTTTTTTK',
    'KTBBBBBBBBBBBBTK',
    'KTBNKKKKKKKKNBTK',
    'KTBKTBBBBBBTKBTK',
    'KTBKBTBBBBTBKBTK',
    'KTBKBBTBBTBBKBTK',
    'KTBKNNNTTNNNKBTK',
    'KTBKBBBTTBBBKBTK',
    'KTBKBBTBBTBBKBTK',
    'KTBKBTBBBBTBKBTK',
    'KTBKTBBBBBBTKBTK',
    'KTBNKKKKKKKKNBTK',
    'KTBBBBBBBBBBBBTK',
    'KBBBBBBBBBBBBBBK',
    'KKKKKKKKKKKKKKKK',
  ],
  barrel: [
    '..KKKKKKKKKKKK..',
    '.KOORRRRRRRRMMK.',
    '.KKKKKKKKKKKKKK.',
    '..KORRRRRRRMMK..',
    '..KORRRRRRRMMK..',
    '..KORRKYYKRMMK..',
    '.KOORKYYYYKRMMK.',
    '.KLCKYKYYKYKSSK.',
    '.KLCKYYYYYYKSSK.',
    '.KOORKYKKYKRMMK.',
    '..KORRKYYKRMMK..',
    '..KORRRRRRRMMK..',
    '.KKKKKKKKKKKKKK.',
    '.KOORRRRRRRRMMK.',
    '.KMMMMMMMMMMMMK.',
    '..KKKKKKKKKKKK..',
  ],
  spikes: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '..K...K...K...K.',
    '..K...K...K...K.',
    '.KWK.KWK.KWK.KWK',
    '.KLK.KLK.KLK.KLK',
    '.KLK.KLK.KLK.KLK',
    'KWLCKWLCKWLCKWLC',
    'KLLCKLLCKLLCKLLC',
    'KLCSKLCSKLCSKLCS',
    'KKKKKKKKKKKKKKKK',
    'KSSSSSSSSSSSSSSK',
    'KKKKKKKKKKKKKKKK',
  ],
  // rescue pod, lamp on
  pod1: [
    '......KKKK......',
    '....KKYYYYKK....',
    '...KLLLLLLLLK...',
    '..KKKKKKKKKKKK..',
    '..KCDLCDLCDCSK..',
    '..KCDLNNLNDCSK..',
    '..KCDLKPLPDCSK..',
    '..KCDLPPLPDCSK..',
    '..KCDLPPLDDCSK..',
    '..KCDLUULUDCSK..',
    '..KCDLUULUDCSK..',
    '..KCDLUDLDDCSK..',
    '..KKKKKKKKKKKK..',
    '.KYYKKYYKKYYKKK.',
    '.KLLLLLLLLLLLCK.',
    '.KKKKKKKKKKKKKK.',
  ],
  // rescue pod, lamp flash
  pod2: [
    '......KKKK......',
    '....KKWWWWKK....',
    '...KLLLLLLLLK...',
    '..KKKKKKKKKKKK..',
    '..KPDLCDLCDCSK..',
    '..KPDLNNLNDCSK..',
    '..KCDLKPLPDCSK..',
    '..KCDLPPLPDCSK..',
    '..KCDLPPLDDCSK..',
    '..KCDLUULUDCSK..',
    '..KCDLUULUDCSK..',
    '..KCDLUDLDDCSK..',
    '..KKKKKKKKKKKK..',
    '.KKKYYKKYYKKYYK.',
    '.KLLLLLLLLLLLCK.',
    '.KKKKKKKKKKKKKK.',
  ],
  flag1: [
    '..KKKKKKKKKKKK..',
    '..KLRRRRKKYYYRK.',
    '..KLRRRRYYYRRRK.',
    '..KLRRWRRWRRRRK.',
    '..KLRRWWWWRRRK..',
    '..KLRRRWWRRRRRK.',
    '..KLRRRRRRRRMMK.',
    '..KLKKKRRRMMKK..',
    '..KLK..KKKKK....',
    '..KLK...........',
    '..KLK...........',
    '..KLK...........',
    '..KLK...........',
    '..KLK...........',
    '.KSCSK..........',
    'KKKKKKK.........',
  ],
  flag2: [
    '..KKKKKK........',
    '..KLRRRKKKKKKK..',
    '..KLRRRRRRYYYRK.',
    '..KLRRWRRWRRRRK.',
    '..KLRRWWWWRRRK..',
    '..KLRRRWWRRRRRK.',
    '..KLRRRRRRRRMMK.',
    '..KLRRRRRKKMMMK.',
    '..KLKKKKK..KKK..',
    '..KLK...........',
    '..KLK...........',
    '..KLK...........',
    '..KLK...........',
    '..KLK...........',
    '.KSCSK..........',
    'KKKKKKK.........',
  ],
  // escape chopper, 52x22
  chopper: [
    '....................................................',
    '.............................KK.....................',
    '............................KLLK....................',
    '..KKKK.....................KSLLSK...................',
    '.KRRRRK..............KKKKKKKSLLSKKKKKKK.............',
    '.KRRRRK............KKGGGGGGGGGGGGGGGGGGKKKK.........',
    '.KGGGGK...........KGGGGGGGGGGGGGGGGKGGGGGGGK........',
    '.KGGGGKKKKKKKKKKKKKGGGGGKKKKKKKKKGGKUWWUUUUKKK......',
    '.KGGGGGGGGGGGGGGGGGGGWGGKDDDDDDDKGGKUWWUUUUUUGK.....',
    '.KGGGGGGGGGGGGGGGGGGWWWGKDDDDDDDKGGKUUUUUUUUUGKK....',
    '..KNNNNNNNNNNNNNNNNGWWWGKDDDDDDDKGGKUUUUUUUUUGGGK...',
    '...KKKKKKKKKKKKKKKKGWWWGKDDDDDDDKGGKKKKKKKKKKGGGK...',
    '..................KGGWGGKDDDDDDDKGGGGGGGGGGGGGGGK...',
    '..................KGGGGGKDDDDDDDKGGGGGGGGGGGGGGGK...',
    '..................KNNNNNKDDDDDDDKNNNNNNNNNNNNNGGK...',
    '..................KNNNNNNNNNNNNNNNNNNNNNNNNNNNKK....',
    '..................KNNNNNNNNNNNNNNNNNNNNNNNNNNNK.....',
    '...................KKKKSSKKKKKKKKKKKKKSSKKKKKK......',
    '...................KKKKSSKKKKKKKKKKKKKSSKKKKLLK.....',
    '..................KLLLLLLLLLLLLLLLLLLLLLLLLLKK......',
    '...................KKKKKKKKKKKKKKKKKKKKKKKKK........',
    '....................................................',
  ],
  // main rotor, wide frame
  rotor1: [
    'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK',
    'KLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCLK',
    'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK',
  ],
  // main rotor, side-on frame
  rotor2: [
    '....................KKKKKKKKKKKKKKKKKKKK....................',
    '....................KLCCCCCCCCCCCCCCCCLK....................',
    '....................KKKKKKKKKKKKKKKKKKKK....................',
  ],

  // ---- TERRAIN FILLS (the middle of a block; the edges below are drawn on top) ----
  dirtA: [
    'BBBBBBNNNTBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBNNBBBBBTBBBBBB',
    'BBBBBNNNBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBTBBBBBBBB',
    'BBBBBBBBBTTBBBBB',
    'BBBBBBBBBSNBBBBB',
    'BBBBBBBBNNBTTBBB',
    'BBBBBNTTNBBSNNBB',
    'BBBBBBSNBBBBBBBB',
    'BBBBBBBNNNBBBBBB',
    'BBTTBBBBBBBBBBBB',
    'BBSNBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBTBBBNNBB',
  ],
  dirtB: [
    'BBTBBNNNNBBBBBBB',
    'BBNNNNBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'NBBBBBNNNNBBBBBN',
    'BBBBBBBBBTTTBBBB',
    'BBBBBBNNNSNNBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBNT',
    'BTTBBBTTBBBBBBBB',
    'BSNBBBSNBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'BBTBBBBBBBBBBBBB',
    'NBBBBBBBTBBBNNNN',
    'BBBBBBBBBBBBBBBB',
  ],
  brickA: [
    'CCCCCCCCCCCCCCCD',
    'CSSSSSSSSSSSSSSD',
    'CSSSSSSSSSSSSSSD',
    'CSSSSSSSSSSSSSSD',
    'CSSSSSSCSSSSSSSD',
    'CSDSSSSSSSSSSSSD',
    'CSSSSSSSSSSSSSSD',
    'DDDDDDDDDDDDDDDD',
    'CCCCCCCDCCCCCCCC',
    'SSSSSSSDCSSSSSSS',
    'SSSSSSSDCSSSSSSS',
    'SSSSSSSDCSSSSSSS',
    'SSSSDSSDCSSSSSSD',
    'SSSSSSSDCSSSSSSS',
    'SSSSSSSDCSSSSSSS',
    'DDDDDDDDDDDDDDDD',
  ],
  brickB: [
    'CCCCCCCCCCCCCCCD',
    'CSSSSSSSSSSSSSSD',
    'CSSDSSSSSSSSSSSD',
    'CSSSDSSSSSSSSSSD',
    'CSSSDSSCSSSSSSSD',
    'CSDSSDSSSSSSSSSD',
    'CSSSSSSSSSSSSSSD',
    'DDDDDDDDDDDDDDDD',
    'CCCCCCCDCCCCCCCC',
    'SSSSSSSDCSSSSSSS',
    'SSSSSSSDCSDSSSSS',
    'SSSSSSSDCSSDSSSS',
    'SSSSDSSDCSSDDSSD',
    'SSSSSSSDCSSSSSSS',
    'SSSSSSSDCSSSSSSS',
    'DDDDDDDDDDDDDDDD',
  ],
  steelA: [
    'CCCCCCCCCCCCCCCC',
    'CSSSSSSSSSSSSSSD',
    'CSSSSSSSSSSSSSSD',
    'CSSLSSSSSSSSLSSD',
    'CSSDSSSSSSSSDSSD',
    'CSSSSDSSSSDSSSSD',
    'CSSSSSDSSDSSSSSD',
    'CSSSSSSDDSSSSSSD',
    'CSSSSSSDDSSSSSSD',
    'CSSSSSDSSDSSSSSD',
    'CSSSSDSSSSDSSSSD',
    'CSSSSSSSSSSSSSSD',
    'CSSLSSSSSSSSLSSD',
    'CSSDSSSSSSSSDSSD',
    'CSSSSSSSSSSSSSSD',
    'CDDDDDDDDDDDDDDD',
  ],

  // ---- TERRAIN EDGES (only drawn on sides that face open air) ----
  // lawn on dirt
  grassTop: [
    'KKKKKKKKKKKKKKKK',
    'GGTGGGGGTGGGGTGG',
    'GGGGGGGGGGGGGGGG',
    'GGGNGGGGNGGGGGGN',
    'GNGNGGNGN.GGNGGN',
    '.N..GN.N..NG.GN.',
    '....N......N.N..',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  // freshly dug dirt: no lawn down here
  dirtTop: [
    'KKKKKKKKKKKKKKKK',
    'TBTTBTTTBTTBTTTB',
    'BBNBBBBBNBBBBNBB',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  // shadowed underside with roots
  dirtUnder: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '..N...N....N....',
    '.NNN.NNNN.NNN.NN',
    'NNNNNNNNNNNNNNNN',
    'NKNNNKKNNNNKNNKN',
    'KKKKKKKKKKKKKKKK',
  ],
  // left side; mirrored for the right
  dirtSide: [
    'K...............',
    'KN..............',
    'KNN.............',
    'KN..............',
    'KN..............',
    'KNN.............',
    'KNNN............',
    'KN..............',
    'KN..............',
    'KNN.............',
    'KN..............',
    'KN..............',
    'KNN.............',
    'KNNN............',
    'KN..............',
    'K...............',
  ],
  // pale concrete lip
  brickTop: [
    'KKKKKKKKKKKKKKKK',
    'LLLLLLLLLLLLLLLL',
    'LCLLLLCLLLLLCLLL',
    'CCCCCCCCCCCCCCCC',
    'KDDKDDDDKDDDDDKD',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  // dark underside, rusty rebar
  brickUnder: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    'DDDDDDDDDDDDDDDD',
    'DDNDDDDDDNDDDDDD',
    'KKBKKKKKKBKKKKKK',
    'KKBKKKKKKBKKKKKK',
  ],
  brickSide: [
    'KC..............',
    'KC..............',
    'KC..............',
    'KC..............',
    'KC..............',
    'KC..............',
    'KC..............',
    'KD..............',
    'KC..............',
    'KC..............',
    'KC..............',
    'KC..............',
    'KC..............',
    'KC..............',
    'KC..............',
    'KD..............',
  ],
  // hazard stripe = cannot be destroyed
  steelTop: [
    'KKKKKKKKKKKKKKKK',
    'YYKKKYYYKKKYYYKK',
    'YKKKYYYKKKYYYKKK',
    'KKKYYYKKKYYYKKKY',
    'KKKKKKKKKKKKKKKK',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  steelUnder: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    'DDDDDDDDDDDDDDDD',
    'DKDDDKDDDKDDDKDD',
    'KKKKKKKKKKKKKKKK',
  ],
  steelSide: [
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
    'KL..............',
  ],
  // drawn over any damaged block
  cracks: [
    '................',
    '......K.........',
    '......KK........',
    '.......K....K...',
    '..K....KK..KK...',
    '..KK....K.KK....',
    '...KK...KKK.....',
    '....KKKKKK......',
    '.....KK..KK.....',
    '....KK....KKK...',
    '...KK.......K...',
    '..KK........KK..',
    '..K.........K...',
    '................',
    '................',
    '................',
  ],
};

// ============================================================================
//  BAKING - turns the matrices into small canvases once, at startup
// ============================================================================

/** Make an empty canvas with smoothing off. */
export function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').imageSmoothingEnabled = false;
  return canvas;
}

/** Paint one matrix. colorOf(letter) decides the color of each pixel. */
function bakeMatrix(rows, colorOf) {
  const canvas = makeCanvas(rows[0].length, rows.length);
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      if (letter === '.') return;
      ctx.fillStyle = colorOf(letter);
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
}

/** Catches typos when you edit by hand: uneven rows or unknown letters. */
function checkMatrix(name, rows) {
  rows.forEach((row, y) => {
    if (row.length !== rows[0].length) console.warn(`Sprite "${name}" row ${y} has ${row.length} pixels, expected ${rows[0].length}`);
    for (const letter of row) {
      if (letter !== '.' && !PALETTE[letter]) console.warn(`Sprite "${name}" row ${y} uses unknown color "${letter}"`);
    }
  });
}

/** BAKED[name] = { normal, white, dark, w, h } */
export const BAKED = {};
for (const [name, rows] of Object.entries(SPRITES)) {
  checkMatrix(name, rows);
  BAKED[name] = {
    w: rows[0].length,
    h: rows.length,
    normal: bakeMatrix(rows, (c) => PALETTE[c] || '#ff00ff'),
    white: bakeMatrix(rows, () => '#ffffff'),
    dark: bakeMatrix(rows, (c) => PALETTE[DARKER[c]] || '#ff00ff'),
  };
}

/**
 * Draw a sprite centered on x.
 *   feet: true  -> y is the bottom of the sprite (characters)
 *   feet: false -> y is the middle of the sprite (bullets, props)
 * Options: flip, white (hit flash), sx / sy (squash), rot (radians), alpha
 */
export function drawSprite(ctx, name, x, y, o = {}) {
  const s = BAKED[name];
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  ctx.drawImage(o.white ? s.white : s.normal, -Math.floor(s.w / 2), o.feet ? -s.h : -Math.floor(s.h / 2));
  ctx.restore();
}

// ============================================================================
//  GENERATED EFFECTS - explosions, glows, scorch marks, backdrops
//  These are noisy, so they are built pixel by pixel instead of typed out.
// ============================================================================

// 4x4 Bayer matrix: gives the classic retro checker dithering.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/** Cheap repeatable random number from two integers, 0..1 */
export function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Run plot(x, y) for each pixel; it returns a CSS color or null. */
function bakePixels(w, h, plot) {
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const color = plot(x, y);
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

/** A lumpy outline, so blasts never look like perfect circles. */
function lumpyRadius(angle, seed) {
  return 0.8 + 0.12 * Math.sin(angle * 5 + seed) + 0.1 * Math.sin(angle * 9 - seed * 2);
}

const blastCache = {};
export const BLAST_FRAMES = 7;

/** Explosion animation for a given radius: white core -> yellow -> orange -> broken ring. */
export function getBlastFrames(radius) {
  if (blastCache[radius]) return blastCache[radius];
  const size = radius * 2 + 4;
  const frames = [];
  for (let f = 0; f < BLAST_FRAMES; f++) {
    const t = f / (BLAST_FRAMES - 1);
    const outer = radius * (0.55 + 0.45 * Math.min(1, t * 2));
    const hole = t < 0.3 ? -1 : (t - 0.3) * 1.45;      // the middle burns out
    frames.push(bakePixels(size, size, (x, y) => {
      const dx = x - size / 2, dy = y - size / 2;
      const d = Math.hypot(dx, dy) / (outer * lumpyRadius(Math.atan2(dy, dx), radius + f * 0.4));
      const heat = 1 - d - t * 0.35 + (dither(x, y) - 0.5) * 0.3;
      if (d > 1 || d + (dither(x, y) - 0.5) * 0.4 < hole) return null;
      if (heat > 0.45) return PALETTE.W;
      if (heat > 0.2) return PALETTE.Y;
      if (heat > -0.1) return PALETTE.O;
      return PALETTE.R;
    }));
  }
  return (blastCache[radius] = frames);
}

const glowCache = {};

/** Soft dithered light pool. Draw it with globalCompositeOperation = 'lighter'. */
export function getGlow(radius, letter) {
  const key = radius + letter;
  if (glowCache[key]) return glowCache[key];
  const size = radius * 2;
  return (glowCache[key] = bakePixels(size, size, (x, y) => {
    const d = Math.hypot(x - radius + 0.5, y - radius + 0.5) / radius;
    return 1 - d > dither(x, y) * 0.9 ? PALETTE[letter] : null;
  }));
}

const scorchCache = {};

/** Sooty speckle stamped onto walls by explosions. */
export function getScorch(radius) {
  if (scorchCache[radius]) return scorchCache[radius];
  const size = radius * 2;
  return (scorchCache[radius] = bakePixels(size, size, (x, y) => {
    const dx = x - radius, dy = y - radius;
    const d = Math.hypot(dx, dy) / (radius * lumpyRadius(Math.atan2(dy, dx), 3));
    return 1.05 - d > dither(x, y) ? PALETTE.K : null;
  }));
}

/** Sky: bands of palette colors, top to bottom, dithered into each other. */
export function bakeSky(w, h, bands) {
  return bakePixels(w, h, (x, y) => {
    const pos = (y / h) * (bands.length - 1);
    const i = Math.min(bands.length - 2, Math.floor(pos));
    return PALETTE[bands[pos - i > dither(x, y) ? i + 1 : i]];
  });
}

/** Height of the skyline at column x. "hills" rolls, "towers" is blocky. Loops every w pixels. */
function skyline(x, w, kind, seed) {
  const a = (x / w) * Math.PI * 2;
  if (kind === 'hills') {
    return 0.5 + 0.25 * Math.sin(a * 2 + seed) + 0.15 * Math.sin(a * 5 + seed * 3) + 0.05 * Math.sin(a * 23) + 0.05 * hash(x >> 1, seed);
  }
  const block = Math.floor(x / 26);
  const antenna = x % 26 === 12 && hash(block, seed + 9) > 0.5 ? 0.18 : 0;
  return 0.2 + 0.6 * hash(block, seed) + antenna - (x % 26 > 21 ? 0.25 : 0);
}

/** One parallax silhouette strip. body and trim are palette letters. */
export function bakeSkyline(w, h, kind, seed, body, trim) {
  return bakePixels(w, h, (x, y) => {
    const top = h - skyline(x, w, kind, seed) * h;
    if (y < top) return null;
    if (y < top + 1) return PALETTE[trim];
    const lit = kind === 'towers' && x % 5 === 2 && y % 7 < 2 && hash(x, y) > 0.86;
    return PALETTE[lit ? 'T' : body];
  });
}
