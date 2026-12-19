/**
 * 一鍵建立「成大校友 AI 實戰第一堂課・課後問卷」的 Google 表單，
 * 並在執行紀錄印出前端 config.js 需要的 formId 與 entry ID。
 *
 * 用法：
 *   1. 打開 https://script.google.com → 新專案
 *   2. 把這個檔案的內容整份貼上，執行 createSurveyForm
 *   3. 第一次執行會要求授權（建立表單），按允許
 *   4. 到「執行紀錄」複製 CONFIG 那段，貼到前端的 config.js
 *
 * 題目的 key 與順序必須和前端 config.js 的 QUESTIONS 一致。
 */

const QUESTIONS = [
  { key: 'name', type: 'text', title: '姓名', required: true },
  { key: 'dept', type: 'text', title: '系級', help: '例如：資工 108 級、電機系 95 級', required: true },
  {
    key: 'experience', type: 'choice', title: '上課前，你使用 AI 的程度', required: true,
    options: ['幾乎沒用過', '偶爾用聊天模式問問題', '經常用聊天模式', '用過 Claude Code 或其他 AI Agent'],
  },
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
  { key: 'testimonial', type: 'paragraph', title: '課程心得（一兩句話也很好）', required: false },
  {
    key: 'consent', type: 'checkbox', title: '心得公開同意', required: false,
    options: ['我同意講師將我的心得連同姓名、系級公開在網路上（例如課程網頁、社群貼文）'],
  },
];

function createSurveyForm() {
  const form = FormApp.create('成大校友 AI 實戰第一堂課・課後問卷');
  form.setDescription('謝謝學長姊來上課！花 2 分鐘留下回饋，幫助我們把下一堂課做得更好。');
  form.setCollectEmail(false);

  const items = {};
  QUESTIONS.forEach((q) => {
    let item;
    switch (q.type) {
      case 'text':
        item = form.addTextItem();
        break;
      case 'paragraph':
        item = form.addParagraphTextItem();
        break;
      case 'choice':
        item = form.addMultipleChoiceItem()
          .setChoiceValues(q.options.filter((o) => o !== q.other))
          .showOtherOption(Boolean(q.other));
        break;
      case 'checkbox':
        item = form.addCheckboxItem().setChoiceValues(q.options);
        break;
      case 'scale':
        item = form.addScaleItem().setBounds(1, 5).setLabels(q.low, q.high);
        break;
      case 'nps':
        item = form.addScaleItem().setBounds(0, 10).setLabels('完全不可能', '一定會推薦');
        break;
      default:
        throw new Error('未知題型：' + q.type);
    }
    item.setTitle(q.title).setRequired(q.required);
    if (q.help) item.setHelpText(q.help);
    items[q.key] = { item, q };
  });

  // 用「預先填入連結」反推每一題的 entry ID
  const response = form.createResponse();
  QUESTIONS.forEach((q) => {
    const { item } = items[q.key];
    // item 已經是 TextItem、ScaleItem 等具體型別，直接呼叫 createResponse
    let sample;
    switch (q.type) {
      case 'text':
      case 'paragraph': sample = 'x'; break;
      case 'choice': sample = q.options[0]; break;
      case 'checkbox': sample = [q.options[0]]; break;
      default: sample = q.type === 'nps' ? 0 : 1;
    }
    response.withItemResponse(item.createResponse(sample));
  });
  const prefilled = response.toPrefilledUrl();
  const entryIds = prefilled.match(/entry\.\d+/g);
  if (!entryIds || entryIds.length !== QUESTIONS.length) {
    throw new Error('entry ID 數量不符，請手動檢查預先填入連結：' + prefilled);
  }

  const entries = {};
  QUESTIONS.forEach((q, i) => { entries[q.key] = entryIds[i]; });

  const config = {
    formActionUrl: form.getPublishedUrl().replace(/\/viewform.*$/, '/formResponse'),
    entries,
  };

  Logger.log('表單編輯網址：' + form.getEditUrl());
  Logger.log('回覆試算表：到表單編輯頁 →「回覆」→「連結至試算表」');
  Logger.log('CONFIG（貼到 config.js）：\n' + JSON.stringify(config, null, 2));
}
