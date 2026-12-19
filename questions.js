// 題目定義。key 與順序必須和 apps-script/create-form.gs 的 QUESTIONS 一致，
// 選項文字也要一字不差，否則 Google 表單會拒收該題答案。
// other：對應 Google 表單內建的「其他」選項，選了會出現填寫欄。
window.SURVEY_QUESTIONS = [
  { section: '關於你' },
  { key: 'name', type: 'text', title: '姓名', required: true, placeholder: '王小明' },
  { key: 'dept', type: 'text', title: '系級', help: '例如：資工 108 級、電機系 95 級', required: true, placeholder: '資工 108 級' },
  {
    key: 'experience', type: 'choice', title: '上課前，你使用 AI 的程度', required: true,
    options: ['幾乎沒用過', '偶爾用聊天模式問問題', '經常用聊天模式', '用過 Claude Code 或其他 AI Agent'],
  },

  { section: '課程回饋' },
  { key: 'overall', type: 'scale', title: '整體滿意度', low: '非常不滿意', high: '非常滿意', required: true },
  {
    key: 'difficulty', type: 'choice', title: '課程內容難度', required: true,
    options: ['太簡單', '有點簡單', '剛剛好', '有點難', '太難'],
  },
  { key: 'clarity', type: 'scale', title: '講師講解的清楚程度', low: '很不清楚', high: '非常清楚', required: true },
  {
    key: 'built', type: 'choice', title: '三個 AI 助理（情報分析師、工作助理、網站設計師），你在課堂上做出幾個？', required: true,
    options: ['三個都做出來', '兩個', '一個', '還沒做出來'],
  },
  {
    key: 'confidence', type: 'scale', title: '上完課後，你對「回家用 Claude Code 解決一件自己的工作痛點」的信心',
    low: '完全沒信心', high: '非常有信心', required: true,
  },
  { key: 'best', type: 'paragraph', title: '這堂課你最有收穫的部分是？', required: false },
  { key: 'improve', type: 'paragraph', title: '有哪些地方可以改進？或下次想學什麼主題？', required: false },
  {
    key: 'topic', type: 'choice', title: '進階課程你最想先學哪一個？', required: true,
    other: '其他（請寫下你想做的東西）',
    options: [
      '電商網站：前後端分離，商品、購物車、訂單、付款串起來',
      '自己的遊戲：關卡、計分、排行榜，進階到連線對戰',
      '投資工具：抓資料、算指標、畫圖表，做自己的選股工具',
      '其他（請寫下你想做的東西）',
      '目前沒興趣',
    ],
  },
  {
    key: 'intent', type: 'choice', required: true,
    title: '如果進階課是 2 週、共 11 小時（2 個週六各 5 小時直播實作＋1 小時 office hour），含回放和群組陪跑，入門課學員價 NT$9,800，你的意願是？',
    options: ['會報名，開班請通知我', '有興趣，想先看完整大綱和日期', '有興趣，但價格偏高', '有興趣，但週六時間不合', '目前沒興趣'],
  },
  { key: 'idea', type: 'text', title: '你想做的題目一句話', help: '例如：賣手工皂的商店網站／給小孩玩的數學遊戲／每天自動更新的選股清單', required: false },
  { key: 'nps', type: 'nps', title: '你有多大可能把這堂課推薦給其他學長姊或學弟妹？', required: true },

  { section: '課程心得' },
  { key: 'testimonial', type: 'paragraph', title: '課程心得（一兩句話也很好）', required: false, placeholder: '分享一下你的感想…' },
  {
    key: 'consent', type: 'checkbox', title: '心得公開同意', required: false,
    options: ['我同意講師將我的心得連同姓名、系級公開在網路上（例如課程網頁、社群貼文）'],
  },
];
