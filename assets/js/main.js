/**
 * 滨海调查 - 全局交互脚本
 */

// ============ 线索追踪系统 ============
const CLUE_STORE_KEY = 'binhai_investigation_clues';

const ALL_CLUES = {
  news_contradiction: {
    id: 'news_contradiction',
    title: '新闻报道矛盾',
    desc: '3月16日报道失踪，3月22日报道找回，但无警方确认和家长采访',
    source: '滨海新闻在线',
    category: '时间线矛盾',
    found: false
  },
  school_history_gap: {
    id: 'school_history_gap',
    title: '学校历史空白',
    desc: '2003-2010年间学校大事记完全空白，前后年份正常',
    source: '学校官网 - 学校历史',
    category: '时间线矛盾',
    found: false
  },
  staff_disappeared: {
    id: 'staff_disappeared',
    title: '教师名录异常',
    desc: '多位教师头像损坏，王校长到任时间与施工时间吻合',
    source: '学校官网 - 教职工',
    category: '人员异常',
    found: false
  },
  deleted_posts: {
    id: 'deleted_posts',
    title: '论坛删帖痕迹',
    desc: '校园安全版帖子计数与实际不符，大量帖子被删除',
    source: '学校论坛',
    category: '信息掩盖',
    found: false
  },
  teacher_chen: {
    id: 'teacher_chen',
    title: '消失的教师陈素云',
    desc: '2010年失踪的教师，曾在事故前报警，论坛旧账号仍有活动痕迹',
    source: '学校论坛 / 校报',
    category: '关键人物',
    found: false
  },
  observatory: {
    id: 'observatory',
    title: '被封锁的观测台',
    desc: '学校观测台标注维修但无施工痕迹，徐子涵最后被目击于此',
    source: '学校官网 / 新闻',
    category: '可疑地点',
    found: false
  },
  symbol_pattern: {
    id: 'symbol_pattern',
    title: '重复出现的符号',
    desc: '2005、2007、2010、2024年学生画作中出现相同扭曲圆形符号',
    source: '校报美术馆',
    category: '超自然线索',
    found: false
  },
  xiaohai_diary: {
    id: 'xiaohai_diary',
    title: '徐子涵日记',
    desc: '日记记录了从正常到恐惧的转变，提到地下室画画和"门"',
    source: '徐子涵个人主页',
    category: '关键证据',
    found: false
  },
  xiaohai_drawings: {
    id: 'xiaohai_drawings',
    title: '徐子涵画作异常',
    desc: '画作中出现了不该知道的事物，与多年前其他学生符号一致',
    source: '徐子涵个人主页 / 校报',
    category: '超自然线索',
    found: false
  },
  xiaohai_secret_note: {
    id: 'xiaohai_secret_note',
    title: '徐子涵调查笔记',
    desc: '他自己调查了学校秘密，画了地下地图，最后留言"门必须被关上"',
    source: '徐子涵个人主页 - 隐藏页',
    category: '最终线索',
    found: false
  },
  deep_tide_plan: {
    id: 'deep_tide_plan',
    title: '「深潮计划」',
    desc: '2003年军方背景的超感知儿童实验项目，2010年因事故终止，2023年重新开始',
    source: '综合线索',
    category: '真相',
    found: false
  },
  wang_principal: {
    id: 'wang_principal',
    title: '新校长王建国',
    desc: '2023年到任后立即重启"管道维修"，与施工时间吻合',
    source: '学校官网 / 新闻',
    category: '关键人物',
    found: false
  }
};

// 从 localStorage 加载线索状态
function loadClueState() {
  try {
    const saved = localStorage.getItem(CLUE_STORE_KEY);
    if (saved) {
      const foundIds = JSON.parse(saved);
      Object.keys(ALL_CLUES).forEach(key => {
        if (foundIds.includes(key)) {
          ALL_CLUES[key].found = true;
        }
      });
    }
  } catch(e) {
    // 忽略解析错误
  }
}

// 保存线索状态
function saveClueState() {
  const foundIds = Object.keys(ALL_CLUES).filter(k => ALL_CLUES[k].found);
  try {
    localStorage.setItem(CLUE_STORE_KEY, JSON.stringify(foundIds));
  } catch(e) {
    // 忽略存储错误
  }
}

// 发现线索
function discoverClue(clueId) {
  if (ALL_CLUES[clueId] && !ALL_CLUES[clueId].found) {
    ALL_CLUES[clueId].found = true;
    saveClueState();
    console.log(`🔍 发现线索: ${ALL_CLUES[clueId].title}`);
    // 触发自定义事件
    window.dispatchEvent(new CustomEvent('clue-discovered', {
      detail: ALL_CLUES[clueId]
    }));
  }
}

// 获取所有已发现的线索
function getDiscoveredClues() {
  return Object.values(ALL_CLUES).filter(c => c.found);
}

// 获取所有线索（含未发现）
function getAllClues() {
  return Object.values(ALL_CLUES);
}

// 获取发现进度
function getProgress() {
  const total = Object.keys(ALL_CLUES).length;
  const found = getDiscoveredClues().length;
  return { found, total, percent: Math.round((found / total) * 100) };
}

// ============ 页面入场效果 ============
document.addEventListener('DOMContentLoaded', () => {
  loadClueState();

  // 为带有 data-clue 属性的元素绑定点击发现（需要玩家主动探索）
  document.querySelectorAll('[data-clue]').forEach(el => {
    const clueId = el.getAttribute('data-clue');
    el.style.cursor = 'pointer';
    el.title = '点击调查此区域';

    // 需要玩家点击或悬停一定时间才能发现线索（无视觉反馈）
    let hoverTimer;
    el.addEventListener('mouseenter', () => {
      hoverTimer = setTimeout(() => {
        discoverClue(clueId);
        el.title = '线索已记录';
      }, 1500);
    });
    el.addEventListener('mouseleave', () => {
      clearTimeout(hoverTimer);
    });
    el.addEventListener('click', () => {
      discoverClue(clueId);
      clearTimeout(hoverTimer);
    });
  });

  // 全局搜索框聚焦效果
  document.querySelectorAll('.search-input').forEach(input => {
    input.addEventListener('focus', function() {
      this.parentElement?.classList.add('search-active');
    });
    input.addEventListener('blur', function() {
      this.parentElement?.classList.remove('search-active');
    });
  });
});

// ============ 故障效果 ============
function triggerGlitch(element, duration = 500) {
  element.classList.add('glitch-active');
  setTimeout(() => element.classList.remove('glitch-active'), duration);
}

// ============ 打字机效果 ============
function typeWriter(element, text, speed = 50) {
  let i = 0;
  element.textContent = '';
  function type() {
    if (i < text.length) {
      element.textContent += text.charAt(i);
      i++;
      setTimeout(type, speed);
    }
  }
  type();
}
