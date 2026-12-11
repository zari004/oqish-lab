const lessons = [
  ['Faol eslash', 'Bir mavzuni o‘qib bo‘lgach, manbani yoping va asosiy fikrlarni yoddan yozing. So‘ng yozganingizni manba bilan solishtiring.'],
  ['Oraliqli takrorlash', 'O‘rgangan mavzuga ertasi kuni qayting. Keyin bir necha kundan so‘ng yana eslab ko‘ring. Qiyin joylarga ertaroq qayting.'],
  ['Diqqatni jamlash', 'O‘qishni boshlashdan oldin bitta aniq vazifa tanlang. Bildirishnomalarni o‘chiring va keraksiz oynalarni yoping.']
];
const questions = [
  ['Faol eslashga qaysi amal misol bo‘ladi?', ['Matnni yoddan tushuntirish', 'Sarlavhani bezash', 'Matnni ko‘chirib yozish'], 0, 'Faol eslashda javobni manbaga qaramasdan xotiradan chiqarasiz.'],
  ['Oraliqli takrorlashda qachon mashq qilasiz?', ['Faqat imtihondan oldin', 'Bir necha alohida kunda', 'Hamma takrorni bir o‘tirishda'], 1, 'Takrorlashni vaqt bo‘yicha taqsimlaysiz.'],
  ['Diqqatni jamlash uchun nimadan boshlaysiz?', ['Ko‘proq oynalarni ochishdan', 'Bildirishnomalarni yoqishdan', 'Bitta aniq vazifani belgilashdan'], 2, 'Aniq vazifa o‘qish vaqtida nimaga e’tibor qaratishni belgilaydi.']
];
const storageKey = 'oqish-lab-darslar';
let completed = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (Array.isArray(saved)) completed = new Set(saved.filter(index => Number.isInteger(index) && index >= 0 && index < lessons.length));
} catch {}

function updateProgress() {
  document.querySelector('#progress').value = completed.size;
  document.querySelector('#progress-text').textContent = `${completed.size} / ${lessons.length} dars`;
}

for (const [index, [title, content]] of lessons.entries()) {
  const article = document.createElement('article');
  article.innerHTML = `<h3>${title}</h3><p>${content}</p><button class="secondary" type="button"></button>`;
  const button = article.querySelector('button');
  function updateButton() {
    const done = completed.has(index);
    button.textContent = done ? '✓ Bajarildi' : 'Bajarildi deb belgilash';
    button.setAttribute('aria-pressed', String(done));
  }
  button.addEventListener('click', () => {
    if (completed.has(index)) completed.delete(index);
    else completed.add(index);
    try { localStorage.setItem(storageKey, JSON.stringify([...completed])); } catch {}
    updateButton();
    updateProgress();
  });
  updateButton();
  document.querySelector('#lessons').append(article);
}
updateProgress();

const words = document.querySelector('#words');
const toggle = document.querySelector('#toggle');
toggle.addEventListener('click', () => {
  words.hidden = !words.hidden;
  toggle.textContent = words.hidden ? 'So‘zlarni ko‘rsatish' : 'So‘zlarni yashirish';
  toggle.setAttribute('aria-expanded', String(!words.hidden));
});

document.querySelector('#recall').addEventListener('submit', event => {
  event.preventDefault();
  const answer = document.querySelector('#answer').value.toLowerCase().replace(/[ʻʼ‘’`]/g, "'");
  const entered = new Set(answer.split(/[\s,]+/));
  const count = ['olma', "ko'prik", 'bulut'].filter(word => entered.has(word)).length;
  document.querySelector('#recall-result').textContent = `${count} / 3 so‘z topildi.`;
});

for (const [index, [prompt, options]] of questions.entries()) {
  const field = document.createElement('fieldset');
  field.innerHTML = `<legend>${index + 1}. ${prompt}</legend>` +
    options.map((option, choice) => `<label><input type="radio" name="q${index}" value="${choice}" required> ${option}</label>`).join('') +
    '<p class="feedback" hidden></p>';
  document.querySelector('#questions').append(field);
}

const quiz = document.querySelector('#quiz');
const feedback = quiz.querySelectorAll('.feedback');
const result = document.querySelector('#quiz-result');
quiz.addEventListener('submit', event => {
  event.preventDefault();
  const answers = new FormData(quiz);
  let correct = 0;
  questions.forEach(([, , expected, explanation], index) => {
    const right = answers.get(`q${index}`) === String(expected);
    correct += Number(right);
    feedback[index].textContent = `${right ? 'To‘g‘ri.' : 'Xato.'} ${explanation}`;
    feedback[index].hidden = false;
  });
  result.textContent = `Natija: ${correct} / ${questions.length}.`;
});
quiz.addEventListener('reset', () => {
  for (const item of feedback) item.hidden = true;
  result.textContent = '';
});
