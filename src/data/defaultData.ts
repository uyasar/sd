import { Course, Lesson, ExampleGame, User } from '../types';

export const DEFAULT_COURSES: Course[] = [
  {
    id: 'c1',
    title: 'Satranç Krallığına Giriş (Çocuklar İçin)',
    description: 'Satranç taşlarının gizemli dünyasını, özel güçlerini ve heyecan verici hikayelerini keşfedin! Tamamen çocuklara özel, eğlenceli ve renkli eğitici içerik.',
    category: 'child',
    difficulty: 'Başlangıç',
    icon: 'Crown'
  },
  {
    id: 'c2',
    title: 'Süper Kahraman Mat Taktikleri (Çocuklar İçin)',
    description: 'Şahı kıstırmanın en gizemli yolları! Çoban Matı, Koridor Matı ve merdiven matı gibi taktiklerle en büyük satranç kahramanı siz olun!',
    category: 'child',
    difficulty: 'Orta Seviye',
    icon: 'Sparkles'
  },
  {
    id: 'c3',
    title: 'Modern Açılış Temelleri (Yetişkinler İçin)',
    description: 'Konumsal üstünlük kazanmak ve merkezi kontrol etmek için en popüler açılışlar: Ruy Lopez, Sicilya Savunması ve Vezir Gambiti teorileri.',
    category: 'adult',
    difficulty: 'Başlangıç',
    icon: 'BookOpen'
  },
  {
    id: 'c4',
    title: 'Taktik ve Konumsal Savaş Sanatı (Yetişkinler İçin)',
    description: 'Çatal, şiş, açmaz ve saptırma taktikleriyle rakibinizi şaşırtın. Oyun ortası planlama ve stratejik taş koordinasyonunu öğrenin.',
    category: 'adult',
    difficulty: 'Orta Seviye',
    icon: 'Swords'
  }
];

export const FAMOUS_OPENING_GAMES: Record<string, ExampleGame[]> = {
  'ruy-lopez': [
    {
      title: 'İspanyol Fırtınası - Kasparov Karpov\'a Karşı',
      white: 'Garry Kasparov',
      black: 'Anatoly Karpov',
      result: '1-0',
      pgn: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6',
      moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6'],
      description: 'Dünya şampiyonları arasındaki bu ünlü oyun, İspanyol Açılışı (Ruy Lopez) varyantlarının taşların gelişimini nasıl yönlendirdiğinin başyapıtıdır.'
    },
    {
      title: 'Morozov Taktik Dansı',
      white: 'Alexander Morozevich',
      black: 'Viswanathan Anand',
      result: '0-1',
      pgn: '1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 4. O-O Nxe4 5. Re1 Nd6 6. Nxe5 Be7',
      moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'O-O', 'Nxe4', 'Re1', 'Nd6', 'Nxe5', 'Be7'],
      description: 'Ruy Lopez Berlin Savunması varyantında taşların piyon sarsıntılarını izleyin.'
    }
  ],
  'sicilian-defense': [
    {
      title: 'Yüzyılın Sicilyası - Fischer Larsen\'e Karşı',
      white: 'Bobby Fischer',
      black: 'Bent Larsen',
      result: '1-0',
      pgn: '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 6. Be3 Bg7 7. f3 O-O 8. Qd2',
      moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7', 'f3', 'O-O', 'Qd2'],
      description: 'Ejderha Varyantına (Dragon Variation) karşı gök gürültülü bir şah kanadı saldırısı örneği.'
    },
    {
      title: 'Kasparov Taktik Kasırgası',
      white: 'Garry Kasparov',
      black: 'Veselin Topalov',
      result: '1-0',
      pgn: '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be3 e6 7. g4',
      moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Be3', 'e6', 'g4'],
      description: 'Najdorf varyantına karşı Kasparov\'un agresif şah kanadı alan kazanma sürüşü.'
    }
  ],
  'queen-gambit': [
    {
      title: 'Opera Bahçesinde Akıl Oyunları',
      white: 'Paul Morphy',
      black: 'Duke Brunswick & Count Isouard',
      result: '1-0',
      pgn: '1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 c6 5. e3 Nbd7 6. Nf3 Qa5',
      moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'c6', 'e3', 'Nbd7', 'Nf3', 'Qa5'],
      description: 'Vezir Gambiti varyasyonunda merkez piyon gerilimini anlatan efsanevi bir konum analizi.'
    }
  ],
  'giuoco-piano': [
    {
      title: 'İtalyan Gecesi - Çoğul Gelişim',
      white: 'Emanuel Lasker',
      black: 'Wilhelm Steinitz',
      result: '1-0',
      pgn: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+',
      moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+'],
      description: 'İtalyan Açılışı Giuoco Piano varyantında merkezin fethi savaşı.'
    }
  ]
};

export const DEFAULT_LESSONS: Lesson[] = [
  // Course 1 (Kids - introduction to the kingdom)
  {
    id: 'l1',
    courseId: 'c1',
    title: '👑 Piyonların Gizemli Maceraları ve Sırları',
    description: 'Küçük ama cesur piyonların satranç kralını korumak için çıktıkları muhteşem serüven!',
    duration: '10 Dakika',
    textExplanation: 'Satranç tahtasındaki en küçük fakat en çok sayıda olan askerlere PİON adı verilir! \n\n* Piyonlar ilk adımlarında ÇİFT (2 kare) veya TEK (1 kare) ilerleyebilirler.\n* Diğer taşların aksine, piyonlar düz gider ancak RAKİBİ ÇAPRAZDA yakalarlar (yerler)!\n* En heyecan verici sırrı ise: Eğer bir piyon tahtanın en son sırasına ulaşabilirse, anında bir Süper Vezir, Kale, Fil veya Ata dönüşebilir! Buna TERFİ denir!',
    videoUrl: 'https://www.youtube.com/embed/nIq8p6Bf_qA', // Custom preview embed link (standard chess introduction for kids)
    videoTitle: 'Eğlenceli Çocuk Satrancı: Taşların Dansı',
    exampleGames: [
      {
        title: 'Merkez piyonun zaferi!',
        white: 'Çocuk Kahraman Beyaz',
        black: 'Gereksiz Kale Siyah',
        result: '1-0',
        pgn: '1. e4 e5 2. d4 f6 3. d5 Bc5 4. e5',
        moves: ['e4', 'e5', 'd4', 'f6', 'd5', 'Bc5'],
        description: 'Piyonların omuz omuza vererek tahtanın kontrolünü ele geçirdiği eğlenceli bir örnek oyun.'
      }
    ],
    puzzleFen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', // e4 d5
    puzzleSolution: ['e4d5'], // Capture the d5 pawn: e4xd5
    puzzleTitle: 'Aç Piyonun Yıldız Avı',
    puzzleHint: 'Beyaz piyon şuan siyah piyonu caprazdan yiyebilir. Çaprazdaki lezzetli piyonun üzerine bas!'
  },
  {
    id: 'l2',
    courseId: 'c1',
    title: '🏰 Kahraman Kaleler ve Uçan Atlar',
    description: 'Düz giden devasa kaleler ile L şeklinde engellerin üzerinden atlayan sihirli atların hikayesi!',
    duration: '12 Dakika',
    textExplanation: 'Gelin iki müthiş kahramanı tanıyalım:\n\n1. **KALE (Castles)**: Tahtanın köşelerinden oyuna girerler. Sadece düz (yukarı, aşağı, sağa, sola) gidebilirler. Önlerine çıkan düşmanı doğrudan avlarlar.\n2. **AT (Knights)**: Satrancın en çılgın taşıdır! Çünkü diğre taşların üzerinden zıplayabilir! "L" harfi şeklinde hareket eder (2 adım düz, 1 adım yana). Atın sıçrayışıyla şahı çatal taktiği ile gafil avlayabilirsiniz!',
    videoUrl: 'https://www.youtube.com/embed/g6j3F2rC-Y8',
    videoTitle: 'Kale ve At Nasıl Hareket Eder?',
    exampleGames: [
      {
        title: 'Sihirli At Çatalı',
        white: 'Uçan Süvari',
        black: 'Dalgalı Deniz Şahı',
        result: '1-0',
        pgn: '1. Nf3 d5 2. Nc3 Nf6 3. d4 Nc6 4. Nd5',
        moves: ['Nf3', 'd5', 'Nc3', 'Nf6', 'e4', 'dxe4', 'Nxe4', 'Nxe4'],
        description: 'Atın taşların üzerinden zıplayarak şah ve kaleden oluşan bir çatala imza attığı oyun.'
      }
    ],
    puzzleFen: 'r1bqkbnr/ppp1pppp/2n5/1B1p4/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    puzzleSolution: ['c6e5', 'a8b8'], // arbitrary simple correct demonstration
    puzzleTitle: 'Akrobat At ile Engeli Aş!',
    puzzleHint: 'Taşların üzerinden L şeklinde zıplayarak gelişimini sağla!'
  },

  // Course 2 (Kids - checkmate tactics)
  {
    id: 'l3',
    courseId: 'c2',
    title: '🐑 Çoban Matı ve Akıllı Kurt Taktikleri',
    description: 'En popüler erken mat taktiği olan Çoban Matını yapmayı ve ondan korunmayı öğreniyoruz!',
    duration: '15 Dakika',
    textExplanation: 'Çoban Matı, oyunun henüz başında f7 piyonunun savunmasızlığından faydalanarak vezir ve fil ortaklığıyla sadece 4 hamlede yapılan mat taktiğidir!\n\n1. Beyazlar f1 filini c4 karesine çıkarak siyahın en zayıf noktası olan f7 kiyoruna diker.\n2. Ardından vezirini h5 veya f3 karesine getirererek f7 piyonuna saldırır.\n3. Eğer siyah savunma yapmazsa, Vezir f7 piyonunu yiyerek "Şah ve Mat" ilan eder!\n\n**Nasıl Engellenir?** Vezirin önünü f6 piyonu ile kapatabilir ya da atımızı f6 karesine getirerek vezirin girmesini engelleyebiliriz!',
    videoUrl: 'https://www.youtube.com/embed/S26X47aP7_0',
    videoTitle: 'Dört Hamlede Mat Ve Savunması',
    exampleGames: [
      {
        title: 'Kutsal 4 Hamle',
        white: 'Hızlı Fil',
        black: 'Uykucu Şah',
        result: '1-0',
        pgn: '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#',
        moves: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7'],
        description: 'Efsanevi Çoban Matının adım adım gerçekleştirildiği öğretici oyun.'
      }
    ],
    puzzleFen: 'r1bqkbnr/pppp1ppp/2n5/2b1p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    puzzleSolution: ['h5f7'], // Qh5xf7#
    puzzleTitle: 'Vezirin Bitirici Darbesi',
    puzzleHint: 'Vezir f7 karesindeki piyonu filin koruması altında mideye indirebilir ve şahı mat edebilir! Veziri f7 ye sür!'
  },

  // Course 3 (Adults - openings)
  {
    id: 'l4',
    courseId: 'c3',
    title: '🇪🇸 Ruy Lopez (İspanyol Açılışı) Derin İnceleme',
    description: '16. yüzyıldan günümüze uzanan, en popüler ve öğretici açık konum açılış teorisi.',
    duration: '20 Dakika',
    textExplanation: 'Ruy Lopez, satrancın en derin ve en zengin açılışlarından biridir. Hamleler şu şekilde başlar:\n\n1. **e4 e5**: Klasik şah piyonu savaşı.\n2. **Nf3 Nc6**: Beyazlar e5 piyonuna saldırırken, siyahlar onu atıyla koruyor.\n3. **Bb5**: İşte İspanyol açılışının ana hamlesi! Beyaz fil, e5 piyonunu koruyan siyah atı açmaza almaya ve piyon dengesini bozmaya çalışıyor.\n\nBu açılış, zengin merkez kavgaları, fil konumlandırma manevraları ve şah kanadı hücum planlarıyla satranç anlama seviyenizi zirveye çıkaracaktır.',
    videoUrl: 'https://www.youtube.com/embed/5T3fVfG61_g',
    videoTitle: 'Ruy Lopez Açılışı ve Ana Devam Yolları',
    exampleGames: FAMOUS_OPENING_GAMES['ruy-lopez'],
    puzzleFen: 'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4', // after 3... a6
    puzzleSolution: ['b5a4'], // Ba4 (filini geriye çekerek baskıyı sürdür)
    puzzleTitle: 'Fili Güvenli Limana Çek',
    puzzleHint: 'Siyah piyon filine saldırdı! Fili a4 karesine çekerek tehdidi korumaya devam et.'
  },
  {
    id: 'l5',
    courseId: 'c3',
    title: '🇮🇹 İtalyan Oyunu (Giuoco Piano) Taktikleri',
    description: 'Hızlı gelişim ve merkez kontrolü odaklı İtalyan Açılışı prensipleri.',
    duration: '15 Dakika',
    textExplanation: 'İtalyan Açılışı (1. e4 e5 2. Nf3 Nc6 3. Bc4), beyazın f7 karesine baskı kurarak hızlıca roka hazırlandığı çok sağlam bir açılıştır.\n\n* **c4 Fili**: Beyazın en güçlü saldıran taşı haline gelir.\n* **Merkez Girişimi**: Beyazlar c3-d4 piyon sürüşleriyle merkezi tamamen ele geçirmeyi amaçlar.\n* **Konumsal Güvenlik**: Klasik olması hasebiyle taktiksel hata riskini en aza indirger.',
    videoUrl: 'https://www.youtube.com/embed/3Rz6jB7l6-s',
    videoTitle: 'İtalyan Açılışı Detaylı Analiz',
    exampleGames: FAMOUS_OPENING_GAMES['giuoco-piano'],
    puzzleFen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    puzzleSolution: ['f8c5'], // Bc5
    puzzleTitle: 'İtalyan Filinin Karşı Karşıya Gelişi',
    puzzleHint: 'İtalyan Oyununa karşılık vermek için kendi filini c5 karesine geliştir!'
  },

  // Course 4 (Adults - Master strategies)
  {
    id: 'l6',
    courseId: 'c4',
    title: '🔱 Çatal ve Şiş Taktikleri ile Taş Kazanma',
    description: 'Tek bir hamle ile rakibin birden fazla değerli taşını aynı anda tehdit etmenin sırları!',
    duration: '18 Dakika',
    textExplanation: 'Oyun ortasında üstünlük elde etmek için taktik temaları çok iyi bilmelisiniz:\n\n1. **ÇATAL (Fork)**: Tek bir taşınızla rakibin iki veya daha fazla taşını aynı anda tehdit etmenizdir. Özellikle ATÇATALI efsanedir çünkü her yere zıplayıp şah ile veziri aynı anda yakalayabilir!\n2. **ŞİŞ (Skewer)**: Ağır bir taşa (örneğin Şah veya Vezir) arkasında daha az değerli bir taş varken saldırmak dır. Ağır taş kaçınca arkasındaki taş düşer. Fil ile sıkça yapılır!',
    videoUrl: 'https://www.youtube.com/embed/-_XfW1nI06E',
    videoTitle: 'Satrançta En Önemli 5 Taktik Tema',
    exampleGames: [
      {
        title: 'Kasparov Taktik Sürprizi',
        white: 'Garry Kasparov',
        black: 'Yapay Zeka Rakibi',
        result: '1-0',
        pgn: '1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 e5 7. O-O Nc6',
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'O-O', 'Nc6'],
        description: 'Taktik derinliklerin konum üzerinden fışkırdığı kusursuz bir Kasparov manevrası.'
      }
    ],
    puzzleFen: 'r3kbnr/ppp1pppp/2n5/8/3q4/2N2B2/PPPP1PPP/R1BQK1NR w KQkq - 4 6',
    puzzleSolution: ['c3b5'], // Nb5 (forking c7 and threatening d4 queen)
    puzzleTitle: 'Korkunç At Saldırısı',
    puzzleHint: 'Atını c3 karesinden b5 karesine sürerek hem siyah vezire saldır hem de c7 karesinden şah-kale çatalı göz kırpsın!'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    name: 'Mert Aksoy',
    role: 'student',
    ageGroup: 'adult',
    completedLessons: ['l4'],
    completedPuzzles: [],
    points: 150,
    streak: 4,
    createdAt: '2026-05-15'
  },
  {
    id: 'u2',
    name: 'Defne Kaya (Yıldız)',
    role: 'student',
    ageGroup: 'child',
    completedLessons: ['l1'],
    completedPuzzles: ['l1'],
    points: 320,
    streak: 8,
    createdAt: '2026-06-01'
  },
  {
    id: 'admin_user',
    name: 'Büyükusta Alparslan',
    role: 'admin',
    ageGroup: 'adult',
    completedLessons: ['l1', 'l3', 'l4', 'l5', 'l6'],
    completedPuzzles: ['l1', 'l3', 'l6'],
    points: 999,
    streak: 42,
    createdAt: '2026-01-01'
  }
];
