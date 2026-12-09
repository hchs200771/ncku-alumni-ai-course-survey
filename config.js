// Google 表單設定：執行 apps-script/create-form.gs 後，把執行紀錄的 CONFIG 貼到這裡。
// formActionUrl 為空時，頁面會進入「預覽模式」，送出只在 console 印出資料、不會真的寫入。
window.SURVEY_CONFIG = {
  formActionUrl: '',
  entries: {
    name: '',
    dept: '',
    experience: '',
    overall: '',
    difficulty: '',
    clarity: '',
    built: '',
    confidence: '',
    best: '',
    improve: '',
    nps: '',
    testimonial: '',
    consent: '',
  },
};
