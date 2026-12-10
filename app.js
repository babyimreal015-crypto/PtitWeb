/* ==========================================================================
   PTIT CourseReg 2.0 — Interactive Prototype Logic
   ========================================================================== */

const PERIOD_TIMES = {
  1: '07:00', 2: '07:55', 3: '09:00', 4: '09:55',
  5: '11:00', 6: '12:00', 7: '13:00', 8: '13:55',
  9: '15:00', 10: '15:55', 11: '17:00', 12: '18:00'
};

const DAY_NAMES = {
  2: 'Thứ 2', 3: 'Thứ 3', 4: 'Thứ 4', 5: 'Thứ 5', 6: 'Thứ 6', 7: 'Thứ 7'
};

const PERSONAS = {
  minhanh: {
    id: 'minhanh',
    name: 'Nguyễn Minh Anh',
    studentId: 'B24DCPT018',
    shortLabel: 'Nguyễn Minh Anh (D24 CNĐPT)',
    major: 'Công nghệ Đa phương tiện (Năm 2)',
    accumulated: '54 / 135',
    summary: 'Hồ sơ: <strong>Nguyễn Minh Anh (B24DCPT018)</strong> • Ngành <strong>Công nghệ Đa phương tiện (Năm 2)</strong> — Mục tiêu: Gom lịch 3,5 ngày/tuần để đi làm thêm thiết kế, không trùng thực hành studio.',
    defaultCart: ['MUL1315', 'INT1332', 'SKD1111', 'MUL1320'],
    isCustom: false
  },
  vietnam: {
    id: 'vietnam',
    name: 'Bùi Viết Nam',
    studentId: 'B23DCCN112',
    shortLabel: 'Bùi Viết Nam (D23 CNTT)',
    major: 'Công nghệ Thông tin (Năm 3)',
    accumulated: '92 / 150',
    summary: 'Hồ sơ: <strong>Bùi Viết Nam (B23DCCN112)</strong> • Ngành <strong>Công nghệ Thông tin (Năm 3)</strong> — Mục tiêu: Học vượt chuyên ngành + học cải thiện 2 môn cơ sở ngành, đảm bảo đủ môn tiên quyết làm đồ án.',
    defaultCart: ['INT1434', 'INT1306', 'INT1332', 'SKD1111'],
    isCustom: false
  }
};

function loadCustomStudents() {
  try {
    const saved = JSON.parse(localStorage.getItem('ptit_custom_students') || '[]');
    saved.forEach(s => { PERSONAS[s.id] = s; });
  } catch (_) {}
}

function saveCustomStudents() {
  try {
    const customs = Object.values(PERSONAS).filter(p => p.isCustom);
    localStorage.setItem('ptit_custom_students', JSON.stringify(customs));
  } catch (_) {}
}

function renderPersonaList() {
  const listEl = document.getElementById('persona-list');
  if (!listEl) return;
  listEl.innerHTML = Object.values(PERSONAS).map(p => `
    <button type="button" class="persona-btn ${state.persona === p.id ? 'active' : ''}" data-persona="${p.id}">
      <span>${p.shortLabel}</span>
      ${p.isCustom ? `<span class="persona-del" data-del-persona="${p.id}" title="Xóa hồ sơ này" aria-label="Xóa ${p.name}">×</span>` : ''}
    </button>
  `).join('');

  listEl.querySelectorAll('.persona-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const delId = e.target.dataset?.delPersona;
      if (delId) {
        e.stopPropagation();
        delete PERSONAS[delId];
        saveCustomStudents();
        if (state.persona === delId) {
          state.persona = 'minhanh';
          initCartForPersona('minhanh');
        }
        renderPersonaList();
        goToStep(state.currentStep);
        showToast('Đã xóa hồ sơ sinh viên tùy chỉnh');
        return;
      }
      state.persona = btn.dataset.persona;
      initCartForPersona(state.persona);
      renderPersonaList();
      goToStep(state.currentStep);
      showToast(`Đã chuyển hồ sơ sang ${PERSONAS[state.persona].name} (${PERSONAS[state.persona].studentId})`);
    });
  });
}

const COURSES = [
  {
    code: 'GAM1310',
    name: 'Thiết kế & Phát triển Game (Unity Engine)',
    credits: 3,
    category: 'required',
    categoryLabel: 'Chuyên ngành Game',
    dept: 'Khoa Đa phương tiện',
    prereq: { met: true, text: 'Đã đạt: INT1332 - Lập trình hướng đối tượng (Điểm: B+)' },
    groups: [
      { id: 'N01', day: 2, start: 7, len: 2, room: 'Lab Game 301-A3', lecturer: 'TS. Nguyễn Quang Minh', enrolled: 48, cap: 50 },
      { id: 'N02', day: 4, start: 7, len: 2, room: 'Lab Game 302-A3', lecturer: 'ThS. Trần Hoàng Long', enrolled: 34, cap: 50 },
      { id: 'N03', day: 6, start: 3, len: 2, room: 'Lab Game 301-A3', lecturer: 'ThS. Trần Hoàng Long', enrolled: 28, cap: 50 }
    ]
  },
  {
    code: 'MUL1315',
    name: 'Thiết kế đồ họa tương tác & UI/UX',
    credits: 3,
    category: 'required',
    categoryLabel: 'Bắt buộc',
    dept: 'Khoa Đa phương tiện',
    prereq: { met: true, text: 'Đã đạt: MUL1210 - Mỹ thuật cơ bản (Điểm: A)' },
    groups: [
      { id: 'N01', day: 2, start: 1, len: 2, room: '302-A2', lecturer: 'TS. Nguyễn Thu Hà', enrolled: 58, cap: 60 },
      { id: 'N02', day: 3, start: 3, len: 2, room: '405-A2', lecturer: 'ThS. Phạm Minh Đức', enrolled: 49, cap: 60 },
      { id: 'N03', day: 4, start: 7, len: 2, room: '201-A3', lecturer: 'ThS. Lê Hải Yến', enrolled: 35, cap: 60 }
    ]
  },
  {
    code: 'INT1332',
    name: 'Lập trình hướng đối tượng (OOP)',
    credits: 3,
    category: 'required',
    categoryLabel: 'Bắt buộc',
    dept: 'Khoa Công nghệ Thông tin',
    prereq: { met: true, text: 'Đã đạt: INT1154 - Tin học cơ sở 2 (Điểm: B+)' },
    groups: [
      { id: 'N01', day: 2, start: 3, len: 2, room: '401-A2', lecturer: 'TS. Trần Tiến Công', enrolled: 68, cap: 70 },
      { id: 'N02', day: 4, start: 1, len: 2, room: '305-A2', lecturer: 'ThS. Nguyễn Mạnh Sơn', enrolled: 54, cap: 70 },
      { id: 'N03', day: 5, start: 7, len: 2, room: '502-A2', lecturer: 'ThS. Đỗ Văn Tuấn', enrolled: 41, cap: 70 }
    ]
  },
  {
    code: 'SKD1111',
    name: 'Kỹ năng đổi mới sáng tạo',
    credits: 2,
    category: 'required',
    categoryLabel: 'Bắt buộc',
    dept: 'Viện Kinh tế Bưu điện',
    prereq: null,
    groups: [
      { id: 'N01', day: 3, start: 1, len: 2, room: '204-A2', lecturer: 'ThS. Nguyễn Thị Ngọc Anh', enrolled: 63, cap: 65 },
      { id: 'N02', day: 5, start: 3, len: 2, room: '208-A2', lecturer: 'TS. Từ Thảo Hương Giang', enrolled: 48, cap: 65 },
      { id: 'N03', day: 2, start: 3, len: 2, room: '304-A2', lecturer: 'ThS. Vũ Hồng Nhung', enrolled: 44, cap: 65 }
    ]
  },
  {
    code: 'MUL1320',
    name: 'Kỹ thuật quay phim & Dựng hậu kỳ Studio',
    credits: 4,
    category: 'elective',
    categoryLabel: 'Tự chọn',
    dept: 'Khoa Đa phương tiện',
    prereq: { met: true, text: 'Đã đạt: MUL1218 - Nhiếp ảnh cơ bản (Điểm: B)' },
    groups: [
      { id: 'N01', day: 4, start: 3, len: 2, room: 'Studio B1', lecturer: 'ThS. Hoàng Quốc Việt', enrolled: 38, cap: 40 },
      { id: 'N02', day: 6, start: 1, len: 2, room: 'Studio B2', lecturer: 'ThS. Hoàng Quốc Việt', enrolled: 25, cap: 40 },
      { id: 'N03', day: 3, start: 7, len: 2, room: 'Studio B1', lecturer: 'ThS. Ngô Quang Huy', enrolled: 29, cap: 40 }
    ]
  },
  {
    code: 'INT1434',
    name: 'Lập trình Web nâng cao',
    credits: 3,
    category: 'elective',
    categoryLabel: 'Tự chọn',
    dept: 'Khoa Công nghệ Thông tin',
    prereq: { met: true, text: 'Đã đạt: INT1332 - Lập trình hướng đối tượng (Điểm: A)' },
    groups: [
      { id: 'N01', day: 3, start: 7, len: 2, room: 'Lab 404-A3', lecturer: 'TS. Nguyễn Hoàng Anh', enrolled: 59, cap: 60 },
      { id: 'N02', day: 5, start: 1, len: 2, room: 'Lab 402-A3', lecturer: 'ThS. Đặng Minh Hiếu', enrolled: 42, cap: 60 },
      { id: 'N03', day: 6, start: 3, len: 2, room: 'Lab 404-A3', lecturer: 'ThS. Đặng Minh Hiếu', enrolled: 33, cap: 60 }
    ]
  },
  {
    code: 'INT1306',
    name: 'Cấu trúc dữ liệu & Giải thuật (Cải thiện)',
    credits: 3,
    category: 'retake',
    categoryLabel: 'Học cải thiện',
    dept: 'Khoa Công nghệ Thông tin',
    prereq: { met: true, text: 'Điểm cũ: D+ (Học cải thiện để nâng GPA & đủ điều kiện đồ án)' },
    groups: [
      { id: 'N01', day: 2, start: 7, len: 2, room: '301-A2', lecturer: 'PGS.TS. Nguyễn Mạnh Hùng', enrolled: 59, cap: 60 },
      { id: 'N02', day: 4, start: 7, len: 2, room: '303-A2', lecturer: 'TS. Lê Văn Minh', enrolled: 39, cap: 60 },
      { id: 'N03', day: 6, start: 7, len: 2, room: '301-A2', lecturer: 'TS. Lê Văn Minh', enrolled: 31, cap: 60 }
    ]
  },
  {
    code: 'INT1416',
    name: 'Đảm bảo chất lượng & Kiểm thử phần mềm',
    credits: 3,
    category: 'prereq',
    categoryLabel: 'Chuyên ngành',
    dept: 'Khoa Công nghệ Thông tin',
    prereq: {
      met: false,
      text: 'Chưa đủ điều kiện: Cần hoàn thành học phần tiên quyết INT1340 - Nhập môn Công nghệ phần mềm (Điểm tối thiểu: D) trước khi đăng ký.'
    },
    groups: [
      { id: 'N01', day: 5, start: 7, len: 2, room: '501-A2', lecturer: 'TS. Đỗ Thị Bích Ngọc', enrolled: 40, cap: 60 }
    ]
  },
  {
    code: 'INT1450',
    name: 'Trí tuệ nhân tạo & Học máy ứng dụng',
    credits: 3,
    category: 'prereq',
    categoryLabel: 'Chuyên ngành',
    dept: 'Khoa Công nghệ Thông tin',
    prereq: {
      met: false,
      text: 'Chưa đủ điều kiện: Cần hoàn thành INT1306 - Cấu trúc dữ liệu & Giải thuật và BAS1226 - Xác suất thống kê (Điểm tối thiểu: D).'
    },
    groups: [
      { id: 'N01', day: 6, start: 1, len: 2, room: '601-A2', lecturer: 'TS. Phạm Văn Cường', enrolled: 52, cap: 60 }
    ]
  }
];

// Application State
const state = {
  persona: 'minhanh',
  currentStep: 1,
  filter: 'all',
  search: '',
  activePlan: 'PA1',
  hideConflictingGroups: true,
  previewBackupOnGrid: false,
  expandedDetails: {},
  cart: [], // [{ code, p1: 'N01', p2: 'N02' }]
  queueTimer: null,
  queuePos: 900,
  sessionTimer: null,
  sessionSeconds: 298,
  submitted: false
};

// ==================== INITIALIZATION ====================
function initCartForPersona(personaKey) {
  const codes = PERSONAS[personaKey].defaultCart;
  state.cart = codes.map(code => {
    const course = COURSES.find(c => c.code === code);
    return {
      code,
      p1: course.groups[0].id,
      p2: course.groups[1] ? course.groups[1].id : course.groups[0].id
    };
  });
  state.submitted = false;
}

function getCourse(code) {
  return COURSES.find(c => c.code === code);
}

function getGroup(code, groupId) {
  const c = getCourse(code);
  return c ? c.groups.find(g => g.id === groupId) : null;
}

function groupsOverlap(g1, g2) {
  if (!g1 || !g2 || g1.day !== g2.day) return false;
  const end1 = g1.start + g1.len - 1;
  const end2 = g2.start + g2.len - 1;
  return g1.start <= end2 && g2.start <= end1;
}

function findConflicts() {
  const conflicts = [];
  for (let i = 0; i < state.cart.length; i++) {
    for (let j = i + 1; j < state.cart.length; j++) {
      const a = state.cart[i];
      const b = state.cart[j];
      const ga = getGroup(a.code, a.p1);
      const gb = getGroup(b.code, b.p1);
      if (groupsOverlap(ga, gb)) {
        conflicts.push({ a: a.code, b: b.code, day: ga.day, start: ga.start });
      }
    }
  }
  return conflicts;
}

function formatSlot(g) {
  return `${DAY_NAMES[g.day]} • Tiết ${g.start}–${g.start + g.len - 1}`;
}

function totalCartCredits() {
  return state.cart.reduce((sum, item) => sum + (getCourse(item.code)?.credits || 0), 0);
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2800);
}

// ==================== STEPPER & NAVIGATION ====================
function goToStep(step) {
  state.currentStep = step;
  document.querySelectorAll('.screen').forEach((sec, idx) => {
    sec.classList.toggle('active', idx + 1 === step);
  });
  document.querySelectorAll('.step-tab').forEach(tab => {
    const tStep = Number(tab.dataset.step);
    tab.classList.toggle('active', tStep === step);
    tab.classList.toggle('completed', tStep < step);
  });

  clearInterval(state.queueTimer);
  clearInterval(state.sessionTimer);

  if (step === 1) renderScreen1();
  if (step === 2) renderScreen2();
  if (step === 3) startQueueSimulation();
  if (step === 4) renderScreen4();

  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
}

function updateHeaderCounts() {
  const count = state.cart.length;
  const tc = totalCartCredits();
  document.getElementById('header-cart-count').textContent = count;
  document.getElementById('s1-cart-credits').textContent = `${tc} TC`;
  document.getElementById('s1-selected-count').textContent = count;
  document.getElementById('s1-selected-tc').textContent = tc;
  document.getElementById('s2-cart-count').textContent = count;
  document.getElementById('s2-cart-tc').textContent = tc;
}

// ==================== SCREEN 1 RENDER ====================
function renderScreen1() {
  const p = PERSONAS[state.persona];
  document.getElementById('persona-summary').innerHTML = p.summary;
  document.getElementById('kpi-accumulated').textContent = p.accumulated;
  updateHeaderCounts();

  const listEl = document.getElementById('s1-course-list');
  const q = state.search.trim().toLowerCase();

  const filtered = COURSES.filter(c => {
    if (state.filter === 'required' && c.category !== 'required') return false;
    if (state.filter === 'elective' && c.category !== 'elective') return false;
    if (state.filter === 'retake' && c.category !== 'retake') return false;
    if (state.filter === 'prereq' && !c.prereq) return false;
    if (q && !c.code.toLowerCase().includes(q) && !c.name.toLowerCase().includes(q)) return false;
    return true;
  });

  listEl.innerHTML = filtered.map(c => {
    const inCart = state.cart.some(i => i.code === c.code);
    const locked = c.prereq && !c.prereq.met;
    const tagClass = c.category === 'required' ? 'tag-required' : c.category === 'retake' ? 'tag-retake' : 'tag-elective';

    const prereqHtml = c.prereq ? `
      <div class="prereq-wrap" data-tooltip-wrap>
        <button type="button" class="prereq-badge ${c.prereq.met ? 'met' : 'unmet'}" aria-label="Xem điều kiện môn tiên quyết của ${c.code}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            ${c.prereq.met
              ? '<path d="M20 6 9 17l-5-5"/>'
              : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'}
          </svg>
          ${c.prereq.met ? 'Đủ tiên quyết' : 'Cần tiên quyết (Chạm xem)'}
        </button>
        <div class="tooltip-popover" role="tooltip">
          <strong>${c.prereq.met ? 'Điều kiện tiên quyết đã hoàn thành' : 'Chưa đạt điều kiện môn tiên quyết'}</strong>
          ${c.prereq.text}
        </div>
      </div>
    ` : '<span class="cc-groups-info">Không yêu cầu môn tiên quyết</span>';

    let actionBtn = '';
    if (locked) {
      actionBtn = `<button type="button" class="btn btn-disabled" disabled>Chưa đủ điều kiện</button>`;
    } else if (inCart) {
      actionBtn = `
        <button type="button" class="btn btn-secondary" data-toggle-cart="${c.code}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>
          Đã trong giỏ (Bỏ chọn)
        </button>`;
    } else {
      actionBtn = `
        <button type="button" class="btn btn-primary" data-toggle-cart="${c.code}">
          + Thêm vào giỏ
        </button>`;
    }

    return `
      <article class="course-card ${inCart ? 'in-cart' : ''} ${locked ? 'locked' : ''}">
        <div>
          <div class="cc-top">
            <div>
              <div class="cc-code-row">
                <span class="cc-code">${c.code}</span>
                <span class="tag ${tagClass}">${c.categoryLabel}</span>
              </div>
              <h3 class="cc-title">${c.name}</h3>
              <div class="cc-meta">${c.dept} • ${c.groups.length} nhóm lớp đang mở</div>
            </div>
            <span class="cc-credits">${c.credits} TC</span>
          </div>
          <div style="margin-top: 10px;">${prereqHtml}</div>
        </div>
        <div class="cc-bottom">
          <span class="cc-groups-info">Sĩ số dự kiến: ${c.groups[0].enrolled}/${c.groups[0].cap}</span>
          ${actionBtn}
        </div>
      </article>
    `;
  }).join('');

  // Bind add/remove
  listEl.querySelectorAll('[data-toggle-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.toggleCart;
      const exists = state.cart.findIndex(i => i.code === code);
      if (exists >= 0) {
        state.cart.splice(exists, 1);
        showToast(`Đã xóa ${code} khỏi giỏ học phần`);
      } else {
        const c = getCourse(code);
        state.cart.push({
          code,
          p1: c.groups[0].id,
          p2: c.groups[1] ? c.groups[1].id : c.groups[0].id
        });
        showToast(`Đã thêm ${code} vào giỏ chuẩn bị`);
      }
      renderScreen1();
    });
  });

  // Bind click toggle for touch devices on tooltip
  listEl.querySelectorAll('[data-tooltip-wrap]').forEach(wrap => {
    wrap.querySelector('button').addEventListener('click', e => {
      e.stopPropagation();
      const wasOpen = wrap.classList.contains('open');
      document.querySelectorAll('[data-tooltip-wrap].open').forEach(el => el.classList.remove('open'));
      if (!wasOpen) wrap.classList.add('open');
    });
  });
}

// ==================== SCREEN 2 RENDER ====================
function renderScreen2() {
  updateHeaderCounts();
  const conflicts = findConflicts();
  const conflictCodes = new Set();
  conflicts.forEach(cf => { conflictCodes.add(cf.a); conflictCodes.add(cf.b); });

  const banner = document.getElementById('conflict-banner');
  const readyPill = document.getElementById('cart-ready-pill');
  const goto3Btn = document.getElementById('btn-goto-step-3');

  if (conflicts.length > 0) {
    banner.classList.remove('hidden');
    const c0 = conflicts[0];
    document.getElementById('conflict-banner-text').innerHTML =
      `<strong>Cảnh báo trùng lịch!</strong> Học phần <span class="mono">${c0.a}</span> và <span class="mono">${c0.b}</span> đang trùng ${DAY_NAMES[c0.day]} (Tiết ${c0.start}). Hãy đổi sang nhóm lớp khác hoặc bật bộ lọc không trùng lịch.`;
    readyPill.className = 'ready-pill has-error';
    readyPill.innerHTML = `Phát hiện ${conflicts.length} xung đột lịch học`;
    goto3Btn.disabled = false; // still allow demoing if needed, or warn
  } else {
    banner.classList.add('hidden');
    readyPill.className = 'ready-pill';
    readyPill.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>
      Giỏ hợp lệ • 0 trùng lịch • Đã có Dự phòng 2`;
  }

  // Render Left Cart List
  const cartEl = document.getElementById('s2-cart-list');
  if (state.cart.length === 0) {
    cartEl.innerHTML = '<p class="panel-sub">Giỏ học phần đang trống. Hãy quay lại Bước 1 để chọn môn học.</p>';
  } else {
    cartEl.innerHTML = state.cart.map(item => {
      const c = getCourse(item.code);
      const otherP1Groups = state.cart
        .filter(other => other.code !== item.code)
        .map(other => getGroup(other.code, other.p1));

      const p1Options = c.groups.map(g => {
        const isConflict = otherP1Groups.some(og => groupsOverlap(g, og));
        if (state.hideConflictingGroups && isConflict && g.id !== item.p1) return '';
        return `<option value="${g.id}" ${g.id === item.p1 ? 'selected' : ''}>${g.id}: ${formatSlot(g)}${isConflict ? ' [Trùng]' : ''}</option>`;
      }).join('');

      const p2Options = c.groups.map(g => {
        const isConflict = otherP1Groups.some(og => groupsOverlap(g, og));
        if (state.hideConflictingGroups && isConflict && g.id !== item.p2) return '';
        return `<option value="${g.id}" ${g.id === item.p2 ? 'selected' : ''}>${g.id}: ${formatSlot(g)}${isConflict ? ' [Trùng]' : ''}</option>`;
      }).join('');

      const g1 = getGroup(item.code, item.p1);
      const g2 = getGroup(item.code, item.p2);
      const isExpanded = !!state.expandedDetails[item.code];

      return `
        <div class="cart-item ${conflictCodes.has(item.code) ? 'has-conflict' : ''}">
          <div class="ci-head">
            <div>
              <span class="cc-code">${c.code}</span>
              <span class="ci-title">${c.name}</span>
              <span class="cc-groups-info">(${c.credits} TC)</span>
            </div>
            <button type="button" class="ci-remove" data-remove-cart="${c.code}" aria-label="Xóa ${c.code}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <div class="ci-select-grid">
            <div class="select-field">
              <label class="label-p1" for="sel-p1-${c.code}">Ưu tiên 1 (PA1)</label>
              <select id="sel-p1-${c.code}" data-sel-p1="${c.code}">${p1Options}</select>
            </div>
            <div class="select-field">
              <label class="label-p2" for="sel-p2-${c.code}">Dự phòng 2 (PA2)</label>
              <select id="sel-p2-${c.code}" data-sel-p2="${c.code}">${p2Options}</select>
            </div>
          </div>
          <button type="button" class="ci-details-toggle" data-toggle-detail="${c.code}" aria-expanded="${isExpanded}">
            ${isExpanded ? 'Thu gọn giảng viên / phòng học ▲' : 'Xem giảng viên & phòng học (Thẻ mở rộng) ▼'}
          </button>
          ${isExpanded ? `
            <div class="ci-details-box">
              <div><strong>Ưu tiên 1 (${g1.id}):</strong> ${g1.lecturer} • Phòng ${g1.room} • Sĩ số ${g1.enrolled}/${g1.cap}</div>
              <div><strong>Dự phòng 2 (${g2.id}):</strong> ${g2.lecturer} • Phòng ${g2.room} • Sĩ số ${g2.enrolled}/${g2.cap}</div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  // Bind selects & buttons
  cartEl.querySelectorAll('[data-sel-p1]').forEach(sel => {
    sel.addEventListener('change', () => {
      const item = state.cart.find(i => i.code === sel.dataset.selP1);
      if (item) item.p1 = sel.value;
      renderScreen2();
    });
  });
  cartEl.querySelectorAll('[data-sel-p2]').forEach(sel => {
    sel.addEventListener('change', () => {
      const item = state.cart.find(i => i.code === sel.dataset.selP2);
      if (item) item.p2 = sel.value;
      renderScreen2();
    });
  });
  cartEl.querySelectorAll('[data-remove-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.cart = state.cart.filter(i => i.code !== btn.dataset.removeCart);
      renderScreen2();
    });
  });
  cartEl.querySelectorAll('[data-toggle-detail]').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.toggleDetail;
      state.expandedDetails[code] = !state.expandedDetails[code];
      renderScreen2();
    });
  });

  renderTimetableGrid(conflicts);
}

function renderTimetableGrid(conflicts) {
  const tbody = document.getElementById('timetable-body');
  // Display compact 2-period blocks: 1-2, 3-4, 7-8, 9-10
  const blocks = [
    { start: 1, label: 'Tiết 1–2', time: '07:00–08:50' },
    { start: 3, label: 'Tiết 3–4', time: '09:00–10:50' },
    { start: 7, label: 'Tiết 7–8', time: '13:00–14:50' },
    { start: 9, label: 'Tiết 9–10', time: '15:00–16:50' }
  ];

  const activeDays = new Set();

  tbody.innerHTML = blocks.map(blk => {
    const cells = [2, 3, 4, 5, 6, 7].map(day => {
      const p1Matches = [];
      const p2Matches = [];

      state.cart.forEach((item, idx) => {
        const g1 = getGroup(item.code, item.p1);
        const g2 = getGroup(item.code, item.p2);
        if (g1 && g1.day === day && g1.start === blk.start) {
          p1Matches.push({ item, g: g1, colorIdx: (idx % 4) + 1 });
          activeDays.add(day);
        }
        if (state.previewBackupOnGrid && g2 && g2.day === day && g2.start === blk.start && g2.id !== g1?.id) {
          p2Matches.push({ item, g: g2 });
        }
      });

      if (p1Matches.length > 1) {
        const codes = p1Matches.map(m => m.item.code).join(' & ');
        return `<td>
          <div class="slot-block slot-conflict">
            <span class="slot-code">TRÙNG LỊCH</span>
            <span class="slot-name">${codes}</span>
            <span class="slot-group">Cần đổi nhóm lớp</span>
          </div>
        </td>`;
      }
      if (p1Matches.length === 1) {
        const m = p1Matches[0];
        const c = getCourse(m.item.code);
        return `<td>
          <div class="slot-block slot-p1 color-${m.colorIdx}">
            <span class="slot-code">${c.code} (${m.g.id})</span>
            <span class="slot-name" title="${c.name}">${c.name}</span>
            <span class="slot-group">${m.g.room}</span>
          </div>
        </td>`;
      }
      if (p2Matches.length > 0) {
        const m = p2Matches[0];
        const c = getCourse(m.item.code);
        return `<td>
          <div class="slot-block slot-p2">
            <span class="slot-code">PA2 • ${c.code}</span>
            <span class="slot-name" title="${c.name}">${c.name}</span>
            <span class="slot-group">Nhóm ${m.g.id}</span>
          </div>
        </td>`;
      }
      return '<td></td>';
    }).join('');

    return `
      <tr>
        <td class="period-cell">
          <strong>${blk.label}</strong>
          <span class="period-time">${blk.time}</span>
        </td>
        ${cells}
      </tr>
    `;
  }).join('');

  document.getElementById('timetable-stats').innerHTML =
    `Số ngày đến trường: <strong class="mono">${activeDays.size} ngày/tuần</strong> • <strong class="${conflicts.length ? 'text-danger' : 'text-success'}">${conflicts.length} xung đột</strong>`;
}

// ==================== SCREEN 3: VIRTUAL QUEUE ====================
function startQueueSimulation() {
  clearInterval(state.queueTimer);
  state.queuePos = 900;

  document.getElementById('q-cart-count').textContent = state.cart.length;
  document.getElementById('queue-cart-chips').innerHTML = state.cart.map(item => `
    <span class="qcp-chip">
      <strong class="mono">${item.code}</strong>
      <span>PA1: ${item.p1}</span>
      <span style="color:var(--ink-muted)">•</span>
      <span style="color:var(--warning)">PA2: ${item.p2}</span>
    </span>
  `).join('');

  const updateUI = () => {
    const pos = Math.max(0, state.queuePos);
    const pct = Math.min(100, Math.round(((1500 - pos) / 1500) * 100));
    const eta = Math.max(0, Math.ceil(pos / 90));

    document.getElementById('queue-pos').textContent = pos;
    document.getElementById('queue-eta').textContent = `${eta} giây`;
    document.getElementById('queue-percent').textContent = `${pct}%`;
    document.getElementById('queue-fill').style.width = `${pct}%`;
    document.getElementById('queue-progressbar').setAttribute('aria-valuenow', pct);

    if (pos === 0) {
      document.getElementById('queue-status-text').textContent = 'Đã đến lượt! Đang chuyển sang trang Xác nhận 1 chạm...';
      clearInterval(state.queueTimer);
      setTimeout(() => {
        if (state.currentStep === 3) goToStep(4);
      }, 800);
    } else {
      document.getElementById('queue-status-text').textContent = 'Đang xử lý lượt sinh viên phía trước...';
    }
  };

  updateUI();
  state.queueTimer = setInterval(() => {
    state.queuePos = Math.max(0, state.queuePos - 45);
    updateUI();
  }, 500);
}

// ==================== SCREEN 4: ONE-CLICK CONFIRM ====================
function renderScreen4() {
  const preEl = document.getElementById('s4-pre-submit');
  const resEl = document.getElementById('s4-result');

  if (!state.submitted) {
    preEl.classList.remove('hidden');
    resEl.classList.add('hidden');
    startSessionCountdown();

    const tbody = document.getElementById('s4-review-tbody');
    tbody.innerHTML = state.cart.map((item, idx) => {
      const c = getCourse(item.code);
      const g1 = getGroup(item.code, item.p1);
      const g2 = getGroup(item.code, item.p2);
      const nearFull = idx === 0;
      return `
        <tr>
          <td class="mono"><strong>${c.code}</strong></td>
          <td>${c.name}</td>
          <td class="mono">${c.credits}</td>
          <td><strong>${g1.id}</strong> (${formatSlot(g1)})</td>
          <td>${g2.id} (${formatSlot(g2)})</td>
          <td class="mono" style="color:${nearFull ? 'var(--warning)' : 'var(--success)'}; font-weight:600;">
            ${nearFull ? `${g1.cap - 1}/${g1.cap} (Sắp đầy)` : `${g1.enrolled}/${g1.cap}`}
          </td>
        </tr>
      `;
    }).join('');
  } else {
    preEl.classList.add('hidden');
    resEl.classList.remove('hidden');
    renderResults();
  }
}

function startSessionCountdown() {
  clearInterval(state.sessionTimer);
  state.sessionSeconds = 298;
  const el = document.getElementById('session-timer');
  const tick = () => {
    const m = String(Math.floor(state.sessionSeconds / 60)).padStart(2, '0');
    const s = String(state.sessionSeconds % 60).padStart(2, '0');
    el.textContent = `${m}:${s}`;
    if (state.sessionSeconds > 0) state.sessionSeconds--;
  };
  tick();
  state.sessionTimer = setInterval(tick, 1000);
}

function renderResults() {
  const simulateFull = document.getElementById('toggle-test-scenario').checked;
  const listEl = document.getElementById('s4-result-list');
  const tc = totalCartCredits();

  const p = PERSONAS[state.persona];
  const waitlistCourse = {
    code: 'INT1448',
    name: 'Phát triển Ứng dụng Di động & Tương tác',
    credits: 3
  };

  document.getElementById('result-summary-text').textContent =
    `Sinh viên ${p.name} (${p.studentId}) • Thành công ${state.cart.length}/${state.cart.length} môn chính (${tc} tín chỉ) • 0 lỗi trùng lịch • ${simulateFull ? '1 môn tự chuyển lớp dự phòng • 1 môn tự chọn vào Danh sách chờ FIFO (#3).' : 'Tất cả đều khớp Ưu tiên 1.'}`;

  const mainRows = state.cart.map((item, idx) => {
    const c = getCourse(item.code);
    const g1 = getGroup(item.code, item.p1);
    const g2 = getGroup(item.code, item.p2);
    const isFallback = simulateFull && idx === 0;
    const assigned = isFallback ? g2 : g1;

    return `
      <div class="result-row ${isFallback ? 'state-fallback' : 'state-success'}">
        <div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="cc-code">${c.code}</span>
            <strong>${c.name}</strong>
            <span class="cc-groups-info">(${c.credits} TC)</span>
          </div>
          <div class="result-row-note">
            ${isFallback
              ? `Nhóm <strong>${g1.id}</strong> đã hết chỗ ở giây thứ 10 → Hệ thống tự động kích hoạt <strong>Nhóm ${assigned.id} (Dự phòng 2)</strong>: ${formatSlot(assigned)} • Phòng ${assigned.room} (Không trùng lịch).`
              : `Đã chốt <strong>Nhóm ${assigned.id} (Ưu tiên 1)</strong>: ${formatSlot(assigned)} • Phòng ${assigned.room} • ${assigned.lecturer}.`}
          </div>
        </div>
        <span class="status-pill ${isFallback ? 'pill-fallback' : 'pill-success'}">
          ${isFallback ? 'Đã chuyển lớp dự phòng' : 'Thành công'}
        </span>
      </div>
    `;
  }).join('');

  const waitlistRow = simulateFull ? `
    <div class="result-row state-waitlist">
      <div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="cc-code">${waitlistCourse.code}</span>
          <strong>${waitlistCourse.name}</strong>
          <span class="cc-groups-info">(${waitlistCourse.credits} TC • Môn tự chọn bổ sung)</span>
        </div>
        <div class="result-row-note">
          Cả Nhóm <strong>N01</strong> (Ưu tiên 1) và Nhóm <strong>N02</strong> (Dự phòng 2) đều đã kín sĩ số (60/60) → Hệ thống tự động xếp bạn vào <strong>Danh sách chờ FIFO (Vị trí #3)</strong> và sẽ tự đăng ký ngay khi có người hủy môn hoặc mở thêm lớp.
        </div>
      </div>
      <span class="status-pill pill-waitlist">Danh sách chờ FIFO (#3)</span>
    </div>
  ` : '';

  listEl.innerHTML = mainRows + waitlistRow;
}

function downloadICS() {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PTIT CourseReg 2.0//VN'
  ];
  state.cart.forEach(item => {
    const c = getCourse(item.code);
    const g = getGroup(item.code, item.p1);
    lines.push(
      'BEGIN:VEVENT',
      `SUMMARY:${c.code} - ${c.name} (${g.id})`,
      `LOCATION:PTIT - Phòng ${g.room}`,
      `DESCRIPTION:Giảng viên: ${g.lecturer} | ${formatSlot(g)}`,
      'DTSTART:20270118T070000',
      'DTEND:20270118T085000',
      'END:VEVENT'
    );
  });
  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'PTIT_ThoiKhoaBieu_Ky2_2026.ics';
  a.click();
  URL.revokeObjectURL(a.href);
  document.getElementById('sync-modal').classList.add('hidden');
  showToast('Đã tải xuống tệp lịch học PTIT (.ics) thành công!');
}

// ==================== GLOBAL EVENT BINDINGS ====================
document.addEventListener('DOMContentLoaded', () => {
  loadCustomStudents();
  initCartForPersona('minhanh');
  renderPersonaList();
  const params = new URLSearchParams(window.location.search);
  const initStep = Number(params.get('step')) || 1;
  if (params.get('submitted') === '1') state.submitted = true;
  if (params.get('previewBackup') === '1') state.previewBackupOnGrid = true;
  if (initStep >= 1 && initStep <= 4) {
    goToStep(initStep);
  } else {
    renderScreen1();
  }

  // Close open tooltips when clicking outside
  document.addEventListener('click', () => {
    document.querySelectorAll('[data-tooltip-wrap].open').forEach(el => el.classList.remove('open'));
  });

  // Add Student Modal
  const stuModal = document.getElementById('student-modal');
  const openStuModal = () => {
    stuModal.classList.remove('hidden');
    document.getElementById('stu-name').focus();
  };
  const closeStuModal = () => stuModal.classList.add('hidden');

  document.getElementById('btn-open-add-student').addEventListener('click', openStuModal);
  document.getElementById('btn-close-student-modal').addEventListener('click', closeStuModal);
  document.getElementById('btn-cancel-student').addEventListener('click', closeStuModal);
  stuModal.addEventListener('click', e => {
    if (e.target === stuModal) closeStuModal();
  });

  document.getElementById('add-student-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('stu-name').value.trim();
    const studentId = document.getElementById('stu-id').value.trim().toUpperCase();
    const year = document.getElementById('stu-year').value;
    const major = document.getElementById('stu-major').value;
    const goal = document.getElementById('stu-goal').value.trim() || 'Học đúng tiến độ, tối ưu lịch tuần không trùng tiết.';

    if (!name || !studentId) return;

    const id = 'stu_' + Date.now();
    const isGame = major.includes('Game');
    const isMedia = major.includes('Đa phương tiện');
    PERSONAS[id] = {
      id,
      name,
      studentId,
      shortLabel: `${name} (${studentId})`,
      major: `${major} (${year})`,
      accumulated: year.includes('Năm 1') ? '16 / 135' : year.includes('Năm 2') ? '48 / 135' : year.includes('Năm 3') ? '86 / 145' : '118 / 145',
      summary: `Hồ sơ: <strong>${name} (${studentId})</strong> • Ngành <strong>${major} (${year})</strong> — Mục tiêu: ${goal}`,
      defaultCart: isGame
        ? ['GAM1310', 'MUL1315', 'INT1332', 'SKD1111']
        : isMedia
          ? ['MUL1315', 'SKD1111', 'MUL1320']
          : ['INT1332', 'INT1434', 'SKD1111'],
      isCustom: true
    };
    saveCustomStudents();
    state.persona = id;
    initCartForPersona(id);
    renderPersonaList();
    closeStuModal();
    e.target.reset();
    goToStep(1);
    showToast(`Đã tạo hồ sơ sinh viên ${name} (${studentId})!`);
  });

  // Stepper Tabs
  document.querySelectorAll('.step-tab').forEach(tab => {
    tab.addEventListener('click', () => goToStep(Number(tab.dataset.step)));
  });

  // Screen 1 Filters & Search
  document.querySelectorAll('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.filter = pill.dataset.filter;
      renderScreen1();
    });
  });
  document.getElementById('course-search').addEventListener('input', e => {
    state.search = e.target.value;
    renderScreen1();
  });

  // Screen 1 -> 2
  document.getElementById('btn-goto-step-2').addEventListener('click', () => goToStep(2));

  // Screen 2 Controls
  document.getElementById('btn-back-step-1').addEventListener('click', () => goToStep(1));
  document.getElementById('btn-goto-step-3').addEventListener('click', () => goToStep(3));

  document.getElementById('toggle-no-conflict').addEventListener('change', e => {
    state.hideConflictingGroups = e.target.checked;
    renderScreen2();
    showToast(state.hideConflictingGroups
      ? 'Đã bật bộ lọc: Chỉ hiện các lớp không trùng lịch'
      : 'Đang hiển thị toàn bộ nhóm lớp (kể cả lớp trùng)');
  });

  document.getElementById('toggle-preview-backup').addEventListener('change', e => {
    state.previewBackupOnGrid = e.target.checked;
    renderScreen2();
  });

  document.querySelectorAll('.plan-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.plan-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activePlan = btn.dataset.plan;
      // Switch preset combinations for PA1 / PA2 / PA3
      state.cart.forEach(item => {
        const c = getCourse(item.code);
        if (state.activePlan === 'PA1') {
          item.p1 = c.groups[0].id;
          item.p2 = c.groups[1]?.id || c.groups[0].id;
        } else if (state.activePlan === 'PA2') {
          item.p1 = c.groups[1]?.id || c.groups[0].id;
          item.p2 = c.groups[0].id;
        } else {
          item.p1 = c.groups[c.groups.length - 1].id;
          item.p2 = c.groups[0].id;
        }
      });
      renderScreen2();
      showToast(`Đã nạp phương án thời khóa biểu ${state.activePlan}`);
    });
  });

  // Screen 3 Controls
  document.getElementById('btn-restart-queue').addEventListener('click', () => startQueueSimulation());
  document.getElementById('btn-skip-queue').addEventListener('click', () => {
    clearInterval(state.queueTimer);
    goToStep(4);
  });

  // Screen 4 Controls
  document.getElementById('btn-back-step-2').addEventListener('click', () => goToStep(2));
  document.getElementById('btn-one-click-submit').addEventListener('click', () => {
    const btn = document.getElementById('btn-one-click-submit');
    btn.disabled = true;
    btn.textContent = 'Đang gửi giỏ học phần & kiểm tra sĩ số...';
    setTimeout(() => {
      state.submitted = true;
      btn.disabled = false;
      btn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
        Xác nhận giỏ học phần (1 chạm)`;
      renderScreen4();
      showToast('Đăng ký hoàn tất 1 chạm! Không có lỗi trùng lịch.');
    }, 750);
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    state.submitted = false;
    initCartForPersona(state.persona);
    goToStep(1);
    showToast('Đã đặt lại luồng demo từ Bước 1');
  });

  // Sync Modal
  const modal = document.getElementById('sync-modal');
  document.getElementById('btn-sync-calendar').addEventListener('click', () => modal.classList.remove('hidden'));
  document.getElementById('btn-close-modal').addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', e => {
    if (e.target === modal) modal.classList.add('hidden');
  });
  document.getElementById('btn-download-ics').addEventListener('click', downloadICS);
  document.getElementById('btn-push-slink').addEventListener('click', () => {
    modal.classList.add('hidden');
    showToast('Đã đồng bộ lịch học & bật thông báo đẩy trên App Sinh viên PTIT!');
  });
});
