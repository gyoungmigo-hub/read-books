document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initWritingPanels();
  initSavedBooksPanel();
  initBookCoverSearch();
  initQuizGenerator();
  initPhotoPanels();
  initNavMenu();
});

const STORAGE_KEY = 'kids-readings-writing';
const SAVED_BOOKS_LIST_KEY = 'kids-readings-saved-list';
const DEFAULT_COVER = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&h=800&fit=crop';

let editingBookIndex = null;
let selectedBookIndex = null;
let activeSelectedGenre = null;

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
  const newBookBtn = document.getElementById('newBookBtn');
  const saveMessage = document.getElementById('saveMessage');

  function updateSaveModeUI() {
    const isEditing = editingBookIndex !== null;
    saveBtn.textContent = isEditing ? '수정 저장하기' : '전체 저장하기';
    newBookBtn.hidden = !isEditing;
  }

  function resetWritingForm() {
    editingBookIndex = null;
    selectedBookIndex = null;
    updateSaveModeUI();
    updateSelectedBookBanner();
    loadData({
      title: '',
      author: '',
      genre: '',
      bookCoverUrl: DEFAULT_COVER,
      uploadedPhoto: '',
      rating: 0,
      review: '',
      profiles: [{}],
      quizzes: [],
      interviews: [{}],
    });
    setBookCover(DEFAULT_COVER, '');
    document.getElementById('coverPicker').hidden = true;
    document.getElementById('coverPickerGrid').innerHTML = '';
    document.getElementById('coverStatus').textContent = '책 제목을 입력하면 자동으로 표지와 퀴즈를 찾아줍니다.';
    document.getElementById('coverStatus').className = 'cover-status';
    document.getElementById('quizStatus').textContent = '책 제목을 입력하면 Google에서 퀴즈를 자동으로 만들어 줍니다.';
    document.getElementById('quizStatus').className = 'quiz-status';
    document.getElementById('photoUpload').value = '';
    localStorage.removeItem(STORAGE_KEY);
    renderSavedBooksList(getSavedBooksList());
  }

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
      genre: document.getElementById('bookGenre').value,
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
    document.getElementById('bookGenre').value = data.genre || '';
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

  window.loadWritingData = loadData;
  window.collectWritingData = collectData;
  window.updateSaveModeUI = updateSaveModeUI;

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      loadData(JSON.parse(saved));
    } catch {
      /* ignore invalid saved data */
    }
  }

  saveBtn.addEventListener('click', () => {
    const data = collectData();

    if (!data.title.trim()) {
      alert('책 제목을 입력한 뒤 저장해 주세요.');
      return;
    }

    const wasEditing = editingBookIndex !== null;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    const books = getSavedBooksList();
    const savedBook = {
      ...data,
      savedAt: editingBookIndex !== null ? books[editingBookIndex]?.savedAt || Date.now() : Date.now(),
    };

    if (editingBookIndex !== null) {
      books[editingBookIndex] = savedBook;
    } else {
      books.push(savedBook);
    }

    localStorage.setItem(SAVED_BOOKS_LIST_KEY, JSON.stringify(books));

    updateChallengeProgress();
    refreshGenreBookListIfActive();
    saveMessage.textContent = wasEditing ? '수정 내용이 저장되었습니다.' : '모든 내용이 저장되었습니다.';
    saveMessage.hidden = false;
    setTimeout(() => {
      saveMessage.hidden = true;
    }, 2000);

    resetWritingForm();
  });

  newBookBtn.addEventListener('click', resetWritingForm);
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
  const coverStatus = document.getElementById('coverStatus');
  const mainImageWrap = document.getElementById('mainImageWrap');
  const coverPicker = document.getElementById('coverPicker');
  const coverPickerGrid = document.getElementById('coverPickerGrid');
  let selectedCoverUrl = '';
  let debounceTimer = null;
  let searchRequestId = 0;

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
    const requestId = ++searchRequestId;

    if (!title) {
      selectedCoverUrl = '';
      setBookCover(DEFAULT_COVER, '');
      coverPicker.hidden = true;
      coverPickerGrid.innerHTML = '';
      coverStatus.textContent = '책 제목을 입력하면 자동으로 표지와 퀴즈를 찾아줍니다.';
      coverStatus.className = 'cover-status';
      mainImageWrap.classList.remove('loading');
      window.renderQuizList([]);
      document.getElementById('quizStatus').textContent = '책 제목을 입력하면 Google에서 퀴즈를 자동으로 만들어 줍니다.';
      document.getElementById('quizStatus').className = 'quiz-status';
      return;
    }

    if (title.length < 2) {
      return;
    }

    coverStatus.textContent = 'Google과 Open Library에서 표지를 검색하는 중...';
    coverStatus.className = 'cover-status loading';
    mainImageWrap.classList.add('loading');
    selectedCoverUrl = '';

    try {
      const covers = await searchBookCovers(title, author);
      if (requestId !== searchRequestId) return;

      if (covers.length > 0) {
        renderCoverPicker(covers);
        coverStatus.textContent = `${covers.length}개의 표지를 찾았습니다. 아래 그림을 클릭하면 왼쪽에 크게 보입니다.`;
        coverStatus.className = 'cover-status';
        autoGenerateQuizFromGoogle();
      } else {
        coverPicker.hidden = true;
        coverPickerGrid.innerHTML = '';
        setBookCover(DEFAULT_COVER, title);
        coverStatus.textContent = '표지를 찾지 못했습니다. 제목을 조금 바꿔 보세요.';
        coverStatus.className = 'cover-status error';
      }
    } catch (error) {
      if (requestId !== searchRequestId) return;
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
  }

  function scheduleCoverUpdate() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(updateCoverFromTitle, 800);
  }

  bookTitle.addEventListener('input', scheduleCoverUpdate);
  bookAuthor.addEventListener('input', scheduleCoverUpdate);

  const saved = getSavedWritingData();
  if (saved?.bookCoverUrl && saved.bookCoverUrl !== DEFAULT_COVER) {
    selectedCoverUrl = saved.bookCoverUrl;
    coverStatus.textContent = '저장된 표지 이미지를 불러왔습니다.';
  } else if (bookTitle.value.trim().length >= 2) {
    scheduleCoverUpdate();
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

function getSavedBooksList() {
  const saved = localStorage.getItem(SAVED_BOOKS_LIST_KEY);
  if (!saved) return [];
  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

function formatSavedDate(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
}

function renderSavedBooksList(books) {
  const panel = document.getElementById('savedBooksPanel');
  const list = document.getElementById('savedBooksList');
  const coverArea = document.getElementById('bookCoverArea');

  if (!books.length) {
    panel.hidden = true;
    coverArea.hidden = false;
    list.innerHTML = '';
    return;
  }

  coverArea.hidden = true;
  panel.hidden = false;

  list.innerHTML = books.map((book, index) => {
    const title = escapeHtml(book.title || '제목 없음');
    const genre = book.genre ? `<span class="saved-book-genre">${escapeHtml(book.genre)}</span>` : '';
    const dateLabel = formatSavedDate(book.savedAt);
    const date = dateLabel ? `<span class="saved-book-date">${escapeHtml(dateLabel)}</span>` : '';
    const activeClass = index === selectedBookIndex ? ' active' : '';

    return `
    <li class="saved-book-item${activeClass}" data-index="${index}">
      <div class="saved-book-info">
        <button type="button" class="saved-book-title-btn" data-index="${index}">
          <span class="saved-book-title-text">${title}</span>${date}${genre}
        </button>
        <p class="saved-book-author">${escapeHtml(book.author || '저자 미입력')}</p>
      </div>
      <div class="saved-book-actions">
        <button type="button" class="saved-book-edit-btn" data-index="${index}" aria-label="수정">
          <i class="fa-solid fa-pen"></i>
        </button>
        <button type="button" class="saved-book-delete-btn" data-index="${index}" aria-label="삭제">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    </li>
  `;
  }).join('');
}

function updateSelectedBookBanner() {
  const banner = document.getElementById('selectedBookBanner');
  const titleEl = document.getElementById('selectedBookBannerTitle');
  const books = getSavedBooksList();

  if (selectedBookIndex === null || !books[selectedBookIndex]) {
    banner.hidden = true;
    titleEl.textContent = '';
    return;
  }

  titleEl.textContent = books[selectedBookIndex].title || '제목 없음';
  banner.hidden = false;
}

function loadSavedBookToRight(book, index) {
  selectedBookIndex = index;
  editingBookIndex = index;

  if (window.loadWritingData) {
    window.loadWritingData(book);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(book));
  }

  if (window.updateSaveModeUI) {
    window.updateSaveModeUI();
  }

  renderSavedBooksList(getSavedBooksList());
  updateSelectedBookBanner();
  document.querySelector('.writing-panels')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function deleteSavedBook(index) {
  const books = getSavedBooksList();
  const book = books[index];
  if (!book) return;

  const label = book.title || '이 책';
  if (!confirm(`"${label}" 기록을 삭제할까요?`)) return;

  books.splice(index, 1);
  localStorage.setItem(SAVED_BOOKS_LIST_KEY, JSON.stringify(books));

  if (editingBookIndex === index) {
    editingBookIndex = null;
    selectedBookIndex = null;
    if (window.updateSaveModeUI) window.updateSaveModeUI();
    updateSelectedBookBanner();
    localStorage.removeItem(STORAGE_KEY);
  } else {
    if (editingBookIndex !== null && editingBookIndex > index) {
      editingBookIndex -= 1;
    }
    if (selectedBookIndex !== null && selectedBookIndex > index) {
      selectedBookIndex -= 1;
    }
    updateSelectedBookBanner();
  }

  renderSavedBooksList(books);
  updateChallengeProgress();
  refreshGenreBookListIfActive();
}

function initSavedBooksPanel() {
  renderSavedBooksList(getSavedBooksList());
  updateSelectedBookBanner();

  const list = document.getElementById('savedBooksList');
  list.addEventListener('click', (event) => {
    const titleBtn = event.target.closest('.saved-book-title-btn');
    const editBtn = event.target.closest('.saved-book-edit-btn');
    const deleteBtn = event.target.closest('.saved-book-delete-btn');

    if (deleteBtn) {
      deleteSavedBook(Number(deleteBtn.dataset.index));
      return;
    }

    const targetBtn = titleBtn || editBtn;
    if (!targetBtn) return;

    const index = Number(targetBtn.dataset.index);
    const books = getSavedBooksList();
    if (!books[index]) return;

    loadSavedBookToRight(books[index], index);
  });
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
  return getSavedBooksList().length;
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

function getBooksByGenre(genre) {
  return getSavedBooksList().filter((book) => book.genre === genre);
}

function renderGenreBookList(genre) {
  activeSelectedGenre = genre;
  const panel = document.getElementById('genreBooksPanel');
  const titleEl = document.getElementById('genreBooksTitle');
  const listEl = document.getElementById('genreBooksList');
  const books = getBooksByGenre(genre);

  titleEl.textContent = `${genre} · 읽은 책 ${books.length}권`;
  panel.hidden = false;

  if (!books.length) {
    listEl.innerHTML = '<li class="genre-books-empty">아직 이 장르로 저장된 책이 없습니다.</li>';
    return;
  }

  listEl.innerHTML = books.map((book, index) => {
    const date = formatSavedDate(book.savedAt);
    const metaParts = [book.author || '저자 미입력'];
    if (date) metaParts.push(date);

    return `
      <li class="genre-books-item">
        <span class="genre-books-number">${index + 1}</span>
        <div class="genre-books-info">
          <strong>${escapeHtml(book.title || '제목 없음')}</strong>
          <span>${escapeHtml(metaParts.join(' · '))}</span>
        </div>
      </li>
    `;
  }).join('');
}

function refreshGenreBookListIfActive() {
  if (activeSelectedGenre) {
    renderGenreBookList(activeSelectedGenre);
  }
}

function initNavMenu() {
  updateChallengeProgress();

  document.querySelectorAll('.tag-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tag-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderGenreBookList(btn.dataset.genre || btn.textContent.trim());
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
    ['기본정보', '장르', '', '', data.genre || ''].map(csvCell).join(','),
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
