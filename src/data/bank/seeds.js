// ══════════════════════════════════════════════════════════════
//  四科的「種子題庫」（離線用）。
//
//  正式上課時題目應該放 Google Sheet（見 src/systems/bank.js 開頭）。
//  這裡只是開機有東西玩 + Sheet 連不上時的備份。
//
//  格式同數學題庫一樣：
//    id — 全遊戲唯一（前綴 chi- eng- sci- hum-）
//    unit — 對應下面 units 的 key
//    lv — 難度 1/2/3
//    q — 題目　a — 4 個選項　k — 正確答案位置（0 = 第一個）　why — 解釋
// ══════════════════════════════════════════════════════════════

export const SEEDS = {
  // ── 中文科 ────────────────────────────────────────────────
  chi: {
    units: { zip: '字詞', idiom: '成語', punc: '標點', sent: '句子', read: '閱讀' },
    list: [
      { id: 'chi-01', unit: 'zip', lv: 1, q: '「美麗」的近義詞是？', a: ['漂亮', '醜陋', '緩慢', '窄小'], k: 0, why: '美麗和漂亮都是形容好看。' },
      { id: 'chi-02', unit: 'zip', lv: 1, q: '「勇敢」的反義詞是？', a: ['膽小', '堅強', '聰明', '快樂'], k: 0, why: '勇敢和膽小意思相反。' },
      { id: 'chi-03', unit: 'punc', lv: 1, q: '下面哪一句標點正確？', a: ['媽媽，我可以出去玩嗎？', '媽媽我可以出去玩嗎。', '媽媽、我可以出去玩嗎？', '媽媽我可以出去玩嗎，'], k: 0, why: '稱呼語後面用逗號，問句用問號。' },
      { id: 'chi-04', unit: 'punc', lv: 2, q: '哪一個是書名號？', a: ['《西遊記》', '（西遊記）', '「西遊記」', '【西遊記】'], k: 0, why: '書名、篇名用《》。' },
      { id: 'chi-05', unit: 'idiom', lv: 2, q: '「一日千里」形容什麼？', a: ['進步或速度很快', '路途非常遙遠', '天氣變化很大', '做事沒有計劃'], k: 0, why: '原指馬跑得快，引申為進步神速。' },
      { id: 'chi-06', unit: 'idiom', lv: 2, q: '形容「非常害怕」的成語是？', a: ['心驚膽跳', '眉開眼笑', '手舞足蹈', '面紅耳赤'], k: 0, why: '其餘三個分別形容開心、興奮、羞愧。' },
      { id: 'chi-07', unit: 'sent', lv: 1, q: '「他不但聰明，＿＿＿很努力。」橫線應填？', a: ['而且', '但是', '因為', '所以'], k: 0, why: '「不但……而且……」是遞進關係。' },
      { id: 'chi-08', unit: 'sent', lv: 1, q: '「因為下雨，＿＿＿我們取消了旅行。」橫線應填？', a: ['所以', '但是', '雖然', '而且'], k: 0, why: '「因為……所以……」是因果關係。' },
      { id: 'chi-09', unit: 'zip', lv: 1, q: '哪一個是量詞？', a: ['條', '走', '美', '快'], k: 0, why: '「一條魚」的「條」是量詞。' },
      { id: 'chi-10', unit: 'read', lv: 2, q: '「夕陽西下」的「夕」指？', a: ['傍晚', '早晨', '中午', '深夜'], k: 0, why: '夕是太陽下山的時候。' },
    ],
  },

  // ── 英文科 ────────────────────────────────────────────────
  eng: {
    units: { vocab: 'Vocabulary', grammar: 'Grammar', prep: 'Prepositions', tense: 'Tenses', read: 'Reading' },
    list: [
      { id: 'eng-01', unit: 'tense', lv: 1, q: 'She ______ to school every day.', a: ['goes', 'go', 'going', 'gone'], k: 0, why: 'She 是第三人稱單數，動詞加 s/es。' },
      { id: 'eng-02', unit: 'vocab', lv: 1, q: 'I have two ______.', a: ['books', 'book', 'bookes', 'a book'], k: 0, why: 'two 後面用複數。' },
      { id: 'eng-03', unit: 'prep', lv: 1, q: 'Which word is a preposition（介詞）?', a: ['under', 'run', 'happy', 'quickly'], k: 0, why: 'under 表示位置關係。' },
      { id: 'eng-04', unit: 'grammar', lv: 2, q: 'He is taller ______ me.', a: ['than', 'then', 'that', 'as'], k: 0, why: '比較級後面用 than。' },
      { id: 'eng-05', unit: 'tense', lv: 2, q: 'The past tense of "buy" is ______.', a: ['bought', 'buyed', 'buys', 'buying'], k: 0, why: 'buy 是不規則動詞。' },
      { id: 'eng-06', unit: 'grammar', lv: 2, q: 'There ______ some milk in the fridge.', a: ['is', 'are', 'am', 'be'], k: 0, why: 'milk 不可數，用 is。' },
      { id: 'eng-07', unit: 'grammar', lv: 1, q: 'Which sentence is correct?', a: ["I don't like apples.", 'I not like apples.', "I doesn't like apples.", 'I no like apples.'], k: 0, why: '否定句用 don\'t + 動詞原形。' },
      { id: 'eng-08', unit: 'tense', lv: 3, q: 'We ______ TV when the phone rang.', a: ['were watching', 'watch', 'watches', 'are watching'], k: 0, why: '過去進行式搭配過去式事件。' },
      { id: 'eng-09', unit: 'vocab', lv: 2, q: 'The plural of "child" is ______.', a: ['children', 'childs', 'childes', 'childrens'], k: 0, why: 'children 本身就是複數。' },
      { id: 'eng-10', unit: 'vocab', lv: 2, q: 'How ______ money do you have?', a: ['much', 'many', 'more', 'long'], k: 0, why: 'money 不可數，用 how much。' },
    ],
  },

  // ── 科學科 ────────────────────────────────────────────────
  sci: {
    units: { life: '生物', matter: '物質', energy: '能量', earth: '地球與太空', health: '健康' },
    list: [
      { id: 'sci-01', unit: 'life', lv: 1, q: '植物用哪一部分吸收水分？', a: ['根', '葉', '花', '果實'], k: 0, why: '根從泥土吸水，再由莖運到全身。' },
      { id: 'sci-02', unit: 'matter', lv: 1, q: '水在 100°C 時會怎樣？', a: ['沸騰變成水蒸氣', '凝固成冰', '變成石頭', '完全消失'], k: 0, why: '100°C 是水在一大氣壓下的沸點。' },
      { id: 'sci-03', unit: 'energy', lv: 2, q: '下面哪一項是可再生能源？', a: ['太陽能', '煤', '石油', '天然氣'], k: 0, why: '其餘三項是化石燃料，用完就沒有。' },
      { id: 'sci-04', unit: 'earth', lv: 1, q: '地球繞住什麼轉？', a: ['太陽', '月球', '火星', '自己'], k: 0, why: '地球繞太陽一年轉一圈。' },
      { id: 'sci-05', unit: 'energy', lv: 2, q: '哪一種物料是導電體？', a: ['銅', '木', '塑膠', '玻璃'], k: 0, why: '金屬是導電體，其餘是絕緣體。' },
      { id: 'sci-06', unit: 'life', lv: 2, q: '食物鏈中，綠色植物的角色是？', a: ['生產者', '消費者', '分解者', '捕食者'], k: 0, why: '植物用光合作用自己製造食物。' },
      { id: 'sci-07', unit: 'health', lv: 1, q: '人體哪個器官負責泵血？', a: ['心臟', '肺', '胃', '肝'], k: 0, why: '心臟把血液送到全身。' },
      { id: 'sci-08', unit: 'matter', lv: 2, q: '水的三態是？', a: ['固態、液態、氣態', '熱、冷、溫', '冰、雪、雨', '大、中、小'], k: 0, why: '冰是固態，水是液態，水蒸氣是氣態。' },
      { id: 'sci-09', unit: 'earth', lv: 2, q: '一天有幾小時？', a: ['24 小時', '12 小時', '60 小時', '365 小時'], k: 0, why: '地球自轉一圈約 24 小時。' },
      { id: 'sci-10', unit: 'earth', lv: 2, q: '彩虹一般有幾種顏色？', a: ['七種', '五種', '三種', '十種'], k: 0, why: '紅橙黃綠藍靛紫。' },
    ],
  },

  // ── 人文科 ────────────────────────────────────────────────
  hum: {
    units: { hk: '香港地理', map: '地圖技能', history: '歷史', civic: '公民與社會', china: '國家與世界' },
    list: [
      { id: 'hum-01', unit: 'hk', lv: 1, q: '香港位於中國的哪一方？', a: ['南方', '北方', '東方', '西方'], k: 0, why: '香港在廣東省南面，珠江口東側。' },
      { id: 'hum-02', unit: 'hk', lv: 2, q: '香港最高的山是？', a: ['大帽山', '太平山', '鳳凰山', '獅子山'], k: 0, why: '大帽山高 957 米。' },
      { id: 'hum-03', unit: 'hk', lv: 1, q: '香港現時共有多少個行政區？', a: ['18 區', '17 區', '19 區', '16 區'], k: 0, why: '香港分為 18 區。' },
      { id: 'hum-04', unit: 'hk', lv: 1, q: '維多利亞港分隔香港島和哪裡？', a: ['九龍', '新界', '大嶼山', '深圳'], k: 0, why: '維港北面是九龍半島。' },
      { id: 'hum-05', unit: 'history', lv: 1, q: '香港回歸祖國是哪一年？', a: ['1997 年', '1999 年', '1984 年', '2000 年'], k: 0, why: '1997 年 7 月 1 日。' },
      { id: 'hum-06', unit: 'map', lv: 1, q: '地圖上「北」通常在哪個方向？', a: ['上方', '下方', '左方', '右方'], k: 0, why: '一般地圖是「上北下南」。' },
      { id: 'hum-07', unit: 'civic', lv: 2, q: '香港的法定語文是？', a: ['中文和英文', '只有英文', '只有中文', '中文和普通話'], k: 0, why: '《基本法》規定中、英文均為法定語文。' },
      { id: 'hum-08', unit: 'china', lv: 1, q: '中國的首都是？', a: ['北京', '上海', '廣州', '南京'], k: 0, why: '北京是中華人民共和國首都。' },
      { id: 'hum-09', unit: 'hk', lv: 2, q: '香港主要的食水來源是？', a: ['東江水', '海水化淡', '地下水', '雨水收集'], k: 0, why: '大部分食水由廣東東江輸入。' },
      { id: 'hum-10', unit: 'china', lv: 2, q: '下面哪一項是世界文化遺產？', a: ['萬里長城', '香港迪士尼樂園', '維多利亞港', '太平山頂'], k: 0, why: '萬里長城 1987 年列入世界遺產。' },
    ],
  },
};
