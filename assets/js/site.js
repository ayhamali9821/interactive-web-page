function setupGallery() {
  const gallery = document.querySelector('#gallery');
  if (!gallery || typeof gallery.showModal !== 'function') return;
  const image = gallery.querySelector('img');
  const caption = gallery.querySelector('p');
  gallery.querySelector('button').addEventListener('click', () => gallery.close());
  gallery.addEventListener('click', (event) => {
    if (event.target === gallery) gallery.close();
  });
  document.querySelectorAll('[data-zoom]').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const figure = button.closest('figure');
      const original = figure.querySelector('img');
      image.src = original.src;
      image.alt = original.alt;
      caption.textContent = figure.querySelector('figcaption').textContent;
      gallery.showModal();
    });
  });
}

function setupVideos() {
  document.querySelectorAll('[data-video-id]').forEach((stage) => {
    const button = stage.querySelector('.play');
    button.hidden = false;
    button.addEventListener('click', () => {
      const player = document.createElement('iframe');
      player.src = 'https://www.youtube-nocookie.com/embed/' + stage.dataset.videoId + '?autoplay=1&rel=0';
      player.title = stage.dataset.videoTitle;
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      stage.replaceChildren(player);
      player.focus();
    });
  });
}

function setupEventNavigation() {
  const links = document.querySelectorAll('.event-nav a');
  if (!links.length) return;

  function highlightChapter() {
    links.forEach((link, index) => {
      const current = location.hash ? link.hash === location.hash : index === 0;
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  highlightChapter();
  window.addEventListener('hashchange', highlightChapter);
}

function setupQuiz() {
  const quiz = document.querySelector('[data-quiz]');
  if (!quiz) return;

  const questions = [
    {
      prompt: 'أيّ غزوة وقعت في السنة الثانية للهجرة؟',
      choices: ['أُحد', 'بدر', 'الخندق'],
      answer: 1,
      note: 'وقعت غزوة بدر في رمضان من السنة الثانية للهجرة.',
    },
    {
      prompt: 'ما الخبر الذي سبق لقاء المسلمين وقريش عند بدر؟',
      choices: ['قدوم قافلة لقريش من الشام', 'اجتماع الأحزاب حول المدينة', 'وصول قريش إلى جبل أُحد'],
      answer: 0,
      note: 'بلغ النبي ﷺ خبر القافلة العائدة من الشام، ثم غيّرت القافلة طريقها.',
    },
    {
      prompt: 'ما الذي تغيّر أثناء غزوة أُحد؟',
      choices: ['وصل المسلمون إلى بدر', 'انتهى حصار المدينة', 'غادر بعض الرماة مواقعهم'],
      answer: 2,
      note: 'غادر بعض الرماة مواقعهم عندما بدا أن قريشًا تنسحب، فتغيّر مسار الغزوة.',
    },
    {
      prompt: 'ما الاسم الآخر لغزوة الخندق؟',
      choices: ['الأحزاب', 'الحديبية', 'بدر الموعد'],
      answer: 0,
      note: 'تُسمّى غزوة الأحزاب لاجتماع قريش وقبائل أخرى على المدينة.',
    },
    {
      prompt: 'أيّ سورة تذكر الريح التي أُرسلت على الأحزاب؟',
      choices: ['الفاتحة', 'الأحزاب', 'الكوثر'],
      answer: 1,
      note: 'تذكر سورة الأحزاب الريح في الآية التاسعة.',
    },
  ];
  const numbers = new Intl.NumberFormat('ar-JO', { numberingSystem: 'arab' });
  const form = quiz.querySelector('form');
  const progress = quiz.querySelector('progress');
  const count = quiz.querySelector('#quiz-count');
  const heading = quiz.querySelector('#question');
  const options = quiz.querySelector('#options');
  const feedback = quiz.querySelector('#feedback');
  const submit = quiz.querySelector('#answer');
  const next = quiz.querySelector('#next');
  const result = quiz.querySelector('#quiz-result');
  let index = 0;
  let score = 0;
  let answered = false;

  function renderQuestion() {
    const question = questions[index];
    progress.value = index + 1;
    count.textContent = `السؤال ${numbers.format(index + 1)} من ${numbers.format(questions.length)}`;
    heading.textContent = question.prompt;
    options.replaceChildren(...question.choices.map((choice, choiceIndex) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'choice';
      input.value = choiceIndex;
      input.required = true;
      label.append(input, document.createTextNode(choice));
      return label;
    }));
    answered = false;
    feedback.hidden = true;
    submit.hidden = false;
    next.hidden = true;
    next.firstChild.nodeValue = index === questions.length - 1 ? 'شاهد نتيجتك' : 'السؤال التالي';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (answered) return;
    const selected = Number(new FormData(form).get('choice'));
    const question = questions[index];
    const correct = selected === question.answer;
    answered = true;
    if (correct) score++;
    Array.from(options.children).forEach((label, choiceIndex) => {
      label.querySelector('input').disabled = true;
      if (choiceIndex === question.answer) label.classList.add('correct');
      else if (choiceIndex === selected) label.classList.add('incorrect');
    });
    feedback.hidden = false;
    feedback.textContent = `${correct ? 'إجابة صحيحة.' : 'إجابة غير صحيحة.'} ${question.note}`;
    submit.hidden = true;
    next.hidden = false;
    next.focus();
  });

  next.addEventListener('click', () => {
    index++;
    if (index < questions.length) {
      renderQuestion();
      heading.focus();
      return;
    }
    count.textContent = 'اكتمل الاختبار';
    form.hidden = true;
    result.hidden = false;
    result.querySelector('#score').textContent = `أجبت إجابة صحيحة عن ${numbers.format(score)} من ${numbers.format(questions.length)} أسئلة.`;
    result.querySelector('h3').focus();
  });

  quiz.querySelector('#restart').addEventListener('click', () => {
    index = 0;
    score = 0;
    result.hidden = true;
    form.hidden = false;
    renderQuestion();
    heading.focus();
  });

  progress.max = questions.length;
  renderQuestion();
  quiz.hidden = false;
}

setupGallery();
setupVideos();
setupEventNavigation();
setupQuiz();
