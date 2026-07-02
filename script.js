document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initWritingPanels();
  initBookCoverSearch();
  initQuizGenerator();
  initPhotoPanels();
  initNavMenu();
  initCarousel();
  initWishlist();
  initVideoPlayer();
});

const STORAGE_KEY = 'kids-readings-writing';
const DEFAULT_COVER = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&h=800&fit=crop';

/* Mobile Menu */
function initMobileMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const headerNav = document.getElementById('headerNav');
  const navOverlay = document.getElementById('navOverlay');
  const navLinks = headerNav.querySelectorAll('a');

  function openMenu() {
    menuToggle.classList.add('active');
    headerNav.classList.add('open');
    navOverlay.classList.add('visible');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('menu-open');
  }

  function closeMenu() {
    menuToggle.classList.remove('active');
    headerNav.classList.remove('open');
    navOverlay.classList.remove('visible');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
  }

  menuToggle.addEventListener('click', () => {
    if (headerNav.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  navOverlay.addEventListener('click', closeMenu);

  navLinks.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      closeMenu();
    }
  });
}

/* Writing Panels */
function initWritingPanels() {
  let currentRating = 0;

  const starBtns = document.querySelectorAll('.star-btn');
  const ratingText = document.getElementById('ratingText');
  const saveBtn = document.getElementById('saveAll');
  const saveMessage = document.getElementById('saveMessage');

  function setRating(value) {
    currentRating = value;
    starBtns.forEach((btn) => {
      const starValue = parseInt(btn.dataset.value, 10);
      const icon = btn.querySelector('i');
      if (starValue <= value) {
        btn.classList.add('active');
        icon.classList.remove('fa-regular');
        icon.classList.add('fa-solid');
      } else {
        btn.classList.remove('active');
        icon.classList.remove('fa-solid');
        icon.classList.add('fa-regular');
      }
    });
    ratingText.textContent = value ? `${value}점 / 5점` : '별점을 선택해 주세요';
  }

  starBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setRating(parseInt(btn.dataset.value, 10));
    });
  });

  function createRemoveBtn() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-remove-item';
    btn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    btn.setAttribute('aria-label', '삭제');
    btn.addEventListener('click', () => btn.closest('.dynamic-item').remove());
    return btn;
  }

  function addProfileItem(name = '', desc = '', showRemove = true) {
    const item = document.createElement('div');
    item.className = 'dynamic-item profile-item';
    item.innerHTML = `
      <div class="form-group">
        <label>등장인물 이름</label>
        <input type="text" class="profile-name" placeholder="예: 고양이 모자" value="${escapeHtml(name)}">
      </div>
      <div class="form-group">
        <label>프로필</label>
        <textarea class="profile-desc" rows="3" placeholder="성격, 외모, 역할, 특징 등을 적어 보세요.">${escapeHtml(desc)}</textarea>
      </div>
    `;
    if (showRemove) {
      item.appendChild(createRemoveBtn());
    }
    document.getElementById('characterProfiles').appendChild(item);
  }

  function renderQuizList(quizzes) {
    const container = document.getElementById('quizItems');
    container.innerHTML = '';

    if (!quizzes.length) return;

    quizzes.forEach((quiz, index) => {
      const item = document.createElement('div');
      item.className = 'dynamic-item quiz-item';
      item.innerHTML = `
        <p class="quiz-number">문제 ${index + 1}</p>
        <div class="form-group">
          <label>문제</label>
          <input type="text" class="quiz-question" readonly value="${escapeHtml(quiz.question)}">
        </div>
        <div class="form-group">
          <label>정답</label>
          <input type="text" class="quiz-answer" readonly value="${escapeHtml(quiz.answer)}">
        </div>
      `;
      container.appendChild(item);
    });
  }

  window.renderQuizList = renderQuizList;

  function addInterviewItem(character = '', question = '', answer = '', showRemove = true) {
    const item = document.createElement('div');
    item.className = 'dynamic-item interview-item';
    item.innerHTML = `
      <div class="form-group">
        <label>등장인물</label>
        <input type="text" class="interview-character" placeholder="인터뷰할 등장인물 이름" value="${escapeHtml(character)}">
      </div>
      <div class="form-group">
        <label>질문</label>
        <input type="text" class="interview-question" placeholder="예: 오늘 집에 온 이유는 무엇인가요?" value="${escapeHtml(question)}">
      </div>
      <div class="form-group">
        <label>답변</label>
        <textarea class="interview-answer" rows="3" placeholder="등장인물의 입장에서 답변을 적어 보세요.">${escapeHtml(answer)}</textarea>
      </div>
    `;
    if (showRemove) {
      item.appendChild(createRemoveBtn());
    }
    document.getElementById('interviewItems').appendChild(item);
  }

  document.getElementById('addProfile').addEventListener('click', () => addProfileItem());
  document.getElementById('addInterview').addEventListener('click', () => addInterviewItem());

  ['characterProfiles', 'interviewItems'].forEach((listId) => {
    const items = document.getElementById(listId).querySelectorAll('.dynamic-item');
    items.forEach((item, index) => {
      if (index > 0) {
        item.appendChild(createRemoveBtn());
      }
    });
  });

  function collectData() {
    return {
      title: document.getElementById('bookTitle').value,
      author: document.getElementById('bookAuthor').value,
      bookCoverUrl: document.getElementById('mainBookImage').src,
      uploadedPhoto: document.getElementById('uploadPreview').dataset.photo || '',
      rating: currentRating,
      review: document.getElementById('bookReview').value,
      profiles: [...document.querySelectorAll('.profile-item')].map((item) => ({
        name: item.querySelector('.profile-name').value,
        desc: item.querySelector('.profile-desc').value,
      })),
      quizzes: [...document.querySelectorAll('.quiz-item')].map((item) => ({
        question: item.querySelector('.quiz-question').value,
        answer: item.querySelector('.quiz-answer').value,
      })),
      interviews: [...document.querySelectorAll('.interview-item')].map((item) => ({
        character: item.querySelector('.interview-character').value,
        question: item.querySelector('.interview-question').value,
        answer: item.querySelector('.interview-answer').value,
      })),
    };
  }

  function loadData(data) {
    document.getElementById('bookTitle').value = data.title || '';
    document.getElementById('bookAuthor').value = data.author || '';
    if (data.bookCoverUrl) {
      setBookCover(data.bookCoverUrl, data.title || '');
    }
    setPhotoPreview('uploadPreview', 'removeUpload', data.uploadedPhoto || data.cameraPhoto || '');
    setRating(data.rating || 0);
    document.getElementById('bookReview').value = data.review || '';

    document.getElementById('characterProfiles').innerHTML = '';
    const profiles = data.profiles && data.profiles.length ? data.profiles : [{}];
    profiles.forEach((p, i) => {
      addProfileItem(p.name || '', p.desc || '', i > 0 || profiles.length > 1);
    });

    document.getElementById('quizItems').innerHTML = '';
    renderQuizList(data.quizzes && data.quizzes.length ? data.quizzes.filter((q) => q.question || q.answer) : []);

    document.getElementById('interviewItems').innerHTML = '';
    const interviews = data.interviews && data.interviews.length ? data.interviews : [{}];
    interviews.forEach((inv, i) => {
      addInterviewItem(inv.character || '', inv.question || '', inv.answer || '', i > 0 || interviews.length > 1);
    });
  }

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      loadData(JSON.parse(saved));
    } catch {
      /* ignore invalid saved data */
    }
  }

  saveBtn.addEventListener('click', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collectData()));
    updateChallengeProgress();
    saveMessage.hidden = false;
    setTimeout(() => {
      saveMessage.hidden = true;
    }, 2000);
  });
}

function setBookCover(url, title) {
  const mainImage = document.getElementById('mainBookImage');
  mainImage.src = url;
  mainImage.alt = title ? `${title} 표지` : '책 표지';
}

function getCoverUrl(links) {
  if (!links) return null;
  const url = links.extraLarge || links.large || links.medium || links.thumbnail || links.smallThumbnail;
  return upgradeCoverUrl(url);
}

function upgradeCoverUrl(url) {
  return url
    .replace('http:', 'https:')
    .replace('&edge=curl', '')
    .replace('zoom=1', 'zoom=2');
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

async function searchGoogleBookCovers(title, author) {
  const results = [];
  const seenUrls = new Set();

  function addItems(items) {
    items.forEach((item) => {
      const url = getCoverUrl(item.volumeInfo?.imageLinks);
      if (!url || seenUrls.has(url)) return;

      seenUrls.add(url);
      results.push({
        url,
        title: item.volumeInfo?.title || title,
        author: item.volumeInfo?.authors?.[0] || '',
      });
    });
  }

  const queries = [
    author ? `${title} ${author}` : title,
    title,
  ];

  for (const query of queries) {
    if (results.length >= 12) break;
    try {
      const data = await fetchJson(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=12`
      );
      addItems(data.items || []);
    } catch {
      /* try next query */
    }
  }

  return results;
}

async function searchOpenLibraryCovers(title, author) {
  const results = [];
  const seenUrls = new Set();
  let url = `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&limit=12&fields=title,author_name,cover_i,isbn`;

  if (author) {
    url += `&author=${encodeURIComponent(author)}`;
  }

  const data = await fetchJson(url);

  (data.docs || []).forEach((doc) => {
    let coverUrl = null;

    if (doc.cover_i) {
      coverUrl = `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`;
    } else if (doc.isbn?.[0]) {
      coverUrl = `https://covers.openlibrary.org/b/isbn/${doc.isbn[0]}-L.jpg`;
    }

    if (!coverUrl || seenUrls.has(coverUrl)) return;

    seenUrls.add(coverUrl);
    results.push({
      url: coverUrl,
      title: doc.title || title,
      author: doc.author_name?.[0] || '',
    });
  });

  return results;
}

async function searchBookCovers(title, author) {
  const merged = [];
  const seenUrls = new Set();

  function merge(list) {
    list.forEach((item) => {
      if (seenUrls.has(item.url)) return;
      seenUrls.add(item.url);
      merged.push(item);
    });
  }

  const results = await Promise.allSettled([
    searchGoogleBookCovers(title, author),
    searchOpenLibraryCovers(title, author),
  ]);

  results.forEach((result) => {
    if (result.status === 'fulfilled') {
      merge(result.value);
    }
  });

  return merged.slice(0, 12);
}

function initBookCoverSearch() {
  const bookTitle = document.getElementById('bookTitle');
  const bookAuthor = document.getElementById('bookAuthor');
  const searchCoverBtn = document.getElementById('searchCoverBtn');
  const coverStatus = document.getElementById('coverStatus');
  const mainImageWrap = document.getElementById('mainImageWrap');
  const coverPicker = document.getElementById('coverPicker');
  const coverPickerGrid = document.getElementById('coverPickerGrid');
  let selectedCoverUrl = '';

  if (window.location.protocol === 'file:') {
    coverStatus.textContent = 'HTML 파일을 직접 열면 검색이 안 될 수 있습니다. Live Server로 실행해 주세요.';
    coverStatus.className = 'cover-status error';
  }

  function selectCover(url, title) {
    selectedCoverUrl = url;
    setBookCover(url, title);
    coverStatus.textContent = '표지가 선택되었습니다.';
    coverStatus.className = 'cover-status';

    coverPickerGrid.querySelectorAll('.cover-option').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.url === url);
    });
  }

  function renderCoverPicker(covers) {
    coverPickerGrid.innerHTML = '';

    if (covers.length === 0) {
      coverPicker.hidden = true;
      return;
    }

    coverPicker.hidden = false;

    covers.forEach((cover) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cover-option';
      btn.dataset.url = cover.url;
      btn.title = cover.author ? `${cover.title} - ${cover.author}` : cover.title;
      btn.innerHTML = `<img src="${cover.url}" alt="${escapeHtml(cover.title)}">`;

      btn.addEventListener('click', () => {
        selectCover(cover.url, bookTitle.value.trim() || cover.title);
      });

      if (cover.url === selectedCoverUrl) {
        btn.classList.add('active');
      }

      coverPickerGrid.appendChild(btn);
    });
  }

  async function updateCoverFromTitle() {
    const title = bookTitle.value.trim();
    const author = bookAuthor.value.trim();

    if (!title) {
      selectedCoverUrl = '';
      setBookCover(DEFAULT_COVER, '');
      coverPicker.hidden = true;
      coverPickerGrid.innerHTML = '';
      coverStatus.textContent = '책 제목을 입력하고 Enter 또는 검색 버튼을 누르세요.';
      coverStatus.className = 'cover-status';
      mainImageWrap.classList.remove('loading');
      return;
    }

    coverStatus.textContent = 'Google과 Open Library에서 표지를 검색하는 중...';
    coverStatus.className = 'cover-status loading';
    mainImageWrap.classList.add('loading');
    searchCoverBtn.disabled = true;
    selectedCoverUrl = '';

    try {
      const covers = await searchBookCovers(title, author);

      if (covers.length > 0) {
        renderCoverPicker(covers);
        coverStatus.textContent = `${covers.length}개의 표지를 찾았습니다. 아래 그림을 클릭하면 왼쪽에 크게 보입니다.`;
        coverStatus.className = 'cover-status';
        autoGenerateQuizFromGoogle();
      } else {
        coverPicker.hidden = true;
        coverPickerGrid.innerHTML = '';
        setBookCover(DEFAULT_COVER, title);
        coverStatus.textContent = '표지를 찾지 못했습니다. 제목을 바꿔서 다시 검색해 보세요.';
        coverStatus.className = 'cover-status error';
      }
    } catch (error) {
      coverPicker.hidden = true;
      coverPickerGrid.innerHTML = '';
      if (window.location.protocol === 'file:') {
        coverStatus.textContent = '검색에 실패했습니다. VS Code Live Server로 페이지를 실행해 주세요.';
      } else {
        coverStatus.textContent = '검색에 실패했습니다. 인터넷 연결을 확인해 주세요.';
      }
      coverStatus.className = 'cover-status error';
    }

    mainImageWrap.classList.remove('loading');
    searchCoverBtn.disabled = false;
  }

  searchCoverBtn.addEventListener('click', updateCoverFromTitle);

  bookTitle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      updateCoverFromTitle();
    }
  });

  bookAuthor.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      updateCoverFromTitle();
    }
  });

  const saved = getSavedWritingData();
  if (saved?.bookCoverUrl && saved.bookCoverUrl !== DEFAULT_COVER) {
    selectedCoverUrl = saved.bookCoverUrl;
    coverStatus.textContent = '저장된 표지 이미지를 불러왔습니다.';
  }
}

async function fetchGoogleBookDetails(title, author) {
  const queries = [
    author ? `${title} ${author}` : title,
    title,
  ];

  for (const query of queries) {
    try {
      const data = await fetchJson(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=1`
      );
      if (data.items?.[0]) return data.items[0];
    } catch {
      /* try next query */
    }
  }

  return null;
}

function stripHtml(text) {
  return text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function generateQuizzesFromBook(book) {
  const info = book.volumeInfo || {};
  const quizzes = [];
  const desc = info.description ? stripHtml(info.description) : '';

  if (info.title) {
    quizzes.push({
      question: '이 책의 제목은 무엇인가요?',
      answer: info.title,
    });
  }

  if (info.authors?.length) {
    quizzes.push({
      question: '이 책의 저자는 누구인가요?',
      answer: info.authors.join(', '),
    });
  }

  if (info.pageCount) {
    quizzes.push({
      question: '이 책은 약 몇 페이지로 되어 있나요?',
      answer: `${info.pageCount}페이지`,
    });
  }

  if (info.publishedDate) {
    quizzes.push({
      question: '이 책은 언제 출간되었나요?',
      answer: `${info.publishedDate.slice(0, 4)}년`,
    });
  }

  if (info.categories?.length) {
    quizzes.push({
      question: '이 책의 장르(분류)는 무엇인가요?',
      answer: info.categories[0],
    });
  }

  if (info.publisher) {
    quizzes.push({
      question: '이 책을 출판한 출판사는 어디인가요?',
      answer: info.publisher,
    });
  }

  if (desc) {
    const firstSentence = desc.split(/[.!?]/)[0]?.trim() || desc.slice(0, 100);
    quizzes.push({
      question: '이 책은 어떤 내용인가요? (한 문장으로 설명해 보세요)',
      answer: firstSentence.length > 150 ? `${firstSentence.slice(0, 150)}...` : firstSentence,
    });
  }

  if (info.language) {
    quizzes.push({
      question: '이 책의 원어(언어)는 무엇인가요?',
      answer: info.language === 'en' ? '영어' : info.language,
    });
  }

  return quizzes.slice(0, 6);
}

async function autoGenerateQuizFromGoogle() {
  const bookTitle = document.getElementById('bookTitle');
  const bookAuthor = document.getElementById('bookAuthor');
  const quizStatus = document.getElementById('quizStatus');
  const generateQuizBtn = document.getElementById('generateQuizBtn');
  const title = bookTitle.value.trim();
  const author = bookAuthor.value.trim();

  if (!title) {
    quizStatus.textContent = '먼저 책 제목을 입력해 주세요.';
    quizStatus.className = 'quiz-status error';
    return;
  }

  quizStatus.textContent = 'Google Books에서 퀴즈를 만드는 중...';
  quizStatus.className = 'quiz-status loading';
  generateQuizBtn.disabled = true;

  try {
    const book = await fetchGoogleBookDetails(title, author);

    if (!book) {
      window.renderQuizList([]);
      quizStatus.textContent = '책 정보를 찾지 못해 퀴즈를 만들 수 없습니다.';
      quizStatus.className = 'quiz-status error';
      return;
    }

    const quizzes = generateQuizzesFromBook(book);
    window.renderQuizList(quizzes);
    quizStatus.textContent = `Google Books 정보로 퀴즈 ${quizzes.length}개를 만들었습니다.`;
    quizStatus.className = 'quiz-status';
  } catch {
    quizStatus.textContent = '퀴즈 생성에 실패했습니다. Live Server로 실행했는지 확인해 주세요.';
    quizStatus.className = 'quiz-status error';
  } finally {
    generateQuizBtn.disabled = false;
  }
}

function initQuizGenerator() {
  document.getElementById('generateQuizBtn').addEventListener('click', autoGenerateQuizFromGoogle);
}

function setPhotoPreview(previewId, removeBtnId, dataUrl) {
  const preview = document.getElementById(previewId);
  const removeBtn = document.getElementById(removeBtnId);

  if (dataUrl) {
    preview.innerHTML = `<img src="${dataUrl}" alt="저장된 사진">`;
    preview.dataset.photo = dataUrl;
    removeBtn.hidden = false;
  } else {
    preview.innerHTML = '<p class="photo-placeholder">올린 활동이 여기에 표시됩니다.</p>';
    delete preview.dataset.photo;
    removeBtn.hidden = true;
  }
}

function initPhotoPanels() {
  const photoUpload = document.getElementById('photoUpload');
  const removeUpload = document.getElementById('removeUpload');
  const startCamera = document.getElementById('startCamera');
  const cameraVideo = document.getElementById('cameraVideo');
  const cameraCanvas = document.getElementById('cameraCanvas');

  let cameraStream = null;

  photoUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setPhotoPreview('uploadPreview', 'removeUpload', event.target.result);
    };
    reader.readAsDataURL(file);
  });

  removeUpload.addEventListener('click', () => {
    photoUpload.value = '';
    setPhotoPreview('uploadPreview', 'removeUpload', '');
  });

  function resetCameraButton() {
    startCamera.innerHTML = '<i class="fa-solid fa-camera"></i> 사진찍기';
  }

  function stopCamera() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      cameraStream = null;
    }
    cameraVideo.hidden = true;
    cameraVideo.srcObject = null;
    resetCameraButton();
  }

  function capturePhoto() {
    const width = cameraVideo.videoWidth;
    const height = cameraVideo.videoHeight;
    if (!width || !height) return;

    cameraCanvas.width = width;
    cameraCanvas.height = height;
    cameraCanvas.getContext('2d').drawImage(cameraVideo, 0, 0, width, height);
    const dataUrl = cameraCanvas.toDataURL('image/jpeg', 0.8);
    setPhotoPreview('uploadPreview', 'removeUpload', dataUrl);
    stopCamera();
  }

  startCamera.addEventListener('click', async () => {
    if (cameraStream) {
      capturePhoto();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('이 기기에서는 카메라를 사용할 수 없습니다.');
      return;
    }

    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      cameraVideo.srcObject = cameraStream;
      cameraVideo.hidden = false;
      startCamera.innerHTML = '<i class="fa-solid fa-circle"></i> 사진찍기';
    } catch {
      alert('카메라 접근이 거부되었거나 사용할 수 없습니다.');
    }
  });

  window.addEventListener('beforeunload', stopCamera);
}

function getSavedWritingData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

function getReadBookCount() {
  const data = getSavedWritingData();
  return data && data.title && data.title.trim() ? 1 : 0;
}

function updateChallengeProgress() {
  const count = getReadBookCount();
  const challenges = [
    { countId: 'count100', progressId: 'progress100', goal: 100 },
    { countId: 'count200', progressId: 'progress200', goal: 200 },
    { countId: 'count300', progressId: 'progress300', goal: 300 },
  ];

  challenges.forEach(({ countId, progressId, goal }) => {
    const countEl = document.getElementById(countId);
    const progressEl = document.getElementById(progressId);
    if (countEl) countEl.textContent = count;
    if (progressEl) {
      progressEl.style.width = `${Math.min((count / goal) * 100, 100)}%`;
    }
  });
}

function initNavMenu() {
  updateChallengeProgress();

  document.querySelectorAll('.tag-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tag-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.getElementById('downloadExcel').addEventListener('click', (e) => {
    e.preventDefault();
    downloadExcelFile();
  });
}

function csvCell(value) {
  const text = String(value ?? '').replace(/"/g, '""');
  return `"${text}"`;
}

function downloadExcelFile() {
  const data = getSavedWritingData();

  if (!data) {
    alert('저장된 내용이 없습니다. 먼저 내용을 작성하고 전체 저장하기를 눌러 주세요.');
    return;
  }

  const rows = [
    ['구분', '항목1', '항목2', '항목3', '내용'].map(csvCell).join(','),
    ['기본정보', '책 제목', '', '', data.title || ''].map(csvCell).join(','),
    ['기본정보', '저자', '', '', data.author || ''].map(csvCell).join(','),
    ['기본정보', '별점', '', '', data.rating ? `${data.rating}점` : ''].map(csvCell).join(','),
    ['기본정보', '리뷰', '', '', data.review || ''].map(csvCell).join(','),
  ];

  (data.profiles || []).forEach((profile, i) => {
    if (profile.name || profile.desc) {
      rows.push(['등장인물', `프로필 ${i + 1}`, profile.name || '', '', profile.desc || ''].map(csvCell).join(','));
    }
  });

  (data.quizzes || []).forEach((quiz, i) => {
    if (quiz.question || quiz.answer) {
      rows.push(['퀴즈', `문제 ${i + 1}`, quiz.question || '', quiz.answer || '', ''].map(csvCell).join(','));
    }
  });

  (data.interviews || []).forEach((interview, i) => {
    if (interview.character || interview.question || interview.answer) {
      rows.push(['인터뷰', `인터뷰 ${i + 1}`, interview.character || '', interview.question || '', interview.answer || ''].map(csvCell).join(','));
    }
  });

  const csv = '\uFEFF' + rows.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const fileName = (data.title || '독서기록').replace(/[\\/:*?"<>|]/g, '') || '독서기록';

  link.href = URL.createObjectURL(blob);
  link.download = `${fileName}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* Carousel */
function initCarousel() {
  const carousel = document.getElementById('similarCarousel');
  const nextBtn = document.getElementById('carouselNext');
  const prevBtn = document.getElementById('carouselPrev');

  function getScrollAmount() {
    const card = carousel.querySelector('.book-card');
    const gap = parseInt(getComputedStyle(carousel).gap, 10) || 24;
    return card.offsetWidth + gap;
  }

  nextBtn.addEventListener('click', () => {
    carousel.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
  });

  prevBtn.addEventListener('click', () => {
    carousel.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
  });
}

/* Wishlist Toggle */
function initWishlist() {
  const wishlistBtns = document.querySelectorAll('.wishlist-btn');

  wishlistBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      const icon = btn.querySelector('i');
      icon.classList.toggle('fa-solid');
      icon.classList.toggle('fa-regular');
    });
  });
}

/* Video Player */
function initVideoPlayer() {
  const playBtn = document.getElementById('playBtn');
  const wrapper = document.getElementById('videoWrapper');

  playBtn.addEventListener('click', () => {
    wrapper.innerHTML = `
      <iframe
        src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
        title="Book Review Video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen>
      </iframe>
    `;
  });
}
