// ============================================================================
// 《簡梓育雞蛋糕：夜市食神傳奇》 Master Game Content Database
// ============================================================================
(function () {
  'use strict';

  const BATTERS = [
    {
      id: 'classic',
      name: '古早土雞蛋',
      short: '原味',
      icon: '🥚',
      color: '#F5C259',
      rawColor: '#FCE6A6',
      cookedColor: '#E2962B',
      edgeColor: '#F4B84A',
      basePrice: 35,
      unlockLevel: 1,
      cost: 0,
      desc: '阿公傳下來的彰化放牧土雞蛋與純鮮奶黃金比例，外酥內軟蛋香撲鼻。'
    },
    {
      id: 'matcha',
      name: '靜岡濃抹茶',
      short: '抹茶',
      icon: '🍵',
      color: '#76A64B',
      rawColor: '#A9CF82',
      cookedColor: '#5B8736',
      edgeColor: '#86B056',
      basePrice: 48,
      unlockLevel: 2,
      cost: 180,
      desc: '石臼慢磨一番茶粉入漿，微苦回甘的大人系清雅茶韻。'
    },
    {
      id: 'cocoa',
      name: '法芙娜黑可可',
      short: '可可',
      icon: '🍫',
      color: '#6A3F2B',
      rawColor: '#8B5A42',
      cookedColor: '#4E2A1A',
      edgeColor: '#754630',
      basePrice: 52,
      unlockLevel: 3,
      cost: 350,
      desc: '72% 頂級莊園苦甜可可融進溫熱蛋糊，出爐瞬間整條街都是濃醇巧克力香。'
    },
    {
      id: 'taro',
      name: '大甲芋頭鮮奶',
      short: '芋泥奶',
      icon: '🍠',
      color: '#B594B6',
      rawColor: '#D4BED5',
      cookedColor: '#98739A',
      edgeColor: '#C29EC3',
      basePrice: 56,
      unlockLevel: 4,
      cost: 580,
      desc: '台中大甲檳榔心芋頭蒸熟壓泥拌入小農鮮乳，綿密芋香令人欲罷不能。'
    },
    {
      id: 'brownsugar',
      name: '屏東黑糖麻糬',
      short: '黑糖',
      icon: '🍯',
      color: '#9C5725',
      rawColor: '#C4814D',
      cookedColor: '#7B3E14',
      edgeColor: '#AF652E',
      basePrice: 62,
      unlockLevel: 5,
      cost: 900,
      desc: '柴燒古法黑糖蜜熬煮麵糊，自帶焦糖脆殼與軟糯微Q嚼勁。'
    },
    {
      id: 'earlgrey',
      name: '日月潭紅玉伯爵',
      short: '紅玉茶',
      icon: '🍂',
      color: '#B97A45',
      rawColor: '#D9A679',
      cookedColor: '#8E5629',
      edgeColor: '#C68B55',
      basePrice: 70,
      unlockLevel: 6,
      cost: 1400,
      desc: '台茶18號紅玉細碎茶葉現萃入糊，薄荷肉桂尾韻配柑橘佛手柑清香。'
    }
  ];

  const FILLINGS = [
    {
      id: 'none',
      name: '純粹蛋香（無餡）',
      short: '無內餡',
      icon: '✨',
      color: 'transparent',
      addPrice: 0,
      unlockLevel: 1,
      cost: 0,
      desc: '不加內餡，專注品嚐外殼脆皮邊邊與蓬鬆氣孔的純粹古早味。'
    },
    {
      id: 'custard',
      name: '香草籽卡士達',
      short: '卡士達',
      icon: '🍮',
      color: '#FFE074',
      addPrice: 15,
      unlockLevel: 1,
      cost: 0,
      desc: '馬達加斯加香草莢手工熬煮，趁熱咬開會爆漿流心的滑順奶醬！'
    },
    {
      id: 'redbean',
      name: '萬丹蜜紅豆',
      short: '紅豆',
      icon: '🫘',
      color: '#7D2927',
      addPrice: 15,
      unlockLevel: 1,
      cost: 120,
      desc: '屏東萬丹飽滿紅豆慢火蜜漬，顆粒分明卻入口即化。'
    },
    {
      id: 'cheese',
      name: '牽絲雙色起司',
      short: '牽絲起司',
      icon: '🧀',
      color: '#FFA929',
      addPrice: 22,
      unlockLevel: 2,
      cost: 280,
      desc: '莫札瑞拉配切達起司，拉開長達三十公分的鹹甜罪惡牽絲！'
    },
    {
      id: 'boba',
      name: '黑糖珍珠波霸',
      short: '黑糖波霸',
      icon: '🧋',
      color: '#321B12',
      addPrice: 20,
      unlockLevel: 3,
      cost: 420,
      desc: '溫熱黑糖蜜熬煮的Q彈波霸珍珠包進雞蛋糕，台灣夜市靈魂代表作。'
    },
    {
      id: 'saltedegg',
      name: '金沙鹹蛋黃流沙',
      short: '金沙流心',
      icon: '🌕',
      color: '#F59B1A',
      addPrice: 28,
      unlockLevel: 4,
      cost: 680,
      desc: '宜蘭紅土鹹鴨蛋黃打成濃郁金沙餡，鹹香起沙直擊靈魂！'
    },
    {
      id: 'strawberry',
      name: '大湖草莓乳酪',
      short: '草莓乳酪',
      icon: '🍓',
      color: '#E04363',
      addPrice: 26,
      unlockLevel: 5,
      cost: 960,
      desc: '苗栗大湖香水草莓果粒熬醬拌入北海道奶油乳酪，酸甜戀愛滋味。'
    },
    {
      id: 'mulletroe',
      name: '烏魚子金箔松露',
      short: '烏魚金箔',
      icon: '👑',
      color: '#D9601A',
      addPrice: 45,
      unlockLevel: 7,
      cost: 1850,
      desc: '雲林野生厚切炙燒烏魚子丁佐白松露奶油與食用金箔，食神殿堂限定奢華餡！'
    }
  ];

  const TOPPINGS = [
    { id: 'plain', name: '原味脆皮', short: '不撒料', icon: '🔥', addPrice: 0, color: null, cost: 0 },
    { id: 'sugar', name: '細雪糖粉', short: '雪糖粉', icon: '❄️', addPrice: 5, color: '#FFFFFF', cost: 100 },
    { id: 'condensed', name: '濃醇煉乳', short: '淋煉乳', icon: '🥛', addPrice: 10, color: '#FFF6D6', cost: 220 },
    { id: 'honey', name: '龍眼純蜂蜜', short: '龍眼蜜', icon: '🐝', addPrice: 12, color: '#F0A422', cost: 380 },
    { id: 'plum', name: '古早甘梅粉', short: '甘梅粉', icon: '🌸', addPrice: 8, color: '#D15B47', cost: 260 }
  ];

  const MOLDS = [
    {
      id: 'oval',
      name: '古早梅花蛋模',
      icon: '🥚',
      rarity: 'N',
      mult: 1.0,
      tipBonus: 0,
      unlockedByDefault: true,
      cost: 0,
      desc: '阿公留下的傳家鑄鐵模，烤出的蛋形圓潤飽滿、邊緣帶著迷人梅花脆邊。'
    },
    {
      id: 'catpaw',
      name: '療癒貓掌肉球模',
      icon: '🐾',
      rarity: 'R',
      mult: 1.12,
      tipBonus: 0.15,
      cost: 320,
      desc: '立體澎澎掌心肉球造型！貓奴與學生族群看到直接尖叫拍照打卡。'
    },
    {
      id: 'pistol',
      name: '懷舊小手槍警車模',
      icon: '🔫',
      rarity: 'R',
      mult: 1.10,
      tipBonus: 0.12,
      cost: 280,
      desc: '七八年級生放學回憶殺！拿到一定要先比個「砰！」才捨得咬下去。'
    },
    {
      id: 'heart',
      name: '戀愛雙心模',
      icon: '💖',
      rarity: 'R',
      mult: 1.14,
      tipBonus: 0.18,
      cost: 420,
      desc: '夜市約會情侶必買款，雙心相印還會多給滿滿愛心小費。'
    },
    {
      id: 'bobacup',
      name: '珍奶手搖杯模',
      icon: '🧋',
      rarity: 'SR',
      mult: 1.20,
      tipBonus: 0.20,
      cost: 680,
      gachaOnly: false,
      desc: '連吸管細節都完美復刻的珍奶杯烤模，外國觀光客瘋狂搶購！'
    },
    {
      id: 'bear',
      name: '呆萌台灣黑熊模',
      icon: '🐻',
      rarity: 'SR',
      mult: 1.22,
      tipBonus: 0.22,
      cost: 780,
      desc: '胸前有著明顯 V 字烙紋的圓滾滾台灣黑熊，可愛到捨不得吃。'
    },
    {
      id: 'sakura',
      name: '阿里山五瓣櫻模',
      icon: '🌸',
      rarity: 'SR',
      mult: 1.24,
      tipBonus: 0.22,
      cost: 880,
      desc: '花瓣稜線分明，脆皮面積提升 30%，每一瓣都是極致酥脆！'
    },
    {
      id: 'turtle',
      name: '廟口招財平安龜模',
      icon: '🐢',
      rarity: 'SR',
      mult: 1.26,
      tipBonus: 0.28,
      cost: 980,
      desc: '龜殼格紋深邃立體，台南廟口阿嬤認證吃了保平安又發大財！'
    },
    {
      id: 'dino',
      name: '侏羅紀小暴龍模',
      icon: '🦖',
      rarity: 'SR',
      mult: 1.25,
      tipBonus: 0.24,
      gachaWeight: 18,
      cost: 1100,
      desc: '鋸齒背鰭烤得金黃焦脆，小朋友排隊指定款冠軍！'
    },
    {
      id: 'scooter',
      name: '台灣歐兜邁機車模',
      icon: '🛵',
      rarity: 'SSR',
      mult: 1.34,
      tipBonus: 0.30,
      gachaWeight: 12,
      cost: 1500,
      desc: '正港台灣街頭靈魂！連後照鏡與菜籃都烤得酥脆分明的神級模具。'
    },
    {
      id: 'lantern',
      name: '九份祈福天燈模',
      icon: '🏮',
      rarity: 'SSR',
      mult: 1.38,
      tipBonus: 0.35,
      gachaWeight: 10,
      cost: 1800,
      desc: '九份茶仙真傳鑄模，熱氣升騰宛如祈福天燈冉冉升空。'
    },
    {
      id: 'crown',
      name: '簡梓育至尊皇冠金模',
      icon: '👑',
      rarity: 'UR',
      mult: 1.55,
      tipBonus: 0.50,
      gachaWeight: 6,
      cost: 2800,
      desc: '以純銅混鑄鐵手工雕琢，蛋糕正中央烙印「梓育」金字招牌，食神巔峰象徵！'
    }
  ];

  const CHAPTERS = [
    {
      id: 1,
      name: '巷口榕樹下小學攤',
      subtitle: '第一章・放學鐘聲與阿公的舊烤模',
      icon: '🌳',
      skyTop: '#FF8E53',
      skyBottom: '#FFD180',
      groundColor: '#3B281E',
      lanternColor: '#FF6D3F',
      bgm: 'sunset',
      weather: '溫暖夕陽微風',
      dayDuration: 75,
      customerInterval: [4.2, 6.2],
      maxQueue: 4,
      unlockStars: 0,
      starTargets: [240, 420, 650],
      desc: '老榕樹蟬鳴與放學鐘聲交織，小學生與街坊阿嬤聞香而來——簡梓育的傳奇從這裡點燃第一把火！',
      boss: {
        name: '脆皮阿伯・鐵手王',
        title: '巷口三十年老攤霸主',
        avatar: '👨‍🦳',
        targetScore: 520,
        rewardCoins: 450,
        rewardTokens: 3,
        rewardMold: 'pistol',
        taunt: '「少年仔！簡梓育是吧？想在巷口擺攤，先讓我看看你翻烤模的手腕夠不夠脆！」',
        winQuote: '「好小子…這脆皮邊邊連我都自嘆不如！這副懷舊小手槍模就傳給你啦！」'
      }
    },
    {
      id: 2,
      name: '寧夏微風觀光夜市',
      subtitle: '第二章・霓虹初亮的排隊戰場',
      icon: '🏮',
      skyTop: '#1E2140',
      skyBottom: '#4A2C40',
      groundColor: '#291D18',
      lanternColor: '#F04832',
      bgm: 'nightmarket',
      weather: '清爽星空夜市夜',
      dayDuration: 80,
      customerInterval: [3.6, 5.4],
      maxQueue: 4,
      unlockStars: 2,
      starTargets: [480, 780, 1120],
      desc: '下班人潮與美食饕客湧入台北老牌夜市！客人開始要求爆漿內餡與造型模具搭配。',
      boss: {
        name: '毒舌美食直播主・阿凱',
        title: '百萬訂閱夜市探店王',
        avatar: '🤳',
        targetScore: 920,
        rewardCoins: 750,
        rewardTokens: 4,
        rewardMold: 'catpaw',
        taunt: '「直播間兩萬人在看喔！要是咬開沒爆漿、外皮不夠酥，我可是會直接給一顆星！」',
        winQuote: '「太扯了吧家人們！！簡梓育雞蛋糕外酥內爆漿，直接封神置頂推薦！」'
      }
    },
    {
      id: 3,
      name: '逢甲創意美食戰區',
      subtitle: '第三章・大學生雙拼爆漿風暴',
      icon: '🎡',
      skyTop: '#16243B',
      skyBottom: '#393252',
      groundColor: '#251B18',
      lanternColor: '#FF9E2C',
      bgm: 'nightmarket',
      weather: '熱鬧週末狂歡夜',
      dayDuration: 85,
      customerInterval: [3.1, 4.8],
      maxQueue: 5,
      unlockStars: 5,
      starTargets: [780, 1250, 1750],
      desc: '全台最激烈的創意小吃一級戰區！黑糖波霸、牽絲起司與抹茶可可訂單接連不斷！',
      boss: {
        name: '法式甜點女王・克蕾兒',
        title: '藍帶歸國瑪德蓮名廚',
        avatar: '👩‍🍳',
        targetScore: 1450,
        rewardCoins: 1100,
        rewardTokens: 5,
        rewardMold: 'bobacup',
        taunt: '「街頭雞蛋糕也能稱作甜點藝術嗎？用你的火候說服我的法式味蕾吧！」',
        winQuote: '「不可思議…比巴黎出爐的瑪德蓮還迷人的蛋香層次！簡梓育，我記住你的名字了！」'
      }
    },
    {
      id: 4,
      name: '九份山城紅燈籠老街',
      subtitle: '第四章・山霧雨夜的一抹暖香',
      icon: '🌧️',
      skyTop: '#131D29',
      skyBottom: '#2F2626',
      groundColor: '#231C1A',
      lanternColor: '#E63828',
      bgm: 'sunset',
      weather: '山城細雨紅燈夜（茶香加成 +20%）',
      rain: true,
      teaBonus: 1.2,
      dayDuration: 85,
      customerInterval: [2.9, 4.5],
      maxQueue: 5,
      unlockStars: 8,
      starTargets: [1100, 1700, 2400],
      desc: '細雨迷濛的石階老街掛滿紅燈籠，各國旅人捧著熱騰騰的茶香雞蛋糕取暖。',
      boss: {
        name: '九份茶仙・林師傅',
        title: '山城百年茶樓掌門',
        avatar: '🧓',
        targetScore: 1980,
        rewardCoins: 1600,
        rewardTokens: 6,
        rewardMold: 'lantern',
        taunt: '「雨夜濕氣重，麵糊最易回軟。能在山霧裡烤出清雅茶香脆殼，老夫才服你！」',
        winQuote: '「好茶配好餅！這副祈福天燈鑄模在茶樓珍藏多年，如今終於找到真正的主人。」'
      }
    },
    {
      id: 5,
      name: '台南府城百年廟口祭',
      subtitle: '第五章・神明遶境與極致甜度考驗',
      icon: '🎆',
      skyTop: '#241318',
      skyBottom: '#57281E',
      groundColor: '#2E1C14',
      lanternColor: '#FFB326',
      bgm: 'fever',
      weather: '廟會煙火慶典夜（小費收益 +25%）',
      fireworks: true,
      tipMult: 1.25,
      dayDuration: 90,
      customerInterval: [2.6, 4.1],
      maxQueue: 5,
      unlockStars: 11,
      starTargets: [1550, 2350, 3250],
      desc: '府城廟口煙火齊放！嘴最刁的台南鄉親登場——撒料淋醬一絲不能馬虎！',
      boss: {
        name: '府城糖王・鄭老爹',
        title: '台南百年糕餅世家總舵',
        avatar: '👴',
        targetScore: 2750,
        rewardCoins: 2400,
        rewardTokens: 8,
        rewardMold: 'scooter',
        taunt: '「來台南賣甜點？甜度不夠靈魂、蛋香不夠厚實，府城鄉親可是不買單的喔！」',
        winQuote: '「哈哈哈！連我這吃了一輩子糕餅的老嘴都被你收服，簡梓育雞蛋糕名不虛傳！」'
      }
    },
    {
      id: 6,
      name: '台北世界食神巔峰殿堂',
      subtitle: '最終章・讓台灣雞蛋糕驚艷全世界',
      icon: '🏆',
      skyTop: '#121524',
      skyBottom: '#3D2B18',
      groundColor: '#1E1612',
      lanternColor: '#FFD04B',
      bgm: 'fever',
      weather: '星光金彩決戰夜（全收益 +35%）',
      fireworks: true,
      tipMult: 1.35,
      dayDuration: 95,
      customerInterval: [2.3, 3.7],
      maxQueue: 5,
      unlockStars: 14,
      starTargets: [2200, 3400, 4800],
      desc: '全球米其林評審齊聚台北！以《梓育百味烤譜》最高奧義，將台灣街頭雞蛋糕推上世界之巔！',
      boss: {
        name: '世界甜點至尊・黃金主廚',
        title: '環球三星料理鐵人總評審',
        avatar: '🤴',
        targetScore: 3900,
        rewardCoins: 5000,
        rewardTokens: 15,
        rewardMold: 'crown',
        taunt: '「我嚐遍世界頂級舒芙蕾與金箔甜點。向我證明『簡梓育雞蛋糕』配得上世界食神皇冠吧！」',
        winQuote: '「奇蹟般的黃金酥脆與爆漿感動！今日起，全世界都會記住台灣『簡梓育雞蛋糕』的傳奇！」'
      }
    }
  ];

  const CUSTOMERS = [
    {
      id: 'kid_girl',
      name: '雙馬尾小妹妹・小葵',
      role: '巷口國小三年級',
      emoji: '👧',
      shirt: '#FF766B',
      hair: '#3A2318',
      patience: 34,
      tipRate: 1.05,
      favMold: 'catpaw',
      quotes: ['「梓育哥哥！我要熱騰騰的雞蛋糕～」', '「邊邊脆脆的不要剪掉喔！」'],
      happyQuote: '「好香喔！明天放學還要來買！」',
      story: '每天放學都會存零用錢來買一包雞蛋糕跟阿嬤分著吃的貼心小女孩。'
    },
    {
      id: 'grandma',
      name: '巷口慈祥林阿嬤',
      role: '在地五十年老鄰居',
      emoji: '👵',
      shirt: '#8E6B52',
      hair: '#CFCFCF',
      patience: 40,
      tipRate: 1.15,
      favMold: 'turtle',
      quotes: ['「梓育啊，味道跟你阿公當年一模一樣捏！」', '「幫阿嬤烤一包軟Q香甜的～」'],
      happyQuote: '「呷甜甜保平安！多找的零錢給你買涼的！」',
      story: '從小看著簡梓育長大，還記得阿公第一天推車出來擺攤時的蛋香味。'
    },
    {
      id: 'boy_student',
      name: '棒球隊小隊長・阿哲',
      role: '肚子超餓的少棒隊員',
      emoji: '👦',
      shirt: '#3A82F6',
      hair: '#241B16',
      patience: 29,
      tipRate: 1.08,
      favMold: 'dino',
      quotes: ['「剛練完球超餓的！老闆快給我一份爆漿的！」', '「恐龍或小手槍造型最帥了！」'],
      happyQuote: '「讚啦！吃完明天一定敲出全壘打！」',
      story: '每次贏球都會揪整支少棒隊來簡梓育攤位慶功的熱血少年。'
    },
    {
      id: 'office_lady',
      name: '行銷企劃・雅婷',
      role: '下班療癒系OL',
      emoji: '👩‍💼',
      shirt: '#E08A7E',
      hair: '#4A2C1D',
      patience: 27,
      tipRate: 1.22,
      favMold: 'sakura',
      quotes: ['「今天加班好累，急需一份療癒甜點充電…」', '「茶香配內餡最棒了！」'],
      happyQuote: '「一口咬下去所有加班怨氣都消失了！」',
      story: '把「簡梓育雞蛋糕」寫進全公司下午茶團購榜第一名的頭號粉絲。'
    },
    {
      id: 'tattoo_bro',
      name: '反差萌刺青大哥・阿龍',
      role: '重機俱樂部會長',
      emoji: '🧔',
      shirt: '#2E2E32',
      hair: '#1B1B1B',
      patience: 26,
      tipRate: 1.32,
      favMold: 'catpaw',
      quotes: ['「咳…老闆，幫我低調烤一份貓掌造型，要淋煉乳。」', '「外皮要黃金酥脆喔兄弟！」'],
      happyQuote: '「（偷偷拍照）太可愛了…不用找了兄弟！」',
      story: '外表霸氣卻是重度貓奴，每個禮拜騎重機跨越半個城市只為買貓掌雞蛋糕。'
    },
    {
      id: 'couple',
      name: '熱戀大學生・阿翔＆小柔',
      role: '逢甲夜市約會情侶',
      emoji: '💑',
      shirt: '#F06A8A',
      hair: '#3E271E',
      patience: 32,
      tipRate: 1.28,
      favMold: 'heart',
      quotes: ['「老闆～有沒有愛心造型的雞蛋糕呀？」', '「我們要一人一半還會牽絲的那種！」'],
      happyQuote: '「超甜超好吃！謝謝老闆助攻！」',
      story: '第一次約會就是在簡梓育雞蛋糕攤前排隊認識的校園情侶。'
    },
    {
      id: 'streamer',
      name: '美食Vlogger・貝貝',
      role: '短影音探店達人',
      emoji: '🤳',
      shirt: '#F59E0B',
      hair: '#6B3E26',
      patience: 25,
      tipRate: 1.38,
      favMold: 'bobacup',
      quotes: ['「鏡頭準備好了！老闆給我最浮誇爆漿的組合！」', '「翻面要黃金酥脆我才好拍特寫喔！」'],
      happyQuote: '「這斷面秀太神啦！今晚影片一定破百萬觀看！」',
      story: '一支《簡梓育雞蛋糕爆漿斷面》短片讓攤位一夕之間排到巷尾。'
    },
    {
      id: 'tourist_jp',
      name: '日本背包客・佐藤先生',
      role: '台灣夜市朝聖旅人',
      emoji: '🧳',
      shirt: '#4A7C59',
      hair: '#262220',
      patience: 35,
      tipRate: 1.35,
      favMold: 'bear',
      quotes: ['「旅遊書上說來台灣必吃『簡梓育雞蛋糕』！」', '「好期待台灣的黑糖珍珠與茶香口味！」'],
      happyQuote: '「Oishii！！比人形燒還要酥脆濃郁！」',
      story: '特地帶著手繪台灣夜市地圖跨海來朝聖的甜點愛好者。'
    },
    {
      id: 'delivery_rider',
      name: '閃電外送員・小馬',
      role: '分秒必爭接單王',
      emoji: '🛵',
      shirt: '#22A06B',
      hair: '#222222',
      patience: 21,
      tipRate: 1.30,
      favMold: 'scooter',
      quotes: ['「老闆急單！客人指定要簡梓育現烤出爐的！」', '「順便幫我自己也帶一份機車造型！」'],
      happyQuote: '「手速超快！五星好評外加加碼小費！」',
      story: '跑遍全城夜市，私心認證簡梓育雞蛋糕就算外送到家依然外酥內軟。'
    },
    {
      id: 'tea_master',
      name: '品茗雅士・蘇老師',
      role: '書法與茶道名家',
      emoji: '👘',
      shirt: '#5A6B7C',
      hair: '#525252',
      patience: 33,
      tipRate: 1.40,
      favMold: 'lantern',
      quotes: ['「聞茶香而知火候，請賜一袋雅緻好餅。」', '「抹茶或紅玉配蜜紅豆最得風雅。」'],
      happyQuote: '「外脆如金石，內潤如春雨，妙哉！」',
      story: '曾親筆題寫「梓育飄香」墨寶贈與攤位的茶道大家。'
    },
    {
      id: 'stray_cat',
      name: '招財橘貓・大橘總裁',
      role: '夜市巡邏喵星神秘客',
      emoji: '🐱',
      shirt: '#F2912A',
      hair: '#D97218',
      patience: 36,
      tipRate: 1.55,
      favMold: 'catpaw',
      isCatVisitor: true,
      quotes: ['「喵嗚～（端坐在攤位前盯著金黃雞蛋糕流口水）」', '「呼嚕呼嚕～（用肉球拍拍櫃檯點餐）」'],
      happyQuote: '「喵！！（叼來一枚閃亮亮的幸運金幣報恩！）」',
      story: '傳說只要把剛出爐最香的雞蛋糕分給大橘總裁，整晚生意都會旺到翻天！'
    },
    {
      id: 'michelin_critic',
      name: '神秘蒙面食評家・M先生',
      role: '國際美食指南密探',
      emoji: '🕵️',
      shirt: '#222A3A',
      hair: '#3A3A44',
      patience: 24,
      tipRate: 1.75,
      favMold: 'crown',
      minChapter: 3,
      quotes: ['「請端出代表『簡梓育雞蛋糕』靈魂的一品。」', '「我只接受毫無妥協的火候。」'],
      happyQuote: '「驚為天人…這份感動足以載入國際美食指南！」',
      story: '匿名走訪亞洲三千家街頭小吃，唯獨在簡梓育攤位連吃三袋捨不得離開。'
    }
  ];

  // 36 Curated Signature Recipes in 《梓育百味烤譜》
  const SIGNATURE_RECIPES = [
    { id: 'r01', name: '阿公傳家古早原味燒', batter: 'classic', filling: 'none', mold: 'oval', bonusText: '原味售價 +2' },
    { id: 'r02', name: '巷口爆漿香草童年', batter: 'classic', filling: 'custard', mold: 'oval', bonusText: '卡士達售價 +2' },
    { id: 'r03', name: '放學砰砰紅豆小手槍', batter: 'classic', filling: 'redbean', mold: 'pistol', bonusText: '小費機率 +2%' },
    { id: 'r04', name: '橘貓最愛流心肉球燒', batter: 'classic', filling: 'custard', mold: 'catpaw', bonusText: '貓掌小費 +4%' },
    { id: 'r05', name: '邪惡牽絲黃金雙心', batter: 'classic', filling: 'cheese', mold: 'heart', bonusText: '起司售價 +3' },
    { id: 'r06', name: '宇治金時貓掌燒', batter: 'matcha', filling: 'redbean', mold: 'catpaw', bonusText: '抹茶售價 +3' },
    { id: 'r07', name: '靜岡抹香櫻花吹雪', batter: 'matcha', filling: 'custard', mold: 'sakura', bonusText: '黃金翻面區 +2%' },
    { id: 'r08', name: '抹茶黑糖波霸手搖燒', batter: 'matcha', filling: 'boba', mold: 'bobacup', bonusText: '波霸售價 +3' },
    { id: 'r09', name: '巴黎午夜熔岩黑熊', batter: 'cocoa', filling: 'custard', mold: 'bear', bonusText: '可可售價 +3' },
    { id: 'r10', name: '法芙娜草莓戀愛暴擊', batter: 'cocoa', filling: 'strawberry', mold: 'heart', bonusText: '草莓售價 +4' },
    { id: 'r11', name: '濃可可牽絲暴龍燒', batter: 'cocoa', filling: 'cheese', mold: 'dino', bonusText: '狂熱累積 +3%' },
    { id: 'r12', name: '大甲芋泥金沙流心龜', batter: 'taro', filling: 'saltedegg', mold: 'turtle', bonusText: '金沙售價 +4' },
    { id: 'r13', name: '紫芋珍珠台灣珍奶燒', batter: 'taro', filling: 'boba', mold: 'bobacup', bonusText: '芋頭售價 +4' },
    { id: 'r14', name: '芋香紅豆祈福天燈', batter: 'taro', filling: 'redbean', mold: 'lantern', bonusText: '客人耐心 +3%' },
    { id: 'r15', name: '柴燒黑糖雙倍波霸機車', batter: 'brownsugar', filling: 'boba', mold: 'scooter', bonusText: '黑糖售價 +4' },
    { id: 'r16', name: '黑糖麻糬鹹蛋黃台灣熊', batter: 'brownsugar', filling: 'saltedegg', mold: 'bear', bonusText: '小費收益 +3%' },
    { id: 'r17', name: '古早黑糖卡士達平安龜', batter: 'brownsugar', filling: 'custard', mold: 'turtle', bonusText: '防燒焦時間 +3%' },
    { id: 'r18', name: '日月潭紅玉珍珠奶茶燒', batter: 'earlgrey', filling: 'boba', mold: 'bobacup', bonusText: '紅玉售價 +5' },
    { id: 'r19', name: '九份山霧茶韻草莓櫻花', batter: 'earlgrey', filling: 'strawberry', mold: 'sakura', bonusText: '茶系收益 +4%' },
    { id: 'r20', name: '紅玉伯爵香草祈福天燈', batter: 'earlgrey', filling: 'custard', mold: 'lantern', bonusText: '狂熱時間 +0.5秒' },
    { id: 'r21', name: '烏魚子金箔古早台灣味', batter: 'classic', filling: 'mulletroe', mold: 'scooter', bonusText: '烏魚子售價 +6' },
    { id: 'r22', name: '黑金松露法芙娜皇冠', batter: 'cocoa', filling: 'mulletroe', mold: 'crown', bonusText: '全品項售價 +2%' },
    { id: 'r23', name: '金沙芋皇至尊加冕燒', batter: 'taro', filling: 'saltedegg', mold: 'crown', bonusText: '全品項售價 +2%' },
    { id: 'r24', name: '簡梓育食神殿堂黃金燒', batter: 'earlgrey', filling: 'mulletroe', mold: 'crown', bonusText: '全品項售價 +5%' }
  ];

  const STALL_TIERS = [
    {
      tier: 1,
      name: '阿公傳家木頭小推車',
      badge: '初心攤車',
      cost: 0,
      reputationMult: 1.0,
      roofColor: '#8B5A2B',
      bodyColor: '#6B4226',
      desc: '斑駁卻溫暖的檜木手推車，掛著一盞手寫「簡梓育雞蛋糕」紅紙燈籠。'
    },
    {
      tier: 2,
      name: '復古霓虹三輪鐵馬車',
      badge: '人氣攤車',
      cost: 550,
      reputationMult: 1.12,
      roofColor: '#B83A28',
      bodyColor: '#4F3322',
      desc: '加裝復古暖黃鎢絲燈串與遮雨紅白帆布棚，遠遠就能看見招牌光芒！'
    },
    {
      tier: 3,
      name: '職人檜木日式暖簾屋台',
      badge: '名物屋台',
      cost: 1450,
      reputationMult: 1.26,
      roofColor: '#3A271C',
      bodyColor: '#7E5333',
      desc: '溫潤台灣檜木打造吧台，懸掛靛藍染布暖簾與雙排大紅燈籠，質感爆棚。'
    },
    {
      tier: 4,
      name: '簡梓育發光旗艦胖卡餐車',
      badge: '排隊名店',
      cost: 3200,
      reputationMult: 1.45,
      roofColor: '#D97724',
      bodyColor: '#2B211B',
      desc: '奶油焦糖色改裝復古胖卡，車頂立著巨型發光立體雞蛋糕霓虹燈箱！'
    },
    {
      tier: 5,
      name: '台灣食神黃金傳奇殿堂號',
      badge: '世界食神',
      cost: 6800,
      reputationMult: 1.75,
      roofColor: '#C88A1E',
      bodyColor: '#1E1510',
      desc: '黑胡桃木鑲金雕花屋台，懸掛九盞祈福金燈籠與世界食神金匾額！'
    }
  ];

  const UPGRADES = [
    {
      id: 'grill_slots',
      name: '擴建鑄鐵烤模爐位',
      icon: '🔥',
      maxLevel: 3, // Lv0=4 slots, Lv1=6 slots, Lv2=8 slots, Lv3=9 slots
      costs: [380, 950, 2200],
      effectText: (lv) => `烤爐格數：${[4, 6, 8, 9][lv]} 格` + (lv < 3 ? ` → ${[4, 6, 8, 9][lv + 1]} 格` : '（已滿九宮格）'),
      desc: '增加同時烘烤的鑄鐵模數量，輕鬆應付夜市排隊人潮！'
    },
    {
      id: 'burner_speed',
      name: '高壓藍焰銅芯瓦斯爐',
      icon: '⚡',
      maxLevel: 5,
      costs: [220, 480, 880, 1500, 2600],
      effectText: (lv) => `烘烤熟度速度 +${lv * 14}%`,
      desc: '導熱均勻迅速，大幅縮短雙面烘烤等待秒數。'
    },
    {
      id: 'nonstick_coat',
      name: '職人養鍋防焦恆溫層',
      icon: '🛡️',
      maxLevel: 5,
      costs: [200, 440, 820, 1400, 2400],
      effectText: (lv) => `黃金區擴大 & 防焦緩衝 +${lv * 18}%`,
      desc: '純蜂蠟與奶油細心養鍋，黃金翻面判定更寬鬆、出爐後更不易烤焦！'
    },
    {
      id: 'mist_fan',
      name: '排隊冷氣水霧風扇＆奉茶桶',
      icon: '🌬️',
      maxLevel: 4,
      costs: [260, 580, 1150, 2100],
      effectText: (lv) => `顧客排隊耐心時間 +${lv * 15}%`,
      desc: '免費提供冰涼冬瓜茶與水霧降溫，客人排再久都笑咪咪！'
    },
    {
      id: 'neon_sign',
      name: '「簡梓育金字招牌」霓虹燈箱',
      icon: '✨',
      maxLevel: 5,
      costs: [300, 680, 1300, 2300, 3800],
      effectText: (lv) => `全品項小費與售價加成 +${lv * 10}%`,
      desc: '整條夜市最閃耀的招牌，提升品牌溢價與饕客大方打賞機率！'
    },
    {
      id: 'tray_warmer',
      name: '紅外線保溫紙袋出餐檯',
      icon: '🛍️',
      maxLevel: 2, // Lv0=3 bags, Lv1=4 bags, Lv2=5 bags
      costs: [320, 860],
      effectText: (lv) => `保溫托盤容量：${3 + lv} 袋`,
      desc: '擴充出餐紙袋暫存架並維持剛出爐的酥脆熱度！'
    }
  ];

  const STAFF = [
    {
      id: 'apprentice_yu',
      name: '熱血學徒・小宇',
      icon: '🧑‍🍳',
      cost: 650,
      upgradeCosts: [650, 1350, 2500],
      maxLevel: 3,
      role: '自動防焦守護＆翻面助手',
      desc: 'Lv1 自動搶救即將烤焦的雞蛋糕入袋；Lv2 自動協助完美翻面；Lv3 空爐時自動依排隊客人需求補漿！'
    },
    {
      id: 'packer_qing',
      name: '招牌笑容店員・小晴',
      icon: '💁‍♀️',
      cost: 580,
      upgradeCosts: [580, 1200, 2200],
      maxLevel: 3,
      role: '智慧秒遞餐＆安撫客人耐心',
      desc: 'Lv1 保溫盤有符合的雞蛋糕時自動秒遞給客人；Lv2 定期恢復排隊客人耐心；Lv3 額外獲得 +20% 親切小費！'
    },
    {
      id: 'store_cat',
      name: '招財店貓・阿圓',
      icon: '🐈',
      cost: 480,
      upgradeCosts: [480, 1050, 1950],
      maxLevel: 3,
      role: '賣萌吸客＆幸運金蛋掉落',
      desc: '趴在屋台邊呼嚕賣萌！大幅減緩所有客人耐心流失，並有機率在客人結帳時招來額外「金蛋代幣」！'
    },
    {
      id: 'delivery_fleet',
      name: '梓育快送機車外送隊',
      icon: '🛵',
      cost: 820,
      upgradeCosts: [820, 1650, 3100],
      maxLevel: 3,
      role: '全天候被動外送營收（含離線收益）',
      desc: '無論營業中、逛工坊或關閉遊戲離線休息，外送車隊每分鐘持續為「簡梓育雞蛋糕」賺進穩定金幣！'
    }
  ];

  const ACHIEVEMENTS = [
    { id: 'a_first_bake', name: '第一爐蛋香', desc: '成功烤出第 1 份簡梓育雞蛋糕', reward: 1, check: (s) => s.stats.totalBaked >= 1 },
    { id: 'a_bake_50', name: '巷口飄香職人', desc: '累計烤出 50 份雞蛋糕', reward: 2, check: (s) => s.stats.totalBaked >= 50 },
    { id: 'a_bake_200', name: '千錘百鍊鐵手', desc: '累計烤出 200 份雞蛋糕', reward: 4, check: (s) => s.stats.totalBaked >= 200 },
    { id: 'a_perfect_15', name: '黃金翻面大師', desc: '累計達成 15 次「黃金翻面 PERFECT」', reward: 2, check: (s) => s.stats.perfectFlips >= 15 },
    { id: 'a_perfect_80', name: '零失誤火候神技', desc: '累計達成 80 次「黃金翻面 PERFECT」', reward: 5, check: (s) => s.stats.perfectFlips >= 80 },
    { id: 'a_combo_10', name: '十連擊不間斷', desc: '單日營業達成 10 Combo 連擊', reward: 3, check: (s) => s.stats.bestCombo >= 10 },
    { id: 'a_combo_25', name: '夜市無雙狂熱手', desc: '單日營業達成 25 Combo 連擊', reward: 5, check: (s) => s.stats.bestCombo >= 25 },
    { id: 'a_fever_3', name: '霓虹全開狂熱夜', desc: '觸發 3 次梓育狂熱時刻 FEVER', reward: 2, check: (s) => s.stats.feversTriggered >= 3 },
    { id: 'a_coins_2k', name: '第一桶創業金', desc: '累計營業額突破 $2,000', reward: 2, check: (s) => s.stats.totalCoinsEarned >= 2000 },
    { id: 'a_coins_15k', name: '夜市萬元戶', desc: '累計營業額突破 $15,000', reward: 5, check: (s) => s.stats.totalCoinsEarned >= 15000 },
    { id: 'a_coins_50k', name: '台灣雞蛋糕大亨', desc: '累計營業額突破 $50,000', reward: 8, check: (s) => s.stats.totalCoinsEarned >= 50000 },
    { id: 'a_molds_6', name: '造型模具收藏家', desc: '解鎖 6 款不同造型鑄鐵烤模', reward: 3, check: (s) => s.unlockedMolds.length >= 6 },
    { id: 'a_molds_12', name: '全模具制霸傳奇', desc: '集齊全部 12 款造型鑄鐵烤模', reward: 10, check: (s) => s.unlockedMolds.length >= 12 },
    { id: 'a_recipes_8', name: '百味烤譜初窺', desc: '研發登錄 8 道《梓育百味烤譜》名物', reward: 3, check: (s) => s.discoveredRecipes.length >= 8 },
    { id: 'a_recipes_24', name: '百味烤譜大宗師', desc: '集齊全部 24 道《梓育百味烤譜》名物', reward: 12, check: (s) => s.discoveredRecipes.length >= 24 },
    { id: 'a_boss_1', name: '擊敗巷口鐵手王', desc: '在食神對決擊敗第一章關主「脆皮阿伯」', reward: 3, check: (s) => s.defeatedBosses.includes(1) },
    { id: 'a_boss_3', name: '征服藍帶甜點女王', desc: '在食神對決擊敗第三章關主「克蕾兒」', reward: 5, check: (s) => s.defeatedBosses.includes(3) },
    { id: 'a_boss_6', name: '世界食神巔峰加冕', desc: '擊敗最終關主「世界甜點至尊・黃金主廚」', reward: 15, check: (s) => s.defeatedBosses.includes(6) },
    { id: 'a_cat_feed', name: '喵星人認證好店', desc: '成功招待「大橘總裁」或聘請店貓阿圓', reward: 2, check: (s) => (s.staffLevels.store_cat || 0) >= 1 || s.stats.catsServed >= 1 },
    { id: 'a_minigame', name: '產地直送勤勞主廚', desc: '遊玩打蛋備料或小綿羊採買小遊戲達 3 次', reward: 2, check: (s) => s.stats.minigamesPlayed >= 3 }
  ];

  const STORY_EPISODES = [
    {
      id: 'intro',
      title: '序章：阿公的鑄鐵模與「簡梓育雞蛋糕」',
      speaker: '簡梓育',
      avatar: '🧑‍🍳',
      lines: [
        '整理老家閣樓那天，我在木箱裡翻出了阿公留下的古早梅花鑄鐵烤模，還有半本泛黃的《百味烤譜》。',
        '小時候放學，阿公總會在巷口大榕樹下烤出一顆顆金黃酥脆、邊邊連著脆皮的雞蛋糕，整條街都是幸福的蛋奶香。',
        '「好！從今天起，我要掛上『簡梓育雞蛋糕』的紅燈籠，把這份台灣最溫暖的酥脆感動傳遍全世界！」'
      ]
    },
    {
      id: 'ch2_unlock',
      title: '第二話：進軍寧夏觀光夜市！',
      speaker: '慈祥林阿嬤',
      avatar: '👵',
      lines: [
        '「梓育啊！現在連隔壁區的年輕人都跑來巷口排隊買你的雞蛋糕囉！」',
        '帶著街坊鄰居的祝福，簡梓育推著升級後的攤車正式進駐霓虹閃爍的寧夏觀光夜市——真正的爆漿內餡時代開始了！'
      ]
    },
    {
      id: 'ch4_unlock',
      title: '第四話：九份雨夜的紅燈籠茶香',
      speaker: '九份茶仙・林師傅',
      avatar: '🧓',
      lines: [
        '山城細雨綿綿，石階上的紅燈籠映著剛出爐的白煙。',
        '將靜岡抹茶與日月潭紅玉揉入麵糊，讓每一位冒雨前來的旅人捧起紙袋時，都能嚐到台灣山海的回甘溫度。'
      ]
    },
    {
      id: 'ch6_win',
      title: '終章：世界食神殿堂的金字招牌！',
      speaker: '世界甜點至尊・黃金主廚',
      avatar: '🤴',
      lines: [
        '聚光燈下，沒有華麗昂貴的擺盤，只有一只牛皮紙袋裡剛出爐、烙著「梓育」金印的皇冠雞蛋糕。',
        '一口咬下，「咔滋」脆響與溫熱爆漿征服了全場評審——『簡梓育雞蛋糕』，正式登頂世界街頭甜點傳奇！'
      ]
    }
  ];

  window.GameData = {
    BATTERS,
    FILLINGS,
    TOPPINGS,
    MOLDS,
    CHAPTERS,
    CUSTOMERS,
    SIGNATURE_RECIPES,
    STALL_TIERS,
    UPGRADES,
    STAFF,
    ACHIEVEMENTS,
    STORY_EPISODES
  };
})();
