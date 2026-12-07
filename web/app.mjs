const STORAGE_KEY = "together-mate-web-demo-v1";
const PHOTO_DB_NAME = "together-mate-web-photos";
const PHOTO_STORE_NAME = "photos";
const CATEGORY_COLORS = {
  personal: "#6d75d8",
  culture: "#e879a2",
  work: "#4b9b81",
  etc: "#9b82d4",
  group: "#e58c54",
};
const MONTH_NAMES = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
];
const MONTH_ILLUSTRATIONS = ["❄", "♥", "🌱", "✿", "☘", "☂", "☀", "⛺", "🍂", "🎃", "☕", "🎄"];
const MONTH_THEMES = [
  { board: "#dcebf7", header: "#6ba5d6", tint: "#eff6fc", accent: "#2f6fa8", paper: "#f7fbff" },
  { board: "#f9e2e7", header: "#e58ca3", tint: "#fdf2f5", accent: "#be4b6a", paper: "#fff8fa" },
  { board: "#e3eed4", header: "#8eb86b", tint: "#f3f8ec", accent: "#527d32", paper: "#f9fcf5" },
  { board: "#fce4ec", header: "#f09ab5", tint: "#fff3f7", accent: "#c9557a", paper: "#fff9fb" },
  { board: "#e2f0cb", header: "#7cb85a", tint: "#f2f9e8", accent: "#467f28", paper: "#f8fcf3" },
  { board: "#d8f1eb", header: "#63b8a7", tint: "#ecf9f6", accent: "#2e7d6d", paper: "#f4fcfa" },
  { board: "#d4eef7", header: "#52a8cc", tint: "#eaf6fb", accent: "#236e8f", paper: "#f3fafd" },
  { board: "#f8e8c8", header: "#d9a441", tint: "#fdf7eb", accent: "#996814", paper: "#fffdf7" },
  { board: "#efe2d3", header: "#b8845a", tint: "#f9f3ec", accent: "#7d4d2a", paper: "#fcf9f5" },
  { board: "#f7e6d4", header: "#e08e45", tint: "#fdf4eb", accent: "#a85614", paper: "#fffaf5" },
  { board: "#ede0d4", header: "#a67b5b", tint: "#f8f2ec", accent: "#6e472b", paper: "#fcf8f4" },
  { board: "#dcece3", header: "#4f8a6b", tint: "#eef7f2", accent: "#275c40", paper: "#f5fbf8" },
];

const dateToISO = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return dateToISO(next);
};

const makeId = (prefix) =>
  `${prefix}_${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}_${Math.random().toString(16).slice(2)}`}`;

const scheduleGroupIds = (schedule) => [
  ...new Set([
    ...(Array.isArray(schedule.groupIds) ? schedule.groupIds : []),
    ...(schedule.groupId ? String(schedule.groupId).split(",") : []),
  ].map((id) => String(id).trim()).filter(Boolean)),
];

const isGroupSchedule = (schedule) =>
  schedule.category === "group" ||
  schedule.visibility === "group" ||
  scheduleGroupIds(schedule).length > 0;

export function createDemoState(now = new Date()) {
  const today = dateToISO(now);
  return {
    currentUserId: "u_me",
    profiles: [
      { id: "u_me", name: "민지" },
      { id: "u_friend1", name: "지훈" },
      { id: "u_friend2", name: "서연" },
      { id: "u_friend3", name: "도윤" },
    ],
    friends: [
      { ownerId: "u_me", friendId: "u_friend1", nickname: "지훈", canViewDetails: true },
      { ownerId: "u_friend1", friendId: "u_me", nickname: "민지", canViewDetails: true },
    ],
    groups: [
      {
        id: "g_film",
        name: "영화제 원정대",
        description: "영화와 상영회를 함께 즐기는 모임",
        inviteCode: "FILM2026",
        color: "#e58c54",
        memberIds: ["u_me", "u_friend1"],
      },
    ],
    schedules: [
      {
        id: "demo_personal",
        ownerId: "u_me",
        title: "치과 정기 검진",
        date: today,
        start: "10:00",
        end: "11:00",
        category: "personal",
        visibility: "private",
        location: "강남역",
        memo: "예약 확인",
        groupIds: [],
      },
      {
        id: "demo_friend",
        ownerId: "u_friend1",
        title: "오전 러닝",
        date: addDays(now, 1),
        start: "08:30",
        end: "09:30",
        category: "personal",
        visibility: "friends",
        location: "한강공원",
        memo: "",
        groupIds: [],
      },
      {
        id: "demo_busy",
        ownerId: "u_friend2",
        title: "가족 일정",
        date: addDays(now, 2),
        start: "12:00",
        end: "14:00",
        category: "personal",
        visibility: "busy",
        location: "",
        memo: "",
        groupIds: [],
      },
      {
        id: "demo_group",
        ownerId: "u_friend1",
        title: "독립영화 상영회",
        date: addDays(now, 3),
        start: "18:00",
        end: "20:00",
        category: "group",
        visibility: "group",
        location: "아트하우스",
        memo: "표 예매하기",
        groupIds: ["g_film"],
      },
    ],
    settings: {
      u_me: { defaultVisibility: "private", notifyFriends: true, notifyGroups: true },
      u_friend1: { defaultVisibility: "friends", notifyFriends: true, notifyGroups: true },
      u_friend2: { defaultVisibility: "busy", notifyFriends: true, notifyGroups: true },
      u_friend3: { defaultVisibility: "private", notifyFriends: true, notifyGroups: true },
    },
    dateMemos: {},
    photosByDate: {},
    coverByDate: {},
    notifications: [],
  };
}

export function getCalendarSchedules(state, userId, mode, filters = {}) {
  const schedules = state.schedules ?? [];
  if (mode === "personal") {
    return schedules
      .filter((schedule) => schedule.ownerId === userId)
      .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  }

  const visible = new Map();
  const add = (schedule) => visible.set(schedule.id, schedule);
  const selectedFriends = new Set(filters.friendIds ?? []);
  const selectedGroups = new Set(filters.groupIds ?? []);

  if (filters.includePersonal !== false) {
    for (const schedule of schedules) {
      if (schedule.ownerId !== userId) continue;
      if (isGroupSchedule(schedule)) {
        if (scheduleGroupIds(schedule).some((id) => selectedGroups.has(id))) add(schedule);
      } else {
        add(schedule);
      }
    }
  }

  const friendIds = new Set(
    (state.friends ?? [])
      .filter((relation) => relation.ownerId === userId)
      .map((relation) => relation.friendId),
  );
  for (const friendId of selectedFriends) {
    if (!friendIds.has(friendId)) continue;
    const relation = (state.friends ?? []).find(
      (candidate) => candidate.ownerId === userId && candidate.friendId === friendId,
    );
    for (const schedule of schedules) {
      if (schedule.ownerId !== friendId || schedule.visibility === "private" || schedule.visibility === "group") continue;
      if (schedule.sharedFriendIds?.length && !schedule.sharedFriendIds.includes(userId)) continue;
      if (schedule.visibility === "busy" || !relation?.canViewDetails) {
        add({ ...schedule, title: "바쁨", location: "", memo: "" });
      } else {
        add(schedule);
      }
    }
  }

  const userGroups = (state.groups ?? []).filter((group) => group.memberIds.includes(userId));
  for (const groupId of selectedGroups) {
    const group = userGroups.find((candidate) => candidate.id === groupId);
    if (!group) continue;
    for (const schedule of schedules) {
      const ownerIsMember = group.memberIds.includes(schedule.ownerId);
      const belongsToGroup = scheduleGroupIds(schedule).includes(groupId);
      if (belongsToGroup && ownerIsMember && schedule.visibility === "group") {
        add(schedule);
      }
    }
  }

  return [...visible.values()].sort(
    (a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
  );
}

export function getFriendCalendarSchedules(state, userId, friendId, month) {
  const relation = (state.friends ?? []).find(
    (candidate) => candidate.ownerId === userId && candidate.friendId === friendId,
  );
  if (!relation) return [];

  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-`;
  const events = new Map();
  for (const schedule of state.schedules ?? []) {
    if (schedule.ownerId !== friendId || !schedule.date.startsWith(monthPrefix)) continue;
    if (schedule.visibility === "private" || schedule.visibility === "group") continue;
    if (schedule.sharedFriendIds?.length && !schedule.sharedFriendIds.includes(userId)) continue;

    const isPublic = schedule.visibility === "public";
    const displaySchedule = !isPublic && (
      schedule.visibility === "busy" || relation.canViewDetails === false
    )
      ? { ...schedule, title: "바쁨", location: "", memo: "" }
      : schedule;
    const key = `${displaySchedule.date}|${displaySchedule.start}|${displaySchedule.title}`;
    events.set(key, displaySchedule);
  }
  return [...events.values()].sort(
    (a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
  );
}

export function getGroupCalendarSchedules(state, userId, groupId, month) {
  const group = (state.groups ?? []).find(
    (candidate) => candidate.id === groupId && candidate.memberIds.includes(userId),
  );
  if (!group) return [];

  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-`;
  const events = new Map();
  for (const schedule of state.schedules ?? []) {
    if (!group.memberIds.includes(schedule.ownerId) || !schedule.date.startsWith(monthPrefix)) continue;
    if (schedule.visibility === "public") {
      events.set(schedule.id, schedule);
      continue;
    }
    if (schedule.visibility !== "group") continue;

    const scheduleGroups = scheduleGroupIds(schedule);
    if (scheduleGroups.length && !scheduleGroups.includes(groupId)) continue;
    events.set(schedule.id, schedule);
  }
  return [...events.values()].sort(
    (a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
  );
}

function openPhotoDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in globalThis)) {
      reject(new Error("이 브라우저는 사진 저장을 지원하지 않습니다."));
      return;
    }
    const request = indexedDB.open(PHOTO_DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(PHOTO_STORE_NAME)) {
        request.result.createObjectStore(PHOTO_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("사진 저장소를 열지 못했습니다."));
  });
}

async function photoTransaction(mode, callback) {
  const db = await openPhotoDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PHOTO_STORE_NAME, mode);
    const request = callback(transaction.objectStore(PHOTO_STORE_NAME));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("사진 작업에 실패했습니다."));
    transaction.oncomplete = () => db.close();
    transaction.onerror = () => {
      db.close();
      reject(transaction.error ?? new Error("사진 작업에 실패했습니다."));
    };
  });
}

const photoStore = {
  put(id, file) {
    return photoTransaction("readwrite", (store) => store.put(file, id));
  },
  get(id) {
    return photoTransaction("readonly", (store) => store.get(id));
  },
  delete(id) {
    return photoTransaction("readwrite", (store) => store.delete(id));
  },
  clear() {
    return photoTransaction("readwrite", (store) => store.clear());
  },
};

let state;
let mode = "main";
let activeView = "calendar";
let currentMonth;
let selectedDate;
let selectedScheduleId = null;
let selectedFriendId = null;
let selectedGroupId = null;
let toastTimer;
let renderGeneration = 0;
const objectUrls = new Set();
const filters = { includePersonal: true, friendIds: new Set(), groupIds: new Set() };

function normalizeSavedState(saved) {
  if (saved.currentUserId !== "u_me") return saved;

  saved.friends = saved.friends.filter(
    (relation) => !(
      (relation.ownerId === "u_me" && relation.friendId === "u_friend2") ||
      (relation.ownerId === "u_friend2" && relation.friendId === "u_me")
    ),
  );
  saved.groups = saved.groups.filter((group) => group.id !== "g_study");
  const sampleGroup = saved.groups.find((group) => group.id === "g_film");
  if (sampleGroup) {
    sampleGroup.memberIds = sampleGroup.memberIds.filter((memberId) => memberId !== "u_friend2");
  }

  const defaults = createDemoState();
  if (!saved.friends.some((relation) => relation.ownerId === "u_me")) {
    saved.friends.push(...defaults.friends);
  }
  if (!saved.groups.some((group) => group.memberIds.includes("u_me"))) {
    saved.groups.push(defaults.groups[0]);
  }
  return saved;
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (
      saved &&
      Array.isArray(saved.profiles) &&
      Array.isArray(saved.schedules) &&
      Array.isArray(saved.friends) &&
      Array.isArray(saved.groups)
    ) return normalizeSavedState(saved);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return createDemoState();
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function currentProfile() {
  return state.profiles.find((profile) => profile.id === state.currentUserId) ?? state.profiles[0];
}

function getUserGroups(userId = state.currentUserId) {
  return state.groups.filter((group) => group.memberIds.includes(userId));
}

function displayVisibility(value) {
  return ({ private: "나만 보기", busy: "바쁨만 표시", friends: "친구 공개", group: "모임 공개", public: "전체 공개" })[value] ?? value;
}

function displayCategory(value) {
  return ({ personal: "개인", culture: "문화", work: "업무", etc: "기타", group: "모임" })[value] ?? value;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
}

function trackObjectUrl(blob) {
  const url = URL.createObjectURL(blob);
  objectUrls.add(url);
  return url;
}

function clearObjectUrls() {
  for (const url of objectUrls) URL.revokeObjectURL(url);
  objectUrls.clear();
}

function getVisibleSchedules() {
  return getCalendarSchedules(state, state.currentUserId, mode, {
    includePersonal: filters.includePersonal,
    friendIds: [...filters.friendIds],
    groupIds: [...filters.groupIds],
  });
}

function makeFilterChip(label, checked, onChange) {
  const wrapper = document.createElement("label");
  wrapper.className = "filter-chip";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => onChange(input.checked));
  const text = document.createElement("span");
  text.textContent = label;
  wrapper.append(input, text);
  return wrapper;
}

function renderFilters() {
  const panel = document.querySelector("#filter-panel");
  const controls = document.querySelector("#filter-controls");
  controls.replaceChildren();
  panel.classList.toggle("hidden", mode !== "main");
  if (mode !== "main") return;

  controls.append(makeFilterChip("내 개인 일정", filters.includePersonal, (checked) => {
    filters.includePersonal = checked;
    render();
  }));
  const friends = state.friends.filter((relation) => relation.ownerId === state.currentUserId);
  for (const friend of friends) {
    controls.append(makeFilterChip(friend.nickname, filters.friendIds.has(friend.friendId), (checked) => {
      checked ? filters.friendIds.add(friend.friendId) : filters.friendIds.delete(friend.friendId);
      render();
    }));
  }
  for (const group of getUserGroups()) {
    controls.append(makeFilterChip(group.name, filters.groupIds.has(group.id), (checked) => {
      checked ? filters.groupIds.add(group.id) : filters.groupIds.delete(group.id);
      render();
    }));
  }
}

function renderCalendarHeading() {
  const monthIndex = currentMonth.getMonth();
  const theme = MONTH_THEMES[monthIndex];
  const root = document.documentElement;
  root.style.setProperty("--board-bg", theme.board);
  root.style.setProperty("--header-bg", theme.header);
  root.style.setProperty("--tint", theme.tint);
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--card-paper", theme.paper);
  document.querySelector("#month-number").textContent = String(monthIndex + 1).padStart(2, "0");
  document.querySelector("#month-english").textContent = MONTH_NAMES[monthIndex];
  document.querySelector("#month-illustration").textContent = MONTH_ILLUSTRATIONS[monthIndex];
  document.querySelector("#year-badge").textContent =
    `${currentMonth.getFullYear()} ${mode === "main" ? "통합" : "개인"}`;
  document.querySelector("#calendar-heading").textContent =
    mode === "main" ? "함께 보는 일정" : `${currentProfile().name}님의 개인 일정`;
  document.querySelector("#day-card-eyebrow").textContent = mode === "main"
    ? "선택 날짜 통합 일정 & 사진 메모"
    : "선택 날짜 개인 일정 & 사진 메모";
}

async function renderCalendar() {
  const grid = document.querySelector("#calendar-grid");
  const generation = ++renderGeneration;
  grid.replaceChildren();

  const first = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const gridStart = new Date(first);
  gridStart.setDate(1 - first.getDay());
  const scheduleMap = new Map();
  for (const schedule of getVisibleSchedules()) {
    const list = scheduleMap.get(schedule.date) ?? [];
    list.push(schedule);
    scheduleMap.set(schedule.date, list);
  }

  const cells = [];
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const dateString = dateToISO(date);
    const cell = document.createElement("div");
    cell.className = "date-cell";
    cell.dataset.date = dateString;
    if (date.getMonth() !== currentMonth.getMonth()) cell.classList.add("outside");
    if (dateString === selectedDate) cell.classList.add("selected");
    if (date.getDay() === 0) cell.classList.add("sunday");
    if (date.getDay() === 6) cell.classList.add("saturday");

    const selectButton = document.createElement("button");
    selectButton.className = "date-select";
    selectButton.type = "button";
    selectButton.setAttribute(
      "aria-label",
      new Intl.DateTimeFormat("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(date),
    );
    selectButton.addEventListener("click", () => selectDate(dateString));
    cell.append(selectButton);

    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = String(date.getDate());
    cell.append(number);

    const coverId = state.coverByDate[dateString];
    if (coverId && state.photosByDate[dateString]?.includes(coverId)) {
      try {
        const blob = await photoStore.get(coverId);
        if (generation !== renderGeneration) return;
        if (blob instanceof Blob) {
          const image = document.createElement("img");
          image.className = "date-cover";
          image.src = trackObjectUrl(blob);
          image.alt = "날짜 대표 사진";
          cell.classList.add("has-cover");
          cell.append(image);
        }
      } catch (error) {
        showToast(`대표 사진을 읽지 못했습니다: ${error.message}`);
      }
    }

    const eventBadges = document.createElement("div");
    eventBadges.className = "event-badges";
    const daySchedules = scheduleMap.get(dateString) ?? [];
    for (const schedule of daySchedules.slice(0, 3)) {
      const badge = document.createElement("button");
      badge.className = "event-badge";
      badge.type = "button";
      badge.style.backgroundColor = schedule.color ?? CATEGORY_COLORS[schedule.category] ?? CATEGORY_COLORS.etc;
      badge.textContent = `${schedule.start} ${schedule.title}`;
      badge.title = schedule.title;
      badge.addEventListener("click", (event) => {
        event.stopPropagation();
        selectDate(dateString, schedule.id);
      });
      eventBadges.append(badge);
    }
    if (daySchedules.length > 3) {
      const more = document.createElement("span");
      more.className = "event-more";
      more.textContent = `+${daySchedules.length - 3}개 더`;
      eventBadges.append(more);
    }
    cell.append(eventBadges);
    grid.append(cell);
    cells.push(cell);
  }
}

function selectDate(date, scheduleId = null) {
  selectedDate = date;
  selectedScheduleId = scheduleId;
  const parsed = new Date(`${date}T12:00:00`);
  if (parsed.getMonth() !== currentMonth.getMonth() || parsed.getFullYear() !== currentMonth.getFullYear()) {
    currentMonth = new Date(parsed.getFullYear(), parsed.getMonth(), 1);
  }
  void render();
}

function renderManagementCalendar(grid, schedules) {
  grid.replaceChildren();
  const scheduleMap = new Map();
  for (const schedule of schedules) {
    const daySchedules = scheduleMap.get(schedule.date) ?? [];
    daySchedules.push(schedule);
    scheduleMap.set(schedule.date, daySchedules);
  }

  const first = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const gridStart = new Date(first);
  gridStart.setDate(1 - first.getDay());
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const dateString = dateToISO(date);
    const cell = document.createElement("div");
    cell.className = "date-cell";
    if (date.getMonth() !== currentMonth.getMonth()) cell.classList.add("outside");
    if (dateString === selectedDate) cell.classList.add("selected");
    if (date.getDay() === 0) cell.classList.add("sunday");
    if (date.getDay() === 6) cell.classList.add("saturday");

    const selectButton = document.createElement("button");
    selectButton.className = "date-select";
    selectButton.type = "button";
    selectButton.setAttribute(
      "aria-label",
      new Intl.DateTimeFormat("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(date),
    );
    selectButton.addEventListener("click", () => selectDate(dateString));
    cell.append(selectButton);

    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = String(date.getDate());
    cell.append(number);

    const eventBadges = document.createElement("div");
    eventBadges.className = "event-badges";
    const daySchedules = scheduleMap.get(dateString) ?? [];
    for (const schedule of daySchedules.slice(0, 3)) {
      const badge = document.createElement("button");
      badge.className = "event-badge";
      badge.type = "button";
      badge.style.backgroundColor = schedule.color ?? CATEGORY_COLORS[schedule.category] ?? CATEGORY_COLORS.etc;
      badge.textContent = `${schedule.start} ${schedule.title}`;
      badge.title = schedule.title;
      badge.addEventListener("click", (event) => {
        event.stopPropagation();
        selectDate(dateString, schedule.id);
      });
      eventBadges.append(badge);
    }
    if (daySchedules.length > 3) {
      const more = document.createElement("span");
      more.className = "event-more";
      more.textContent = `+${daySchedules.length - 3}개 더`;
      eventBadges.append(more);
    }
    cell.append(eventBadges);
    grid.append(cell);
  }
}

function renderManagementEvents(container, schedules, emptyMessage) {
  container.replaceChildren();
  const daySchedules = schedules.filter((schedule) => schedule.date === selectedDate);
  if (!daySchedules.length) {
    container.append(emptyState(emptyMessage));
    return;
  }

  for (const schedule of daySchedules) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "event-row";
    const time = document.createElement("span");
    time.className = "event-time";
    time.textContent = `${schedule.start}–${schedule.end}`;
    const title = document.createElement("span");
    title.className = "event-title";
    title.textContent = schedule.title;
    const source = document.createElement("span");
    source.className = "event-source";
    source.textContent = state.profiles.find((profile) => profile.id === schedule.ownerId)?.name ?? "";
    row.append(time, title, source);
    row.addEventListener("click", () => selectDate(schedule.date, schedule.id));
    container.append(row);
  }
}

function renderManagementMonth(view, label) {
  const prefix = view === "friends" ? "friend" : "group";
  const monthIndex = currentMonth.getMonth();
  document.querySelector(`#${prefix}-month-number`).textContent = String(monthIndex + 1).padStart(2, "0");
  document.querySelector(`#${prefix}-month-english`).textContent = MONTH_NAMES[monthIndex];
  document.querySelector(`#${prefix}-month-illustration`).textContent = MONTH_ILLUSTRATIONS[monthIndex];
  document.querySelector(`#${prefix}-year-badge`).textContent =
    `${currentMonth.getFullYear()} · ${label}`;
}

function renderDayPanel() {
  const dateLabel = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date(`${selectedDate}T12:00:00`));
  document.querySelector("#selected-date-heading").textContent = dateLabel;
  const dayEvents = getVisibleSchedules().filter((schedule) => schedule.date === selectedDate);
  const eventContainer = document.querySelector("#day-events");
  eventContainer.replaceChildren();
  document.querySelector("#event-count").textContent = String(dayEvents.length);

  let selected = dayEvents.find((schedule) => schedule.id === selectedScheduleId);
  if (!selected && dayEvents.length) {
    selected = dayEvents[0];
    selectedScheduleId = selected.id;
  }
  if (!dayEvents.length) selectedScheduleId = null;

  if (!dayEvents.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "이 날짜에는 표시할 일정이 없습니다.";
    eventContainer.append(empty);
  } else {
    for (const schedule of dayEvents) {
      const item = document.createElement("div");
      item.className = "event-list-item";
      const row = document.createElement("button");
      row.type = "button";
      row.className = `event-row${schedule.id === selected?.id ? " selected" : ""}`;
      const time = document.createElement("span");
      time.className = "event-time";
      time.textContent = `${schedule.start}–${schedule.end}`;
      const title = document.createElement("span");
      title.className = "event-title";
      title.textContent = schedule.title;
      const source = document.createElement("span");
      source.className = "event-source";
      source.textContent = schedule.ownerId === state.currentUserId
        ? displayVisibility(schedule.visibility)
        : state.profiles.find((profile) => profile.id === schedule.ownerId)?.name ?? "친구";
      row.append(time, title, source);
      row.addEventListener("click", () => {
        selectedScheduleId = schedule.id;
        renderDayPanel();
      });
      item.append(row);
      if (schedule.ownerId === state.currentUserId) {
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "event-delete";
        deleteButton.textContent = "삭제";
        deleteButton.setAttribute("aria-label", `${schedule.title} 일정 삭제`);
        deleteButton.addEventListener("click", () => {
          if (!window.confirm(`'${schedule.title}' 일정을 삭제할까요?`)) return;
          state.schedules = state.schedules.filter((candidate) => candidate.id !== schedule.id);
          if (selectedScheduleId === schedule.id) selectedScheduleId = null;
          persistAndRender("일정을 삭제했습니다.");
        });
        item.append(deleteButton);
      }
      eventContainer.append(item);
    }
  }

  document.querySelector("#memo-heading").textContent = selected
    ? `일정 메모 · ${selected.title}`
    : "날짜 메모";
  const memoInput = document.querySelector("#memo-input");
  const saveMemoButton = document.querySelector("#save-memo");
  const canEditMemo = !selected || selected.ownerId === state.currentUserId;
  memoInput.disabled = !canEditMemo;
  saveMemoButton.disabled = !canEditMemo;
  memoInput.value = selected?.memo ?? state.dateMemos[selectedDate] ?? "";
  document.querySelector("#schedule-form [name=date]").value = selectedDate;
}

async function renderPhotoList() {
  const list = document.querySelector("#photo-list");
  list.replaceChildren();
  const ids = state.photosByDate[selectedDate] ?? [];
  if (!ids.length) {
    const empty = document.createElement("span");
    empty.className = "empty-state";
    empty.textContent = "첨부된 사진이 없습니다.";
    list.append(empty);
    return;
  }

  for (const id of ids) {
    let blob;
    try {
      blob = await photoStore.get(id);
    } catch (error) {
      showToast(`사진을 불러오지 못했습니다: ${error.message}`);
      continue;
    }
    if (!(blob instanceof Blob)) continue;
    const item = document.createElement("div");
    item.className = "photo-item";
    const image = document.createElement("img");
    image.className = `photo-thumb${state.coverByDate[selectedDate] === id ? " cover" : ""}`;
    image.src = trackObjectUrl(blob);
    image.alt = "날짜 첨부 사진";
    image.title = "클릭하여 날짜 칸에 표시";
    image.addEventListener("click", () => {
      state.coverByDate[selectedDate] = id;
      saveState();
      void render();
    });
    const actions = document.createElement("div");
    actions.className = "photo-actions";
    const coverButton = document.createElement("button");
    coverButton.className = "mini-button";
    coverButton.type = "button";
    coverButton.textContent = state.coverByDate[selectedDate] === id ? "표시 중" : "날짜칸";
    coverButton.addEventListener("click", () => {
      state.coverByDate[selectedDate] = id;
      saveState();
      void render();
    });
    const deleteButton = document.createElement("button");
    deleteButton.className = "mini-button";
    deleteButton.type = "button";
    deleteButton.textContent = "삭제";
    deleteButton.addEventListener("click", async () => {
      try {
        await photoStore.delete(id);
      } catch (error) {
        showToast(`사진을 삭제하지 못했습니다: ${error.message}`);
        return;
      }
      state.photosByDate[selectedDate] = ids.filter((photoId) => photoId !== id);
      if (state.coverByDate[selectedDate] === id) {
        const [nextCover] = state.photosByDate[selectedDate];
        if (nextCover) state.coverByDate[selectedDate] = nextCover;
        else delete state.coverByDate[selectedDate];
      }
      saveState();
      void render();
    });
    actions.append(coverButton, deleteButton);
    item.append(image, actions);
    list.append(item);
  }
}

function renderScheduleGroupPicker() {
  const visibility = document.querySelector("#schedule-visibility").value;
  const picker = document.querySelector("#schedule-group-picker");
  picker.replaceChildren();
  picker.classList.toggle("hidden", visibility !== "group");
  if (visibility !== "group") return;
  const groups = getUserGroups();
  if (!groups.length) {
    const note = document.createElement("span");
    note.className = "muted";
    note.textContent = "가입된 모임이 없습니다. 모임 관리에서 모임을 먼저 만드세요.";
    picker.append(note);
    return;
  }
  for (const group of groups) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "groupIds";
    input.value = group.id;
    label.append(input, document.createTextNode(group.name));
    picker.append(label);
  }
}

function renderFriends() {
  const relations = state.friends.filter((relation) => relation.ownerId === state.currentUserId);
  if (!relations.some((relation) => relation.friendId === selectedFriendId)) {
    selectedFriendId = relations[0]?.friendId ?? null;
  }
  document.querySelector("#friend-count").textContent = String(relations.length);
  const list = document.querySelector("#friend-list");
  list.replaceChildren();
  if (!relations.length) list.append(emptyState("아직 등록된 친구가 없습니다."));

  for (const relation of relations) {
    const profile = state.profiles.find((candidate) => candidate.id === relation.friendId);
    const card = document.createElement("article");
    card.className = "record-card";
    const title = document.createElement("h3");
    title.textContent = relation.nickname;
    const detail = document.createElement("p");
    detail.textContent = `${profile?.name ?? relation.nickname} · ${relation.canViewDetails ? "상세 일정 공유" : "바쁨만 공유"}`;
    const actions = document.createElement("div");
    actions.className = "record-actions";
    const calendarButton = document.createElement("button");
    calendarButton.className = `button ${relation.friendId === selectedFriendId ? "button-primary" : "button-quiet"}`;
    calendarButton.type = "button";
    calendarButton.textContent = relation.friendId === selectedFriendId ? "캘린더 표시 중" : "캘린더 보기";
    calendarButton.addEventListener("click", () => {
      selectedFriendId = relation.friendId;
      selectedScheduleId = null;
      void render();
    });
    const mainCalendarButton = document.createElement("button");
    mainCalendarButton.className = "button button-quiet";
    mainCalendarButton.type = "button";
    mainCalendarButton.textContent = "메인에서 보기";
    mainCalendarButton.addEventListener("click", () => {
      mode = "main";
      filters.friendIds.add(relation.friendId);
      showView("calendar");
      void render();
    });
    const permissionButton = document.createElement("button");
    permissionButton.className = "button button-quiet";
    permissionButton.type = "button";
    permissionButton.textContent = relation.canViewDetails ? "바쁨만 보기" : "상세 보기";
    permissionButton.addEventListener("click", () => {
      relation.canViewDetails = !relation.canViewDetails;
      saveState();
      void render();
    });
    actions.append(calendarButton, mainCalendarButton, permissionButton);
    card.append(title, detail, actions);
    list.append(card);
  }

  const candidates = state.profiles.filter((profile) =>
    profile.id !== state.currentUserId &&
    !relations.some((relation) => relation.friendId === profile.id),
  );
  const select = document.querySelector("#friend-candidate");
  select.replaceChildren();
  for (const profile of candidates) {
    const option = document.createElement("option");
    option.value = profile.id;
    option.textContent = `${profile.name} (${profile.id})`;
    select.append(option);
  }
  select.disabled = candidates.length === 0;
  renderFriendCalendar(relations.find((relation) => relation.friendId === selectedFriendId) ?? null);
}

function renderFriendCalendar(relation) {
  const profile = relation
    ? state.profiles.find((candidate) => candidate.id === relation.friendId)
    : null;
  const name = relation?.nickname ?? profile?.name;
  const schedules = relation
    ? getFriendCalendarSchedules(state, state.currentUserId, relation.friendId, currentMonth)
    : [];
  renderManagementMonth("friends", name ? `${name} 캘린더` : "친구 없음");
  document.querySelector("#friend-calendar-heading").textContent =
    name ? `${name}님의 일정` : "선택된 친구가 없습니다.";
  document.querySelector("#friend-selected-date-heading").textContent =
    `${selectedDate} · ${name ? `${name}의 공유 일정` : "공유 일정"}`;
  renderManagementCalendar(document.querySelector("#friend-calendar-grid"), schedules);
  renderManagementEvents(
    document.querySelector("#friend-calendar-events"),
    schedules,
    name ? "선택한 날짜에 공유 일정이 없습니다." : "친구를 추가하면 공유 일정이 여기에 표시됩니다.",
  );
}

function renderGroups() {
  const groups = getUserGroups();
  if (!groups.some((group) => group.id === selectedGroupId)) {
    selectedGroupId = groups[0]?.id ?? null;
  }
  document.querySelector("#group-count").textContent = String(groups.length);
  const list = document.querySelector("#group-list");
  list.replaceChildren();
  if (!groups.length) list.append(emptyState("가입된 모임이 없습니다."));
  for (const group of groups) {
    const card = document.createElement("article");
    card.className = "record-card";
    const title = document.createElement("h3");
    title.textContent = group.name;
    const description = document.createElement("p");
    description.textContent = group.description || "모임 설명 없음";
    const meta = document.createElement("div");
    meta.className = "record-meta";
    const names = group.memberIds.map((id) => state.profiles.find((profile) => profile.id === id)?.name ?? id);
    meta.textContent = `${group.memberIds.length}명 · ${names.join(", ")} · 초대코드 ${group.inviteCode}`;
    const actions = document.createElement("div");
    actions.className = "record-actions";
    const calendarButton = document.createElement("button");
    calendarButton.className = `button ${group.id === selectedGroupId ? "button-primary" : "button-quiet"}`;
    calendarButton.type = "button";
    calendarButton.textContent = group.id === selectedGroupId ? "캘린더 표시 중" : "캘린더 보기";
    calendarButton.addEventListener("click", () => {
      selectedGroupId = group.id;
      selectedScheduleId = null;
      void render();
    });
    actions.append(calendarButton);
    card.append(title, description, meta, actions);
    list.append(card);
  }
  fillSelect(document.querySelector("#invite-group"), groups, "모임을 선택하세요");
  fillSelect(document.querySelector("#event-group"), groups, "모임을 선택하세요");
  const eventDate = document.querySelector("#group-schedule-form [name=date]");
  if (!eventDate.value) eventDate.value = selectedDate;

  const inviteFriend = document.querySelector("#invite-friend");
  const groupId = document.querySelector("#invite-group").value || groups[0]?.id;
  const group = groups.find((candidate) => candidate.id === groupId);
  const friendIds = state.friends
    .filter((relation) => relation.ownerId === state.currentUserId)
    .map((relation) => relation.friendId)
    .filter((friendId) => !group?.memberIds.includes(friendId));
  const friendOptions = friendIds.map((id) => ({
    id,
    name: state.profiles.find((profile) => profile.id === id)?.name ?? id,
  }));
  fillSelect(inviteFriend, friendOptions, "초대할 친구가 없습니다");
  inviteFriend.disabled = friendOptions.length === 0;
  document.querySelector("#invite-form button").disabled = !groups.length || !friendOptions.length;
  renderGroupCalendar(groups.find((group) => group.id === selectedGroupId) ?? null);
}

function renderGroupCalendar(group) {
  const schedules = group
    ? getGroupCalendarSchedules(state, state.currentUserId, group.id, currentMonth)
    : [];
  renderManagementMonth("groups", group ? `${group.name} 캘린더` : "모임 없음");
  document.querySelector("#group-calendar-heading").textContent =
    group ? group.name : "선택된 모임이 없습니다.";
  const memberNames = group
    ? group.memberIds.map((id) => state.profiles.find((profile) => profile.id === id)?.name ?? id)
    : [];
  document.querySelector("#group-member-summary").textContent = group
    ? `멤버 ${group.memberIds.length}명 · ${memberNames.join(", ")}`
    : "모임을 만들거나 가입하면 일정이 표시됩니다.";
  document.querySelector("#group-selected-date-heading").textContent =
    `${selectedDate} · ${group ? "모임 일정" : "일정"}`;
  renderManagementCalendar(document.querySelector("#group-calendar-grid"), schedules);
  renderManagementEvents(
    document.querySelector("#group-calendar-events"),
    schedules,
    group ? "선택한 날짜에 모임 일정이 없습니다." : "모임을 만들면 일정이 여기에 표시됩니다.",
  );
}

function fillSelect(select, options, placeholder) {
  const previous = select.value;
  select.replaceChildren();
  if (!options.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = placeholder;
    select.append(option);
    select.disabled = true;
    return;
  }
  for (const item of options) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    select.append(option);
  }
  select.disabled = false;
  if (options.some((item) => item.id === previous)) select.value = previous;
}

function emptyState(text) {
  const message = document.createElement("p");
  message.className = "empty-state";
  message.textContent = text;
  return message;
}

function renderSettings() {
  const settings = state.settings[state.currentUserId] ?? {
    defaultVisibility: "private",
    notifyFriends: true,
    notifyGroups: true,
  };
  document.querySelector("#settings-profile-heading").textContent = `${currentProfile().name}님의 설정`;
  document.querySelector("#default-visibility").value = settings.defaultVisibility;
  document.querySelector("#notify-friends").checked = settings.notifyFriends;
  document.querySelector("#notify-groups").checked = settings.notifyGroups;
}

function renderProfileSelect() {
  const select = document.querySelector("#profile-select");
  select.replaceChildren();
  for (const profile of state.profiles) {
    const option = document.createElement("option");
    option.value = profile.id;
    option.textContent = profile.name;
    select.append(option);
  }
  select.value = state.currentUserId;
}

function renderNavigation() {
  for (const view of document.querySelectorAll(".view")) {
    view.classList.toggle("hidden", view.id !== `${activeView}-view`);
  }
  for (const tab of document.querySelectorAll(".tab")) {
    tab.classList.toggle(
      "active",
      tab.dataset.view === activeView &&
      (activeView !== "calendar" || tab.dataset.mode === mode),
    );
  }
}

function showView(view) {
  activeView = view;
  renderNavigation();
}

async function render() {
  clearObjectUrls();
  renderProfileSelect();
  renderNavigation();
  renderFilters();
  renderCalendarHeading();
  renderFriends();
  renderGroups();
  renderSettings();
  renderDayPanel();
  await renderCalendar();
  await renderPhotoList();
}

function persistAndRender(message) {
  try {
    saveState();
    void render();
    if (message) showToast(message);
  } catch (error) {
    showToast(`저장하지 못했습니다: ${error.message}`);
  }
}

function init() {
  state = loadState();
  const today = dateToISO(new Date());
  selectedDate = today;
  currentMonth = new Date(new Date(`${today}T12:00:00`).getFullYear(), new Date(`${today}T12:00:00`).getMonth(), 1);
  selectedFriendId = state.friends.find((relation) => relation.ownerId === state.currentUserId)?.friendId ?? null;
  selectedGroupId = getUserGroups()[0]?.id ?? null;
  for (const friend of state.friends.filter((relation) => relation.ownerId === state.currentUserId)) {
    filters.friendIds.add(friend.friendId);
  }
  for (const group of getUserGroups()) filters.groupIds.add(group.id);

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      if (tab.dataset.view === "calendar") mode = tab.dataset.mode;
      showView(tab.dataset.view);
      void render();
    });
  });

  document.querySelector("#profile-select").addEventListener("change", (event) => {
    state.currentUserId = event.target.value;
    filters.friendIds.clear();
    filters.groupIds.clear();
    for (const relation of state.friends.filter((item) => item.ownerId === state.currentUserId)) {
      filters.friendIds.add(relation.friendId);
    }
    for (const group of getUserGroups()) filters.groupIds.add(group.id);
    selectedScheduleId = null;
    selectedFriendId = null;
    selectedGroupId = null;
    persistAndRender("데모 프로필을 전환했습니다.");
  });

  const shiftMonth = (amount) => {
    currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + amount, 1);
    void render();
  };
  for (const id of ["#previous-month", "#friend-previous-month", "#group-previous-month"]) {
    document.querySelector(id).addEventListener("click", () => shiftMonth(-1));
  }
  for (const id of ["#next-month", "#friend-next-month", "#group-next-month"]) {
    document.querySelector(id).addEventListener("click", () => shiftMonth(1));
  }
  for (const id of ["#today-button", "#friend-today-button", "#group-today-button"]) {
    document.querySelector(id).addEventListener("click", () => selectDate(dateToISO(new Date())));
  }

  document.querySelector("#schedule-visibility").addEventListener("change", renderScheduleGroupPicker);
  document.querySelector("#schedule-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const start = String(form.get("start") ?? "");
    const end = String(form.get("end") ?? "");
    const visibility = String(form.get("visibility") ?? "private");
    const groupIds = [...document.querySelectorAll('#schedule-group-picker input[name="groupIds"]:checked')]
      .map((input) => input.value);
    if (!title) return showToast("일정명을 입력해주세요.");
    if (end <= start) return showToast("종료 시간은 시작 시간보다 늦어야 합니다.");
    if (visibility === "group" && !groupIds.length) return showToast("공개할 모임을 선택해주세요.");
    const schedule = {
      id: makeId("event"),
      ownerId: state.currentUserId,
      title,
      date: String(form.get("date")),
      start,
      end,
      category: visibility === "group" ? "group" : String(form.get("category")),
      visibility,
      location: String(form.get("location") ?? "").trim(),
      memo: "",
      groupIds: visibility === "group" ? groupIds : [],
      sharedFriendIds: [],
      color: visibility === "group"
        ? getUserGroups().find((group) => group.id === groupIds[0])?.color
        : CATEGORY_COLORS[String(form.get("category"))],
    };
    state.schedules.push(schedule);
    selectedDate = schedule.date;
    selectedScheduleId = schedule.id;
    currentMonth = new Date(`${schedule.date}T12:00:00`);
    currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    event.currentTarget.reset();
    document.querySelector("#schedule-form [name=date]").value = selectedDate;
    document.querySelector("#schedule-visibility").value =
      state.settings[state.currentUserId]?.defaultVisibility ?? "private";
    renderScheduleGroupPicker();
    persistAndRender("일정을 저장했습니다.");
  });

  document.querySelector("#save-memo").addEventListener("click", () => {
    const memo = document.querySelector("#memo-input").value;
    const schedule = state.schedules.find((item) => item.id === selectedScheduleId);
    if (schedule && schedule.ownerId === state.currentUserId) schedule.memo = memo;
    else state.dateMemos[selectedDate] = memo;
    persistAndRender("메모를 저장했습니다.");
  });

  document.querySelector("#photo-input").addEventListener("change", async (event) => {
    const files = [...event.target.files].filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    try {
      state.photosByDate[selectedDate] ??= [];
      for (const file of files) {
        const id = makeId("photo");
        await photoStore.put(id, file);
        state.photosByDate[selectedDate].push(id);
        if (!state.coverByDate[selectedDate]) state.coverByDate[selectedDate] = id;
      }
      saveState();
      event.target.value = "";
      await render();
      showToast("일정 생성 없이 날짜 사진을 저장했습니다.");
    } catch (error) {
      showToast(`사진을 저장하지 못했습니다: ${error.message}`);
    }
  });

  document.querySelector("#friend-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const friendId = document.querySelector("#friend-candidate").value;
    const profile = state.profiles.find((item) => item.id === friendId);
    if (!profile) return;
    state.friends.push({
      ownerId: state.currentUserId,
      friendId,
      nickname: profile.name,
      canViewDetails: true,
    });
    state.friends.push({
      ownerId: friendId,
      friendId: state.currentUserId,
      nickname: currentProfile().name,
      canViewDetails: true,
    });
    filters.friendIds.add(friendId);
    selectedFriendId = friendId;
    persistAndRender(`${profile.name}님을 친구로 추가했습니다.`);
  });

  document.querySelector("#group-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    if (!name) return;
    state.groups.push({
      id: makeId("group"),
      name,
      description: String(form.get("description") ?? "").trim(),
      inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
      color: "#7868ce",
      memberIds: [state.currentUserId],
    });
    selectedGroupId = state.groups.at(-1).id;
    filters.groupIds.add(state.groups.at(-1).id);
    event.currentTarget.reset();
    persistAndRender("모임을 만들었습니다.");
  });

  document.querySelector("#invite-group").addEventListener("change", renderGroups);
  document.querySelector("#invite-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const group = state.groups.find((item) => item.id === document.querySelector("#invite-group").value);
    const friendId = document.querySelector("#invite-friend").value;
    const profile = state.profiles.find((item) => item.id === friendId);
    if (!group || !profile || group.memberIds.includes(friendId)) return;
    group.memberIds.push(friendId);
    state.notifications.unshift({
      id: makeId("notice"),
      userId: friendId,
      message: `${currentProfile().name}님이 '${group.name}' 모임에 초대했습니다.`,
      date: new Date().toISOString(),
    });
    persistAndRender(`${profile.name}님을 모임에 초대했습니다.`);
  });

  document.querySelector("#group-schedule-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const group = state.groups.find((item) => item.id === document.querySelector("#event-group").value);
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const start = String(form.get("start") ?? "");
    const end = String(form.get("end") ?? "");
    if (!group || !title) return;
    if (end <= start) return showToast("종료 시간은 시작 시간보다 늦어야 합니다.");
    state.schedules.push({
      id: makeId("group-event"),
      ownerId: state.currentUserId,
      title,
      date: String(form.get("date")),
      start,
      end,
      category: "group",
      visibility: "group",
      location: "",
      memo: "",
      groupIds: [group.id],
      color: group.color,
    });
    selectedGroupId = group.id;
    selectedDate = String(form.get("date"));
    currentMonth = new Date(
      new Date(`${selectedDate}T12:00:00`).getFullYear(),
      new Date(`${selectedDate}T12:00:00`).getMonth(),
      1,
    );
    event.currentTarget.reset();
    persistAndRender("모임 일정을 저장했습니다.");
  });

  document.querySelector("#settings-form").addEventListener("submit", (event) => {
    event.preventDefault();
    state.settings[state.currentUserId] = {
      defaultVisibility: document.querySelector("#default-visibility").value,
      notifyFriends: document.querySelector("#notify-friends").checked,
      notifyGroups: document.querySelector("#notify-groups").checked,
    };
    persistAndRender("환경 설정을 저장했습니다.");
  });

  document.querySelector("#reset-demo").addEventListener("click", async () => {
    if (!window.confirm("이 브라우저의 데모 데이터를 초기화할까요?")) return;
    let photoResetError = null;
    try {
      await photoStore.clear();
    } catch (error) {
      photoResetError = error;
    }
    state = createDemoState();
    mode = "main";
    activeView = "calendar";
    filters.includePersonal = true;
    filters.friendIds.clear();
    filters.groupIds.clear();
    for (const relation of state.friends.filter((item) => item.ownerId === state.currentUserId)) {
      filters.friendIds.add(relation.friendId);
    }
    for (const group of getUserGroups()) filters.groupIds.add(group.id);
    selectedDate = dateToISO(new Date());
    const today = new Date(`${selectedDate}T12:00:00`);
    currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    selectedScheduleId = null;
    try {
      saveState();
    } catch (error) {
      showToast(`데모 데이터를 저장하지 못했습니다: ${error.message}`);
      void render();
      return;
    }
    void render();
    showToast(photoResetError
      ? `데모 기록은 초기화했지만 사진 저장소 초기화에 실패했습니다: ${photoResetError.message}`
      : "데모 데이터를 초기화했습니다.");
  });

  renderScheduleGroupPicker();
  void render();
}

if (typeof document !== "undefined") init();
