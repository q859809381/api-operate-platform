/* ================= 运营管理后台（静态还原版） ================= */
window.App = (function () {
  var D = window.APP_DATA;
  var app = document.getElementById("app");
  var modalRoot = document.getElementById("modal-root");
  var toastRoot = document.getElementById("toast-root");

  var state = {
    user: null,
    page: {}, // route -> current page
    filter: {}, // route -> filter obj
    apiListMode: "list",
    editDraftId: null,
    apiSort: {},
    apiTestSelectedId: null,
    apiTestOpenCats: {},
    apiTestParams: {},
    apiTestResponse: null,
    orderSort: {},
    lastViewedUserId: null,
    apiTab: "overview",
    noticeRead: {}
  };

  var MARK_SETTINGS = ["无需求", "线索客户", "长尾客户", "需求不匹配", "付费客户", "未联系上"];

  /* ---------- 工具 ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[c];
    });
  }

  function money(v) {
    var n = parseFloat(v);
    if (isNaN(n)) return v;
    return n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function num(v) {
    return String(v == null ? "-" : v).replace(/,/g, "");
  }

  function numVal(v) {
    if (v === "-" || v === "" || v == null) return "-";
    var n = Number(v);
    return isNaN(n) ? String(v) : n.toLocaleString();
  }

  var ICONS = {
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-6 4 3 5-8"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    api: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9l-3 3 3 3"/><path d="M16 9l3 3-3 3"/><path d="M13 5l-2 14"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    order: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 1 1 5.1 2.1c-.9.8-1.2 1.2-1.2 2.4"/><path d="M12 17h.01"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
    arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',
    arrowDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>',
    sort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 9 5-5 5 5"/><path d="m7 15 5 5 5-5"/></svg>',
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 3H2l8 9.46V19l4 2v-8.54z"/></svg>',
    login: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',
    ban: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
    invoice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6"/><path d="M9 17h4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>'
  };

  function icon(name) {
    return ICONS[name] || "";
  }

  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = icon("check") + "<span>" + esc(msg) + "</span>";
    toastRoot.appendChild(t);
    setTimeout(function () {
      t.style.opacity = "0";
      t.style.transition = "opacity .25s";
      setTimeout(function () {
        toastRoot.removeChild(t);
      }, 250);
    }, 1800);
  }

  function copyText(text) {
    var done = function () {
      toast("已复制");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopyText(text);
      });
      return;
    }
    fallbackCopyText(text);
  }

  function fallbackCopyText(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      toast("已复制");
    } catch (err) {
      toast("复制失败");
    }
    document.body.removeChild(ta);
  }

  function openModal(opt) {
    var mask = document.createElement("div");
    mask.className = "modal-mask";
    mask.innerHTML =
      '<div class="modal ' + (opt.size || "") + '">' +
      '<div class="modal-head"><div class="modal-title">' + esc(opt.title || "") + "</div>" +
      '<button class="modal-close" data-close>×</button></div>' +
      '<div class="modal-body' + (opt.bodyClass ? " " + opt.bodyClass : "") + '">' + (opt.body || "") + "</div>" +
      (opt.footer
        ? '<div class="modal-foot">' + opt.footer + "</div>"
        : "") +
      "</div>";
    mask.addEventListener("click", function (e) {
      if (e.target === mask || e.target.getAttribute("data-close") === "") {
        closeModal(mask);
      }
    });
    modalRoot.appendChild(mask);
    return mask;
  }

  function closeModal(mask) {
    if (mask && mask.parentNode) mask.parentNode.removeChild(mask);
    else modalRoot.innerHTML = "";
  }

  function selectOptions(items, selected, placeholder) {
    var s = '<option value="">' + esc(placeholder || "全部") + "</option>";
    items.forEach(function (it) {
      var val = typeof it === "object" ? it.value : it;
      var label = typeof it === "object" ? it.label : it;
      s += '<option value="' + esc(val) + '"' + (selected === val ? " selected" : "") + ">" + esc(label) + "</option>";
    });
    return s;
  }

  function selectRequiredOptions(items, selected) {
    return items
      .map(function (it) {
        var val = typeof it === "object" ? it.value : it;
        var label = typeof it === "object" ? it.label : it;
        return '<option value="' + esc(val) + '"' + (selected === val ? " selected" : "") + ">" + esc(label) + "</option>";
      })
      .join("");
  }

  function normalizeDateValue(v) {
    var s = String(v == null ? "" : v).trim();
    if (!s) return "";
    s = s.replace(/\//g, "-");
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) return "";
    return m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2);
  }

  function bindDateRangePickers(root) {
    root = root || app;
    root.querySelectorAll('.date-range .input:not([type="date"]):not([data-date-bound])').forEach(function (input) {
      input.dataset.dateBound = "1";
      var range = input.closest(".date-range");
      if (!range) return;
      range.style.position = "relative";

      var native = document.createElement("input");
      native.type = "date";
      native.className = "date-range-native";
      native.tabIndex = -1;
      native.setAttribute("aria-hidden", "true");
      range.appendChild(native);

      var opening = false;
      var syncNative = function () {
        native.value = normalizeDateValue(input.value);
      };
      var syncVisible = function () {
        input.value = native.value || "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      };
      var openPicker = function () {
        if (opening) return;
        opening = true;
        syncNative();
        var opened = false;
        if (typeof native.showPicker === "function") {
          try {
            native.showPicker();
            opened = true;
          } catch (e) {}
        }
        if (!opened) {
          native.focus();
          native.click();
        }
        setTimeout(function () {
          opening = false;
        }, 0);
      };

      input.addEventListener("focus", openPicker);
      input.addEventListener("click", openPicker);
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
          e.preventDefault();
          openPicker();
        }
      });
      input.addEventListener("input", syncNative);
      input.addEventListener("change", syncNative);
      native.addEventListener("change", syncVisible);
      native.addEventListener("input", syncVisible);
      syncNative();
    });
  }

  function pagination(route, total, pageSize) {
    pageSize = pageSize || 10;
    var cur = state.page[route] || 1;
    var pages = Math.max(1, Math.ceil(total / pageSize));
    if (cur > pages) cur = pages;
    var html =
      '<span class="total">共 ' + total + " 条</span>" +
      '<button class="page-btn" data-page="' + (cur - 1) + '"' + (cur <= 1 ? " disabled" : "") + ">上一页</button>";
    var start = Math.max(1, cur - 2);
    var end = Math.min(pages, start + 4);
    start = Math.max(1, end - 4);
    for (var i = start; i <= end; i++) {
      html += '<button class="page-btn' + (i === cur ? " current" : "") + '" data-page="' + i + '">' + i + "</button>";
    }
    html +=
      '<button class="page-btn" data-page="' + (cur + 1) + '"' + (cur >= pages ? " disabled" : "") + ">下一页</button>" +
      '<span class="jump">跳至 <input class="input" type="number" min="1" max="' + pages + '" value="' + cur + '" data-jump> 页</span>' +
      '<span>每页 ' + pageSize + " 条</span>";
    return html;
  }

  function bindPagination(container, route, total, pageSize) {
    if (!container) return;
    container.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-page]");
      if (btn && !btn.disabled) {
        var p = parseInt(btn.getAttribute("data-page"), 10);
        state.page[route] = p;
        render();
      }
    });
    container.addEventListener("change", function (e) {
      if (e.target.matches("[data-jump]")) {
        var p = parseInt(e.target.value, 10) || 1;
        var pages = Math.max(1, Math.ceil(total / pageSize));
        state.page[route] = Math.min(Math.max(1, p), pages);
        render();
      }
    });
  }

  /* 按可用高度计算表格每页行数，让页面撑满一屏 */
  function fitRows(chrome) {
    var c = app.querySelector(".content");
    var avail = Math.max(140, c.clientHeight - (chrome || 150));
    return Math.max(6, Math.min(40, Math.floor(avail / 37)));
  }

  /* 让一组折线图均匀增高，填满整页 */
  function fillChartGroup(items) {
    items = items || [];
    items.forEach(function (it) {
      Charts.line(it.el, it.cfg);
    });
    for (var iter = 0; iter < 8; iter++) {
      var c = app.querySelector(".content");
      var cRect = c.getBoundingClientRect();
      var lastRect = c.lastElementChild.getBoundingClientRect();
      var gap = Math.floor(cRect.bottom - 18 - lastRect.bottom);
      if (gap <= 4 || !items.length) break;
      var per = Math.max(8, Math.floor(gap / items.length));
      items.forEach(function (it) {
        var h = (it.cfg.height || 185) + per;
        if (h > (it.maxH || 560)) h = it.maxH || 560;
        it.cfg.height = h;
      });
      items.forEach(function (it) {
        Charts.line(it.el, it.cfg);
      });
    }
    // 回退校正：确保内容不超出视口（避免出现竖向滚动条）
    for (var fix = 0; fix < 4; fix++) {
      var cc = app.querySelector(".content");
      var over = cc.scrollHeight - cc.clientHeight;
      if (over <= 1) break;
      items.forEach(function (it) {
        var dec = Math.max(1, over);
        it.cfg.height = Math.max(120, (it.cfg.height || 185) - dec);
      });
      items.forEach(function (it) {
        Charts.line(it.el, it.cfg);
      });
    }
  }

  function tag(status) {
    var map = {
      已支付: ["tag--success", "dot--green"],
      正常: ["tag--success", "dot--green"],
      已发送: ["tag--success", "dot--green"],
      上线: ["tag--success", "dot--green"],
      测试: ["tag--warning", "dot--orange"],
      定时: ["tag--warning", "dot--orange"],
      已读: ["tag--info", "dot--gray"],
      付费: ["tag--primary", "dot--green"],
      未读: ["tag--warning", "dot--orange"],
      待支付: ["tag--warning", "dot--orange"],
      申请中: ["tag--warning", "dot--orange"],
      退款中: ["tag--warning", "dot--orange"],
      未申请: ["tag--info", "dot--gray"],
      已开票: ["tag--info", "dot--gray"],
      停用: ["tag--danger", "dot--red"],
      交易关闭: ["tag--info", "dot--gray"],
      已退款: ["tag--info", "dot--gray"],
      已过期: ["tag--info", "dot--gray"],
      下线: ["tag--info", "dot--gray"],
      草稿: ["tag--info", "dot--gray"],
      未发送: ["tag--info", "dot--gray"],
      我的草稿: ["tag--info", "dot--gray"],
      试用: ["tag--warning", "dot--orange"]
    };
    var m = map[status];
    if (!m) return '<span class="tag tag--info">' + esc(status) + "</span>";
    return '<span class="tag ' + m[0] + '"><span class="dot ' + m[1] + '"></span>' + esc(status) + "</span>";
  }

  /* ---------- 路由 ---------- */
  var ROUTES = {};
  var currentRoute = "";

  function findNav(route) {
    if (route === "api/create") {
      return {
        group: "",
        title: apiCreatePageTitle(state.editApi),
        parentTitle: "接口管理",
        parentRoute: "api/list",
        activeRoute: "api/list"
      };
    }
    if (route === "api/test") {
      return {
        group: "",
        title: "接口测试",
        parentTitle: "接口管理",
        parentRoute: "api/list",
        activeRoute: "api/list"
      };
    }
    var out = null;
    D.nav.forEach(function (item) {
      if (item.route === route) {
        out = { group: "", title: item.title, badge: item.badge };
      } else if (item.children) {
        item.children.forEach(function (c) {
          if (c.route === route) {
            out = { group: item.title, title: c.title };
          }
        });
      }
    });
    return out || { group: "", title: route };
  }

  function render() {
    if (!state.user) {
      renderLogin();
      return;
    }
    var route = currentRoute || "statistics/api";
    var r = ROUTES[route] || ROUTES["statistics/api"];
    var nav = findNav(route);
    var contentCls =
      route === "notice"
        ? "content content--flow"
        : route === "api/create"
        ? "content content--flow content--api-create"
        : route === "api/test"
        ? "content content--api-test"
        : "content";
    var html =
      '<div class="layout">' +
      renderSidebar(nav.activeRoute || route) +
      '<div class="main">' +
      renderTopbar(nav) +
      '<div class="' + contentCls + '" id="content-slot">' +
      "</div></div></div>";
    app.innerHTML = html;
    document.getElementById("content-slot").innerHTML = r ? r.render() : "";
    bindSidebar();
    bindTopbar();
    if (r && r.after) r.after(route);
    bindDateRangePickers(app);
  }

  function syncRouteHash(route) {
    try {
      var next = "#/" + route;
      if (location.hash !== next) history.replaceState(null, "", next);
    } catch (e) {}
  }

  function renderLogin() {
    app.innerHTML =
      '<div class="login-wrap"><div class="login-card">' +
      '<div class="login-brand"><div class="login-logo">五</div><div class="login-title">五度易链 API 开放平台</div></div>' +
      '<div class="login-sub">运营管理后台 · 请使用管理员账号登录</div>' +
      "<form id='login-form'>" +
      '<div class="login-field"><label>账号</label><input class="input" id="login-account" autocomplete="username" style="width:100%" placeholder="请输入管理员账号" value="admin"></div>' +
      '<div class="login-field"><label>密码</label><input class="input" id="login-pwd" type="password" autocomplete="current-password" style="width:100%" placeholder="请输入密码" value="Dowell@123"></div>' +
      '<div class="login-actions"><button class="btn btn--primary btn--block" id="login-btn">登 录</button></div>' +
      "</form>" +
      '<div class="login-tip">测试账号 admin / Dowell@123</div>' +
      "</div></div>";
    var doLogin = function () {
      var acc = document.getElementById("login-account").value.trim();
      var pwd = document.getElementById("login-pwd").value;
      if (!acc || !pwd) {
        toast("请输入账号和密码");
        return;
      }
      state.user = { account: acc, name: acc === "admin" ? "管理员" : acc };
      try {
        sessionStorage.setItem("op_admin", acc);
      } catch (e) {}
      currentRoute = "statistics/api";
      toast("登录成功");
      render();
    };
    document.getElementById("login-form").addEventListener("submit", function (e) {
      e.preventDefault();
      doLogin();
    });
  }

  function renderSidebar(route) {
    var nav = "";
    D.nav.forEach(function (item, idx) {
      if (item.children) {
        var open = item.children.some(function (c) {
          return c.route === route;
        });
        nav +=
          '<div class="nav-group' + (open ? " open" : "") + '" data-group="' + idx + '">' +
          '<div class="nav-item">' +
          '<span class="nav-icon">' + icon(item.icon || "grid") + "</span>" +
          "<span>" + esc(item.title) + "</span>" +
          '<span class="nav-caret">' + icon("chevron") + "</span></div>" +
          '<div class="nav-children">';
        item.children.forEach(function (c) {
          nav +=
            '<div class="nav-item' + (c.route === route ? " active" : "") + '" data-route="' + c.route + '">' +
            "<span>" + esc(c.title) + "</span></div>";
        });
        nav += "</div></div>";
      } else {
        nav +=
          '<div class="nav-item' + (item.route === route ? " active" : "") + '" data-route="' + item.route + '">' +
          '<span class="nav-icon">' + icon(item.icon || "grid") + "</span>" +
          "<span>" + esc(item.title) + "</span>" +
          (item.badge ? '<span class="nav-badge">' + item.badge + "</span>" : "") +
          "</div>";
      }
    });
    return (
      '<aside class="sidebar">' +
      '<div class="sidebar-brand"><div class="brand-logo">五</div><div class="brand-name">API开放平台</div></div>' +
      '<nav class="sidebar-nav">' +
      nav +
      "</nav></aside>"
    );
  }

  function renderTopbar(nav) {
    var bc =
      '<span>运营管理后台</span>' +
      (nav.group ? '<span class="sep">/</span><span>' + esc(nav.group) + "</span>" : "") +
      (nav.parentRoute ? '<span class="sep">/</span><span class="breadcrumb-link" data-crumb-route="' + nav.parentRoute + '">' + esc(nav.parentTitle) + "</span>" : "") +
      '<span class="sep">/</span><b>' + esc(nav.title) + "</b>";
    return (
      '<header class="topbar">' +
      '<div class="breadcrumb">' + bc + "</div>" +
      '<div class="topbar-right">' +
      '<div class="topbar-search">' + icon("search") + '<input placeholder="搜索菜单 / 用户 / 订单编号"></div>' +
      '<div class="user-menu" id="user-menu">' +
      '<span class="avatar">' + esc(state.user.name.slice(0, 1)) + "</span>" +
      '<span class="user-name">' + esc(state.user.name) + "</span>" +
      '<span style="color:var(--text-3);display:inline-flex">' + icon("chevronDown") + "</span></div>" +
      "</div></header>"
    );
  }

  function bindSidebar() {
    app.querySelectorAll("[data-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        currentRoute = el.getAttribute("data-route");
        state.page[currentRoute] = 1;
        syncRouteHash(currentRoute);
        render();
      });
    });
    app.querySelectorAll("[data-group]").forEach(function (el) {
      el.addEventListener("click", function () {
        el.classList.toggle("open");
      });
    });
  }

  function bindTopbar() {
    app.querySelectorAll("[data-crumb-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        currentRoute = el.getAttribute("data-crumb-route");
        syncRouteHash(currentRoute);
        render();
      });
    });
    var um = document.getElementById("user-menu");
    if (um) {
      um.addEventListener("click", function (e) {
        e.stopPropagation();
        var mask = openModal({
          title: "账号信息",
          size: "modal--sm",
          body:
            '<div class="desc-grid" style="padding:8px 0">' +
            '<div class="desc-item"><div class="k">当前账号</div><div class="v">' + esc(state.user.account) + "</div></div>" +
            '<div class="desc-item"><div class="k">角色</div><div class="v">超级管理员</div></div>' +
            '<div class="desc-item"><div class="k">登录时间</div><div class="v">2026-08-06 14:30</div></div>' +
            '<div class="desc-item"><div class="k">登录 IP</div><div class="v">10.20.30.40</div></div>' +
            "</div>",
          footer:
            '<button class="btn btn--ghost" data-cancel>取消</button>' +
            '<button class="btn btn--danger" id="logout-btn">' + icon("logout") + "安全退出</button>"
        });
        mask.querySelector("[data-cancel]").addEventListener("click", function () {
          closeModal(mask);
        });
        mask.querySelector("#logout-btn").addEventListener("click", function () {
          state.user = null;
          closeModal(mask);
          render();
        });
      });
    }
  }

  /* ---------- 通用页面骨架 ---------- */
  function pageHead(title, desc, extra) {
    return (
      '<div class="page-head"><div><div class="page-title">' + esc(title) + "</div>" +
      "</div><div>" + (extra || "") + "</div></div>"
    );
  }

  function filterBar(items, actions) {
    return (
      '<div class="card"><div class="filter-bar">' +
      items.join("") +
      '<div class="filter-actions">' +
      (actions || "") +
      "</div></div></div>"
    );
  }

  function statCards(cards) {
    var icons = ["chart", "users", "wallet", "grid"];
    var html = '<div class="stat-grid">';
    cards.forEach(function (c, i) {
      html +=
        '<div class="stat-card"><div class="icon">' + icon(icons[i % icons.length]) + "</div>" +
        '<div class="label">' + esc(c.label) + "</div>" +
        '<div class="value">' + esc(c.value) + "<small>" + esc(c.unit || "") + "</small></div>" +
        '<div class="trend"><span class="' + (c.up ? "up" : "down") + '">' +
        icon(c.up ? "arrowUp" : "arrowDown") + esc(c.delta) +
        "</span><span>较上一周期</span></div>" +
        "</div>";
    });
    return html + "</div>";
  }

  function chartCard(title, right, body) {
    return (
      '<div class="chart-card"><div class="chart-head"><div class="chart-title">' + esc(title) + "</div>" +
      (right || "") +
      '</div><div class="chart-body">' + body + "</div></div>"
    );
  }

  /* ================= 登录状态下的页面 ================= */

  /* ---- 数据统计 · API服务 ---- */
  ROUTES["statistics/api"] = {
    render: function () {
      var s = D.stats;
      var html =
        pageHead("API服务", "数据统计 · 接口调用与计费情况概览") +
        '<div class="tabs">' +
        '<div class="tab-item' + (state.apiTab === "overview" ? " active" : "") + '" data-tab="overview">API调用统计</div>' +
        '<div class="tab-item' + (state.apiTab === "user" ? " active" : "") + '" data-tab="user">用户统计</div>' +
        '<div class="tab-item' + (state.apiTab === "income" ? " active" : "") + '" data-tab="income">收入统计</div>' +
        "</div>";
      if (state.apiTab === "overview") {
        html +=
          statCards(s.api.cards) +
          '<div class="chart-grid">' +
          '<div class="card"><div class="card-head"><div class="card-title">API调用量 top10</div></div><div class="card-body"><div class="rank-list">' +
          s.api.top10
            .map(function (r, i) {
              var max = s.api.top10[0].calls;
              var pct = Math.round((r.calls / max) * 100);
              return (
                '<div class="rank-item' + (i < 3 ? " top" + (i + 1) : "") + '">' +
                '<span class="rank-no">' + (i + 1) + "</span>" +
                '<span class="rank-name">' + esc(r.name) + "</span>" +
                '<span class="rank-bar"><i style="width:' + pct + '%"></i></span>' +
                '<span class="rank-val">' + r.calls.toLocaleString() + " 次</span>" +
                "</div>"
              );
            })
            .join("") +
          "</div></div></div>" +
          '<div class="chart-card"><div class="chart-head"><div class="chart-title">调用量趋势图</div>' +
          '<div class="legend"><span><i style="background:#1677ff"></i>总调用量</span><span><i style="background:#22c55e"></i>付费调用</span></div></div>' +
          '<div class="chart-body" id="chart-call"></div></div>' +
          '<div class="chart-card chart-card--wide"><div class="chart-head"><div class="chart-title">计费次数趋势图</div>' +
          '<div class="legend"><span><i style="background:#1677ff"></i>计费次数</span><span><i style="background:#f59e0b"></i>余额扣费</span></div></div>' +
          '<div class="chart-body" id="chart-fee"></div></div>' +
          "</div>";
      } else if (state.apiTab === "user") {
        html +=
          statCards(s.user.cards) +
          '<div class="chart-grid">' +
          s.user.trends
            .map(function (t, i) {
              return chartCard(t.title, "", '<div class="chart-body" id="chart-user-' + i + '"></div>');
            })
            .join("") +
          "</div>";
      } else {
        html +=
          statCards(s.income.cards) +
          '<div class="chart-stack">' +
          chartCard(
            "收入分布",
            '<div class="legend"><span>近 7 日</span></div>',
            '<div id="chart-dist" class="chart-body--center"></div>'
          ) +
          '<div class="chart-card"><div class="chart-head"><div class="chart-title">收入情况</div>' +
          '<div class="legend"><span><i style="background:#1677ff"></i>实收金额</span><span><i style="background:#22c55e"></i>充值金额</span></div></div>' +
          '<div class="chart-body" id="chart-income"></div></div>' +
          "</div>";
      }
      return html;
    },
    after: function () {
      var s = D.stats;
      var tabs = app.querySelectorAll("[data-tab]");
      tabs.forEach(function (t) {
        t.addEventListener("click", function () {
          state.apiTab = t.getAttribute("data-tab");
          render();
        });
      });
      if (state.apiTab === "overview") {
        fillChartGroup([
          {
            el: document.getElementById("chart-call"),
            cfg: {
              labels: s.api.callTrend.map(function (d) { return d.label; }),
              series: [
                { name: "总调用量", values: s.api.callTrend.map(function (d) { return d.v1; }) },
                { name: "付费调用", color: "#22c55e", values: s.api.callTrend.map(function (d) { return d.v2; }) }
              ]
            }
          },
          {
            el: document.getElementById("chart-fee"),
            cfg: {
              labels: s.api.feeTrend.map(function (d) { return d.label; }),
              series: [
                { name: "计费次数", values: s.api.feeTrend.map(function (d) { return d.v1; }) },
                { name: "余额扣费", color: "#f59e0b", values: s.api.feeTrend.map(function (d) { return d.v2; }) }
              ]
            }
          }
        ]);
      } else if (state.apiTab === "user") {
        fillChartGroup(
          s.user.trends.map(function (t, i) {
            return {
              el: document.getElementById("chart-user-" + i),
              cfg: {
                labels: ["08-01", "08-02", "08-03", "08-04", "08-05", "08-06", "08-07"],
                series: [{ values: t.series }]
              }
            };
          })
        );
      } else {
        Charts.donut(document.getElementById("chart-dist"), {
          data: [
            { name: "余额充值", value: s.income.distribution[0].value, color: "#1677ff" },
            { name: "接口套餐", value: s.income.distribution[1].value, color: "#22c55e" },
            { name: "包年套餐", value: s.income.distribution[2].value, color: "#f59e0b" }
          ],
          centerValue: "1.40亿",
          centerLabel: "近7日总收入"
        });
        fillChartGroup([
          {
            el: document.getElementById("chart-income"),
            cfg: {
              labels: s.income.trend.map(function (d) { return d.label; }),
              series: [
                { name: "实收金额", values: s.income.trend.map(function (d) { return d.v1; }) },
                { name: "充值金额", color: "#22c55e", values: s.income.trend.map(function (d) { return d.v2; }) }
              ]
            }
          }
        ]);
      }
    }
  };

  /* ---- 数据统计 · 数据定制 ---- */
  ROUTES["statistics/custom"] = {
    render: function () {
      var s = D.stats.custom;
      return (
        pageHead("数据定制", "数据统计 · 用户与页面浏览情况") +
        statCards(s.cards) +
        '<div class="chart-stack">' +
        s.trends
          .map(function (t, i) {
            return chartCard(t.title, "", '<div class="chart-body" id="chart-custom-' + i + '"></div>');
          })
          .join("") +
        "</div>"
      );
    },
    after: function () {
      var s = D.stats.custom;
      fillChartGroup(
        s.trends.map(function (t, i) {
          return {
            el: document.getElementById("chart-custom-" + i),
            cfg: {
              labels: ["08-01", "08-02", "08-03", "08-04", "08-05", "08-06", "08-07"],
              series: [{ values: t.series }]
            }
          };
        })
      );
    }
  };

  /* ---- 用户列表 ---- */
  function userListData() {
    var route = "user/list";
    var f = state.filter[route] || (state.filter[route] = {});
    var rows = D.users;
    if (f.keyword) {
      rows = rows.filter(function (u) {
        return (
          String(u.id).indexOf(f.keyword) >= 0 ||
          String(u.account).indexOf(f.keyword) >= 0 ||
          String(u.customer).indexOf(f.keyword) >= 0 ||
          String(u.followup).indexOf(f.keyword) >= 0
        );
      });
    }
    if (f.type) {
      rows = rows.filter(function (u) {
        return u.type === f.type;
      });
    }
    if (f.trial) {
      rows = rows.filter(function (u) {
        return f.trial === "是" ? u.trial : !u.trial;
      });
    }
    if (f.mark) {
      rows = rows.filter(function (u) {
        return u.mark === f.mark;
      });
    }
    if (f.sales) {
      rows = rows.filter(function (u) {
        return u.sales === f.sales;
      });
    }
    rows = rows.slice();
    var sort = state.userSort || {};
    if (sort.key && sort.dir) {
      var key = sort.key;
      var dir = sort.dir === 1 ? 1 : -1;
      rows.sort(function (a, b) {
        var av = parseFloat(a[key]);
        var bv = parseFloat(b[key]);
        if (isNaN(av)) av = key === "regTime" || key === "trialTime" ? -Infinity : -1;
        if (isNaN(bv)) bv = key === "regTime" || key === "trialTime" ? -Infinity : -1;
        if (av === bv) return 0;
        return av < bv ? -dir : dir;
      });
    } else {
      // 默认按注册时间由近到远
      rows.sort(function (a, b) {
        if (a.regTime !== b.regTime) return a.regTime < b.regTime ? 1 : -1;
        return a.id - b.id;
      });
    }
    return { rows: rows, total: rows.length };
  }

  function userOrders(u) {
    return D.orders.filter(function (o) {
      return o.userId === u.id;
    });
  }

  function userOrderRoute(id) {
    return "user/orders/" + id;
  }

  function orderInvoice(o) {
    return !o.invoice || o.invoice === "-" ? "未申请" : o.invoice;
  }

  function orderInterfaceText(o) {
    return o.interfaces && o.interfaces.length ? o.interfaces.join("、") : "-";
  }

  function orderFilterValue(o, key) {
    if (key === "invoice") return orderInvoice(o);
    if (key === "interfaces") return orderInterfaceText(o);
    if (key === "openCount") return String(o.openCount == null ? "-" : o.openCount);
    return String(o[key] == null || o[key] === "" ? "-" : o[key]);
  }

  function orderFilterLabel(key, value) {
    if (key === "amount" || key === "paidAmount") return money(value);
    if (key === "openCount") return numVal(value);
    return value;
  }

  function orderFilterOptions(orders, key) {
    var seen = {};
    var opts = [];
    orders.forEach(function (o) {
      var values = key === "interfaces" && o.interfaces && o.interfaces.length ? o.interfaces.slice() : [orderFilterValue(o, key)];
      values.forEach(function (val) {
        val = val == null || val === "" ? "-" : String(val);
        if (seen[val]) return;
        seen[val] = true;
        opts.push({
          value: val,
          label: orderFilterLabel(key, val)
        });
      });
    });
    opts.sort(function (a, b) {
      var av = key === "amount" || key === "paidAmount" || key === "openCount" ? parseFloat(a.value) : NaN;
      var bv = key === "amount" || key === "paidAmount" || key === "openCount" ? parseFloat(b.value) : NaN;
      if (!isNaN(av) && !isNaN(bv)) return av - bv;
      return a.label.localeCompare(b.label, "zh-CN");
    });
    return opts;
  }

  function orderSortValue(o, key) {
    if (key === "interfaces") return orderInterfaceText(o);
    if (key === "invoice") return orderInvoice(o);
    if (key === "amount" || key === "paidAmount" || key === "openCount") {
      var n = parseFloat(o[key]);
      return isNaN(n) ? -Infinity : n;
    }
    return String(o[key] == null || o[key] === "" ? "-" : o[key]);
  }

  function orderListData(u) {
    var route = userOrderRoute(u.id);
    var f = state.filter[route] || (state.filter[route] = {});
    var rows = userOrders(u);
    Object.keys(f).forEach(function (key) {
      var selected = f[key];
      if (!selected) return;
      rows = rows.filter(function (o) {
        if (key === "interfaces") {
          if (selected === "-") return !o.interfaces || !o.interfaces.length;
          return !!(o.interfaces && o.interfaces.indexOf(selected) >= 0);
        }
        return orderFilterValue(o, key) === selected;
      });
    });
    rows = rows.slice();
    var sort = state.orderSort[route] || {};
    if (sort.key && sort.dir) {
      var dir = sort.dir === 1 ? 1 : -1;
      rows.sort(function (a, b) {
        var av = orderSortValue(a, sort.key);
        var bv = orderSortValue(b, sort.key);
        if (typeof av === "number" && typeof bv === "number") {
          if (av === bv) return 0;
          return av < bv ? -dir : dir;
        }
        var cmp = String(av).localeCompare(String(bv), "zh-CN");
        return cmp * dir;
      });
    } else {
      rows.sort(function (a, b) {
        if (a.time !== b.time) return a.time < b.time ? 1 : -1;
        return a.no < b.no ? 1 : -1;
      });
    }
    return { rows: rows, total: rows.length };
  }

  function pickUserOrder(u, preferRecharge) {
    var orders = userOrders(u);
    if (!orders.length) return null;
    if (preferRecharge) {
      return orders.find(function (o) {
        return o.type === "余额充值";
      }) || orders[0];
    }
    return orders.find(function (o) {
      return o.type !== "余额充值";
    }) || orders[0];
  }

  function interfaceTagsHtml(items) {
    var list = items || [];
    if (!list.length) return '<span class="iface-empty">-</span>';
    return (
      '<div class="iface-tags" data-iface-tags title="' + esc(list.join("、")) + '">' +
      list
        .map(function (name) {
          return '<span class="iface-tag" data-iface-tag>' + esc(name) + "</span>";
        })
        .join("") +
      '<span class="iface-more" data-iface-more hidden></span>' +
      "</div>"
    );
  }

  function fitInterfaceTags() {
    app.querySelectorAll("[data-iface-tags]").forEach(function (wrap) {
      var tags = Array.prototype.slice.call(wrap.querySelectorAll("[data-iface-tag]"));
      var more = wrap.querySelector("[data-iface-more]");
      if (!tags.length || !more) return;

      tags.forEach(function (tagEl) {
        tagEl.style.display = "inline-flex";
        tagEl.style.maxWidth = "";
      });
      more.hidden = true;
      more.style.display = "none";
      more.textContent = "";

      if (!wrap.clientWidth || wrap.scrollWidth <= wrap.clientWidth) return;

      for (var visible = tags.length - 1; visible >= 1; visible--) {
        tags.forEach(function (tagEl, idx) {
          tagEl.style.display = idx < visible ? "inline-flex" : "none";
          tagEl.style.maxWidth = "";
        });
        more.textContent = "+" + (tags.length - visible);
        more.hidden = false;
        more.style.display = "inline-flex";

        if (visible === 1) {
          var available = wrap.clientWidth - more.offsetWidth - 4;
          if (available >= 48) tags[0].style.maxWidth = available + "px";
        }

        if (visible === 0 || wrap.scrollWidth <= wrap.clientWidth) break;
      }

      if (wrap.scrollWidth > wrap.clientWidth) {
        tags.forEach(function (tagEl) {
          tagEl.style.display = "none";
          tagEl.style.maxWidth = "";
        });
        more.textContent = "+" + tags.length;
        more.hidden = false;
        more.style.display = "inline-flex";
      }
    });
  }

  function syncOrderExpandPanels() {
    app.querySelectorAll(".order-focus-wrap .expand-panel").forEach(function (panel) {
      panel.style.width = "";
      panel.style.height = "";
      panel.style.transform = "";
    });
    fitInterfaceTags();
  }

  function getUserTableScrollLeft() {
    var wrap = app.querySelector("[data-user-table-wrap]");
    return wrap ? wrap.scrollLeft : state.userListScrollLeft || 0;
  }

  function restoreUserTableScrollLeft(left) {
    var wrap = app.querySelector("[data-user-table-wrap]");
    if (!wrap) return;
    wrap.scrollLeft = Math.max(0, left || 0);
    syncOrderExpandPanels();
    if (window.requestAnimationFrame) window.requestAnimationFrame(syncOrderExpandPanels);
  }

  function renderKeepUserTableScroll() {
    state.userListScrollLeft = getUserTableScrollLeft();
    render();
    restoreUserTableScrollLeft(state.userListScrollLeft);
  }

  function resetThfMenu(menu) {
    menu.style.left = "";
    menu.style.top = "";
    menu.style.right = "";
    menu.style.maxHeight = "";
    menu.style.minWidth = "";
    menu.style.overflowY = "";
  }

  function closeThfMenus(except) {
    app.querySelectorAll(".thf-menu.show").forEach(function (m) {
      if (m === except) return;
      m.classList.remove("show");
      resetThfMenu(m);
    });
  }

  function positionThfMenu(trigger, menu) {
    menu.classList.add("show");
    menu.style.left = "0";
    menu.style.top = "0";
    menu.style.right = "auto";
    menu.style.minWidth = "";
    menu.style.maxHeight = "";
    menu.style.overflowY = "";

    var rect = trigger.getBoundingClientRect();
    var width = Math.max(menu.offsetWidth || 120, rect.width, 120);
    var left = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - width - 8));
    var below = window.innerHeight - rect.bottom - 8;
    var above = rect.top - 8;
    var openAbove = below < 150 && above > below;
    var maxHeight = Math.max(120, openAbove ? above : below);
    var menuHeight = Math.min(menu.scrollHeight || maxHeight, maxHeight);
    var top = openAbove ? Math.max(8, rect.top - menuHeight - 4) : rect.bottom + 4;

    menu.style.left = Math.floor(left) + "px";
    menu.style.top = Math.floor(top) + "px";
    menu.style.minWidth = Math.ceil(width) + "px";
    menu.style.maxHeight = Math.floor(maxHeight) + "px";
    menu.style.overflowY = "auto";
  }

  function userOrderPanelHtml(u) {
    var allOrders = userOrders(u);
    var orderRoute = userOrderRoute(u.id);
    var orderPageSize = 20;
    var data = orderListData(u);
    var total = data.total;
    var orderPage = state.page[orderRoute] || 1;
    var orderPages = Math.max(1, Math.ceil(total / orderPageSize));
    if (orderPage > orderPages) orderPage = orderPages;
    var orders = data.rows.slice((orderPage - 1) * orderPageSize, orderPage * orderPageSize);
    var rowsHtml = orders.length
      ? orders
          .map(function (o) {
            var typeCls =
              o.type === "接口套餐"
                ? "order-row--pkg"
                : o.type === "包年套餐"
                  ? "order-row--year"
                  : "order-row--balance";
            var invoice = orderInvoice(o);
            return (
              '<tr class="order-row ' + typeCls + '">' +
              "<td class='cell-main' style='font-variant-numeric:tabular-nums'><span class='link' data-op-detail='" + esc(o.no) + "'>" + esc(o.no) + "</span></td>" +
              "<td>" + tag(o.openType) + "</td>" +
              "<td>" + esc(o.type) + "</td>" +
              "<td>" + interfaceTagsHtml(o.interfaces) + "</td>" +
              "<td>" + numVal(o.openCount) + "</td>" +
              '<td class="money">' + money(o.amount) + "</td>" +
              '<td class="money">' + money(o.paidAmount) + "</td>" +
              "<td>" + esc(o.payMethod) + "</td>" +
              "<td>" + tag(o.status) + "</td>" +
              "<td>" + tag(invoice) + "</td>" +
              "<td>" + esc(o.time) + "</td>" +
              "</tr>"
            );
          })
          .join("")
      : '<tr><td colspan="11"><div class="table-empty">暂无关联订单</div></td></tr>';
    return (
      '<div class="expand-panel">' +
      '<div class="table-wrap order-list-wrap"><table class="table table--nested"><thead><tr>' +
      userOrderTheadHtml(orderRoute, allOrders) +
      "</tr></thead><tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      '<div class="pagination pagination--nested" id="page-user-orders-' + u.id + '">' +
      pagination(orderRoute, total, orderPageSize) +
      "</div>" +
      "</div>"
    );
  }

  function sortIndFrom(sort, key) {
    var s = sort || {};
    if (s.key === key) {
      return s.dir === 1
        ? '<span class="sort-ind up">' + icon("arrowUp") + "</span>"
        : s.dir === 2
          ? '<span class="sort-ind down">' + icon("arrowDown") + "</span>"
          : "";
    }
    return '<span class="sort-ind">' + icon("sort") + "</span>";
  }

  function sortInd(key) {
    return sortIndFrom(state.userSort || {}, key);
  }

  function thFilterHtml(key, name, options, selected) {
    var opts = options
      .map(function (o) {
        return (
          '<div class="thf-opt' + (selected === o ? " active" : "") + '" data-thf-opt="' + esc(o) + '">' +
          esc(o) +
          "</div>"
        );
      })
      .join("");
    return (
      '<div class="thf' + (selected ? " active" : "") + '" data-thf="' + key + '">' +
      '<span class="thf-name">' + name + "</span>" +
      '<span class="thf-icon">' + icon("filter") + "</span>" +
      '<div class="thf-menu" data-thf-menu="' + key + '">' +
      '<div class="thf-opt' + (!selected ? " active" : "") + '" data-thf-opt="">全部</div>' +
      opts +
      "</div></div>"
    );
  }

  function orderFilterHtml(key, name, options, selected) {
    var opts = options
      .map(function (o) {
        return (
          '<div class="thf-opt' + (selected === o.value ? " active" : "") + '" data-order-thf-opt="' + esc(o.value) + '">' +
          esc(o.label) +
          "</div>"
        );
      })
      .join("");
    return (
      '<span class="thf order-th-filter' + (selected ? " active" : "") + '" data-order-thf="' + key + '" title="筛选">' +
      '<span class="thf-name order-th-name">' + esc(name) + "</span>" +
      '<span class="thf-icon">' + icon("filter") + "</span>" +
      '<div class="thf-menu order-thf-menu" data-order-thf-menu="' + key + '">' +
      '<div class="thf-opt' + (!selected ? " active" : "") + '" data-order-thf-opt="">全部</div>' +
      opts +
      "</div></span>"
    );
  }

  function orderThHtml(route, key, name, options, cfg) {
    cfg = cfg || {};
    var selected = (state.filter[route] || {})[key] || "";
    var hasSort = cfg.sort !== false;
    var hasFilter = cfg.filter !== false;
    return (
      '<th class="order-th">' +
      '<div class="order-th-head">' +
      (hasSort
        ? '<span class="order-th-sort" data-order-sort="' + key + '" title="点击排序">' +
          '<span class="order-th-name">' + esc(name) + "</span>" +
          sortIndFrom(state.orderSort[route] || {}, key) +
          "</span>"
        : hasFilter
          ? orderFilterHtml(key, name, options, selected)
          : '<span class="order-th-name">' + esc(name) + "</span>") +
      (hasSort && hasFilter ? orderFilterHtml(key, name, options, selected) : "") +
      "</div></th>"
    );
  }

  function userOrderTheadHtml(route, allOrders) {
    return (
      "<th>订单编号</th>" +
      orderThHtml(route, "openType", "开通类型", orderFilterOptions(allOrders, "openType"), { sort: false }) +
      orderThHtml(route, "type", "订单类型", orderFilterOptions(allOrders, "type"), { sort: false }) +
      orderThHtml(route, "interfaces", "选择接口", orderFilterOptions(allOrders, "interfaces"), { sort: false }) +
      orderThHtml(route, "openCount", "开通次数", [], { filter: false }) +
      orderThHtml(route, "amount", "订单金额", [], { filter: false }) +
      orderThHtml(route, "paidAmount", "实付金额", [], { filter: false }) +
      orderThHtml(route, "payMethod", "支付方式", orderFilterOptions(allOrders, "payMethod"), { sort: false }) +
      orderThHtml(route, "status", "支付状态", orderFilterOptions(allOrders, "status"), { sort: false }) +
      orderThHtml(route, "invoice", "发票状态", orderFilterOptions(allOrders, "invoice"), { sort: false }) +
      orderThHtml(route, "time", "订单时间", [], { filter: false })
    );
  }

  function userListColgroup() {
    var widths = [46, 75, 145, 105, 112, 125, 130, 118, 110, 90, 125, 140, 130, 115, 145, 150, 95, 139];
    return (
      "<colgroup>" +
      widths
        .map(function (w) {
          return '<col style="width:' + w + 'px">';
        })
        .join("") +
      "</colgroup>"
    );
  }

  function userListPage() {
    var route = "user/list";
    var f = state.filter[route] || (state.filter[route] = {});
    var pageSize = fitRows(190);
    var data = userListData();
    var rows = data.rows;
    var total = data.total;
    var cur = state.page[route] || 1;
    var pages = Math.max(1, Math.ceil(total / pageSize));
    var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
    var expandedId = state.expandedUserId;
    var expandedUser = expandedId
      ? rows.find(function (u) {
          return u.id === expandedId;
        }) || D.users.find(function (u) {
          return u.id === expandedId;
        })
      : null;
    var visibleRows = expandedUser ? [expandedUser] : slice;

    var html =
      pageHead(
        "用户列表",
        "用户列表、申请试用、开通权益合并视图",
        '<button class="btn btn--primary" id="btn-add-user">' + icon("plus") + "添加账号</button>"
      ) +
      filterBar(
        [
          '<div class="search-input search-input--wide">' +
            icon("search") +
            '<input class="input" placeholder="请输入用户ID/账号/回访详情" data-f="keyword" value="' + esc(f.keyword || "") + '"></div>',
          '<div class="filter-item"><label>注册时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>',
          '<div class="filter-item"><label>开通时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>'
        ],
        '<button class="btn btn--ghost" id="btn-mark">客户标记</button>' +
        '<button class="btn btn--ghost" id="btn-export">' + icon("download") + "导出</button>"
      ) +
      '<div class="card"><div class="card-body--flush"><div class="table-wrap' + (expandedUser ? " user-table-wrap--focused" : "") + '" data-user-table-wrap><table class="table table--wide' + (expandedUser ? " table--user-focused" : "") + '">' +
      userListColgroup() +
      "<thead><tr>" +
      "<th></th>" +
      "<th>用户ID</th><th>账号/手机号</th><th>申请接口数量</th>" +
      '<th class="th-filter">' + thFilterHtml("type", "用户类型", ["普通用户", "试用用户", "付费用户"], f.type) + "</th>" +
      '<th class="sortable" data-sort="recharge">累计充值金额' + sortInd("recharge") + "</th>" +
      '<th class="sortable" data-sort="calls">累计调用次数' + sortInd("calls") + "</th>" +
      '<th class="sortable" data-sort="remain">剩余次数' + sortInd("remain") + "</th>" +
      "<th>账户余额</th>" +
      '<th class="th-filter">' + thFilterHtml("trial", "试用用户", ["是", "否"], f.trial) + "</th>" +
      "<th>客户名称</th><th>回访记录</th>" +
      '<th class="th-filter">' + thFilterHtml("mark", "客户标记", MARK_SETTINGS, f.mark) + "</th>" +
      '<th class="th-filter">' + thFilterHtml("sales", "销售分配", ["贺桂良", "蒋利", "刘浩"], f.sales) + "</th>" +
      '<th class="sortable" data-sort="trialTime">开通试用时间' + sortInd("trialTime") + "</th>" +
      '<th class="sortable" data-sort="regTime">账号注册时间' + sortInd("regTime") + "</th>" +
      "<th>账号状态</th><th>操作</th>" +
      "</tr></thead><tbody>";
    if (!visibleRows.length) {
      html += '<tr><td colspan="18"><div class="table-empty">暂无数据</div></td></tr>';
    }
    visibleRows.forEach(function (u) {
      var isOpen = state.expandedUserId === u.id;
      var isLastViewed = !state.expandedUserId && state.lastViewedUserId === u.id;
      html +=
        "<tr" + (isOpen ? ' class="row-open"' : isLastViewed ? ' class="row-last-viewed"' : "") + ">" +
        '<td><span class="row-expand-toggle' + (isOpen ? " open" : "") + '" data-expand="' + u.id + '" title="展开/收起关联订单">' + icon("chevron") + "</span></td>" +
        "<td class='cell-main'>" + u.id + "</td>" +
        "<td>" + esc(u.account) + "</td>" +
        "<td>" + u.applyCount + " 个</td>" +
        "<td>" + tag(u.type) + "</td>" +
        '<td class="money">' + money(u.recharge) + "</td>" +
        '<td class="money">' + num(u.calls) + "</td>" +
        '<td class="money">' + num(u.remain) + "</td>" +
        '<td class="money">' + money(u.balance) + "</td>" +
        "<td>" + (u.trial ? '<span class="tag tag--warning">是</span>' : '<span class="tag tag--info">否</span>') + "</td>" +
        "<td>" + (u.customer ? esc(u.customer) : "-") + "</td>" +
        "<td>" + (u.followup ? esc(u.followup) : "-") + "</td>" +
        "<td>" + (u.mark !== "-" ? tag(u.mark) : "-") + "</td>" +
        "<td>" + (u.sales !== "-" ? esc(u.sales) : "-") + "</td>" +
        "<td>" + esc(u.trialTime) + "</td>" +
        "<td>" + esc(u.regTime) + "</td>" +
        "<td>" + tag(u.status) + "</td>" +
        '<td><div class="ops ops--icon">' +
        '<span class="link link--icon" data-user-consume="' + u.id + '" title="消费记录">' + icon("invoice") + "</span>" +
        '<span class="link link--icon" data-user-balance="' + u.id + '" title="调整余额">' + icon("wallet") + "</span>" +
        '<span class="link link--icon" data-package="' + u.id + '" title="开通套餐">' + icon("gift") + "</span>" +
        '<span class="more-wrap"><span class="link link--icon" data-more="' + u.id + '" title="更多操作">' + icon("more") + "</span>" +
        '<div class="more-menu" data-menu="' + u.id + '">' +
        '<div data-act="follow" data-uid="' + u.id + '">' + icon("msg") + "客户回访</div>" +
        '<div data-act="detail" data-uid="' + u.id + '">' + icon("eye") + "用户详情</div>" +
        '<div data-act="login" data-uid="' + u.id + '">' + icon("login") + "模拟登录</div>" +
        '<div data-act="pwd" data-uid="' + u.id + '">' + icon("key") + "密码重置</div>" +
        '<div data-act="disable" data-uid="' + u.id + '">' + icon("ban") + "停用账号</div>" +
        "</div></span>" +
        "</div></td></tr>";
    });
    html += "</tbody></table></div>";
    if (expandedUser) {
      html += '<div class="order-focus-wrap">' + userOrderPanelHtml(expandedUser) + "</div>";
    }
    if (!expandedUser) {
      html += '<div class="pagination" id="page-user">' + pagination(route, total, pageSize) + "</div>";
    }
    html += "</div></div>";
    return html;
  }

  function toggleUserExpand(id) {
    var wrap = app.querySelector(".table-wrap");
    var left = wrap ? wrap.scrollLeft : 0;
    if (state.expandedUserId === id) {
      state.expandedUserId = null;
      state.lastViewedUserId = id;
    } else {
      state.expandedUserId = id;
      state.lastViewedUserId = null;
      state.page["user/orders/" + id] = 1;
    }
    render();
    var nw = app.querySelector(".table-wrap");
    if (nw) nw.scrollLeft = left;
  }

  function bindUserOrderHeader(u) {
    var orderRoute = userOrderRoute(u.id);
    var f = state.filter[orderRoute] || (state.filter[orderRoute] = {});
    app.querySelectorAll("[data-order-sort]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        var key = el.getAttribute("data-order-sort");
        var sort = state.orderSort[orderRoute] || {};
        var dir = sort.key === key ? ((sort.dir || 0) % 3) + 1 : 1;
        if (dir === 3) dir = 0;
        state.orderSort[orderRoute] = dir === 0 ? { key: null, dir: 0 } : { key: key, dir: dir };
        state.page[orderRoute] = 1;
        renderKeepUserTableScroll();
      });
    });
    app.querySelectorAll("[data-order-thf]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        var key = el.getAttribute("data-order-thf");
        var menu = app.querySelector('[data-order-thf-menu="' + key + '"]');
        var open = menu.classList.contains("show");
        closeThfMenus(menu);
        if (open) {
          menu.classList.remove("show");
          resetThfMenu(menu);
        } else {
          positionThfMenu(el, menu);
        }
      });
    });
    app.querySelectorAll("[data-order-thf-opt]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        var menu = el.closest(".thf-menu");
        var key = menu.getAttribute("data-order-thf-menu");
        f[key] = el.getAttribute("data-order-thf-opt");
        state.page[orderRoute] = 1;
        renderKeepUserTableScroll();
      });
    });
  }

  ROUTES["user/list"] = {
    render: userListPage,
    after: function (route) {
      var f = state.filter[route];
      app.querySelectorAll("[data-f]").forEach(function (el) {
        var field = el.getAttribute("data-f");
        if (field === "keyword") {
          var commitKeyword = function (force) {
            var kw = el.value.trim();
            if (!force && kw === (f.keyword || "")) return;
            f.keyword = kw;
            state.page[route] = 1;
            render();
          };
          el.addEventListener("blur", function (e) {
            var next = e.relatedTarget;
            if (next && next.closest && next.closest("button, .btn, .link, select, input, textarea, [role='button']")) {
              var kw = el.value.trim();
              if (kw !== (f.keyword || "")) {
                f.keyword = kw;
              }
              return;
            }
            commitKeyword(false);
          });
          el.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
              e.preventDefault();
              commitKeyword(true);
            }
          });
          return;
        }
        el.addEventListener("change", function () {
          f[field] = el.value;
          if (el.tagName === "SELECT") {
            state.page[route] = 1;
            render();
          }
        });
      });
      app.querySelectorAll("[data-sort]").forEach(function (el) {
        el.addEventListener("click", function () {
          var key = el.getAttribute("data-sort");
          var s = state.userSort || {};
          var dir = s.key === key ? ((s.dir || 0) % 3) + 1 : 1;
          if (dir === 3) dir = 0;
          if (dir === 0) {
            state.userSort = { key: null, dir: 0 };
          } else {
            state.userSort = { key: key, dir: dir };
          }
          state.page[route] = 1;
          renderKeepUserTableScroll();
        });
      });
      app.querySelectorAll("[data-thf]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          var key = el.getAttribute("data-thf");
          var menu = app.querySelector('[data-thf-menu="' + key + '"]');
          var open = menu.classList.contains("show");
          closeThfMenus(menu);
          if (open) {
            menu.classList.remove("show");
            resetThfMenu(menu);
          } else {
            positionThfMenu(el, menu);
          }
        });
      });
      app.querySelectorAll("[data-thf-opt]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          var menu = el.closest(".thf-menu");
          var key = menu.getAttribute("data-thf-menu");
          f[key] = el.getAttribute("data-thf-opt");
          state.page[route] = 1;
          renderKeepUserTableScroll();
        });
      });
      app.querySelectorAll("[data-expand]").forEach(function (el) {
        el.addEventListener("click", function () {
          var id = parseInt(el.getAttribute("data-expand"), 10);
          toggleUserExpand(id);
        });
      });
      app.querySelectorAll("[data-follow]").forEach(function (el) {
        el.addEventListener("click", function () {
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-follow"), 10);
          });
          if (u) openFollowModal(u);
        });
      });
      app.querySelectorAll("[data-user-consume]").forEach(function (el) {
        el.addEventListener("click", function () {
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-user-consume"), 10);
          });
          if (u) openConsumeModal(u);
          else toast("暂无可查看的消费记录");
        });
      });
      app.querySelectorAll("[data-user-balance]").forEach(function (el) {
        el.addEventListener("click", function () {
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-user-balance"), 10);
          });
          if (u) openBalanceModal(u);
          else toast("暂无可调整的余额记录");
        });
      });
      app.querySelectorAll("[data-package]").forEach(function (el) {
        el.addEventListener("click", function () {
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-package"), 10);
          });
          if (u) openPackageModal(u);
        });
      });
      app.querySelectorAll("[data-more]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          var id = el.getAttribute("data-more");
          var menu = app.querySelector('[data-menu="' + id + '"]');
          var open = menu.classList.contains("show");
          app.querySelectorAll(".more-menu.show").forEach(function (m) {
            m.classList.remove("show");
          });
          if (!open) menu.classList.add("show");
        });
      });
      app.querySelectorAll("[data-act]").forEach(function (el) {
        el.addEventListener("click", function () {
          var uid = parseInt(el.getAttribute("data-uid"), 10);
          var u = D.users.find(function (x) {
            return x.id === uid;
          });
          if (!u) return;
          var act = el.getAttribute("data-act");
          app.querySelectorAll(".more-menu.show").forEach(function (m) {
            m.classList.remove("show");
          });
          if (act === "follow") {
            openFollowModal(u);
          } else if (act === "detail") {
            openUserDetail(u);
          } else if (act === "login") {
            openLoginModal(u);
          } else if (act === "pwd") {
            openPwdModal(u);
          } else if (act === "disable") {
            openDisableConfirm(u);
          }
        });
      });
      app.querySelectorAll("[data-op-consume]").forEach(function (el) {
        el.addEventListener("click", function () {
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-uid"), 10);
          });
          var o = D.orders.find(function (x) {
            return x.no === el.getAttribute("data-op-consume");
          });
          if (u && o) openConsumeModal(u, o);
        });
      });
      app.querySelectorAll("[data-op-balance]").forEach(function (el) {
        el.addEventListener("click", function () {
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-uid"), 10);
          });
          var o = D.orders.find(function (x) {
            return x.no === el.getAttribute("data-op-balance");
          });
          if (u && o) openBalanceModal(u, o);
        });
      });
      app.querySelectorAll("[data-op-detail]").forEach(function (el) {
        el.addEventListener("click", function () {
          var o = D.orders.find(function (x) {
            return x.no === el.getAttribute("data-op-detail");
          });
          if (o) openOrderDetail(o);
        });
      });
      var userTableWrap = app.querySelector("[data-user-table-wrap]");
      if (userTableWrap) {
        restoreUserTableScrollLeft(state.userListScrollLeft || 0);
        userTableWrap.addEventListener("scroll", function () {
          state.userListScrollLeft = userTableWrap.scrollLeft;
          syncOrderExpandPanels();
        });
      }
      syncOrderExpandPanels();
      if (window.requestAnimationFrame) window.requestAnimationFrame(syncOrderExpandPanels);
      if (state.expandedUserId) {
        var expandedUser = D.users.find(function (u) {
          return u.id === state.expandedUserId;
        });
        if (expandedUser) {
          bindUserOrderHeader(expandedUser);
          bindPagination(
            app.querySelector("#page-user-orders-" + expandedUser.id),
            userOrderRoute(expandedUser.id),
            orderListData(expandedUser).total,
            20
          );
        }
      }
      var add = document.getElementById("btn-add-user");
      if (add) {
        add.addEventListener("click", openAddUser);
      }
      var mk = document.getElementById("btn-mark");
      if (mk) {
        mk.addEventListener("click", function () {
          openMarkModal();
        });
      }
      var ex = document.getElementById("btn-export");
      if (ex) {
        ex.addEventListener("click", function () {
          toast("导出任务已创建，请稍后下载");
        });
      }
      bindPagination(app.querySelector("#page-user"), route, userListData().total, fitRows(190));
    }
  };

  function nowStr() {
    var d = new Date();
    var p = function (n) {
      return n < 10 ? "0" + n : "" + n;
    };
    return (
      d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) +
      " " + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds())
    );
  }

  function openFollowModal(u) {
    var mask = openModal({
      title: "回访记录",
      body:
        '<div class="form-grid">' +
        '<div class="form-item--full"><label>客户名称</label><input class="input" value="' + esc(u.customer || u.account) + '"></div>' +
        '<div class="form-item--full"><label>回访记录</label><textarea class="textarea" style="min-height:96px" placeholder="请输入回访记录"></textarea></div>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      closeModal(mask);
      toast("回访记录已保存");
    });
  }

  var CONSUME_TABS = [
    { key: "balance", label: "余额套餐", orderType: "余额充值", detailTitle: "余额重置-账单明细", metric: "amount" },
    { key: "interface", label: "接口套餐", orderType: "接口套餐", detailTitle: "接口套餐-账单明细", metric: "count" },
    { key: "year", label: "包年套餐", orderType: "包年套餐", detailTitle: "包年套餐-账单明细", metric: "count" }
  ];

  function consumeTabConfig(key) {
    return CONSUME_TABS.find(function (t) {
      return t.key === key;
    }) || CONSUME_TABS[0];
  }

  function consumeTabByOrder(o) {
    if (!o) return "balance";
    if (o.type === "接口套餐") return "interface";
    if (o.type === "包年套餐") return "year";
    return "balance";
  }

  function consumePad(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function consumeMonth(offset) {
    var d = new Date(2026, 7 - offset, 1);
    return d.getFullYear() + "-" + consumePad(d.getMonth() + 1);
  }

  function consumeMonthPeriod(month) {
    var parts = month.split("-");
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var last = consumePad(new Date(y, m, 0).getDate());
    return {
      start: month + "-01",
      end: month + "-" + last,
      billDate: month + "-" + last
    };
  }

  function consumeOrders(u, tabKey, openType) {
    var cfg = consumeTabConfig(tabKey);
    return userOrders(u).filter(function (o) {
      return o.type === cfg.orderType && (!openType || o.openType === openType);
    });
  }

  function consumeContextOrders(u, tabKey, openType) {
    var exact = consumeOrders(u, tabKey, openType);
    return exact.length ? exact : consumeOrders(u, tabKey, "");
  }

  function consumeMetricLabel(tabKey) {
    return tabKey === "balance" ? "消费金额" : "消费次数";
  }

  function consumeMetricValue(tabKey, value) {
    return tabKey === "balance" ? money(value) + " 元" : numVal(value) + " 次";
  }

  function consumeBillRows(u, tabKey, openType) {
    var cfg = consumeTabConfig(tabKey);
    var rows = [];
    var orders = consumeContextOrders(u, tabKey, openType);
    var seed = u.id * 11 + cfg.orderType.length * 17 + (openType === "付费" ? 41 : 23);
    for (var i = 0; i < 28; i++) {
      var launch = ((seed + i * 37) % 680) + 70 + orders.length * 22;
      var success = Math.max(0, launch - ((seed + i * 13) % 36));
      var consume = tabKey === "balance"
        ? (success * 0.07 + ((seed + i) % 9) / 10).toFixed(2)
        : Math.max(1, Math.round(success * (tabKey === "year" ? 0.42 : 0.56)));
      rows.push({
        month: consumeMonth(i),
        launch: launch,
        success: success,
        consume: consume
      });
    }
    return rows;
  }

  function consumePageKey(view, type) {
    return (type === "interfaces" ? "interfaces" : view.tab) + "-" + view.openType;
  }

  function adjustPageKey(view, type) {
    return "adjust-" + type + "-" + view.tab + "-" + view.openType;
  }

  function consumePagerHtml(page, total, pageSize, type) {
    var pagerType = type || "bill";
    var pages = Math.max(1, Math.ceil(total / pageSize));
    if (page > pages) page = pages;
    var html =
      '<div class="pagination consume-pagination">' +
      '<span class="total">共 ' + total + " 条</span>" +
      '<button class="page-btn" data-consume-page="' + (page - 1) + '" data-consume-page-type="' + esc(pagerType) + '"' + (page <= 1 ? " disabled" : "") + ">上一页</button>";
    var start = Math.max(1, page - 2);
    var end = Math.min(pages, start + 4);
    start = Math.max(1, end - 4);
    for (var i = start; i <= end; i++) {
      html += '<button class="page-btn' + (i === page ? " current" : "") + '" data-consume-page="' + i + '" data-consume-page-type="' + esc(pagerType) + '">' + i + "</button>";
    }
    html +=
      '<button class="page-btn" data-consume-page="' + (page + 1) + '" data-consume-page-type="' + esc(pagerType) + '"' + (page >= pages ? " disabled" : "") + ">下一页</button>" +
      '<span class="jump">跳至 <input class="input" type="number" min="1" max="' + pages + '" value="' + page + '" data-consume-jump data-consume-page-type="' + esc(pagerType) + '"> 页</span>' +
      '<span>每页 ' + pageSize + " 条</span>" +
      "</div>";
    return html;
  }

  function consumePackageInterfaces(u, openType) {
    var orders = consumeContextOrders(u, "interface", openType);
    var map = {};
    orders.forEach(function (o) {
      var names = o.interfaces && o.interfaces.length ? o.interfaces : [];
      names.forEach(function (name) {
        if (!map[name]) map[name] = { name: name, remain: 0, validity: o.validity || "-" };
        var share = parseFloat(o.remain);
        if (!isNaN(share)) map[name].remain += Math.max(1, Math.round(share / Math.max(1, names.length)));
        if (o.validity && o.validity !== "-" && map[name].validity < o.validity) map[name].validity = o.validity;
      });
    });
    return Object.keys(map).map(function (name) {
      return map[name];
    });
  }

  function consumeYearSummary(u, openType) {
    var orders = consumeContextOrders(u, "year", openType);
    var remain = 0;
    var validity = "-";
    orders.forEach(function (o) {
      var r = parseFloat(o.remain);
      if (!isNaN(r)) remain += r;
      if (o.validity && o.validity !== "-" && (validity === "-" || validity < o.validity)) validity = o.validity;
    });
    return {
      remain: remain,
      validity: validity
    };
  }

  function consumeSummaryHtml(u, tabKey, openType) {
    if (tabKey === "balance") {
      return (
        '<div class="consume-summary consume-summary--balance">' +
        '<div class="consume-stat"><div class="k">当前账户余额</div><div class="v">' + money(u.balance) + '<span>元</span></div></div>' +
        "</div>"
      );
    }
    if (tabKey === "year") {
      var sum = consumeYearSummary(u, openType);
      return (
        '<div class="consume-summary consume-summary--split">' +
        '<div class="consume-stat"><div class="k">套餐剩余次数</div><div class="v">' + numVal(sum.remain) + '<span>次</span></div></div>' +
        '<div class="consume-stat"><div class="k">套餐有效期至</div><div class="v consume-date">' + esc(sum.validity) + "</div></div>" +
        "</div>"
      );
    }
    return "";
  }

  function consumeInterfaceTableHtml(u, view) {
    var pageSize = 5;
    var key = consumePageKey(view, "interfaces");
    var rows = consumePackageInterfaces(u, view.openType);
    var pages = Math.max(1, Math.ceil(rows.length / pageSize));
    var page = view.page[key] || 1;
    if (page > pages) page = pages;
    view.page[key] = page;
    var slice = rows.slice((page - 1) * pageSize, page * pageSize);
    var rowsHtml = rows.length
      ? slice
          .map(function (r) {
            return "<tr><td>" + esc(r.name) + "</td><td>" + numVal(r.remain) + "</td><td>" + esc(r.validity) + "</td></tr>";
          })
          .join("")
      : '<tr><td colspan="3"><div class="table-empty">暂无已申请接口</div></td></tr>';
    return (
      '<div class="consume-section consume-section--interfaces">' +
      '<div class="table-wrap"><table class="table consume-table">' +
      '<colgroup><col style="width:36%"><col style="width:32%"><col style="width:32%"></colgroup>' +
      "<thead><tr><th>接口名称</th><th>套餐剩余次数</th><th>套餐有效期至</th></tr></thead><tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      consumePagerHtml(page, rows.length, pageSize, "interfaces") +
      "</div>"
    );
  }

  function consumeBillTableHtml(u, view) {
    var pageSize = 12;
    var key = consumePageKey(view, "bill");
    var rows = consumeBillRows(u, view.tab, view.openType);
    var pages = Math.max(1, Math.ceil(rows.length / pageSize));
    var page = view.page[key] || 1;
    if (page > pages) page = pages;
    view.page[key] = page;
    var slice = rows.slice((page - 1) * pageSize, page * pageSize);
    var rowsHtml = slice
      .map(function (r) {
        return (
          "<tr><td>" + r.month + "</td><td>" + numVal(r.launch) + "</td><td>" + numVal(r.success) + "</td><td>" +
          consumeMetricValue(view.tab, r.consume) +
          '</td><td><span class="link" data-consume-detail="' + esc(r.month) + '">查看明细</span></td></tr>'
        );
      })
      .join("");
    return (
      '<div class="consume-section consume-section--bill">' +
      '<div class="consume-section-head"><div class="consume-section-title">月度账单</div>' +
      '<button class="link consume-export" data-consume-export="bill">' + icon("download") + "导出月度账单</button></div>" +
      '<div class="table-wrap"><table class="table consume-table"><thead><tr>' +
      "<th>调用月份</th><th>发起调用次数</th><th>成功调用次数</th><th>" + consumeMetricLabel(view.tab) + "</th><th>操作</th>" +
      "</tr></thead><tbody>" + rowsHtml + "</tbody></table></div>" +
      consumePagerHtml(page, rows.length, pageSize, "bill") +
      "</div>"
    );
  }

  function consumeModalHtml(u, view) {
    var tabs = CONSUME_TABS
      .map(function (t) {
        return '<button class="consume-tab' + (view.tab === t.key ? " active" : "") + '" data-consume-tab="' + t.key + '">' + esc(t.label) + "</button>";
      })
      .join("");
    return (
      '<div class="consume-wrap">' +
      '<div class="consume-toolbar">' +
      '<div class="consume-tabs">' + tabs + "</div>" +
      '<select class="select consume-kind" data-consume-kind>' +
      '<option value="付费"' + (view.openType === "付费" ? " selected" : "") + ">付费订单</option>" +
      '<option value="试用"' + (view.openType === "试用" ? " selected" : "") + ">试用订单</option>" +
      "</select></div>" +
      consumeSummaryHtml(u, view.tab, view.openType) +
      (view.tab === "interface" ? consumeInterfaceTableHtml(u, view) : "") +
      consumeBillTableHtml(u, view) +
      "</div>"
    );
  }

  function openConsumeModal(u, initialOrder) {
    var view = {
      tab: consumeTabByOrder(initialOrder),
      openType: (initialOrder && initialOrder.openType) || "付费",
      page: {}
    };
    var mask = openModal({
      title: "消费记录",
      size: "modal--consume",
      bodyClass: "consume-modal-body",
      body: ""
    });
    var renderConsume = function () {
      var body = mask.querySelector(".modal-body");
      body.innerHTML = consumeModalHtml(u, view);
      body.querySelectorAll("[data-consume-tab]").forEach(function (el) {
        el.addEventListener("click", function () {
          view.tab = el.getAttribute("data-consume-tab");
          renderConsume();
        });
      });
      body.querySelector("[data-consume-kind]").addEventListener("change", function (e) {
        view.openType = e.target.value;
        renderConsume();
      });
      body.querySelectorAll("[data-consume-page]").forEach(function (el) {
        el.addEventListener("click", function () {
          if (el.disabled) return;
          var type = el.getAttribute("data-consume-page-type") || "bill";
          view.page[consumePageKey(view, type)] = parseInt(el.getAttribute("data-consume-page"), 10);
          renderConsume();
        });
      });
      body.querySelectorAll("[data-consume-jump]").forEach(function (el) {
        el.addEventListener("change", function () {
          var type = el.getAttribute("data-consume-page-type") || "bill";
          var pageSize = type === "interfaces" ? 5 : 12;
          var total = type === "interfaces"
            ? consumePackageInterfaces(u, view.openType).length
            : consumeBillRows(u, view.tab, view.openType).length;
          var pages = Math.max(1, Math.ceil(total / pageSize));
          var p = parseInt(el.value, 10) || 1;
          view.page[consumePageKey(view, type)] = Math.min(Math.max(1, p), pages);
          renderConsume();
        });
      });
      body.querySelectorAll("[data-consume-export]").forEach(function (el) {
        el.addEventListener("click", function () {
          toast(consumeTabConfig(view.tab).label + "月度账单导出任务已创建");
        });
      });
      body.querySelectorAll("[data-consume-detail]").forEach(function (el) {
        el.addEventListener("click", function () {
          var month = el.getAttribute("data-consume-detail");
          var row = consumeBillRows(u, view.tab, view.openType).find(function (r) {
            return r.month === month;
          });
          if (row) openConsumeDetail(u, view.tab, view.openType, row);
        });
      });
    };
    renderConsume();
  }

  function consumeDetailRows(u, tabKey, openType, bill) {
    var names = tabKey === "interface"
      ? consumePackageInterfaces(u, openType).map(function (r) {
          return r.name;
        })
      : D.apis.slice(0, 8).map(function (a) {
          return a.name;
        });
    if (!names.length) {
      names = D.apis.slice(0, 5).map(function (a) {
        return a.name;
      });
    }
    var total = names.length;
    return names.map(function (name, i) {
      var launch = Math.max(1, Math.round(bill.launch / total) + i * 3);
      var success = Math.max(1, Math.min(launch, Math.round(bill.success / total) + i * 2));
      var consume = tabKey === "balance"
        ? (parseFloat(bill.consume) / total + i * 0.09).toFixed(2)
        : Math.max(1, Math.round(parseFloat(bill.consume) / total) + i);
      return {
        id: D.apis[i] ? D.apis[i].id : i + 1,
        name: name,
        launch: launch,
        success: success,
        consume: consume
      };
    });
  }

  function openConsumeDetail(u, tabKey, openType, bill) {
    var cfg = consumeTabConfig(tabKey);
    var period = consumeMonthPeriod(bill.month);
    var rows = consumeDetailRows(u, tabKey, openType, bill);
    var rowsHtml = rows
      .map(function (r) {
        return (
          "<tr><td>" + esc(r.id) + "</td><td>" + esc(r.name) + "</td><td>" + numVal(r.launch) + "</td><td>" + numVal(r.success) + "</td><td>" +
          consumeMetricValue(tabKey, r.consume) +
          "</td></tr>"
        );
      })
      .join("");
    var mask = openModal({
      title: cfg.detailTitle,
      size: "modal--lg",
      body:
        '<div class="consume-detail-summary">' +
        '<div class="consume-detail-item"><div class="k">本月消费' + (tabKey === "balance" ? "总额" : "次数") + '</div><div class="v">' + consumeMetricValue(tabKey, bill.consume) + "</div></div>" +
        '<div class="consume-detail-item"><div class="k">账单周期</div><div class="v">' + period.start + " 至 " + period.end + "</div></div>" +
        '<div class="consume-detail-item"><div class="k">出账日期</div><div class="v">' + period.billDate + "</div></div>" +
        "</div>" +
        '<div class="consume-section">' +
        '<div class="consume-section-head"><div class="consume-section-title">账单明细</div>' +
        '<button class="link consume-export" data-export>' + icon("download") + "导出明细账单</button></div>" +
        '<div class="table-wrap consume-detail-table"><table class="table consume-table"><thead><tr>' +
        "<th>接口ID</th><th>接口名称</th><th>发起调用次数</th><th>成功调用次数</th><th>" + consumeMetricLabel(tabKey) + "</th>" +
        "</tr></thead><tbody>" + rowsHtml + "</tbody></table></div></div>"
    });
    mask.querySelector("[data-export]").addEventListener("click", function () {
      toast("明细账单导出任务已创建");
    });
  }

  function adjustRecordDate(offset) {
    var d = new Date(2026, 7, 18 - (offset % 24), 15 - (offset % 7), 30 + (offset % 20), 54);
    return (
      d.getFullYear() + "-" + consumePad(d.getMonth() + 1) + "-" + consumePad(d.getDate()) +
      " " + consumePad(d.getHours()) + ":" + consumePad(d.getMinutes()) + ":" + consumePad(d.getSeconds())
    );
  }

  function adjustRecords(u, view) {
    var rows = [];
    var seed = u.id * 13 + (view.openType === "付费" ? 31 : 17) + view.tab.length * 19;
    var interfaces = consumePackageInterfaces(u, view.openType);
    for (var i = 0; i < 17; i++) {
      var positive = i % 4 !== 2;
      var sign = positive ? "+" : "-";
      var delta = view.tab === "balance"
        ? sign + money(((seed + i * 9) % 80 + 8) / 10) + "元"
        : sign + numVal(((seed + i * 11) % 240) + 10) + " 次";
      rows.push({
        iface: interfaces.length ? interfaces[i % interfaces.length].name : "-",
        delta: delta,
        validity: "2027-" + consumePad(((seed + i) % 12) + 1) + "-" + consumePad(((seed + i * 2) % 28) + 1),
        date: adjustRecordDate(i)
      });
    }
    return rows;
  }

  function adjustPagerHtml(page, total, pageSize, type) {
    var pages = Math.max(1, Math.ceil(total / pageSize));
    if (page > pages) page = pages;
    var html =
      '<div class="pagination consume-pagination adjust-pagination">' +
      '<span class="total">共 ' + total + " 条</span>" +
      '<button class="page-btn" data-adjust-page="' + (page - 1) + '" data-adjust-page-type="' + esc(type) + '"' + (page <= 1 ? " disabled" : "") + ">上一页</button>";
    var start = Math.max(1, page - 2);
    var end = Math.min(pages, start + 4);
    start = Math.max(1, end - 4);
    for (var i = start; i <= end; i++) {
      html += '<button class="page-btn' + (i === page ? " current" : "") + '" data-adjust-page="' + i + '" data-adjust-page-type="' + esc(type) + '">' + i + "</button>";
    }
    html +=
      '<button class="page-btn" data-adjust-page="' + (page + 1) + '" data-adjust-page-type="' + esc(type) + '"' + (page >= pages ? " disabled" : "") + ">下一页</button>" +
      '<span class="jump">跳至 <input class="input" type="number" min="1" max="' + pages + '" value="' + page + '" data-adjust-jump data-adjust-page-type="' + esc(type) + '"> 页</span>' +
      '<span>每页 ' + pageSize + " 条</span>" +
      "</div>";
    return html;
  }

  function adjustInputValue(value, digits) {
    var n = parseFloat(String(value == null ? "" : value).replace(/,/g, ""));
    if (isNaN(n)) return "";
    return digits == null ? String(Math.round(n)) : n.toFixed(digits);
  }

  function adjustActionHtml(tabKey, u, openType) {
    if (tabKey === "interface") return "";
    var year = tabKey === "year";
    var yearSum = consumeYearSummary(u, openType);
    var currentValue = year ? adjustInputValue(yearSum.remain) : adjustInputValue(u.balance, 2);
    var validity = yearSum.validity;
    var dateValue = validity && validity !== "-" ? validity : "";
    return (
      '<div class="adjust-action">' +
      '<label>' + (year ? "请输入调整后的剩余次数" : "请输入调整后的剩余金额") + '：</label>' +
      '<input class="input adjust-input" type="number" min="0" step="' + (year ? "1" : "0.01") + '" value="' + esc(currentValue) + '" data-adjust-value>' +
      '<span>' + (year ? "次" : "元") + "</span>" +
      (year
        ? '<label>请选择调整后的有效期至：</label><input class="input adjust-date" type="date" data-adjust-validity value="' + esc(dateValue) + '">'
        : "") +
      '<button class="btn btn--primary btn--sm" data-adjust-save>确认</button>' +
      "</div>"
    );
  }

  function adjustSummaryHtml(u, view) {
    if (view.tab === "balance") {
      return (
        '<div class="consume-summary adjust-summary adjust-summary--money">' +
        '<div class="consume-stat"><div class="k">当前余额</div><div class="v">' + money(u.balance) + '<span>元</span></div></div>' +
        "</div>" +
        adjustActionHtml(view.tab, u, view.openType)
      );
    }
    if (view.tab === "year") {
      var sum = consumeYearSummary(u, view.openType);
      return (
        '<div class="consume-summary consume-summary--split adjust-summary">' +
        '<div class="consume-stat"><div class="k">套餐剩余次数</div><div class="v">' + numVal(sum.remain) + '<span>次</span></div></div>' +
        '<div class="consume-stat"><div class="k">套餐有效期至</div><div class="v consume-date">' + esc(sum.validity) + "</div></div>" +
        "</div>" +
        adjustActionHtml(view.tab, u, view.openType)
      );
    }
    return "";
  }

  function adjustInterfaceTableHtml(u, view) {
    var pageSize = 5;
    var key = adjustPageKey(view, "interfaces");
    var rows = consumePackageInterfaces(u, view.openType);
    var pages = Math.max(1, Math.ceil(rows.length / pageSize));
    var page = view.page[key] || 1;
    if (page > pages) page = pages;
    view.page[key] = page;
    var slice = rows.slice((page - 1) * pageSize, page * pageSize);
    var rowsHtml = rows.length
      ? slice
        .map(function (r) {
            return (
              "<tr><td>" + esc(r.name) + "</td><td>" + numVal(r.remain) + "</td><td>" + esc(r.validity) + "</td>" +
              '<td><span class="link" data-adjust-interface="' + esc(r.name) + '" data-adjust-remain="' + esc(r.remain) + '" data-adjust-validity="' + esc(r.validity) + '">调整</span></td></tr>'
            );
          })
          .join("")
      : '<tr><td colspan="4"><div class="table-empty">暂无已申请接口</div></td></tr>';
    return (
      '<div class="consume-section adjust-section--interfaces">' +
      '<div class="table-wrap"><table class="table consume-table adjust-interface-table">' +
      '<colgroup><col style="width:34%"><col style="width:24%"><col style="width:28%"><col style="width:14%"></colgroup>' +
      "<thead><tr><th>接口名称</th><th>套餐剩余次数</th><th>套餐有效期至</th><th>操作</th></tr></thead><tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      adjustPagerHtml(page, rows.length, pageSize, "interfaces") +
      "</div>"
    );
  }

  function adjustRecordTableHtml(u, view) {
    var pageSize = 5;
    var key = adjustPageKey(view, "records");
    var rows = adjustRecords(u, view);
    var pages = Math.max(1, Math.ceil(rows.length / pageSize));
    var page = view.page[key] || 1;
    if (page > pages) page = pages;
    view.page[key] = page;
    var slice = rows.slice((page - 1) * pageSize, page * pageSize);
    var heads = view.tab === "balance"
      ? "<th>调整差值</th><th>调整日期</th>"
      : view.tab === "year"
        ? "<th>调整差值</th><th>调整后有效期至</th><th>调整日期</th>"
        : "<th>接口名称</th><th>调整差值</th><th>调整后有效期至</th><th>调整日期</th>";
    var rowsHtml = slice
      .map(function (r) {
        if (view.tab === "balance") {
          return '<tr><td class="text-success">' + esc(r.delta) + "</td><td>" + esc(r.date) + "</td></tr>";
        }
        if (view.tab === "year") {
          return '<tr><td class="text-success">' + esc(r.delta) + "</td><td>" + esc(r.validity) + "</td><td>" + esc(r.date) + "</td></tr>";
        }
        return '<tr><td>' + esc(r.iface) + '</td><td class="text-success">' + esc(r.delta) + "</td><td>" + esc(r.validity) + "</td><td>" + esc(r.date) + "</td></tr>";
      })
      .join("");
    return (
      '<div class="consume-section adjust-section--records">' +
      '<div class="consume-section-head"><div class="consume-section-title">余额调整记录</div></div>' +
      '<div class="table-wrap"><table class="table consume-table adjust-record-table"><thead><tr>' + heads + "</tr></thead><tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      adjustPagerHtml(page, rows.length, pageSize, "records") +
      "</div>"
    );
  }

  function adjustModalHtml(u, view) {
    var tabs = CONSUME_TABS
      .map(function (t) {
        return '<button class="consume-tab' + (view.tab === t.key ? " active" : "") + '" data-adjust-tab="' + t.key + '">' + esc(t.label) + "</button>";
      })
      .join("");
    return (
      '<div class="consume-wrap adjust-wrap">' +
      '<div class="consume-toolbar">' +
      '<div class="consume-tabs">' + tabs + "</div>" +
      '<select class="select consume-kind" data-adjust-kind>' +
      '<option value="付费"' + (view.openType === "付费" ? " selected" : "") + ">付费订单</option>" +
      '<option value="试用"' + (view.openType === "试用" ? " selected" : "") + ">试用订单</option>" +
      "</select></div>" +
      adjustSummaryHtml(u, view) +
      (view.tab === "interface" ? adjustInterfaceTableHtml(u, view) : "") +
      adjustRecordTableHtml(u, view) +
      "</div>"
    );
  }

  function openInterfaceAdjustModal(iface) {
    var validity = iface.validity && iface.validity !== "-" ? iface.validity : "";
    var mask = openModal({
      title: "调整余额-" + iface.name + "接口套餐",
      size: "modal--adjust-sub",
      bodyClass: "modal-body--unclip",
      body:
        '<div class="adjust-sub-form">' +
        '<label>请输入调整后的剩余次数：</label><input class="input adjust-input" type="number" min="0" step="1" value="' + esc(adjustInputValue(iface.remain)) + '"><span>次</span>' +
        '<label>请选择调整后的有效期至：</label><input class="input adjust-date" type="date" value="' + esc(validity) + '">' +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>确认</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      closeModal(mask);
      toast(iface.name + "调整已提交");
    });
  }

  function openBalanceModal(u, initialOrder) {
    var view = {
      tab: consumeTabByOrder(initialOrder),
      openType: (initialOrder && initialOrder.openType) || "付费",
      page: {}
    };
    var mask = openModal({
      title: "调整余额",
      size: "modal--consume",
      bodyClass: "consume-modal-body",
      body: ""
    });
    var renderAdjust = function () {
      var body = mask.querySelector(".modal-body");
      body.innerHTML = adjustModalHtml(u, view);
      body.querySelectorAll("[data-adjust-tab]").forEach(function (el) {
        el.addEventListener("click", function () {
          view.tab = el.getAttribute("data-adjust-tab");
          renderAdjust();
        });
      });
      body.querySelector("[data-adjust-kind]").addEventListener("change", function (e) {
        view.openType = e.target.value;
        renderAdjust();
      });
      body.querySelectorAll("[data-adjust-page]").forEach(function (el) {
        el.addEventListener("click", function () {
          if (el.disabled) return;
          var type = el.getAttribute("data-adjust-page-type") || "records";
          view.page[adjustPageKey(view, type)] = parseInt(el.getAttribute("data-adjust-page"), 10);
          renderAdjust();
        });
      });
      body.querySelectorAll("[data-adjust-jump]").forEach(function (el) {
        el.addEventListener("change", function () {
          var type = el.getAttribute("data-adjust-page-type") || "records";
          var pageSize = 5;
          var total = type === "interfaces" ? consumePackageInterfaces(u, view.openType).length : adjustRecords(u, view).length;
          var pages = Math.max(1, Math.ceil(total / pageSize));
          var p = parseInt(el.value, 10) || 1;
          view.page[adjustPageKey(view, type)] = Math.min(Math.max(1, p), pages);
          renderAdjust();
        });
      });
      body.querySelectorAll("[data-adjust-interface]").forEach(function (el) {
        el.addEventListener("click", function () {
          openInterfaceAdjustModal({
            name: el.getAttribute("data-adjust-interface"),
            remain: el.getAttribute("data-adjust-remain"),
            validity: el.getAttribute("data-adjust-validity")
          });
        });
      });
      var save = body.querySelector("[data-adjust-save]");
      if (save) {
        save.addEventListener("click", function () {
          toast(consumeTabConfig(view.tab).label + "调整已提交");
        });
      }
    };
    renderAdjust();
  }

  function openPwdModal(u) {
    var mask = openModal({
      title: "重置密码",
      size: "modal--sm",
      body:
        '<div class="form-grid">' +
        '<div class="form-item--full"><label><span class="req">*</span>重置密码</label><input class="input" type="password" placeholder="请输入新密码"></div>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      closeModal(mask);
      toast("密码已重置");
    });
  }

  function openLoginModal(u) {
    var mask = openModal({
      title: "模拟登录",
      size: "modal--sm",
      body: "确定以用户 <b>" + esc(u.account) + "</b> 的身份模拟登录吗？",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-ok>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      closeModal(mask);
      toast("已模拟登录用户 " + u.account);
    });
  }

  function openDisableConfirm(u) {
    var disabling = u.status === "正常";
    var mask = openModal({
      title: disabling ? "停用账号" : "启用账号",
      size: "modal--sm",
      body: "确定" + (disabling ? "停用" : "启用") + "账号 <b>" + esc(u.account) + "</b> 吗？",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--danger" data-ok>' + (disabling ? "停用" : "启用") + "</button>"
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      u.status = disabling ? "停用" : "正常";
      closeModal(mask);
      toast("账号 " + u.account + " 已" + u.status);
      render();
    });
  }

  function openMarkModal() {
    var marks = MARK_SETTINGS;
    var mask = openModal({
      title: "客户标记设置",
      body:
        '<div class="card"><div class="card-head"><div class="card-title">标记列表</div>' +
        '<button class="btn btn--primary btn--sm" data-add-mark>' + icon("plus") + "新增标记</button></div>" +
        '<div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr><th>排序</th><th>标记名称</th><th>操作</th></tr></thead><tbody>' +
        marks
          .map(function (m, i) {
            return (
              "<tr><td>" + (i + 1) + "</td><td>" + esc(m) + "</td><td><div class='ops'>" +
              '<span class="link">上移</span><span class="link">下移</span><span class="link">编辑</span><span class="link text-danger">删除</span>' +
              "</div></td></tr>"
            );
          })
          .join("") +
        "</tbody></table></div></div></div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      closeModal(mask);
      toast("客户标记已更新");
    });
    mask.querySelector("[data-add-mark]").addEventListener("click", function () {
      var add = openModal({
        title: "新增标记",
        size: "modal--sm",
        body: '<div class="form-item--full"><label><span class="req">*</span>标记名称</label><input class="input" placeholder="请输入标记名称"></div>',
        footer:
          '<button class="btn btn--ghost" data-cancel>取消</button>' +
          '<button class="btn btn--primary" data-save>确定</button>'
      });
      add.querySelector("[data-cancel]").addEventListener("click", function () {
        closeModal(add);
      });
      add.querySelector("[data-save]").addEventListener("click", function () {
        closeModal(add);
        toast("标记已添加");
      });
    });
  }

  function openPackageModal(u) {
    var cats = [];
    D.apis.forEach(function (a) {
      if (cats.indexOf(a.category) < 0) cats.push(a.category);
    });
    var treeHtml = cats
      .map(function (cat) {
        var leaves = D.apis
          .filter(function (a) {
            return a.category === cat;
          })
          .map(function (a) {
            return (
              '<label class="tree-label tree-leaf" data-tree-iface="' + esc(a.name) + '" data-price="' + esc(a.price) + '" data-cat="' + esc(cat) + '">' +
              '<input type="checkbox"><span>' + esc(a.name) + '（' + money(a.price) + ' 元/次）</span>' +
              "</label>"
            );
          })
          .join("");
        return (
          '<div class="tree-cat" data-tree-cat="' + esc(cat) + '">' +
          '<label class="tree-label"><input type="checkbox" class="tree-cat-check"><span>' + esc(cat) + "</span></label>" +
          '<div class="tree-children">' + leaves + "</div></div>"
        );
      })
      .join("");
    var mask = openModal({
      title: "开通套餐 · " + u.account,
      bodyClass: "modal-body--unclip",
      body:
        '<div class="form-grid package-form">' +
        '<div class="form-item"><label class="pkg-field-label"><span class="req">*</span>开通类型</label><select class="select">' +
        selectRequiredOptions(["试用", "付费"], "试用") +
        "</select></div>" +
        '<div class="form-item"><label class="pkg-field-label"><span class="req">*</span>选择套餐</label>' +
        '<select class="select" data-pkg="pkgType">' +
        selectRequiredOptions([
          { value: "余额充值", label: "余额套餐" },
          "接口套餐",
          "包年套餐"
        ], "余额充值") +
        "</select></div>" +
        '<div class="form-item" data-pkg-row="count"><label class="pkg-field-label"><span><span class="req">*</span>开通次数</span><span class="pkg-note">每个接口的开通次数</span></label><input class="input" type="number" min="1" data-pkg="count" placeholder="请输入开通次数"></div>' +
        '<div class="form-item" data-pkg-row="balance" style="display:none"><label class="pkg-field-label"><span><span class="req">*</span>开通余额</span><span class="pkg-note">元，小数点后两位</span></label><input class="input" type="number" step="0.01" data-pkg="balance" placeholder="请输入开通余额"></div>' +
        '<div class="form-item"><label class="pkg-field-label"><span class="req">*</span>经办人</label><input class="input" value="' + esc(state.user.name) + '"></div>' +
        '<div class="form-item--full" data-pkg-row="interfaces"><label class="pkg-field-label"><span class="req">*</span>选择接口</label>' +
        '<div class="tree-select" data-tree-select>' +
        '<div class="tree-select-trigger" data-tree-trigger>' +
        '<span class="tree-tags" data-tree-tags></span>' +
        '<span class="tree-placeholder" data-tree-placeholder>请选择接口</span>' +
        '<span class="tree-actions">' +
        '<button type="button" class="tree-clear" data-tree-clear title="清空" style="display:none">' + icon("close") + "</button>" +
        '<span class="tree-caret">' + icon("chevronDown") + "</span>" +
        "</span></div>" +
        '<div class="tree-select-panel" data-tree-panel>' + treeHtml + "</div>" +
        "</div></div>" +
        '<div class="package-amount form-item--full"><span>订单金额</span><strong data-pkg="amount">待计算</strong></div>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>开通</button>'
    });
    var q = function (sel) {
      return mask.querySelector(sel);
    };
    var updateAmount = function () {
      var pkg = q("[data-pkg=pkgType]").value;
      var amountEl = q("[data-pkg=amount]");
      var setAmount = function (value) {
        var n = parseFloat(value);
        amountEl.textContent = !isNaN(n) && n > 0 ? money(n) + " 元" : "待计算";
        amountEl.classList.toggle("empty", isNaN(n) || n <= 0);
      };
      if (pkg === "余额充值") {
        setAmount(q("[data-pkg=balance]").value);
        return;
      }
      var count = parseFloat(q('[data-pkg=count]').value) || 0;
      if (pkg === "包年套餐") {
        setAmount(count ? (count * 0.12).toFixed(2) : "");
        return;
      }
      var sum = 0;
      mask.querySelectorAll('.tree-leaf input:checked').forEach(function (cb) {
        sum += parseFloat(cb.closest(".tree-leaf").getAttribute("data-price"));
      });
      setAmount(count && sum ? (count * sum).toFixed(2) : "");
    };
    var syncRows = function () {
      var pkg = q("[data-pkg=pkgType]").value;
      q("[data-pkg-row=count]").style.display = pkg === "余额充值" ? "none" : "";
      q("[data-pkg-row=balance]").style.display = pkg === "余额充值" ? "" : "none";
      q("[data-pkg-row=interfaces]").style.display = pkg === "接口套餐" ? "" : "none";
      updateAmount();
    };
    var updateTrigger = function () {
      var n = mask.querySelectorAll('.tree-leaf input:checked').length;
      var tags = "";
      mask.querySelectorAll('.tree-leaf input:checked').forEach(function (cb) {
        var name = cb.closest(".tree-leaf").getAttribute("data-tree-iface");
        tags += '<span class="tree-tag">' + esc(name) + '<button type="button" class="tree-tag-x" data-tree-remove="' + esc(name) + '">×</button></span>';
      });
      q("[data-tree-tags]").innerHTML = tags;
      q("[data-tree-placeholder]").style.display = n ? "none" : "";
      q("[data-tree-clear]").style.display = n ? "" : "none";
      cats.forEach(function (cat) {
        var box = q('[data-tree-cat="' + esc(cat) + '"] .tree-cat-check');
        var leaves = mask.querySelectorAll('[data-tree-cat="' + esc(cat) + '"] .tree-leaf input');
        var checked = mask.querySelectorAll('[data-tree-cat="' + esc(cat) + '"] .tree-leaf input:checked').length;
        box.checked = checked === leaves.length && checked > 0;
        box.indeterminate = checked > 0 && checked < leaves.length;
      });
    };
    var removeIface = function (name) {
      mask.querySelectorAll(".tree-leaf input").forEach(function (cb) {
        if (cb.closest(".tree-leaf").getAttribute("data-tree-iface") === name) cb.checked = false;
      });
      updateTrigger();
      updateAmount();
    };
    var clearAll = function () {
      mask.querySelectorAll(".tree-leaf input").forEach(function (cb) {
        cb.checked = false;
      });
      updateTrigger();
      updateAmount();
    };
    q("[data-tree-trigger]").addEventListener("click", function (e) {
      e.stopPropagation();
      var rm = e.target.closest("[data-tree-remove]");
      if (rm) {
        removeIface(rm.getAttribute("data-tree-remove"));
        return;
      }
      var cl = e.target.closest("[data-tree-clear]");
      if (cl) {
        clearAll();
        return;
      }
      q("[data-tree-panel]").classList.toggle("open");
    });
    mask.querySelectorAll(".tree-cat-check").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var catBox = this.closest(".tree-cat");
        catBox.querySelectorAll(".tree-leaf input").forEach(function (leaf) {
          leaf.checked = cb.checked;
        });
        updateTrigger();
        updateAmount();
      });
    });
    mask.querySelectorAll(".tree-leaf input").forEach(function (cb) {
      cb.addEventListener("change", function () {
        updateTrigger();
        updateAmount();
      });
    });
    q("[data-pkg=count]").addEventListener("input", updateAmount);
    q("[data-pkg=balance]").addEventListener("input", updateAmount);
    q("[data-pkg=pkgType]").addEventListener("change", syncRows);
    syncRows();
    mask.addEventListener("click", function (e) {
      if (!e.target.closest("[data-tree-select]")) {
        q("[data-tree-panel]").classList.remove("open");
      }
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      closeModal(mask);
      toast("已为用户 " + u.account + " 开通套餐");
    });
  }

  function userSecretSeed(u, salt) {
    var base = salt + ":" + String(u.id) + ":" + String(u.account);
    var out = "";
    for (var i = 0; i < base.length; i++) {
      out += "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".charAt((base.charCodeAt(i) + i * 7) % 62);
    }
    return out.slice(0, 14);
  }

  function userPackageStats(u) {
    var map = {
      balance: { label: "余额充值", color: "#409eff", value: 0 },
      interface: { label: "接口充值", color: "#ff9f8a", value: 0 },
      year: { label: "包年充值", color: "#6f6cff", value: 0 }
    };
    userOrders(u).forEach(function (o) {
      var amount = parseFloat(o.paidAmount || o.amount) || 0;
      if (o.type === "接口套餐") map.interface.value += amount;
      else if (o.type === "包年套餐") map.year.value += amount;
      else map.balance.value += amount;
    });
    var total = map.balance.value + map.interface.value + map.year.value;
    if (!total) {
      map.balance.value = 1;
      total = 1;
    }
    var list = [map.balance, map.interface, map.year];
    var acc = 0;
    var stops = list
      .map(function (item, i) {
        var start = acc;
        acc += i === list.length - 1 ? 100 - acc : Math.round((item.value / total) * 100);
        return item.color + " " + start + "% " + acc + "%";
      })
      .join(", ");
    return { list: list, total: total, gradient: stops };
  }

  function userDetailInitialTags(u) {
    var tags = [];
    if (u.mark && u.mark !== "-") tags.push(u.mark);
    if (u.type === "付费用户") tags.push("付费客户");
    if (u.trial) tags.push("试用跟进");
    if (parseFloat(u.balance) < 500) tags.push("余额关注");
    return tags.filter(function (t, i) {
      return tags.indexOf(t) === i;
    });
  }

  function userDetailLogs(u) {
    var ops = ["申请企业模糊搜索接口", "查看企业模糊搜索接口", "模拟用户登录", "修改短信接收人", "调整余额套餐", "开通接口套餐"];
    var operators = [u.account, state.user.name, "13921111115", u.sales && u.sales !== "-" ? u.sales : "管理员"];
    var rows = [];
    for (var i = 0; i < 12; i++) {
      rows.push({
        content: ops[(u.id + i) % ops.length],
        operator: operators[i % operators.length],
        time: "2026-08-" + consumePad(17 - (i % 8)) + " " + consumePad(16 - (i % 5)) + ":" + consumePad(39 - (i % 20)) + ":" + consumePad(24 - (i % 18))
      });
    }
    return rows;
  }

  function userDetailSection(title, actions, body, extraClass) {
    return (
      '<section class="user-detail-card ' + (extraClass || "") + '">' +
      '<div class="user-detail-card-head"><div class="user-detail-title">' + esc(title) + "</div>" +
      '<div class="user-detail-actions">' + (actions || "") + "</div></div>" +
      body +
      "</section>"
    );
  }

  function userBasicDetailHtml(u, view) {
    var accountRow = view.editAccount
      ? '<div class="user-basic-row"><span>账号/手机号：</span><input class="input user-detail-input" data-detail-account value="' + esc(u.account) + '"><button class="link user-detail-link" data-detail-save="account">' + icon("edit") + "保存</button></div>"
      : '<div class="user-basic-row"><span>账号/手机号：</span><b>' + esc(u.account) + '</b><button class="link user-detail-link" data-detail-edit="account">' + icon("edit") + "修改</button></div>";
    var sms = view.smsReceiver || u.account;
    var smsRow = view.editSms
      ? '<div class="user-basic-row"><span>短信消息接收人：</span><input class="input user-detail-input" data-detail-sms value="' + esc(sms) + '"><button class="link user-detail-link" data-detail-save="sms">' + icon("edit") + "保存</button></div>"
      : '<div class="user-basic-row"><span>短信消息接收人：</span><b>' + esc(sms) + '</b><button class="link user-detail-link" data-detail-edit="sms">' + icon("edit") + "修改</button></div>";
    return userDetailSection(
      "用户基本信息",
      "",
      '<div class="user-basic-list">' +
        accountRow +
        '<div class="user-basic-row"><span>上次登录地区：</span><b>' + esc(u.id % 2 ? "深圳" : "杭州") + "</b></div>" +
        '<div class="user-basic-row"><span>注册时间：</span><b>' + esc(u.regTime) + "</b></div>" +
        smsRow +
        '<div class="user-basic-row"><span>余额充值KEY：</span><b>' + userSecretSeed(u, "key") + "</b></div>" +
        '<div class="user-basic-row"><span>余额充值Secretkey：</span><b>' + userSecretSeed(u, "secret") + "</b></div>" +
      "</div>",
      "user-detail-card--basic"
    );
  }

  function userPackageRatioHtml(u) {
    var stat = userPackageStats(u);
    var legend = stat.list
      .map(function (item) {
        return '<div class="user-ratio-legend-item"><i style="border-color:' + item.color + '"></i><span>' + esc(item.label) + "</span></div>";
      })
      .join("");
    return userDetailSection(
      "用户购买套餐占比",
      "",
      '<div class="user-ratio-wrap">' +
      '<div class="user-ratio-donut" style="background:conic-gradient(' + stat.gradient + ')"><span></span></div>' +
      '<div class="user-ratio-legend">' + legend + "</div></div>",
      "user-detail-card--ratio"
    );
  }

  function userTagsHtml(view) {
    var actions =
      (view.tagEditing ? '<button class="link" data-detail-tags-cancel>取消编辑</button>' : '<button class="link" data-detail-tags-edit>编辑标签</button>') +
      '<button class="link" data-detail-tags-custom>自定义标签</button>';
    var body = view.tags.length
      ? '<div class="user-tag-list">' +
        view.tags
          .map(function (t, i) {
            return '<span class="user-tag-chip">' + esc(t) + (view.tagEditing ? '<button data-detail-tag-remove="' + i + '">×</button>' : "") + "</span>";
          })
          .join("") +
        "</div>"
      : '<div class="user-detail-empty"><div class="user-detail-empty-icon">' + icon("invoice") + "</div><span>数据为空</span></div>";
    return userDetailSection("用户标签", actions, body, "user-detail-card--tags");
  }

  function userLogsHtml(u, view) {
    var allRows = userDetailLogs(u);
    var operators = allRows
      .map(function (r) { return r.operator; })
      .filter(function (op, i, arr) { return arr.indexOf(op) === i; });
    var keyword = (view.logKeyword || "").trim();
    var rows = allRows
      .filter(function (r) {
        var date = r.time.slice(0, 10);
        if (view.logOperator && r.operator !== view.logOperator) return false;
        if (view.logStart && date < view.logStart) return false;
        if (view.logEnd && date > view.logEnd) return false;
        if (keyword && r.content.indexOf(keyword) === -1) return false;
        return true;
      })
      .map(function (r) {
        return "<tr><td>" + esc(r.content) + "</td><td>" + esc(r.operator) + "</td><td>" + esc(r.time) + "</td></tr>";
      })
      .join("");
    if (!rows) {
      rows = '<tr><td colspan="3"><div class="table-empty">暂无日志数据</div></td></tr>';
    }
    return userDetailSection(
      "操作日志",
      "",
      '<div class="user-log-filter">' +
        '<div class="filter-item"><label>操作人：</label><select class="select" data-detail-log-filter="operator">' + selectOptions(operators, view.logOperator) + "</select></div>" +
        '<div class="filter-item"><label>操作时间：</label><span class="date-range"><input class="input" type="date" data-detail-log-filter="start" value="' + esc(view.logStart || "") + '"><span class="dash">-</span><input class="input" type="date" data-detail-log-filter="end" value="' + esc(view.logEnd || "") + '"></span></div>' +
        '<div class="search-input user-log-search">' + icon("search") + '<input class="input" placeholder="请输入操作内容" data-detail-log-keyword value="' + esc(view.logKeyword || "") + '"></div>' +
      "</div>" +
      '<div class="table-wrap user-log-table"><table class="table"><thead><tr><th>操作内容</th><th>操作人</th><th>操作时间</th></tr></thead><tbody>' + rows + "</tbody></table></div>",
      "user-detail-card--logs"
    );
  }

  function userDetailHtml(u, view) {
    return (
      '<div class="user-detail-layout">' +
      '<div class="user-detail-top">' +
      userBasicDetailHtml(u, view) +
      userPackageRatioHtml(u) +
      userTagsHtml(view) +
      "</div>" +
      userLogsHtml(u, view) +
      "</div>"
    );
  }

  function openCustomTagModal(view, renderDetail) {
    var mask = openModal({
      title: "新建标签",
      size: "modal--sm",
      body:
        '<div class="form-item--full"><label>填写标签：</label><textarea class="textarea" data-custom-tags placeholder="每一行输入一个标签">' +
        esc(view.tags.join("\n")) +
        "</textarea><div class='hint text-danger'>*每一行输入一个标签</div></div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      var input = mask.querySelector("[data-custom-tags]").value;
      var tags = input
        .split(/\n+/)
        .map(function (t) { return t.trim(); })
        .filter(Boolean);
      view.tags = tags.filter(function (t, i) { return tags.indexOf(t) === i; });
      closeModal(mask);
      renderDetail();
      toast("用户标签已更新");
    });
  }

  function openUserDetail(u) {
    var view = {
      editAccount: false,
      editSms: false,
      smsReceiver: u.account,
      tagEditing: false,
      tags: userDetailInitialTags(u),
      logOperator: "",
      logStart: "",
      logEnd: "",
      logKeyword: ""
    };
    var mask = openModal({
      title: "用户详情",
      size: "modal--user-detail",
      bodyClass: "user-detail-body",
      body: ""
    });
    var renderDetail = function () {
      var body = mask.querySelector(".modal-body");
      body.innerHTML = userDetailHtml(u, view);
      body.querySelectorAll("[data-detail-edit]").forEach(function (el) {
        el.addEventListener("click", function () {
          if (el.getAttribute("data-detail-edit") === "account") view.editAccount = true;
          else view.editSms = true;
          renderDetail();
        });
      });
      body.querySelectorAll("[data-detail-save]").forEach(function (el) {
        el.addEventListener("click", function () {
          var type = el.getAttribute("data-detail-save");
          if (type === "account") {
            var val = body.querySelector("[data-detail-account]").value.trim();
            if (val) u.account = val;
            view.editAccount = false;
          } else {
            view.smsReceiver = body.querySelector("[data-detail-sms]").value.trim() || view.smsReceiver;
            view.editSms = false;
          }
          renderDetail();
          toast("用户基本信息已保存");
        });
      });
      var editTags = body.querySelector("[data-detail-tags-edit]");
      if (editTags) {
        editTags.addEventListener("click", function () {
          view.tagEditing = true;
          renderDetail();
        });
      }
      var cancelTags = body.querySelector("[data-detail-tags-cancel]");
      if (cancelTags) {
        cancelTags.addEventListener("click", function () {
          view.tagEditing = false;
          renderDetail();
        });
      }
      var customTags = body.querySelector("[data-detail-tags-custom]");
      if (customTags) {
        customTags.addEventListener("click", function () {
          openCustomTagModal(view, renderDetail);
        });
      }
      body.querySelectorAll("[data-detail-tag-remove]").forEach(function (el) {
        el.addEventListener("click", function () {
          view.tags.splice(parseInt(el.getAttribute("data-detail-tag-remove"), 10), 1);
          renderDetail();
        });
      });
      body.querySelectorAll("[data-detail-log-filter]").forEach(function (el) {
        el.addEventListener("change", function () {
          var key = el.getAttribute("data-detail-log-filter");
          if (key === "operator") view.logOperator = el.value;
          else if (key === "start") view.logStart = el.value;
          else if (key === "end") view.logEnd = el.value;
          renderDetail();
        });
      });
      var keyword = body.querySelector("[data-detail-log-keyword]");
      if (keyword) {
        keyword.addEventListener("change", function () {
          view.logKeyword = keyword.value.trim();
          renderDetail();
        });
        keyword.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            view.logKeyword = keyword.value.trim();
            renderDetail();
          }
        });
      }
    };
    renderDetail();
  }

  function openAddUser() {
    var mask = openModal({
      title: "添加账号",
      body:
        '<div class="form-grid">' +
        '<div class="form-item"><label><span class="req">*</span>用户账号（手机号）</label><input class="input" placeholder="请输入用户账号或手机号"></div>' +
        '<div class="form-item"><label><span class="req">*</span>设置初始密码</label><input class="input" type="password" placeholder="请输入初始密码"></div>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>保存</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      closeModal(mask);
      toast("账号添加成功");
    });
  }

  /* ---- 申请试用 ---- */
  ROUTES["user/apply"] = {
    render: function () {
      var route = "user/apply";
      var rows = D.applies;
      var total = rows.length;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(155);
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead("申请试用", "用户免费体验申请列表，可回访跟进") +
        filterBar(
          [
            '<div class="filter-item"><label>申请时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>'
          ],
          '<div class="search-input">' + icon("search") + '<input class="input" placeholder="请输入姓名/账号/公司/行业/回访详情"></div>' +
            '<button class="btn btn--primary">查询</button>'
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>用户信息</th><th>公司名称</th><th>所属行业</th><th>应用场景</th><th>申请时间</th><th>回访详情</th><th>操作</th></tr></thead><tbody>";
      slice.forEach(function (a) {
        html +=
          "<tr><td><div class='user-cell'><div class='row'><span class='avatar-sm'>" + esc(a.name.slice(0, 1)) + "</span><span class='strong'>" + esc(a.name) + "</span></div><div class='sub'>账号：" + esc(a.account) + "</div></div></td>" +
          "<td>" + esc(a.company || "-") + "</td>" +
          "<td>" + esc(a.industry || "-") + "</td>" +
          "<td style='max-width:260px;white-space:normal'>" + esc(a.scenario || "-") + "</td>" +
          "<td>" + esc(a.time) + "</td>" +
          "<td>" + esc(a.followup || "-") + "</td>" +
          '<td><span class="link" data-follow="' + esc(a.account) + '">回访</span></td></tr>';
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-apply">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      app.querySelectorAll("[data-follow]").forEach(function (el) {
        el.addEventListener("click", function () {
          toast("已记录回访：" + el.getAttribute("data-follow"));
        });
      });
      bindPagination(app.querySelector("#page-apply"), route, D.applies.length, fitRows(155));
    }
  };

  /* ---- 开通列表 ---- */
  ROUTES["user/liberal"] = {
    render: function () {
      var route = "user/liberal";
      var rows = D.liberals;
      var total = rows.length;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(155);
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead(
          "开通列表",
          "用户开通记录与权益维护",
          '<button class="btn btn--primary" id="btn-new-liberal">' + icon("plus") + "新建</button>"
        ) +
        filterBar(
          [
            '<div class="filter-item"><label>开通类型</label><select class="select">' + selectOptions(["付费", "试用"], null) + "</select></div>",
            '<div class="filter-item"><label>开通时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>'
          ],
          '<div class="search-input">' + icon("search") + '<input class="input" placeholder="请输入用户ID/手机号/回访详情"></div>' +
            '<button class="btn btn--primary">查询</button>' +
            '<button class="btn btn--ghost">' + icon("download") + "导出</button>"
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>用户信息</th><th>开通类型</th><th>剩余金额</th><th>开通时间</th><th>回访详情</th><th>操作</th></tr></thead><tbody>";
      slice.forEach(function (l) {
        html +=
          "<tr><td><div class='user-cell'><div class='strong'>用户ID：" + l.userId + "</div><div class='sub'>账号/手机号：" + esc(l.account) + "</div></div></td>" +
          "<td>" + tag(l.type) + "</td>" +
          '<td class="money">' + money(l.remain) + "</td>" +
          "<td>" + esc(l.time) + "</td>" +
          "<td>" + esc(l.followup || "-") + "</td>" +
          '<td><div class="ops"><span class="link" data-benefit="' + l.userId + '">维护用户权益</span><span class="link">回访</span></div></td></tr>';
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-liberal">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      app.querySelectorAll("[data-benefit]").forEach(function (el) {
        el.addEventListener("click", function () {
          var uid = el.getAttribute("data-benefit");
          openModal({
            title: "维护用户权益",
            body:
              '<div class="form-grid">' +
              '<div class="form-item"><label>用户ID</label><input class="input" value="' + uid + '" disabled></div>' +
              '<div class="form-item"><label>调整类型</label><select class="select">' + selectOptions(["开通套餐", "调整余额", "延长有效期"], null) + "</select></div>" +
              '<div class="form-item"><label>调整金额/次数</label><input class="input" placeholder="请输入数值"></div>' +
              '<div class="form-item"><label>到期时间</label><input class="input" placeholder="请选择日期"></div>' +
              '<div class="form-item--full"><label>备注</label><textarea class="textarea" placeholder="请输入备注信息"></textarea></div>' +
              "</div>",
            footer:
              '<button class="btn btn--ghost" data-cancel>取消</button>' +
              '<button class="btn btn--primary" data-save>提交</button>'
          });
          var lastMask = modalRoot.lastElementChild;
          lastMask.querySelector("[data-cancel]").addEventListener("click", function () {
            closeModal(lastMask);
          });
          lastMask.querySelector("[data-save]").addEventListener("click", function () {
            closeModal(lastMask);
            toast("权益调整已提交");
          });
        });
      });
      var nb = document.getElementById("btn-new-liberal");
      if (nb) {
        nb.addEventListener("click", function () {
          openModal({
            title: "新建开通记录",
            body:
              '<div class="form-grid">' +
              '<div class="form-item"><label><span class="req">*</span>用户ID</label><input class="input" placeholder="请输入用户ID"></div>' +
              '<div class="form-item"><label><span class="req">*</span>开通类型</label><select class="select">' + selectOptions(["付费", "试用"], null) + "</select></div>" +
              '<div class="form-item"><label>开通金额</label><input class="input" placeholder="请输入金额"></div>' +
              '<div class="form-item"><label>到期时间</label><input class="input" placeholder="请选择日期"></div>' +
              "</div>",
            footer:
              '<button class="btn btn--ghost" data-cancel>取消</button>' +
              '<button class="btn btn--primary" data-save>提交</button>'
          });
          var lastMask = modalRoot.lastElementChild;
          lastMask.querySelector("[data-cancel]").addEventListener("click", function () {
            closeModal(lastMask);
          });
          lastMask.querySelector("[data-save]").addEventListener("click", function () {
            closeModal(lastMask);
            toast("开通记录已创建");
          });
        });
      }
      bindPagination(app.querySelector("#page-liberal"), route, D.liberals.length, fitRows(155));
    }
  };

  /* ---- 调用列表 ---- */
  var INVOKE_TABS = {
    balance: { label: "余额套餐调用", kind: "balance" },
    pkg: { label: "接口套餐调用", kind: "package" },
    year: { label: "包年套餐调用", kind: "package" }
  };
  var INVOKE_COUNT_SUMMARY = {
    pkg: { total: 7187064, consumed: 677 },
    year: { total: 2673542, consumed: 2102 }
  };

  function invokeSource(v, idx) {
    if (v.chargeSource) return v.chargeSource;
    return (v.userId + v.interfaceId + idx) % 4 === 0 ? "试用订单" : "付费订单";
  }

  function invokePackageName(v, tab) {
    var suffix = tab === "year" ? "包年套餐" : "接口套餐";
    return v.interfaceName + suffix;
  }

  function invokeApiMeta(name) {
    for (var i = 0; i < D.apis.length; i++) {
      if (D.apis[i].name === name) return D.apis[i];
    }
    return null;
  }

  function invokeApiFilterMeta(raw) {
    var value = String(raw || "");
    if (!value) return { type: "", value: "", label: "全部" };
    if (value.indexOf("cat:") === 0) {
      return { type: "cat", value: value.slice(4), label: value.slice(4) };
    }
    if (value.indexOf("name:") === 0) {
      return { type: "name", value: value.slice(5), label: value.slice(5) };
    }
    if (D.apiCategories.indexOf(value) >= 0) {
      return { type: "cat", value: value, label: value };
    }
    return { type: "name", value: value, label: value };
  }

  function invokeDeductCount(v, idx) {
    var n = parseInt(v.count, 10);
    if (isNaN(n) || n < 1) n = 1;
    return Math.max(1, Math.min(3, Math.round(n / 700) || 1)) + ((idx % 17 === 0) ? 1 : 0);
  }

  function invokeRows(tab) {
    return (D.invokeData[tab] || []).map(function (v, idx) {
      var deductCount = invokeDeductCount(v, idx);
      var price = parseFloat(v.price) || 0;
      return {
        interfaceId: v.interfaceId,
        interfaceName: v.interfaceName,
        packageName: invokePackageName(v, tab),
        userId: v.userId,
        account: v.account,
        chargeSource: invokeSource(v, idx),
        price: price,
        deductCount: deductCount,
        deductAmount: (price * deductCount).toFixed(2),
        originalAmount: v.amount,
        time: v.time
      };
    });
  }

  function invokeApiOptions(tab) {
    var sourceRows = invokeRows(tab || state.invokeTab || "balance");
    var seen = {};
    var names = [];
    sourceRows.forEach(function (v) {
      if (seen[v.interfaceName]) return;
      seen[v.interfaceName] = true;
      names.push(v.interfaceName);
    });
    return names.sort(function (a, b) {
      return a.localeCompare(b, "zh-CN");
    });
  }

  function invokeApiTreeHtml(tab, selected) {
    var selectedMeta = invokeApiFilterMeta(selected);
    var allowed = {};
    invokeApiOptions(tab).forEach(function (name) {
      allowed[name] = true;
    });
    var cats = [];
    D.apis.forEach(function (a) {
      if (allowed[a.name] && cats.indexOf(a.category) < 0) cats.push(a.category);
    });
    return cats
      .map(function (cat) {
        var catValue = "cat:" + cat;
        var catActive = selectedMeta.type === "cat" && selectedMeta.value === cat;
        var leaves = D.apis
          .filter(function (a) {
            return a.category === cat && allowed[a.name];
          })
          .map(function (a) {
            var leafValue = "name:" + a.name;
            var leafActive = selectedMeta.type === "name" && selectedMeta.value === a.name;
            return (
              '<div class="tree-label tree-leaf invoke-api-option' + (leafActive ? " active" : "") + '" data-invoke-thf-opt="' + esc(leafValue) + '">' +
              '<span>' + esc(a.name) + "</span>" +
              "</div>"
            );
          })
          .join("");
        return (
          '<div class="tree-cat">' +
          '<div class="tree-label invoke-api-cat invoke-api-option' + (catActive ? " active" : "") + '" data-invoke-thf-opt="' + esc(catValue) + '"><span>' + esc(cat) + "</span></div>" +
          '<div class="tree-children">' + leaves + "</div></div>"
        );
      })
      .join("");
  }

  function invokeApiFilterHtml(tab, selected) {
    var selectedMeta = invokeApiFilterMeta(selected);
    return (
      '<div class="tree-select invoke-api-select" data-invoke-api-select>' +
      '<div class="tree-select-trigger" data-invoke-api-trigger>' +
      '<span class="' + (selected ? "tree-tag" : "tree-placeholder") + '" data-invoke-api-current>' + esc(selectedMeta.label) + "</span>" +
      '<span class="tree-actions">' +
      '<button type="button" class="tree-clear" data-invoke-api-clear title="清空" style="' + (selected ? "" : "display:none") + '">' + icon("close") + "</button>" +
      '<span class="tree-caret">' + icon("chevronDown") + "</span>" +
      "</span></div>" +
      '<div class="tree-select-panel invoke-api-panel" data-invoke-api-panel>' +
      '<div class="tree-label invoke-api-option' + (!selected ? " active" : "") + '" data-invoke-thf-opt=""><span>全部</span></div>' +
      invokeApiTreeHtml(tab, selected) +
      "</div></div>"
    );
  }

  function invokeHasFilter(f) {
    return !!(f.source || f.api || f.keyword || f.start || f.end);
  }

  function invokeSortState(tab) {
    state.invokeSort = state.invokeSort || {};
    return state.invokeSort[tab] || {};
  }

  function invokeSortValue(row, key) {
    if (key === "price" || key === "amount" || key === "deductCount") {
      var n = parseFloat(key === "amount" ? row.deductAmount : row[key]);
      return isNaN(n) ? 0 : n;
    }
    return String(row[key] == null ? "" : row[key]);
  }

  function invokeFiltered() {
    var tab = state.invokeTab || "balance";
    var f = state.invokeFilter || (state.invokeFilter = {});
    var rows = invokeRows(tab);
    var apiFilter = invokeApiFilterMeta(f.api);
    if (f.source) {
      rows = rows.filter(function (v) {
        return v.chargeSource === f.source;
      });
    }
    if (apiFilter.value) {
      rows = rows.filter(function (v) {
        if (apiFilter.type === "cat") {
          var meta = invokeApiMeta(v.interfaceName);
          return meta && meta.category === apiFilter.value;
        }
        return v.interfaceName === apiFilter.value;
      });
    }
    if (f.keyword) {
      rows = rows.filter(function (v) {
        return (
          String(v.userId).indexOf(f.keyword) >= 0 ||
          String(v.account).indexOf(f.keyword) >= 0
        );
      });
    }
    if (f.start || f.end) {
      rows = rows.filter(function (v) {
        var d = v.time.slice(0, 10);
        if (f.start && d < f.start) return false;
        if (f.end && d > f.end) return false;
        return true;
      });
    }
    rows = rows.slice();
    var sort = invokeSortState(tab);
    if (sort.key && sort.dir) {
      var dir = sort.dir === 1 ? 1 : -1;
      rows.sort(function (a, b) {
        var av = invokeSortValue(a, sort.key);
        var bv = invokeSortValue(b, sort.key);
        if (typeof av === "number" && typeof bv === "number") {
          if (av === bv) return 0;
          return av < bv ? -dir : dir;
        }
        return String(av).localeCompare(String(bv), "zh-CN") * dir;
      });
    } else {
      rows.sort(function (a, b) {
        return a.time < b.time ? 1 : -1;
      });
    }
    return {
      tab: tab,
      rows: rows,
      total: rows.length
    };
  }

  function invokeSummaryItems(data, f) {
    var tab = data.tab;
    if (tab === "balance") {
      var sm = D.invokeSummary.balance;
      var filtered = invokeHasFilter(f);
      var consumed = filtered
        ? data.rows.reduce(function (sum, v) {
          return sum + (parseFloat(v.deductAmount) || 0);
        }, 0)
        : parseFloat(sm.consumed);
      var balance = parseFloat(sm.balance) + (parseFloat(sm.consumed) - consumed);
      return [
        { label: "充值金额", value: money(sm.recharge), unit: "元" },
        { label: "消费金额", value: money(consumed), unit: "元" },
        { label: "账户余额", value: money(balance), unit: "元" }
      ];
    }
    var base = INVOKE_COUNT_SUMMARY[tab] || { total: 0, consumed: 0 };
    var filteredCount = data.rows.reduce(function (sum, v) {
      return sum + v.deductCount;
    }, 0);
    var consumedCount = invokeHasFilter(f) ? filteredCount : base.consumed;
    var remainCount = Math.max(0, base.total - consumedCount);
    return [
      { label: "套餐总次数", value: base.total.toLocaleString(), unit: "次" },
      { label: "消费次数", value: consumedCount.toLocaleString(), unit: "次" },
      { label: "剩余次数", value: remainCount.toLocaleString(), unit: "次" }
    ];
  }

  function invokeCompactStatLabel(label) {
    var map = {
      充值金额: "充值",
      消费金额: "消费",
      账户余额: "余额",
      套餐总次数: "总量",
      消费次数: "消费",
      剩余次数: "剩余"
    };
    return map[label] || label;
  }

  function invokeCompactStatValue(value) {
    var n = parseFloat(String(value).replace(/,/g, ""));
    if (isNaN(n)) return value;
    if (Math.abs(n) >= 100000000) return (n / 100000000).toFixed(2) + "亿";
    if (Math.abs(n) >= 10000) return (n / 10000).toFixed(2) + "万";
    return value;
  }

  function invokeSummaryHtml(data, f) {
    return (
      '<div class="invoke-stats">' +
      invokeSummaryItems(data, f)
        .map(function (item) {
          return (
            '<div class="invoke-stat" title="' + esc(item.label + "：" + item.value + item.unit) + '">' +
            '<span class="invoke-stat-label">' + esc(invokeCompactStatLabel(item.label)) + "</span>" +
            '<span class="invoke-stat-box"><b>' + esc(invokeCompactStatValue(item.value)) + "</b><em>" + esc(item.unit) + "</em></span></div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function invokeSortTh(tab, key, name) {
    return '<th class="sortable" data-invoke-sort="' + key + '">' + esc(name) + sortIndFrom(invokeSortState(tab), key) + "</th>";
  }

  function invokeFilterOptions(key) {
    if (key === "source") return ["付费订单", "试用订单"];
    if (key === "api") return invokeApiOptions(state.invokeTab || "balance");
    return [];
  }

  function invokeThFilterHtml(key, name) {
    var f = state.invokeFilter || (state.invokeFilter = {});
    var selected = f[key] || "";
    var tab = state.invokeTab || "balance";
    var opts = "";
    if (key === "api") {
      opts =
        '<div class="thf-opt' + (!selected ? " active" : "") + '" data-invoke-thf-opt="">全部</div>' +
        invokeApiTreeHtml(tab, selected);
    } else {
      opts = invokeFilterOptions(key)
        .map(function (o) {
          return '<div class="thf-opt' + (selected === o ? " active" : "") + '" data-invoke-thf-opt="' + esc(o) + '">' + esc(o) + "</div>";
        })
        .join("");
      opts = '<div class="thf-opt' + (!selected ? " active" : "") + '" data-invoke-thf-opt="">全部</div>' + opts;
    }
    return (
      '<span class="thf order-th-filter invoke-th-filter' + (selected ? " active" : "") + '" data-invoke-thf="' + key + '" title="筛选">' +
      '<span class="thf-name order-th-name">' + esc(name) + "</span>" +
      '<span class="thf-icon">' + icon("filter") + "</span>" +
      '<div class="thf-menu order-thf-menu invoke-thf-menu invoke-thf-menu--' + key + '" data-invoke-thf-menu="' + key + '">' +
      opts +
      "</div></span>"
    );
  }

  function invokeFilterTh(name, key) {
    return (
      '<th><div class="order-th-head invoke-th-head">' +
      invokeThFilterHtml(key, name) +
      "</div></th>"
    );
  }

  function invokeTableHead(tab) {
    if (tab === "balance") {
      return (
        "<th>用户ID</th><th>账号/手机号</th><th>接口ID</th>" +
        invokeFilterTh("接口名称", "api") +
        invokeFilterTh("扣费来源", "source") +
        invokeSortTh(tab, "price", "单价（元/次）") +
        invokeSortTh(tab, "amount", "扣除金额（元）") +
        invokeSortTh(tab, "time", "调用时间")
      );
    }
    if (tab === "pkg") {
      return (
        "<th>用户ID</th><th>账号/手机号</th><th>接口ID</th>" +
        invokeFilterTh("接口名称", "api") +
        "<th>套餐名称</th>" +
        invokeFilterTh("扣费来源", "source") +
        invokeSortTh(tab, "deductCount", "扣除次数") +
        invokeSortTh(tab, "time", "调用时间")
      );
    }
    return "<th>用户ID</th><th>账号/手机号</th><th>接口ID</th>" + invokeFilterTh("接口名称", "api") + invokeFilterTh("扣费来源", "source") + invokeSortTh(tab, "time", "调用时间");
  }

  function invokeTableRow(tab, v) {
    if (tab === "balance") {
      return (
        "<tr><td class='cell-main'>" + v.userId + "</td>" +
        "<td>" + esc(v.account) + "</td>" +
        "<td>" + v.interfaceId + "</td>" +
        '<td><span class="invoke-api-name">' + esc(v.interfaceName) + "</span></td>" +
        "<td>" + esc(v.chargeSource) + "</td>" +
        '<td class="money">' + money(v.price) + "</td>" +
        '<td class="money">' + money(v.deductAmount) + "</td>" +
        "<td>" + esc(v.time) + "</td></tr>"
      );
    }
    if (tab === "pkg") {
      return (
        "<tr><td class='cell-main'>" + v.userId + "</td>" +
        "<td>" + esc(v.account) + "</td>" +
        "<td>" + v.interfaceId + "</td>" +
        '<td><span class="invoke-api-name">' + esc(v.interfaceName) + "</span></td>" +
        "<td>" + esc(v.packageName) + "</td>" +
        "<td>" + esc(v.chargeSource) + "</td>" +
        "<td>" + v.deductCount.toLocaleString() + "</td>" +
        "<td>" + esc(v.time) + "</td></tr>"
      );
    }
    return (
      "<tr><td class='cell-main'>" + v.userId + "</td>" +
      "<td>" + esc(v.account) + "</td>" +
      "<td>" + v.interfaceId + "</td>" +
      '<td><span class="invoke-api-name">' + esc(v.interfaceName) + "</span></td>" +
      "<td>" + esc(v.chargeSource) + "</td>" +
      "<td>" + esc(v.time) + "</td></tr>"
    );
  }

  ROUTES["user/invoke"] = {
    render: function () {
      var route = "user/invoke";
      var data = invokeFiltered();
      var tab = data.tab;
      var f = state.invokeFilter || (state.invokeFilter = {});
      var pageSize = fitRows(270);
      var cur = state.page[route] || 1;
      var slice = data.rows.slice((cur - 1) * pageSize, cur * pageSize);
      var tabsHtml = "";
      for (var k in INVOKE_TABS) {
        tabsHtml +=
          '<button class="invoke-tab' + (k === tab ? " active" : "") + '" data-invoke-tab="' + k + '">' +
          INVOKE_TABS[k].label +
          "</button>";
      }
      var html =
        pageHead("调用列表") +
        '<div class="card invoke-panel">' +
        '<div class="invoke-tabs">' + tabsHtml + "</div>" +
        '<div class="invoke-filter-row">' +
        '<div class="invoke-left-controls">' +
        '<div class="search-input search-input--wide">' + icon("search") + '<input class="input" data-invoke-keyword placeholder="请输入用户ID/手机号" value="' + esc(f.keyword || "") + '"></div>' +
        '<div class="filter-item"><label>调用时间</label><span class="date-range">' +
        '<input class="input" data-invoke-filter="start" placeholder="开始日期" value="' + esc(f.start || "") + '"><span class="dash">-</span>' +
        '<input class="input" data-invoke-filter="end" placeholder="结束日期" value="' + esc(f.end || "") + '"></span></div>' +
        "</div>" +
        '<div class="invoke-right-controls">' +
        invokeSummaryHtml(data, f) +
        '<button class="btn btn--primary" id="btn-invoke-export">' + icon("download") + "导出</button>" +
        "</div></div>" +
        "</div>" +
        '<div class="card invoke-table-card"><div class="card-body--flush"><div class="table-wrap"><table class="table invoke-table invoke-table--' + tab + '"><thead><tr>' +
        invokeTableHead(tab) +
        "</tr></thead><tbody>";
      if (!slice.length) {
        html += '<tr><td colspan="' + (tab === "year" ? 6 : 8) + '"><div class="table-empty">暂无符合筛选条件的调用记录</div></td></tr>';
      }
      slice.forEach(function (v) {
        html += invokeTableRow(tab, v);
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-invoke">' + pagination(route, data.total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      var f = state.invokeFilter || (state.invokeFilter = {});
      app.querySelectorAll("[data-invoke-tab]").forEach(function (el) {
        el.addEventListener("click", function () {
          state.invokeTab = el.getAttribute("data-invoke-tab");
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-invoke-filter]").forEach(function (el) {
        el.addEventListener("change", function () {
          f[el.getAttribute("data-invoke-filter")] = el.value.trim();
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-invoke-thf]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          var key = el.getAttribute("data-invoke-thf");
          var menu = app.querySelector('[data-invoke-thf-menu="' + key + '"]');
          var open = menu.classList.contains("show");
          closeThfMenus(menu);
          if (open) {
            menu.classList.remove("show");
            resetThfMenu(menu);
          } else {
            positionThfMenu(el, menu);
          }
        });
      });
      app.querySelectorAll("[data-invoke-thf-opt]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          var menu = el.closest(".thf-menu");
          var key = menu.getAttribute("data-invoke-thf-menu");
          f[key] = el.getAttribute("data-invoke-thf-opt");
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-invoke-sort]").forEach(function (el) {
        el.addEventListener("click", function () {
          var key = el.getAttribute("data-invoke-sort");
          state.invokeSort = state.invokeSort || {};
          var s = state.invokeSort[state.invokeTab || "balance"] || {};
          var dir = s.key === key ? ((s.dir || 0) % 3) + 1 : 1;
          if (dir === 3) dir = 0;
          state.invokeSort[state.invokeTab || "balance"] = dir === 0 ? { key: null, dir: 0 } : { key: key, dir: dir };
          state.page[route] = 1;
          render();
        });
      });
      var keyword = app.querySelector("[data-invoke-keyword]");
      if (keyword) {
        keyword.addEventListener("change", function () {
          f.keyword = keyword.value.trim();
          state.page[route] = 1;
          render();
        });
        keyword.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            f.keyword = keyword.value.trim();
            state.page[route] = 1;
            render();
          }
        });
      }
      var ex = document.getElementById("btn-invoke-export");
      if (ex) {
        ex.addEventListener("click", function () {
          toast(INVOKE_TABS[state.invokeTab || "balance"].label + "导出任务已创建");
        });
      }
      bindPagination(app.querySelector("#page-invoke"), route, invokeFiltered().total, fitRows(270));
    }
  };

  /* ---- 接口管理 ---- */
  function apiSortState() {
    state.apiSort = state.apiSort || {};
    return state.apiSort;
  }

  function apiSortValue(a, key) {
    if (key === "price") {
      var price = parseFloat(a.price);
      return isNaN(price) ? 0 : price;
    }
    if (key === "userCount" || key === "callCount") {
      return Number(a[key] == null ? 0 : a[key]);
    }
    return String(a[key] == null ? "" : a[key]);
  }

  function apiDrafts() {
    if (!D.apiDrafts) D.apiDrafts = [];
    return D.apiDrafts;
  }

  function apiIsDraftMode() {
    return state.apiListMode === "draft";
  }

  function apiCreatePageTitle(a) {
    if (!a) return "添加接口";
    var id = a.id || a.sourceApiId || "";
    return "编辑接口" + (id ? "（ID：" + id + "）" : "");
  }

  function apiCreatePageHeadHtml(a) {
    var schedule = a && a.status === "定时" && a.scheduleAt ? '<span class="api-title-schedule">定时上线：' + esc(a.scheduleAt) + "</span>" : "";
    return (
      '<div class="page-head"><div><div class="page-title">' +
      esc(apiCreatePageTitle(a)) +
      schedule +
      "</div></div><div>" +
      apiCreateActionsHtml() +
      "</div></div>"
    );
  }

  function apiIsLockedOnline(a) {
    return !!(a && !state.editDraftId && a.status === "上线" && ((a.userCount || 0) > 0 || (a.callCount || 0) > 0));
  }

  function apiNowText() {
    var d = new Date();
    var pad = function (n) {
      return n < 10 ? "0" + n : String(n);
    };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }

  function apiToDateTimeLocalValue(text) {
    var source = text || apiNowText();
    return String(source).replace(" ", "T").slice(0, 19);
  }

  function apiFormatScheduleTime(value) {
    var v = String(value || "").trim();
    if (!v) return "";
    if (v.indexOf("T") >= 0) v = v.replace("T", " ");
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(v)) v += ":00";
    return v;
  }

  function apiNextId() {
    var max = 0;
    D.apis.forEach(function (a) {
      var id = parseInt(a.id, 10);
      if (!isNaN(id) && id > max) max = id;
    });
    return max + 1;
  }

  function apiNextDraftId() {
    var max = 0;
    apiDrafts().forEach(function (a) {
      var id = parseInt(String(a.draftId || "").replace(/\D/g, ""), 10);
      if (!isNaN(id) && id > max) max = id;
    });
    return "D" + String(max + 1).padStart(3, "0");
  }

  function apiFindDraft(id) {
    return apiDrafts().find(function (x) {
      return x.draftId === id;
    });
  }

  function apiFindApi(id) {
    return D.apis.find(function (x) {
      return x.id === parseInt(id, 10);
    });
  }

  function apiListData() {
    var route = "api/list";
    var f = state.filter[route] || (state.filter[route] = {});
    var isDraft = apiIsDraftMode();
    var rows = (isDraft ? apiDrafts() : D.apis).slice();
    if (f.keyword) {
      var kw = f.keyword.toLowerCase();
      rows = rows.filter(function (a) {
        return (
          String(a.id || a.draftId || "").toLowerCase().indexOf(kw) >= 0 ||
          String(a.draftId || "").toLowerCase().indexOf(kw) >= 0 ||
          String(a.name || "").toLowerCase().indexOf(kw) >= 0 ||
          String(a.category || "").toLowerCase().indexOf(kw) >= 0
        );
      });
    }
    if (!isDraft && f.status) {
      rows = rows.filter(function (a) {
        return a.status === f.status;
      });
    }
    if (f.category) {
      rows = rows.filter(function (a) {
        return a.category === f.category;
      });
    }
    if (f.updateStart || f.updateEnd) {
      rows = rows.filter(function (a) {
        var d = String(a.updateTime || "").slice(0, 10);
        if (f.updateStart && d < f.updateStart) return false;
        if (f.updateEnd && d > f.updateEnd) return false;
        return true;
      });
    }
    if (f.addStart || f.addEnd) {
      rows = rows.filter(function (a) {
        var d = String(a.addTime || "").slice(0, 10);
        if (f.addStart && d < f.addStart) return false;
        if (f.addEnd && d > f.addEnd) return false;
        return true;
      });
    }
    rows = rows.slice();
    var sort = apiSortState();
    if (sort.key && sort.dir) {
      var dir = sort.dir === 1 ? 1 : -1;
      rows.sort(function (a, b) {
        var av = apiSortValue(a, sort.key);
        var bv = apiSortValue(b, sort.key);
        if (typeof av === "number" && typeof bv === "number") {
          if (av === bv) return 0;
          return av < bv ? -dir : dir;
        }
        return String(av).localeCompare(String(bv), "zh-CN") * dir;
      });
    }
    return { rows: rows, total: rows.length, f: f, isDraft: isDraft };
  }

  function apiSortTh(key, name) {
    return (
      '<th>' +
      '<div class="invoke-th-head">' +
      '<span class="order-th-sort" data-api-sort="' + key + '" title="点击排序">' +
      '<span class="order-th-name">' + esc(name) + "</span>" +
      sortIndFrom(apiSortState(), key) +
      "</span></div></th>"
    );
  }

  function apiStatusTh(f) {
    var selected = f.status || "";
    var opts = ["上线", "定时", "下线"]
      .map(function (o) {
        return '<div class="thf-opt' + (selected === o ? " active" : "") + '" data-thf-opt="' + esc(o) + '">' + esc(o) + "</div>";
      })
      .join("");
    return (
      '<th>' +
      '<div class="invoke-th-head">' +
      '<span class="thf order-th-filter' + (selected ? " active" : "") + '" data-thf="status" title="筛选">' +
      '<span class="thf-name order-th-name">状态</span>' +
      '<span class="thf-icon">' + icon("filter") + "</span>" +
      '<div class="thf-menu order-thf-menu" data-thf-menu="status">' +
      '<div class="thf-opt' + (!selected ? " active" : "") + '" data-thf-opt="">全部</div>' +
      opts +
      "</div></span></div></th>"
    );
  }

  function apiPlainTh(name) {
    return "<th>" + esc(name) + "</th>";
  }

  function apiStatusHtml(a) {
    if (a.status !== "定时") return tag(a.status);
    return (
      '<span class="api-scheduled-status">' +
      tag(a.status) +
      '<span class="api-schedule-help" data-tip="定时上线时间：' + esc(a.scheduleAt || "未设置") + '" title="查看定时上线时间">' +
      icon("help") +
      "</span></span>"
    );
  }

  function apiTableHeadHtml(isDraft, f) {
    var html =
      "<th>接口ID</th><th>接口名称</th><th>接口分类</th>" +
      apiSortTh("price", "单价（元/次）") +
      (isDraft ? apiPlainTh("状态") : apiStatusTh(f));
    if (!isDraft) {
      html += apiSortTh("userCount", "接口用户数") + apiSortTh("callCount", "成功调用次数");
    }
    html += apiSortTh("updateTime", "最近修改时间") + apiSortTh("addTime", "添加时间") + "<th>操作</th>";
    return html;
  }

  function apiListRowHtml(a, isDraft) {
    var rowId = a.id || "自动生成";
    var html =
      "<tr><td class='cell-main'>" + esc(rowId) + "</td>" +
      "<td><div class='api-cell'><div class='name'>" + esc(a.name) + "</div>" + (isDraft ? "<div class='id'>草稿编号：" + esc(a.draftId) + "</div>" : "") + "</div></td>" +
      "<td>" + esc(a.category) + "</td>" +
      '<td class="money">' + money(a.price) + "</td>" +
      '<td class="api-status-cell"><span class="api-status-wrap">' + apiStatusHtml(a) + "</span></td>";
    if (!isDraft) {
      html += "<td>" + (a.userCount || 0) + "</td>" + "<td>" + (a.callCount || 0).toLocaleString() + "</td>";
    }
    html +=
      "<td>" + esc(a.updateTime) + "</td>" +
      "<td>" + esc(a.addTime) + "</td>" +
      '<td><div class="ops ops--icon">';
    if (isDraft) {
      html +=
        '<span class="link link--icon" data-view-draft="' + esc(a.draftId) + '" title="查看详情">' + icon("eye") + "</span>" +
        '<span class="link link--icon" data-edit-draft="' + esc(a.draftId) + '" title="编辑">' + icon("edit") + "</span>" +
        '<span class="link link--icon" data-publish-draft="' + esc(a.draftId) + '" title="上线">' + icon("check") + "</span>" +
        '<span class="link link--icon text-danger" data-del-draft="' + esc(a.draftId) + '" title="删除">' + icon("trash") + "</span>";
    } else {
      html +=
        '<span class="link link--icon" data-view-api="' + a.id + '" title="查看详情">' + icon("eye") + "</span>" +
        '<span class="link link--icon" data-test-api="' + a.id + '" title="测试接口">' + icon("play") + "</span>" +
        '<span class="link link--icon" data-edit-api="' + a.id + '" title="编辑">' + icon("edit") + "</span>" +
        '<span class="link link--icon" data-toggle-api="' + a.id + '" title="' + (a.status === "上线" ? "下线" : "上线") + '">' + icon(a.status === "上线" ? "ban" : "check") + "</span>" +
        '<span class="link link--icon text-danger" data-del-api="' + a.id + '" title="删除">' + icon("trash") + "</span>";
    }
    return html + "</div></td></tr>";
  }

  ROUTES["api/list"] = {
    render: function () {
      var route = "api/list";
      var data = apiListData();
      var f = data.f;
      var rows = data.rows;
      var total = data.total;
      var isDraft = data.isDraft;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(170);
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead(
          isDraft ? "接口草稿箱" : "接口管理",
          "",
          isDraft
            ? '<button class="btn btn--primary" id="btn-add-api">' + icon("plus") + "添加接口</button>"
            : '<button class="btn btn--ghost" id="btn-test-api-entry">' + icon("play") + "测试接口</button>" +
              '<button class="btn btn--primary" id="btn-add-api">' + icon("plus") + "添加接口</button>"
        ) +
        filterBar(
          [
            '<div class="search-input search-input--wide">' + icon("search") + '<input class="input" data-api-f="keyword" placeholder="请输入接口ID/接口名称" value="' + esc(f.keyword || "") + '"></div>',
            isDraft ? "" : '<div class="filter-item"><label>状态</label><select class="select" data-api-f="status">' + selectOptions(["上线", "定时", "下线"], f.status || "") + "</select></div>",
            '<div class="filter-item"><label>接口分类</label><select class="select" data-api-f="category">' + selectOptions(D.apiCategories, f.category || "") + "</select></div>",
            '<div class="filter-item"><label>最近修改时间</label><span class="date-range"><input class="input" data-api-f="updateStart" placeholder="开始日期" value="' + esc(f.updateStart || "") + '"><span class="dash">-</span><input class="input" data-api-f="updateEnd" placeholder="结束日期" value="' + esc(f.updateEnd || "") + '"></span></div>',
            '<div class="filter-item"><label>添加时间</label><span class="date-range"><input class="input" data-api-f="addStart" placeholder="开始日期" value="' + esc(f.addStart || "") + '"><span class="dash">-</span><input class="input" data-api-f="addEnd" placeholder="结束日期" value="' + esc(f.addEnd || "") + '"></span></div>'
          ],
          isDraft ? '<button class="btn btn--ghost" id="btn-api-back-list">返回列表</button>' : '<button class="btn btn--ghost" id="btn-api-drafts">草稿箱</button>'
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table api-table' + (isDraft ? " api-table--draft" : "") + '"><thead><tr>' +
        apiTableHeadHtml(isDraft, f) +
        "</tr></thead><tbody>";
      if (!slice.length) {
        html += '<tr><td colspan="' + (isDraft ? 8 : 10) + '"><div class="table-empty">暂无数据</div></td></tr>';
      } else {
        slice.forEach(function (a) {
          html += apiListRowHtml(a, isDraft);
        });
      }
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-api">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      var isDraft = apiIsDraftMode();
      var f = state.filter[route] || (state.filter[route] = {});
      app.querySelectorAll("[data-api-f]").forEach(function (el) {
        var field = el.getAttribute("data-api-f");
        if (field === "keyword") {
          var commitKeyword = function (force) {
            var kw = el.value.trim();
            if (!force && kw === (f.keyword || "")) return;
            f.keyword = kw;
            state.page[route] = 1;
            render();
          };
          el.addEventListener("blur", function (e) {
            var next = e.relatedTarget;
            if (next && next.closest && next.closest("button, .btn, .link, select, input, textarea, [role='button']")) {
              var kw = el.value.trim();
              if (kw !== (f.keyword || "")) f.keyword = kw;
              return;
            }
            commitKeyword(false);
          });
          el.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
              e.preventDefault();
              commitKeyword(true);
            }
          });
          return;
        }
        el.addEventListener("change", function () {
          f[field] = el.value;
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-api-sort]").forEach(function (el) {
        el.addEventListener("click", function () {
          var key = el.getAttribute("data-api-sort");
          var s = apiSortState();
          var dir = s.key === key ? ((s.dir || 0) % 3) + 1 : 1;
          if (dir === 3) dir = 0;
          state.apiSort = dir === 0 ? { key: null, dir: 0 } : { key: key, dir: dir };
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-thf]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          var key = el.getAttribute("data-thf");
          var menu = app.querySelector('[data-thf-menu="' + key + '"]');
          var open = menu.classList.contains("show");
          closeThfMenus(menu);
          if (open) {
            menu.classList.remove("show");
            resetThfMenu(menu);
          } else {
            positionThfMenu(el, menu);
          }
        });
      });
      app.querySelectorAll("[data-thf-opt]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          var menu = el.closest(".thf-menu");
          var key = menu.getAttribute("data-thf-menu");
          f[key] = el.getAttribute("data-thf-opt");
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-view-api]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = apiFindApi(el.getAttribute("data-view-api"));
          if (a) openApiDetail(a);
        });
      });
      app.querySelectorAll("[data-test-api]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = apiFindApi(el.getAttribute("data-test-api"));
          if (a) apiEnterTest(a);
        });
      });
      app.querySelectorAll("[data-edit-api]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = apiFindApi(el.getAttribute("data-edit-api"));
          if (a) apiEnterEditApi(a);
        });
      });
      app.querySelectorAll("[data-toggle-api]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = apiFindApi(el.getAttribute("data-toggle-api"));
          if (a) {
            a.status = a.status === "上线" ? "下线" : "上线";
            a.scheduleAt = "";
            toast("接口「" + a.name + "」已" + a.status);
            render();
          }
        });
      });
      app.querySelectorAll("[data-del-api]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = apiFindApi(el.getAttribute("data-del-api"));
          if (a) {
            var mask = openModal({
              title: "删除接口",
              size: "modal--sm",
              body: "确定删除接口「" + esc(a.name) + "」吗？删除后相关套餐配置将一并移除。",
              footer:
                '<button class="btn btn--ghost" data-cancel>取消</button>' +
                '<button class="btn btn--danger" data-ok>删除</button>'
            });
            mask.querySelector("[data-cancel]").addEventListener("click", function () {
              closeModal(mask);
            });
            mask.querySelector("[data-ok]").addEventListener("click", function () {
              D.apis = D.apis.filter(function (x) {
                return x.id !== a.id;
              });
              closeModal(mask);
              toast("接口已删除");
              render();
            });
          }
        });
      });
      app.querySelectorAll("[data-view-draft]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = apiFindDraft(el.getAttribute("data-view-draft"));
          if (a) openApiDetail(a);
        });
      });
      app.querySelectorAll("[data-edit-draft]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = apiFindDraft(el.getAttribute("data-edit-draft"));
          if (a) apiEnterEditDraft(a);
        });
      });
      app.querySelectorAll("[data-publish-draft]").forEach(function (el) {
        el.addEventListener("click", function () {
          apiPublishDraft(el.getAttribute("data-publish-draft"), "上线");
        });
      });
      app.querySelectorAll("[data-del-draft]").forEach(function (el) {
        el.addEventListener("click", function () {
          apiDeleteDraft(el.getAttribute("data-del-draft"));
        });
      });
      var add = document.getElementById("btn-add-api");
      if (add) {
        add.addEventListener("click", function () {
          apiEnterAddApi();
        });
      }
      var testEntry = document.getElementById("btn-test-api-entry");
      if (testEntry) {
        testEntry.addEventListener("click", function () {
          apiEnterTest(apiFindApi(state.apiTestSelectedId) || D.apis[0]);
        });
      }
      var draftBtn = document.getElementById("btn-api-drafts");
      if (draftBtn) {
        draftBtn.addEventListener("click", function () {
          state.apiListMode = "draft";
          state.page[route] = 1;
          render();
        });
      }
      var backList = document.getElementById("btn-api-back-list");
      if (backList) {
        backList.addEventListener("click", function () {
          state.apiListMode = "list";
          state.page[route] = 1;
          render();
        });
      }
      bindPagination(app.querySelector("#page-api"), route, apiListData().total, fitRows(170));
    }
  };

  function openApiDetail(a) {
    openApiPreviewModal(a, "接口详情");
  }

  function apiResetCreateState(a, draftId) {
    state.editApi = a || null;
    state.editDraftId = draftId || null;
    state.apiCreateRef = String((a && (a.refId || a.sourceApiId || a.id)) || (D.apis[0] ? D.apis[0].id : ""));
    state.apiCreateDocTab = "info";
    state.apiCreateCategory = a ? a.category : "";
    state.apiCreatePrices = a && a.priceItems ? a.priceItems.slice() : [];
    state.apiCreatePackages = a && a.packages ? Object.assign({ balance: true, pkg: true, year: true }, a.packages) : { balance: true, pkg: true, year: true };
    state.apiCreateDraft = a
      ? {
          name: a.name || "",
          icon: a.icon || "",
          price: a.price || "",
          desc: a.desc || ""
        }
      : {};
  }

  function apiEnterAddApi() {
    currentRoute = "api/create";
    syncRouteHash(currentRoute);
    apiResetCreateState(null, null);
    render();
  }

  function apiEnterEditApi(a) {
    currentRoute = "api/create";
    syncRouteHash(currentRoute);
    apiResetCreateState(a, null);
    render();
  }

  function apiEnterEditDraft(a) {
    currentRoute = "api/create";
    syncRouteHash(currentRoute);
    apiResetCreateState(a, a.draftId);
    render();
  }

  function apiEnterTest(a) {
    var target = a || apiFindApi(state.apiTestSelectedId) || D.apis[0];
    if (target) {
      state.apiTestSelectedId = target.id;
      state.apiTestOpenCats = state.apiTestOpenCats || {};
      state.apiTestOpenCats[target.category] = true;
    }
    currentRoute = "api/test";
    syncRouteHash(currentRoute);
    render();
  }

  function apiCollectCreatePayload(status, scheduleAt) {
    apiSyncCreateDraftFromDom();
    var base = state.editApi || {};
    var draft = apiCreateDraftState();
    var now = apiNowText();
    var categoryEl = app.querySelector("[data-api-category-select]");
    var refEl = app.querySelector("[data-api-ref]");
    var refId = (refEl && refEl.value) || state.apiCreateRef || base.refId || base.sourceApiId || base.id || (D.apis[0] ? D.apis[0].id : "");
    var sourceApiId = state.editDraftId ? base.sourceApiId : base.id;
    return {
      id: base.id || null,
      sourceApiId: sourceApiId || null,
      name: (draft.name || "").trim() || base.name || "未命名接口",
      category: (categoryEl && categoryEl.value) || state.apiCreateCategory || base.category || D.apiCategories[0],
      icon: draft.icon || base.icon || "",
      price: (draft.price || "").trim() || base.price || "0.00",
      desc: (draft.desc || "").trim() || base.desc || "",
      refId: refId ? parseInt(refId, 10) : null,
      packages: Object.assign({}, apiCreatePackageState()),
      priceItems: apiCreatePriceItems().slice(),
      status: status,
      scheduleAt: status === "定时" ? scheduleAt || base.scheduleAt || "" : status === "草稿" ? base.scheduleAt || "" : "",
      userCount: base.userCount || 0,
      callCount: base.callCount || 0,
      updateTime: now,
      addTime: base.addTime || now
    };
  }

  function apiApplyPayload(target, payload, status) {
    target.name = payload.name;
    target.category = payload.category;
    target.icon = payload.icon;
    target.price = payload.price;
    target.desc = payload.desc;
    target.refId = payload.refId;
    target.packages = Object.assign({}, payload.packages);
    target.priceItems = payload.priceItems.slice();
    target.status = status;
    target.scheduleAt = status === "定时" ? payload.scheduleAt || target.scheduleAt || "" : "";
    target.updateTime = apiNowText();
    if (!target.addTime) target.addTime = payload.addTime || target.updateTime;
    if (target.userCount == null) target.userCount = payload.userCount || 0;
    if (target.callCount == null) target.callCount = payload.callCount || 0;
    return target;
  }

  function apiSaveCurrentAsDraft() {
    var payload = apiCollectCreatePayload("草稿");
    var draftId = apiNextDraftId();
    var sourceId = state.editDraftId ? (payload.sourceApiId || null) : (state.editApi ? state.editApi.id : null);
    var draft = Object.assign({}, payload, {
      draftId: draftId,
      sourceApiId: sourceId,
      id: sourceId || "自动生成",
      status: "草稿",
      userCount: 0,
      callCount: 0,
      addTime: apiNowText(),
      updateTime: apiNowText()
    });
    apiDrafts().unshift(draft);
    state.apiListMode = "draft";
    currentRoute = "api/list";
    syncRouteHash(currentRoute);
    toast("接口已存为草稿");
    render();
  }

  function apiPublishCurrent(status, scheduleAt) {
    var payload = apiCollectCreatePayload(status, scheduleAt);
    if (state.editDraftId) {
      apiPublishDraft(state.editDraftId, status, payload);
      return;
    }
    if (state.editApi) {
      apiApplyPayload(state.editApi, payload, status);
      currentRoute = "api/list";
      state.apiListMode = "list";
      syncRouteHash(currentRoute);
      toast(status === "定时" ? "定时上线设置成功" : "接口修改成功");
      render();
      return;
    }
    var next = apiApplyPayload({ id: apiNextId() }, payload, status);
    D.apis.unshift(next);
    currentRoute = "api/list";
    state.apiListMode = "list";
    syncRouteHash(currentRoute);
    toast(status === "定时" ? "定时上线设置成功" : "接口创建成功");
    render();
  }

  function apiPublishDraft(draftId, status, payload) {
    var draft = apiFindDraft(draftId);
    if (!draft) return;
    payload = payload || Object.assign({}, draft);
    var target = draft.sourceApiId ? apiFindApi(draft.sourceApiId) : null;
    if (target) {
      apiApplyPayload(target, payload, status);
      toast(status === "定时" ? "定时上线设置成功" : "草稿已发布并替换线上接口");
    } else {
      var next = apiApplyPayload({ id: apiNextId() }, payload, status);
      D.apis.unshift(next);
      toast(status === "定时" ? "定时上线设置成功" : "草稿已发布上线");
    }
    D.apiDrafts = apiDrafts().filter(function (x) {
      return x.draftId !== draftId;
    });
    state.editDraftId = null;
    state.editApi = null;
    state.apiListMode = "list";
    currentRoute = "api/list";
    syncRouteHash(currentRoute);
    render();
  }

  function apiDeleteDraft(draftId) {
    var draft = apiFindDraft(draftId);
    if (!draft) return;
    var mask = openModal({
      title: "删除草稿",
      size: "modal--sm",
      body: "确定删除草稿「" + esc(draft.name) + "」吗？",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--danger" data-ok>删除</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      D.apiDrafts = apiDrafts().filter(function (x) {
        return x.draftId !== draftId;
      });
      closeModal(mask);
      toast("草稿已删除");
      render();
    });
  }

  function openApiScheduleModal() {
    apiSyncCreateDraftFromDom();
    var base = state.editApi || {};
    var defaultTime = apiToDateTimeLocalValue(base.scheduleAt || apiNowText());
    var mask = openModal({
      title: "定时上线",
      size: "modal--api-schedule",
      body:
        '<div class="api-schedule-form">' +
        '<div class="form-item"><label><span class="req">*</span>上线时间</label>' +
        '<input class="input" type="datetime-local" step="1" data-api-schedule-time value="' + esc(defaultTime) + '"></div>' +
        '<div class="api-schedule-note">请选择接口定时上线的年月日时分秒。</div>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost btn--modal-muted" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-ok>确定</button>'
    });
    var input = mask.querySelector("[data-api-schedule-time]");
    if (input) input.focus();
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      var time = apiFormatScheduleTime(input && input.value);
      if (!time) {
        toast("请选择上线时间");
        if (input) input.focus();
        return;
      }
      closeModal(mask);
      apiPublishCurrent("定时", time);
    });
  }

  /* ---- 添加/编辑接口 ---- */
  function apiCreateSlug(a) {
    var map = {
      企业基本信息: "company_basic_query",
      企业模糊搜索: "company_fuzzy_search",
      "企业模糊搜索-v2": "company_fuzzy_search_v2",
      股权穿透: "equity_penetration",
      十大受益人: "top_beneficiary",
      最终受益人: "final_beneficiary",
      合作风险排查: "cooperation_risk",
      企业公开联系方式: "company_public_contact"
    };
    return map[a.name] || ("api_" + a.id);
  }

  function apiCreateLinkedApi(a) {
    var targetId = state.apiCreateRef || (a && a.id);
    var found = D.apis.find(function (x) {
      return x.id === parseInt(targetId, 10);
    });
    return found || D.apis[0] || a || {};
  }

  function apiDocModel(a) {
    var api = a || {};
    var name = api.name || "企业基本信息";
    var slug = apiCreateSlug(api);
    var endpoint = "https://gtw.qyxqk.com/wdyl/openapi/" + slug + "/";
    var bodyKey = name.indexOf("搜索") >= 0 ? "keyword" : "key";
    var bodyDesc = name.indexOf("搜索") >= 0 ? "企业名称/统一社会信用代码/注册号" : "关键词(企业id/企业完整名称/社会统一信用代码/注册号)";
    var sample = {
      code: "200",
      msg: "查询成功",
      data: {
        BASIC: {
          ENTSTATUS: "经营状态",
          entid: "企业id",
          fulltitle: "完整行业代码对应中文链路名称",
          REGCAP_CN: "注册资本名称(GS)",
          UNISCID: "统一信用代码",
          FRNAME: "法人姓名",
          REGNO: "工商注册号"
        }
      }
    };
    return {
      name: name,
      category: api.category || "工商信息",
      endpoint: endpoint,
      method: "POST",
      format: "JSON",
      auth: [
        ["APPID", "是", "用户appid", "kbQGEsHVE"],
        ["SIGN", "是", "验签加密值，请求APPID + 请求时间戳 + APPID对应secret + 拼接STR", "04473b39f402b6dbef9a0b020fef8059"],
        ["TIMESTAMP", "是", "时间戳", "2026-08-19 15:38:23"]
      ],
      body: [[bodyKey, "string", "是", bodyDesc, "91310118MA1JNHKW7F"]],
      fields: [
        ["code", "string", "1", "状态码"],
        ["msg", "string", "1", "返回状态说明"],
        ["data", "Object", "1", "返回列表"],
        ["BASIC", "Object", "2", "企业基本信息"],
        ["entid", "string", "3", "企业id"],
        ["fulltitle", "string", "3", "完整行业代码对应中文链路名称"],
        ["REGCAP_CN", "string", "3", "注册资本名称(GS)"],
        ["UNISCID", "string", "3", "统一信用代码"],
        ["FRNAME", "string", "3", "法人姓名"],
        ["REGNO", "string", "3", "工商注册号"],
        ["region_name", "string", "3", "地区名"],
        ["INDUSTRYCO", "string", "3", "行业代码"]
      ],
      errors: [
        ["200", "交易成功"],
        ["401", "网关验证失败"],
        ["403", "服务器收到请求，但是拒绝提供服务，可能是因为客户端未经身份认证或授权。"],
        ["404", "客户端请求的资源不存在，例如输入了错误的URL。"],
        ["500", "服务器遇到意外情况，无法完成请求。"],
        ["503", "服务器当前不能处理客户端的请求，一段时间后可能恢复正常。"]
      ],
      signCode: [
        "SIGN = MD5( APPID + TIMESTAMP + secret + 拼接STR ).toLowerCase()",
        "拼接STR 生成规则：将请求 JSON Body 中所有 key 按字母升序排列，依次取对应 value 值拼接在一起，无分隔符。"
      ].join("\n"),
      requestExample: JSON.stringify({ key: "91310118MA1JNHKW7F" }, null, 2),
      responseExample: JSON.stringify(sample, null, 2),
      sampleCode: [
        "using System;",
        "using System.Net.Http;",
        "using System.Text;",
        "",
        "// " + name + " 接口调用示例",
        "var apiEndpoint = \"" + endpoint + "\";",
        "var requestBody = \"{\\\"key\\\":\\\"91310118MA1JNHKW7F\\\"}\";",
        "var client = new HttpClient();",
        "var response = await client.PostAsync(apiEndpoint, new StringContent(requestBody, Encoding.UTF8, \"application/json\"));"
      ].join("\n")
    };
  }

  function apiDocTable(headers, rows, tokenFirst) {
    var html = '<div class="table-wrap"><table class="api-doc-table"><thead><tr>';
    headers.forEach(function (h) {
      html += "<th>" + esc(h) + "</th>";
    });
    html += "</tr></thead><tbody>";
    rows.forEach(function (r) {
      html += "<tr>";
      r.forEach(function (cell, idx) {
        var content = esc(cell);
        if (cell === "是") content = '<span class="api-required">是</span>';
        if (tokenFirst && idx === 0) content = '<span class="api-field-token">' + esc(cell) + "</span>";
        html += "<td>" + content + "</td>";
      });
      html += "</tr>";
    });
    return html + "</tbody></table></div>";
  }

  function apiCodeBlock(code) {
    return '<pre class="api-code-block"><code>' + esc(code) + "</code></pre>";
  }

  var API_DOC_SECTION_KEYS = ["info", "params", "fields", "errors", "samples", "doc"];

  function apiDocSection(key, title, body) {
    return (
      '<section class="api-doc-section" id="api-doc-' + key + '" data-api-doc-section="' + key + '">' +
      '<div class="api-doc-section-title">' + esc(title) + "</div>" +
      '<div class="api-doc-section-body">' + body + "</div>" +
      "</section>"
    );
  }

  function apiDocInfoBlock(doc) {
    return apiDocSection(
      "info",
      "基本信息",
      '<div class="api-doc-desc-grid">' +
        '<div class="api-doc-desc-item api-doc-desc-item--endpoint"><span>接口地址：</span><b title="' + esc(doc.endpoint) + '">' + esc(doc.endpoint) + '</b><button type="button" class="api-doc-copy-btn" data-api-copy="' + esc(doc.endpoint) + '" title="复制接口地址" aria-label="复制接口地址">' + icon("copy") + "</button></div>" +
        '<div class="api-doc-desc-item"><span>请求方式：</span><b>' + esc(doc.method) + "</b></div>" +
        '<div class="api-doc-desc-item"><span>返回格式：</span><b>' + esc(doc.format) + "</b></div>" +
      "</div>"
    );
  }

  function apiDocParamBlock(doc) {
    return (
      apiDocSection(
        "params",
        "请求参数",
        '<div class="api-doc-subtitle api-doc-subtitle--with-note"><span>鉴权说明</span><em>所有接口请求头必须携带以下三个字段：</em></div>' +
          apiDocTable(["名称", "必填", "描述", "示例"], doc.auth, true) +
          '<div class="api-doc-subtitle">签名规则</div>' +
          apiCodeBlock(doc.signCode) +
          '<div class="api-doc-subtitle">请求参数（Body）</div>' +
          apiDocTable(["参数名", "类型", "必填", "描述", "示例"], doc.body, true) +
          '<div class="api-doc-subtitle">请求示例</div>' +
          apiCodeBlock(doc.requestExample)
      )
    );
  }

  function apiDocFieldsBlock(doc) {
    return apiDocSection(
      "fields",
      "字段说明",
      apiDocTable(["名称", "类型", "层级", "描述"], doc.fields, true) +
        '<div class="api-doc-subtitle">返回示例</div>' +
        apiCodeBlock(doc.responseExample)
    );
  }

  function apiDocErrorsBlock(doc) {
    return apiDocSection("errors", "错误代码", apiDocTable(["状态码", "说明"], doc.errors, false));
  }

  function apiDocSampleBlock(doc) {
    return apiDocSection(
      "samples",
      "示例代码",
      '<div class="api-code-tabs"><span class="active">C#</span><span>Java</span><span>PHP</span><span>Python</span><span>Node.js</span></div>' + apiCodeBlock(doc.sampleCode)
    );
  }

  function apiDocDownloadBlock(doc) {
    return apiDocSection(
      "doc",
      "接口文档",
      '<div class="api-doc-download"><button class="btn btn--primary" data-api-download-doc>' + icon("download") + "下载接口文档</button></div>"
    );
  }

  function apiDocTabsHtml() {
    var active = state.apiCreateDocTab || "info";
    var tabs = [
      ["info", "接口信息"],
      ["params", "请求参数"],
      ["fields", "字段说明"],
      ["errors", "错误代码"],
      ["samples", "示例代码"],
      ["doc", "接口文档"]
    ];
    return tabs
      .map(function (t) {
        return '<button class="api-doc-tab' + (active === t[0] ? " active" : "") + '" data-api-doc-tab="' + t[0] + '">' + t[1] + "</button>";
      })
      .join("");
  }

  function apiDocContentHtml(api) {
    var doc = apiDocModel(api);
    return apiDocInfoBlock(doc) + apiDocParamBlock(doc) + apiDocFieldsBlock(doc) + apiDocErrorsBlock(doc) + apiDocSampleBlock(doc) + apiDocDownloadBlock(doc);
  }

  function apiDocSetActiveTab(key) {
    state.apiCreateDocTab = key;
    app.querySelectorAll("[data-api-doc-tab]").forEach(function (el) {
      el.classList.toggle("active", el.getAttribute("data-api-doc-tab") === key);
    });
  }

  function apiDocScrollTo(key) {
    var target = app.querySelector('[data-api-doc-section="' + key + '"]');
    if (!target) return;
    apiDocSetActiveTab(key);
    var content = app.querySelector(".content");
    var tabs = app.querySelector(".api-doc-tabs");
    if (!content || !tabs) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    var stickyBottom = content.getBoundingClientRect().top + tabs.offsetHeight;
    var nextTop = content.scrollTop + target.getBoundingClientRect().top - stickyBottom;
    content.scrollTo({ top: nextTop, behavior: "smooth" });
  }

  function apiDocSyncActiveTab() {
    var content = app.querySelector(".content");
    if (!content) return;
    if (content.scrollTop + content.clientHeight >= content.scrollHeight - 2) {
      apiDocSetActiveTab(API_DOC_SECTION_KEYS[API_DOC_SECTION_KEYS.length - 1]);
      return;
    }
    var tabs = app.querySelector(".api-doc-tabs");
    var top = (tabs ? tabs.getBoundingClientRect().bottom : content.getBoundingClientRect().top) + 6;
    var current = API_DOC_SECTION_KEYS[0];
    API_DOC_SECTION_KEYS.forEach(function (key) {
      var sec = app.querySelector('[data-api-doc-section="' + key + '"]');
      if (sec && sec.getBoundingClientRect().top <= top) current = key;
    });
    apiDocSetActiveTab(current);
  }

  function apiCreateActionsHtml() {
    return (
      '<div class="api-create-actions">' +
      '<button class="btn btn--ghost" id="btn-api-cancel">' + icon("close") + "取消</button>" +
      '<button class="btn btn--ghost" id="btn-api-preview">' + icon("eye") + "预览</button>" +
      '<button class="btn btn--ghost" id="btn-api-draft">' + icon("order") + "存为草稿</button>" +
      '<button class="btn btn--primary" id="btn-api-schedule">' + icon("clock") + "定时上线</button>" +
      '<button class="btn btn--primary" id="btn-api-online">' + icon("check") + "立即上线</button>" +
      "</div>"
    );
  }

  function apiCreatePackageState() {
    if (!state.apiCreatePackages) {
      state.apiCreatePackages = { balance: true, pkg: true, year: true };
    }
    return state.apiCreatePackages;
  }

  function apiCreatePriceItems() {
    if (!state.apiCreatePrices) {
      state.apiCreatePrices = [];
    }
    return state.apiCreatePrices;
  }

  function apiCreateDraftState() {
    if (!state.apiCreateDraft) {
      state.apiCreateDraft = {};
    }
    return state.apiCreateDraft;
  }

  function apiSyncCreateDraftFromDom() {
    var draft = apiCreateDraftState();
    var fields = [
      ["name", "[data-api-create-name]"],
      ["icon", "[data-api-create-icon]"],
      ["price", "[data-api-create-price]"],
      ["desc", "[data-api-create-desc]"]
    ];
    fields.forEach(function (entry) {
      var el = app.querySelector(entry[1]);
      if (el) draft[entry[0]] = el.value;
    });
  }

  function apiCreateDraftValue(key, fallback) {
    var draft = apiCreateDraftState();
    return draft[key] != null ? draft[key] : fallback;
  }

  function apiPriceAmountValue(item) {
    var n = parseFloat(String(item && item.amount != null ? item.amount : "").replace(/[,\s￥元]/g, ""));
    return isNaN(n) ? 0 : n;
  }

  function apiPriceCountValue(item) {
    var n = Number(String(item && item.count != null ? item.count : "").replace(/[,\s次]/g, ""));
    return isNaN(n) ? 0 : n;
  }

  function apiSortedPriceItems(dir) {
    return apiCreatePriceItems()
      .map(function (item, idx) {
        return { item: item, idx: idx };
      })
      .sort(function (a, b) {
        var diff = apiPriceAmountValue(a.item) - apiPriceAmountValue(b.item);
        if (diff === 0) diff = apiPriceCountValue(a.item) - apiPriceCountValue(b.item);
        return dir === "desc" ? -diff : diff;
      });
  }

  function apiSortedPreviewPriceItems(data) {
    return (data.priceItems || [])
      .map(function (item, idx) {
        return { item: item, idx: idx };
      })
      .sort(function (a, b) {
        var diff = apiPriceAmountValue(a.item) - apiPriceAmountValue(b.item);
        if (diff === 0) diff = apiPriceCountValue(a.item) - apiPriceCountValue(b.item);
        return diff;
      });
  }

  function apiPreviewSelectedAmount(data) {
    var sorted = apiSortedPreviewPriceItems(data);
    if (data.packages.pkg && sorted.length) {
      return apiPriceAmountValue(sorted[0].item);
    }
    return data.packages.balance ? 300 : 0;
  }

  function apiPreviewAmountText(amount) {
    return amount === 0 ? "0" : money(amount);
  }

  function apiCreatePriceHtml() {
    var items = apiSortedPriceItems("asc");
    var chips = items
      .map(function (entry) {
        var item = entry.item;
        return (
          '<span class="api-price-chip" data-api-price-index="' + entry.idx + '">' +
          '<span class="api-price-chip-main"><strong>' + esc(item.amount) + "元</strong><em>/</em><strong>" + esc(item.count) + "次</strong></span>" +
          '<button class="api-price-chip-close" data-api-price-remove="' + entry.idx + '" title="删除接口套餐价格">' + icon("close") + "</button>" +
          "</span>"
        );
      })
      .join("");
    return (
      '<div class="api-price-field">' +
      '<div class="api-price-chip-list">' + chips + "</div>" +
      '<button class="btn btn--text api-price-add" data-api-price-add>' + icon("plus") + "添加接口套餐价格</button>" +
      '<span class="api-price-limit">(最多可添加4个)</span>' +
      "</div>"
    );
  }

  function apiBaseFormHtml(a) {
    var category = state.apiCreateCategory || (a ? a.category : "");
    var packages = apiCreatePackageState();
    var name = apiCreateDraftValue("name", a ? a.name : "");
    var iconValue = apiCreateDraftValue("icon", "");
    var price = apiCreateDraftValue("price", a ? a.price : "");
    var desc = apiCreateDraftValue("desc", a ? "返回企业基本信息，包含工商注册、股东、主要人员等字段。" : "");
    var packageSettings = packages.pkg ? apiCreatePriceHtml() : "";
    return (
      '<section class="api-create-section">' +
      '<div class="api-create-section-head"><div class="api-create-section-title">接口基础信息维护</div></div>' +
      '<div class="api-create-section-body"><div class="api-base-grid">' +
      '<div class="form-item"><label><span class="req">*</span>接口分类</label><div class="api-inline-field"><select class="select" data-api-category-select>' + selectOptions(D.apiCategories, category, "接口分类") + '</select><button class="btn btn--text" data-api-category-add>新增</button></div></div>' +
      '<div class="form-item"><label><span class="req">*</span>接口名称</label><input class="input" data-api-create-name value="' + esc(name) + '" placeholder="请输入接口名称"></div>' +
      '<div class="form-item"><label>接口图标</label><input class="input" data-api-create-icon value="' + esc(iconValue) + '" placeholder="输入图片base64编码，例如：data:image/png;base64,..."></div>' +
      '<div class="form-item"><label><span class="req">*</span>价格</label><div class="api-unit-field"><input class="input" data-api-create-price value="' + esc(price) + '" placeholder="请输入价格"><span>元/次</span></div></div>' +
      '<div class="form-item--full"><label>接口描述</label><input class="input" data-api-create-desc value="' + esc(desc) + '" placeholder="请输入接口描述"></div>' +
      '<div class="form-item--full api-package-field"><label><span class="req">*</span>适用套餐</label><div class="api-checks api-checks--packages">' +
      '<label class="api-check"><input type="checkbox" data-api-package="balance" ' + (packages.balance ? "checked" : "") + ">余额套餐</label>" +
      '<div class="api-package-option api-package-option--pkg"><label class="api-check"><input type="checkbox" data-api-package="pkg" ' + (packages.pkg ? "checked" : "") + ">接口套餐</label>" + packageSettings + "</div>" +
      '<label class="api-check"><input type="checkbox" data-api-package="year" ' + (packages.year ? "checked" : "") + ">包年套餐</label>" +
      "</div></div>" +
      "</div></div></section>"
    );
  }

  function openApiPriceModal() {
    if (apiCreatePriceItems().length >= 4) {
      toast("接口套餐价格最多添加4个");
      return;
    }
    var mask = openModal({
      title: "添加接口套餐价格",
      size: "modal--api-price",
      body:
        '<div class="api-price-modal-form">' +
        '<label class="api-price-modal-input"><input class="input" inputmode="decimal" data-api-price-amount><span>元</span></label>' +
        '<em>/</em>' +
        '<label class="api-price-modal-input"><input class="input" inputmode="numeric" data-api-price-count><span>次</span></label>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost btn--modal-muted" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-ok>确定</button>'
    });
    var amountInput = mask.querySelector("[data-api-price-amount]");
    var countInput = mask.querySelector("[data-api-price-count]");
    amountInput.focus();
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      var amount = (amountInput.value || "").trim();
      var count = (countInput.value || "").trim();
      if (!amount || !count) {
        toast("请填写价格和次数");
        (!amount ? amountInput : countInput).focus();
        return;
      }
      apiSyncCreateDraftFromDom();
      apiCreatePriceItems().push({ amount: amount, count: count });
      closeModal(mask);
      render();
    });
  }

  function openApiCategoryModal() {
    var mask = openModal({
      title: "新增接口分类",
      size: "modal--api-category",
      body:
        '<div class="api-category-form">' +
        '<div class="api-category-row"><label>填写类别名称:</label><input class="input" data-api-category-name></div>' +
        '<div class="api-category-row"><label>上传类别图标:</label><input class="input" data-api-category-icon placeholder="输入图片base64编码，例如：data:image/png;base64,iVBORw0KG..."></div>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost btn--modal-muted" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-ok>确定</button>'
    });
    var nameInput = mask.querySelector("[data-api-category-name]");
    var iconInput = mask.querySelector("[data-api-category-icon]");
    if (nameInput) nameInput.focus();
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      var name = (nameInput.value || "").trim();
      if (!name) {
        toast("请填写类别名称");
        nameInput.focus();
        return;
      }
      if (D.apiCategories.indexOf(name) < 0) {
        D.apiCategories.push(name);
      }
      state.apiCategoryIcons = state.apiCategoryIcons || {};
      state.apiCategoryIcons[name] = (iconInput.value || "").trim();
      state.apiCreateCategory = name;
      closeModal(mask);
      toast("接口分类已新增");
      render();
    });
  }

  function apiRelationHtml(api) {
    var selected = api || D.apis[0] || {};
    var locked = apiIsLockedOnline(state.editApi);
    var opts = D.apis
      .map(function (item) {
        var label = item.name + " - /wdyl/openapi/" + apiCreateSlug(item) + "/";
        return { value: String(item.id), label: label };
      });
    return (
      '<section class="api-create-section api-relation-section">' +
      '<div class="api-create-section-head"><div class="api-create-section-title">关联接口</div></div>' +
      '<div class="api-create-section-body"><div class="api-relation-row">' +
      '<label>关联接口：</label><select class="select" data-api-ref' + (locked ? " disabled" : "") + ">" + selectRequiredOptions(opts, String(selected.id || "")) + "</select>" +
      (locked ? '<div class="api-relation-note">该接口已正式上线且存在用户或调用数据，关联接口不可调整。</div>' : "") +
      "</div></div></section>"
    );
  }

  function apiInfoPanelHtml(api) {
    return (
      '<section class="api-create-section api-info-section">' +
      '<div class="api-doc-tabs">' + apiDocTabsHtml() + "</div>" +
      '<div class="api-info-body">' + apiDocContentHtml(api) + "</div>" +
      "</section>"
    );
  }

  function apiDefaultPreviewPriceItems(api) {
    var price = parseFloat(api && api.price);
    var mid = isNaN(price) ? 10 : Math.max(10, Math.round(price * 1500));
    return [
      { amount: "0", count: "5" },
      { amount: String(mid), count: "150" },
      { amount: "1000", count: "20000" }
    ];
  }

  function apiRecordPackages(api) {
    return api && api.packages ? Object.assign({ balance: true, pkg: true, year: true }, api.packages) : { balance: true, pkg: true, year: true };
  }

  function apiRecordPriceItems(api) {
    if (api && api.priceItems && api.priceItems.length) return api.priceItems.slice();
    return apiDefaultPreviewPriceItems(api);
  }

  function apiCreatePreviewData(api, useDom) {
    api = api || {};
    var nameEl = useDom ? app.querySelector("[data-api-create-name]") : null;
    var priceEl = useDom ? app.querySelector("[data-api-create-price]") : null;
    var descEl = useDom ? app.querySelector("[data-api-create-desc]") : null;
    var price = (priceEl && priceEl.value.trim()) || api.price || "0.10";
    return {
      id: api.id || "自动生成",
      name: (nameEl && nameEl.value.trim()) || api.name || "企业基本信息",
      price: price,
      desc:
        (descEl && descEl.value.trim()) ||
        api.desc ||
        "根据企业id/企业完整名称/社会统一信用代码查询企业基本信息，包括统一信用代码、注册资本、经营范围等字段的详细信息",
      packages: useDom ? apiCreatePackageState() : apiRecordPackages(api),
      priceItems: useDom ? apiCreatePriceItems().slice() : apiRecordPriceItems(api)
    };
  }

  function apiPreviewPackageTiles(data) {
    var sorted = apiSortedPreviewPriceItems(data);
    if (!sorted.length) {
      return '<div class="api-preview-empty">暂未添加接口套餐价格</div>';
    }
    return sorted
      .map(function (entry, idx) {
        var item = entry.item;
        var amount = apiPriceAmountValue(item);
        var count = esc(numVal(item.count));
        if (amount === 0) {
          return (
            '<button type="button" class="api-preview-package-tile api-preview-package-tile--free' + (idx === 0 ? " active" : "") + '" data-api-preview-package-amount="' + amount + '">' +
            '<span class="api-preview-free-label">免费试用<strong>' + count + "</strong>次</span>" +
            "</button>"
          );
        }
        return (
          '<button type="button" class="api-preview-package-tile' + (idx === 0 ? " active" : "") + '" data-api-preview-package-amount="' + amount + '">' +
          '<strong>' + esc(money(item.amount)) + "</strong><span> 元/" + esc(numVal(item.count)) + "次</span>" +
          "</button>"
        );
      })
      .join("");
  }

  function apiPreviewHeroHtml(data) {
    var hasFreeTrial = data.priceItems.some(function (item) {
      return apiPriceAmountValue(item) === 0;
    });
    var packageRow = data.packages.pkg
      ? '<div class="api-preview-package-row">' +
        '<div class="api-preview-package-label">接口<br>套餐</div>' +
        (hasFreeTrial ? "" : '<button type="button" class="api-preview-service-btn" disabled>联系客服开通试用</button>') +
        apiPreviewPackageTiles(data) +
        "</div>"
      : "";
    var selectedAmount = apiPreviewSelectedAmount(data);
    var balance = '<div class="api-preview-balance"><strong data-api-preview-selected-price>' + esc(apiPreviewAmountText(selectedAmount)) + '</strong><span>元</span></div>';
    return (
      '<section class="api-preview-hero">' +
      '<div class="api-preview-head">' +
      '<div class="api-preview-icon">' + icon("api") + "</div>" +
      '<div class="api-preview-title-wrap">' +
      '<div class="api-preview-title">' + esc(data.name) + '<span>（接口ID：' + esc(data.id) + "）</span></div>" +
      '<div class="api-preview-price">价格：<strong>￥' + esc(money(data.price)) + "</strong>/次</div>" +
      "</div></div>" +
      '<div class="api-preview-desc"><span>描述：</span>' + esc(data.desc) + "</div>" +
      balance +
      packageRow +
      "</section>"
    );
  }

  function bindApiPreviewModal(mask) {
    var body = mask.querySelector(".api-preview-modal-body");
    var selectedPrice = mask.querySelector("[data-api-preview-selected-price]");
    mask.querySelectorAll("[data-api-preview-package-amount]").forEach(function (el) {
      el.addEventListener("click", function () {
        mask.querySelectorAll("[data-api-preview-package-amount]").forEach(function (tile) {
          tile.classList.toggle("active", tile === el);
        });
        var amount = parseFloat(el.getAttribute("data-api-preview-package-amount"));
        if (selectedPrice) selectedPrice.textContent = apiPreviewAmountText(isNaN(amount) ? 0 : amount);
      });
    });
    mask.querySelectorAll("[data-api-copy]").forEach(function (el) {
      el.addEventListener("click", function () {
        copyText(el.getAttribute("data-api-copy") || "");
      });
    });
    mask.querySelectorAll("[data-api-doc-tab]").forEach(function (el) {
      el.addEventListener("click", function () {
        var key = el.getAttribute("data-api-doc-tab");
        var target = mask.querySelector('[data-api-doc-section="' + key + '"]');
        var tabs = mask.querySelector(".api-doc-tabs");
        if (!target || !body || !tabs) return;
        mask.querySelectorAll("[data-api-doc-tab]").forEach(function (tab) {
          tab.classList.toggle("active", tab === el);
        });
        var nextTop = body.scrollTop + target.getBoundingClientRect().top - tabs.getBoundingClientRect().bottom;
        body.scrollTo({ top: nextTop, behavior: "smooth" });
      });
    });
  }

  function openApiPreviewModal(api, title) {
    var fromRecord = !!api;
    var base = api || state.editApi || {};
    var linked = apiCreateLinkedApi(base);
    var data = apiCreatePreviewData(fromRecord ? base : linked, !fromRecord);
    state.apiCreateDocTab = "info";
    var mask = openModal({
      title: title || "接口预览",
      size: "modal--api-preview",
      bodyClass: "api-preview-modal-body",
      body:
        '<div class="api-preview-wrap">' +
        apiPreviewHeroHtml(data) +
        '<section class="api-preview-doc">' +
        '<div class="api-preview-section-title">接口信息</div>' +
        '<div class="api-preview-doc-panel">' +
        '<div class="api-doc-tabs">' + apiDocTabsHtml() + "</div>" +
        '<div class="api-info-body">' + apiDocContentHtml(linked) + "</div>" +
        "</div></section></div>",
      footer: '<button class="btn btn--primary" data-cancel>关闭</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    bindApiPreviewModal(mask);
  }

  function apiTestSelectedApi() {
    var selected = apiFindApi(state.apiTestSelectedId);
    if (!selected) {
      selected = D.apis[0] || null;
      if (selected) state.apiTestSelectedId = selected.id;
    }
    if (selected) {
      state.apiTestOpenCats = state.apiTestOpenCats || {};
      if (!Object.keys(state.apiTestOpenCats).length) {
        state.apiTestOpenCats[selected.category] = true;
      }
    }
    return selected;
  }

  function apiTestGroups() {
    var groups = [];
    D.apiCategories.forEach(function (cat) {
      var items = D.apis.filter(function (a) {
        return a.category === cat;
      });
      if (items.length) groups.push({ name: cat, items: items });
    });
    return groups;
  }

  function apiTestParamRows(api, doc) {
    var rows = doc.body.map(function (r) {
      return { name: r[0], required: r[2] === "是", sample: r[4] || "" };
    });
    if (String(api.name || "").indexOf("年报") >= 0 && !rows.some(function (r) { return r.name === "year"; })) {
      rows.push({ name: "year", required: false, sample: "2024" });
    }
    return rows;
  }

  function apiTestParamValues(api, doc) {
    var id = String(api.id || "");
    state.apiTestParams[id] = state.apiTestParams[id] || {};
    var values = state.apiTestParams[id];
    apiTestParamRows(api, doc).forEach(function (row) {
      if (values[row.name] == null) values[row.name] = row.sample || "";
    });
    return values;
  }

  function apiTestRequestParams(api, doc) {
    var values = apiTestParamValues(api, doc);
    var out = {};
    apiTestParamRows(api, doc).forEach(function (row) {
      out[row.name] = values[row.name] || "";
    });
    return out;
  }

  function apiTestResponseText(api) {
    if (state.apiTestResponse && state.apiTestResponse.apiId === api.id) return state.apiTestResponse.text;
    return JSON.stringify(
      {
        msg: "操作成功",
        code: 200,
        data: {
          API: {
            id: api.id,
            name: api.name,
            total: 0,
            datalist: []
          }
        }
      },
      null,
      2
    );
  }

  function apiTestSidebarHtml(selected) {
    var open = state.apiTestOpenCats || (state.apiTestOpenCats = {});
    var html =
      '<aside class="api-test-sidebar">' +
      '<div class="api-test-side-head"><span>接口列表</span><em>(' + D.apis.length + ")</em></div>";
    apiTestGroups().forEach(function (group) {
      var isOpen = !!open[group.name];
      var active = selected && selected.category === group.name;
      html +=
        '<button type="button" class="api-test-cat' + (active ? " active" : "") + (isOpen ? " open" : "") + '" data-api-test-cat="' + esc(group.name) + '">' +
        '<span>' + esc(group.name) + ' <em>(' + group.items.length + ")</em></span>" +
        '<span class="api-test-cat-caret">' + icon("chevronDown") + "</span>" +
        "</button>";
      if (isOpen) {
        html += '<div class="api-test-list">';
        group.items.forEach(function (api) {
          html +=
            '<button type="button" class="api-test-item' + (selected && selected.id === api.id ? " active" : "") + '" data-api-test-select="' + api.id + '">' +
            esc(api.name) +
            "</button>";
        });
        html += "</div>";
      }
    });
    return html + "</aside>";
  }

  function apiTestInfoRow(label, value) {
    return '<div class="api-test-info-row"><span>' + esc(label) + '</span><strong>' + esc(value) + "</strong></div>";
  }

  function apiTestMainHtml(api, doc) {
    var values = apiTestParamValues(api, doc);
    var params = apiTestParamRows(api, doc)
      .map(function (row) {
        return (
          '<label class="api-test-param-row">' +
          '<span>' + esc(row.name) + ":</span>" +
          '<input class="input" data-api-test-param="' + esc(row.name) + '" value="' + esc(values[row.name] || "") + '">' +
          (row.required ? '<em>*</em>' : "") +
          "</label>"
        );
      })
      .join("");
    return (
      '<section class="api-test-main">' +
      '<div class="api-test-title"><i></i><span>接口测试</span></div>' +
      '<div class="api-test-info">' +
      apiTestInfoRow("接口名称:", api.name) +
      apiTestInfoRow("接口ID:", api.id) +
      apiTestInfoRow("请求方式:", doc.method) +
      apiTestInfoRow("返回格式:", doc.format) +
      '<div class="api-test-param-title">API参数:</div>' +
      params +
      '<div class="api-test-actions"><button class="btn btn--primary" data-api-test-call>' + icon("play") + "调用接口</button></div>" +
      "</div></section>"
    );
  }

  function apiTestRequestHtml(api, doc) {
    var params = JSON.stringify(apiTestRequestParams(api, doc));
    return (
      '<section class="api-test-panel">' +
      '<div class="api-test-panel-head">请求</div>' +
      '<div class="api-test-request-body">' +
      '<div><span>请求方式：</span><strong>' + esc(doc.method) + "</strong></div>" +
      '<div><span>请求URL：</span><strong title="' + esc(doc.endpoint) + '">' + esc(doc.endpoint) + "</strong></div>" +
      '<div><span>请求参数：</span><code>' + esc(params) + "</code></div>" +
      "</div></section>"
    );
  }

  function apiTestResponseHtml(api) {
    return (
      '<section class="api-test-panel api-test-panel--response">' +
      '<div class="api-test-panel-head"><span>返回内容</span><button type="button" class="api-doc-copy-btn" data-api-test-copy title="复制返回内容">' + icon("copy") + "复制</button></div>" +
      '<pre class="api-test-code"><code>' + esc(apiTestResponseText(api)) + "</code></pre>" +
      "</section>"
    );
  }

  ROUTES["api/test"] = {
    render: function () {
      var api = apiTestSelectedApi();
      if (!api) return pageHead("接口测试") + '<div class="card"><div class="table-empty">暂无可测试接口</div></div>';
      var doc = apiDocModel(api);
      return (
        pageHead("接口测试") +
        '<div class="api-test-layout">' +
        apiTestSidebarHtml(api) +
        apiTestMainHtml(api, doc) +
        '<div class="api-test-result">' +
        apiTestRequestHtml(api, doc) +
        apiTestResponseHtml(api) +
        "</div></div>"
      );
    },
    after: function () {
      var api = apiTestSelectedApi();
      if (!api) return;
      var doc = apiDocModel(api);
      app.querySelectorAll("[data-api-test-cat]").forEach(function (el) {
        el.addEventListener("click", function () {
          var cat = el.getAttribute("data-api-test-cat");
          state.apiTestOpenCats[cat] = !state.apiTestOpenCats[cat];
          render();
        });
      });
      app.querySelectorAll("[data-api-test-select]").forEach(function (el) {
        el.addEventListener("click", function () {
          var next = apiFindApi(el.getAttribute("data-api-test-select"));
          if (!next) return;
          state.apiTestSelectedId = next.id;
          state.apiTestOpenCats[next.category] = true;
          state.apiTestResponse = null;
          render();
        });
      });
      var saveParams = function () {
        var values = state.apiTestParams[String(api.id)] || (state.apiTestParams[String(api.id)] = {});
        app.querySelectorAll("[data-api-test-param]").forEach(function (input) {
          values[input.getAttribute("data-api-test-param")] = input.value.trim();
        });
      };
      app.querySelectorAll("[data-api-test-param]").forEach(function (input) {
        input.addEventListener("change", saveParams);
        input.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            saveParams();
            app.querySelector("[data-api-test-call]").click();
          }
        });
      });
      var call = app.querySelector("[data-api-test-call]");
      if (call) {
        call.addEventListener("click", function () {
          saveParams();
          state.apiTestResponse = {
            apiId: api.id,
            text: JSON.stringify(
              {
                msg: "操作成功",
                code: 200,
                request: apiTestRequestParams(api, doc),
                data: {
                  API: {
                    id: api.id,
                    name: api.name,
                    total: 1,
                    datalist: [
                      {
                        entid: "E" + api.id,
                        fulltitle: api.name + "测试返回",
                        status: "有效"
                      }
                    ]
                  }
                }
              },
              null,
              2
            )
          };
          render();
          toast("接口调用完成");
        });
      }
      var copy = app.querySelector("[data-api-test-copy]");
      if (copy) {
        copy.addEventListener("click", function () {
          copyText(apiTestResponseText(api));
        });
      }
    }
  };

  ROUTES["api/create"] = {
    render: function () {
      var a = state.editApi;
      var linked = apiCreateLinkedApi(a);
      return (
        apiCreatePageHeadHtml(a) +
        '<div class="api-create-page">' +
        apiBaseFormHtml(a) +
        apiRelationHtml(linked) +
        apiInfoPanelHtml(linked) +
        "</div>"
      );
    },
    after: function () {
      document.getElementById("btn-api-cancel").addEventListener("click", function () {
        currentRoute = "api/list";
        syncRouteHash(currentRoute);
        render();
      });
      document.getElementById("btn-api-preview").addEventListener("click", function () {
        openApiPreviewModal();
      });
      document.getElementById("btn-api-draft").addEventListener("click", function () {
        apiSaveCurrentAsDraft();
      });
      document.getElementById("btn-api-schedule").addEventListener("click", function () {
        openApiScheduleModal();
      });
      document.getElementById("btn-api-online").addEventListener("click", function () {
        apiPublishCurrent("上线");
      });
      var ref = app.querySelector("[data-api-ref]");
      if (ref) {
        ref.addEventListener("change", function () {
          apiSyncCreateDraftFromDom();
          state.apiCreateRef = ref.value;
          state.apiCreateDocTab = "info";
          render();
        });
      }
      var categorySelect = app.querySelector("[data-api-category-select]");
      if (categorySelect) {
        categorySelect.addEventListener("change", function () {
          state.apiCreateCategory = categorySelect.value;
        });
      }
      app.querySelectorAll("[data-api-package]").forEach(function (el) {
        el.addEventListener("change", function () {
          apiSyncCreateDraftFromDom();
          var key = el.getAttribute("data-api-package");
          var packages = apiCreatePackageState();
          packages[key] = el.checked;
          render();
        });
      });
      app.querySelectorAll("[data-api-doc-tab]").forEach(function (el) {
        el.addEventListener("click", function () {
          apiDocScrollTo(el.getAttribute("data-api-doc-tab"));
        });
      });
      app.querySelectorAll("[data-api-download-doc]").forEach(function (el) {
        el.addEventListener("click", function () {
          toast("接口文档下载任务已创建");
        });
      });
      app.querySelectorAll("[data-api-copy]").forEach(function (el) {
        el.addEventListener("click", function () {
          copyText(el.getAttribute("data-api-copy") || "");
        });
      });
      app.querySelectorAll("[data-api-category-add]").forEach(function (el) {
        el.addEventListener("click", function () {
          apiSyncCreateDraftFromDom();
          openApiCategoryModal();
        });
      });
      app.querySelectorAll("[data-api-price-add]").forEach(function (el) {
        el.addEventListener("click", function () {
          apiSyncCreateDraftFromDom();
          openApiPriceModal();
        });
      });
      app.querySelectorAll("[data-api-price-remove]").forEach(function (el) {
        el.addEventListener("click", function () {
          apiSyncCreateDraftFromDom();
          var idx = parseInt(el.getAttribute("data-api-price-remove"), 10);
          apiCreatePriceItems().splice(idx, 1);
          render();
        });
      });
      var content = app.querySelector(".content");
      if (content) {
        var scheduled = false;
        var onScroll = function () {
          if (scheduled) return;
          scheduled = true;
          requestAnimationFrame(function () {
            scheduled = false;
            apiDocSyncActiveTab();
          });
        };
        content.addEventListener("scroll", onScroll, { passive: true });
        apiDocSyncActiveTab();
      }
    }
  };

  /* ---- 推送管理 ---- */
  function pushMessageContentCell(m) {
    return (
      '<td class="message-content-cell">' +
      '<div class="message-content-preview">' +
      '<div class="message-content-title">' + esc(m.title) + "</div>" +
      '<div class="message-content-text">' + esc(m.content) + "</div>" +
      "</div>" +
      '<div class="message-content-popover">' +
      '<div class="message-popover-title">消息标题</div>' +
      '<div class="message-popover-main">' + esc(m.title) + "</div>" +
      '<div class="message-popover-title">消息内容</div>' +
      '<div class="message-popover-text">' + esc(m.content) + "</div>" +
      "</div>" +
      "</td>"
    );
  }

  function fitPushRows() {
    var c = app.querySelector(".content");
    var avail = Math.max(160, c.clientHeight - 190);
    return Math.max(6, Math.min(30, Math.floor(avail / 52)));
  }

  ROUTES["message/push"] = {
    render: function () {
      var route = "message/push";
      var rows = D.messages;
      var total = rows.length;
      var cur = state.page[route] || 1;
      var pageSize = fitPushRows();
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead(
          "推送管理",
          "站内信 / 邮箱消息的发布与发送记录",
          '<button class="btn btn--primary" id="btn-push-create">' + icon("plus") + "发布消息</button>"
        ) +
        filterBar(
          [
            '<div class="filter-item"><label>消息分类</label><select class="select">' + selectOptions(["系统通知", "接口变更", "版本更新"], null) + "</select></div>",
            '<div class="filter-item"><label>发送方式</label><select class="select">' + selectOptions(["站内信", "邮箱"], null) + "</select></div>",
            '<div class="filter-item"><label>状态</label><select class="select">' + selectOptions(["已发送", "未发送"], null) + "</select></div>",
            '<div class="filter-item"><label>推送类型</label><select class="select">' + selectOptions(["即时推送", "定时推送", "我的草稿"], null) + "</select></div>"
          ],
          '<div class="search-input">' + icon("search") + '<input class="input" placeholder="请输入消息标题/内容/操作人"></div>' +
            '<button class="btn btn--primary">查询</button>'
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap message-push-wrap"><table class="table message-push-table"><thead><tr>' +
        "<th>消息分类</th><th>消息内容</th><th>推送类型</th><th>发送方式</th><th>状态</th><th>发送数量</th><th>已读</th><th>未读</th><th>操作人</th><th>最近修改时间</th><th>发送时间</th><th>操作</th></tr></thead><tbody>";
      slice.forEach(function (m) {
        html +=
          "<tr><td>" + esc(m.category) + "</td>" +
          pushMessageContentCell(m) +
          "<td>" + tag(m.pushType) + "</td>" +
          "<td>" + esc(m.method) + "</td>" +
          "<td>" + tag(m.status) + "</td>" +
          "<td>" + m.sendCount + "</td>" +
          "<td>" + m.readCount + "</td>" +
          "<td>" + m.unreadCount + "</td>" +
          "<td>" + esc(m.operator) + "</td>" +
          "<td>" + esc(m.updateTime) + "</td>" +
          "<td>" + esc(m.sendTime) + "</td>" +
          '<td><span class="link text-danger" data-del-msg="' + esc(m.title) + '">删除</span></td></tr>';
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-push">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      app.querySelectorAll("[data-del-msg]").forEach(function (el) {
        el.addEventListener("click", function () {
          var t = el.getAttribute("data-del-msg");
          var mask = openModal({
            title: "删除消息",
            size: "modal--sm",
            body: "确定删除消息「" + esc(t) + "」吗？",
            footer:
              '<button class="btn btn--ghost" data-cancel>取消</button>' +
              '<button class="btn btn--danger" data-ok>删除</button>'
          });
          mask.querySelector("[data-cancel]").addEventListener("click", function () {
            closeModal(mask);
          });
          mask.querySelector("[data-ok]").addEventListener("click", function () {
            D.messages = D.messages.filter(function (x) {
              return x.title !== t;
            });
            closeModal(mask);
            toast("消息已删除");
            render();
          });
        });
      });
      var cb = document.getElementById("btn-push-create");
      if (cb) {
        cb.addEventListener("click", function () {
          var mask = openModal({
            title: "发布消息",
            size: "modal--lg",
            body:
              '<div class="form-grid">' +
              '<div class="form-item"><label><span class="req">*</span>消息分类</label><select class="select">' + selectOptions(["系统通知", "接口变更", "版本更新"], null) + "</select></div>" +
              '<div class="form-item"><label><span class="req">*</span>推送类型</label><select class="select">' + selectOptions(["即时推送", "定时推送"], null) + "</select></div>" +
              '<div class="form-item--full"><label><span class="req">*</span>消息标题</label><input class="input" placeholder="请输入消息标题"></div>' +
              '<div class="form-item--full"><label><span class="req">*</span>消息内容</label><textarea class="textarea" placeholder="请输入消息内容"></textarea></div>' +
              '<div class="form-item"><label>发送方式</label><select class="select">' + selectOptions(["站内信", "邮箱", "站内信，邮箱"], null) + "</select></div>" +
              '<div class="form-item"><label>发送时间</label><input class="input" placeholder="2026-08-06 16:00:00"></div>' +
              "</div>",
            footer:
              '<button class="btn btn--ghost" data-cancel>取消</button>' +
              '<button class="btn btn--primary" data-save>发布</button>'
          });
          mask.querySelector("[data-cancel]").addEventListener("click", function () {
            closeModal(mask);
          });
          mask.querySelector("[data-save]").addEventListener("click", function () {
            closeModal(mask);
            toast("消息发布成功");
            render();
          });
        });
      }
      bindPagination(app.querySelector("#page-push"), route, D.messages.length, fitPushRows());
    }
  };

  /* ---- 短信管理 ---- */
  ROUTES["message/sms"] = {
    render: function () {
      var route = "message/sms";
      var rows = D.sms;
      var total = rows.length;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(155);
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead(
          "短信管理",
          "短信发送记录与模板维护",
          '<button class="btn btn--primary" id="btn-sms-create">' + icon("plus") + "新建短信</button>"
        ) +
        filterBar(
          [
            '<div class="filter-item"><label>推送类型</label><select class="select">' + selectOptions(["即时推送", "定时推送"], null) + "</select></div>",
            '<div class="filter-item"><label>状态</label><select class="select">' + selectOptions(["已发送", "未发送"], null) + "</select></div>"
          ],
          '<div class="search-input">' + icon("search") + '<input class="input" placeholder="请输入短信内容/操作人"></div>' +
            '<button class="btn btn--primary">查询</button>'
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>短信内容</th><th>推送类型</th><th>状态</th><th>发送数量</th><th>操作人</th><th>最近修改时间</th><th>发送时间</th><th>操作</th></tr></thead><tbody>";
      slice.forEach(function (m) {
        html +=
          "<tr><td style='max-width:420px;white-space:normal'>" + esc(m.content) + "</td>" +
          "<td>" + tag(m.pushType) + "</td>" +
          "<td>" + tag(m.status) + "</td>" +
          "<td>" + m.sendCount + "</td>" +
          "<td>" + esc(m.operator) + "</td>" +
          "<td>" + esc(m.updateTime) + "</td>" +
          "<td>" + esc(m.sendTime) + "</td>" +
          '<td><span class="link text-danger">删除</span></td></tr>';
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-sms">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      var cb = document.getElementById("btn-sms-create");
      if (cb) {
        cb.addEventListener("click", function () {
          var mask = openModal({
            title: "新建短信",
            size: "modal--lg",
            body:
              '<div class="form-grid">' +
              '<div class="form-item"><label><span class="req">*</span>推送类型</label><select class="select">' + selectOptions(["即时推送", "定时推送"], null) + "</select></div>" +
              '<div class="form-item"><label>发送时间</label><input class="input" placeholder="2026-08-06 16:00:00"></div>' +
              '<div class="form-item--full"><label><span class="req">*</span>短信内容</label><textarea class="textarea" style="min-height:120px" placeholder="请输入短信内容"></textarea></div>' +
              '<div class="form-item--full"><div class="hint">注意：短信内容需包含【五度易链API开放平台】签名，单条不超过 70 个字符。</div></div>' +
              "</div>",
            footer:
              '<button class="btn btn--ghost" data-cancel>取消</button>' +
              '<button class="btn btn--primary" data-save>发送</button>'
          });
          mask.querySelector("[data-cancel]").addEventListener("click", function () {
            closeModal(mask);
          });
          mask.querySelector("[data-save]").addEventListener("click", function () {
            closeModal(mask);
            toast("短信发送成功");
            render();
          });
        });
      }
      bindPagination(app.querySelector("#page-sms"), route, D.sms.length, fitRows(155));
    }
  };

  /* ---- 订单管理 ---- */
  ROUTES["order/list"] = {
    render: function () {
      var route = "order/list";
      var rows = D.orders;
      var total = rows.length;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(230);
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead("订单管理", "订单、支付与发票状态查询") +
        '<div class="card"><div class="summary-strip">' +
        '<div class="s-item"><div class="k">订单金额</div><div class="v">396,031,714.74 元</div></div>' +
        '<div class="s-item"><div class="k">实付金额</div><div class="v">14,010,841.21 元</div></div>' +
        '<div class="s-item"><div class="k">今日订单</div><div class="v">18 笔</div></div>' +
        '<div class="s-item"><div class="k">待处理退款</div><div class="v">2 笔</div></div>' +
        "</div></div>" +
        filterBar(
          [
            '<div class="filter-item"><label>订单类型</label><select class="select">' + selectOptions(["余额充值", "接口套餐", "包年套餐"], null) + "</select></div>",
            '<div class="filter-item"><label>支付方式</label><select class="select">' + selectOptions(["微信支付", "微信转账", "对公转账", "支付宝"], null) + "</select></div>",
            '<div class="filter-item"><label>支付状态</label><select class="select">' + selectOptions(["已支付", "待支付", "交易关闭", "退款中", "已退款"], null) + "</select></div>",
            '<div class="filter-item"><label>发票状态</label><select class="select">' + selectOptions(["未申请", "申请中", "已开票"], null) + "</select></div>",
            '<div class="filter-item"><label>订单时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>'
          ],
          '<div class="search-input">' + icon("search") + '<input class="input" placeholder="请输入订单编号/经办人/用户ID/手机号"></div>' +
            '<button class="btn btn--primary">查询</button>' +
            '<button class="btn btn--ghost">' + icon("download") + "导出</button>"
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>订单编号</th><th>用户ID</th><th>账号/手机号</th><th>经办人</th><th>订单类型</th><th>订单金额(元)</th><th>实付金额(元)</th><th>订单时间</th><th>支付方式</th><th>支付状态</th><th>开通类型</th><th>发票状态</th><th>操作</th></tr></thead><tbody>";
      slice.forEach(function (o) {
        html +=
          "<tr><td class='cell-main' style='font-variant-numeric:tabular-nums'>" + o.no + "</td>" +
          "<td>" + o.userId + "</td>" +
          "<td>" + esc(o.account) + "</td>" +
          "<td>" + esc(o.handler) + "</td>" +
          "<td>" + esc(o.type) + "</td>" +
          '<td class="money">' + money(o.amount) + "</td>" +
          '<td class="money">' + money(o.paidAmount) + "</td>" +
          "<td>" + esc(o.time) + "</td>" +
          "<td>" + esc(o.payMethod) + "</td>" +
          "<td>" + tag(o.status) + "</td>" +
          "<td>" + tag(o.openType) + "</td>" +
          "<td>" + tag(o.invoice) + "</td>" +
          '<td><span class="link" data-order-detail="' + esc(o.no) + '">详情</span></td></tr>';
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-order">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      app.querySelectorAll("[data-order-detail]").forEach(function (el) {
        el.addEventListener("click", function () {
          var o = D.orders.find(function (x) {
            return x.no === el.getAttribute("data-order-detail");
          });
          if (o) openOrderDetail(o);
        });
      });
      bindPagination(app.querySelector("#page-order"), route, D.orders.length, fitRows(230));
    }
  };

  function openOrderDetail(o) {
    var mask = openModal({
      title: "订单详情 · " + o.no,
      size: "modal--lg",
      body:
        '<div class="steps">' +
        '<div class="step done"><span class="circle">✓</span>提交订单</div>' +
        '<div class="step-line"></div>' +
        '<div class="step done"><span class="circle">✓</span>支付完成</div>' +
        '<div class="step-line"></div>' +
        '<div class="step current"><span class="circle">' + (o.status === "已支付" ? "✓" : "3") + "</span>开通到账</div>" +
        "</div>" +
        '<div class="desc-grid" style="border-top:1px solid var(--line)">' +
        '<div class="desc-item"><div class="k">订单编号</div><div class="v" style="font-size:13px">' + o.no + "</div></div>" +
        '<div class="desc-item"><div class="k">订单类型</div><div class="v">' + esc(o.type) + "</div></div>" +
        '<div class="desc-item"><div class="k">订单金额</div><div class="v">' + money(o.amount) + " 元</div></div>" +
        '<div class="desc-item"><div class="k">实付金额</div><div class="v">' + money(o.paidAmount) + " 元</div></div>" +
        '<div class="desc-item"><div class="k">用户ID</div><div class="v">' + o.userId + "</div></div>" +
        '<div class="desc-item"><div class="k">账号/手机号</div><div class="v">' + esc(o.account) + "</div></div>" +
        '<div class="desc-item"><div class="k">经办人</div><div class="v">' + esc(o.handler) + "</div></div>" +
        '<div class="desc-item"><div class="k">支付方式</div><div class="v">' + esc(o.payMethod) + "</div></div>" +
        '<div class="desc-item"><div class="k">支付状态</div><div class="v">' + tag(o.status) + "</div></div>" +
        '<div class="desc-item"><div class="k">开通类型</div><div class="v">' + tag(o.openType) + "</div></div>" +
        '<div class="desc-item"><div class="k">订单时间</div><div class="v">' + esc(o.time) + "</div></div>" +
        '<div class="desc-item"><div class="k">发票状态</div><div class="v">' + tag(o.invoice) + "</div></div>" +
        "</div>" +
        '<div class="card"><div class="card-head"><div class="card-title">开通明细</div></div>' +
        '<div class="desc-grid" style="padding:16px">' +
        '<div class="desc-item"><div class="k">订单有效期</div><div class="v">' + esc(o.validity) + "</div></div>" +
        '<div class="desc-item"><div class="k">调用次数</div><div class="v">' + o.times.toLocaleString() + " 次</div></div>" +
        '<div class="desc-item"><div class="k">套餐剩余</div><div class="v">' + numVal(o.remain) + (o.remain === "-" ? "" : " 次") + "</div></div>" +
        '<div class="desc-item"><div class="k">订单状态</div><div class="v">' + (o.oStatus === "-" ? "-" : tag(o.oStatus)) + "</div></div>" +
        "</div></div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>关闭</button>' +
        '<button class="btn btn--primary" data-invoice>申请开票</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-invoice]").addEventListener("click", function () {
      closeModal(mask);
      toast("已提交开票申请");
    });
  }

  /* ---- 账号管理 ---- */
  ROUTES["admin/account"] = {
    render: function () {
      var route = "admin/account";
      var rows = D.accounts;
      var total = rows.length;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(195);
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead(
          "账号管理",
          "管理后台登录账号与角色分配",
          '<button class="btn btn--primary" id="btn-add-account">' + icon("plus") + "创建账号</button>"
        ) +
        filterBar(
          [
            '<div class="filter-item"><label>状态</label><select class="select">' + selectOptions(["正常", "停用"], null) + "</select></div>",
            '<div class="filter-item"><label>创建时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>'
          ],
          '<div class="search-input">' + icon("search") + '<input class="input" placeholder="输入管理员账号/手机号或名称"></div>' +
            '<button class="btn btn--primary">查询</button>'
        ) +
        '<div class="card"><div class="toolbar"><div class="left">' +
        '<button class="btn btn--sm" disabled>启用</button>' +
        '<button class="btn btn--sm" disabled>禁用</button>' +
        '<button class="btn btn--sm" disabled>删除</button>' +
        "</div></div>" +
        '<div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>账号</th><th>管理员姓名</th><th>绑定手机号</th><th>角色名称</th><th>状态</th><th>创建时间</th><th>操作</th></tr></thead><tbody>";
      slice.forEach(function (a, i) {
        html +=
          "<tr><td class='cell-main'>" + esc(a.account) + "</td>" +
          "<td>" + esc(a.name) + "</td>" +
          "<td>" + esc(a.phone) + "</td>" +
          "<td>" + esc(a.role) + "</td>" +
          "<td>" + tag(a.status) + "</td>" +
          "<td>" + esc(a.time) + "</td>" +
          '<td><div class="ops">' +
          '<span class="link" data-edit-account="' + i + '">编辑</span>' +
          '<span class="link">重置密码</span>' +
          '<span class="link ' + (a.status === "正常" ? "text-danger" : "") + '" data-toggle-account="' + i + '">' + (a.status === "正常" ? "禁用" : "启用") + "</span>" +
          '<span class="link text-danger" data-del-account="' + i + '">删除</span>' +
          "</div></td></tr>";
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-account">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      app.querySelectorAll("[data-toggle-account]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = D.accounts[parseInt(el.getAttribute("data-toggle-account"), 10)];
          if (a) {
            a.status = a.status === "正常" ? "停用" : "正常";
            toast("账号 " + a.account + " 已" + a.status);
            render();
          }
        });
      });
      app.querySelectorAll("[data-del-account]").forEach(function (el) {
        el.addEventListener("click", function () {
          var i = parseInt(el.getAttribute("data-del-account"), 10);
          var a = D.accounts[i];
          if (!a) return;
          var mask = openModal({
            title: "删除账号",
            size: "modal--sm",
            body: "确定删除账号「" + esc(a.account) + "」吗？",
            footer:
              '<button class="btn btn--ghost" data-cancel>取消</button>' +
              '<button class="btn btn--danger" data-ok>删除</button>'
          });
          mask.querySelector("[data-cancel]").addEventListener("click", function () {
            closeModal(mask);
          });
          mask.querySelector("[data-ok]").addEventListener("click", function () {
            D.accounts.splice(i, 1);
            closeModal(mask);
            toast("账号已删除");
            render();
          });
        });
      });
      app.querySelectorAll("[data-edit-account]").forEach(function (el) {
        el.addEventListener("click", function () {
          openAccountModal(D.accounts[parseInt(el.getAttribute("data-edit-account"), 10)]);
        });
      });
      var add = document.getElementById("btn-add-account");
      if (add) {
        add.addEventListener("click", function () {
          openAccountModal(null);
        });
      }
      bindPagination(app.querySelector("#page-account"), route, D.accounts.length, fitRows(195));
    }
  };

  function openAccountModal(account) {
    var mask = openModal({
      title: account ? "编辑账号" : "创建账号",
      body:
        '<div class="form-grid">' +
        '<div class="form-item"><label><span class="req">*</span>账号</label><input class="input" value="' + (account ? esc(account.account) : "") + '" placeholder="请输入登录账号"></div>' +
        '<div class="form-item"><label><span class="req">*</span>管理员姓名</label><input class="input" value="' + (account ? esc(account.name) : "") + '" placeholder="请输入姓名"></div>' +
        '<div class="form-item"><label><span class="req">*</span>绑定手机号</label><input class="input" value="' + (account ? esc(account.phone) : "") + '" placeholder="请输入手机号"></div>' +
        '<div class="form-item"><label><span class="req">*</span>角色名称</label><select class="select">' + selectOptions(D.roles.map(function (r) { return r.name; }), account ? account.role : null) + "</select></div>" +
        '<div class="form-item"><label>状态</label><div class="radio-group"><label class="radio"><input type="radio" name="acc-status" ' + (!account || account.status === "正常" ? "checked" : "") + ">正常</label><label class=\"radio\"><input type=\"radio\" name=\"acc-status\"" + (account && account.status === "停用" ? " checked" : "") + ">停用</label></div></div>" +
        '<div class="form-item"><label>' + (account ? "重置密码" : "初始密码") + "</label><input class=\"input\" placeholder=\"" + (account ? "留空则不修改" : "请输入初始密码") + "\"></div>" +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>保存</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      closeModal(mask);
      toast(account ? "账号修改成功" : "账号创建成功");
      render();
    });
  }

  /* ---- 角色管理 ---- */
  ROUTES["admin/role"] = {
    render: function () {
      var route = "admin/role";
      var rows = D.roles;
      var total = rows.length;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(155);
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead(
          "角色管理",
          "角色与菜单权限配置",
          '<button class="btn btn--primary" id="btn-add-role">' + icon("plus") + "创建角色</button>"
        ) +
        filterBar(
          [
            '<div class="filter-item"><label>状态</label><select class="select">' + selectOptions(["正常", "停用"], null) + "</select></div>"
          ],
          '<div class="search-input">' + icon("search") + '<input class="input" placeholder="输入角色名称"></div>' +
            '<button class="btn btn--primary">查询</button>'
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>角色名称</th><th>状态</th><th>创建时间</th><th>操作</th></tr></thead><tbody>";
      slice.forEach(function (r, i) {
        html +=
          "<tr><td class='cell-main'>" + esc(r.name) + "</td>" +
          "<td>" + tag(r.status) + "</td>" +
          "<td>" + esc(r.time) + "</td>" +
          '<td><div class="ops">' +
          '<span class="link" data-edit-role="' + i + '">编辑</span>' +
          '<span class="link' + (r.builtin ? " muted" : " text-danger") + '" data-toggle-role="' + i + '">' + (r.status === "正常" ? "禁用" : "启用") + "</span>" +
          '<span class="link text-danger' + (r.builtin ? " muted" : "") + '" data-del-role="' + i + '">删除</span>' +
          "</div></td></tr>";
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-role">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      app.querySelectorAll("[data-toggle-role]").forEach(function (el) {
        el.addEventListener("click", function () {
          var r = D.roles[parseInt(el.getAttribute("data-toggle-role"), 10)];
          if (r && !r.builtin) {
            r.status = r.status === "正常" ? "停用" : "正常";
            toast("角色「" + r.name + "」已" + r.status);
            render();
          }
        });
      });
      app.querySelectorAll("[data-del-role]").forEach(function (el) {
        el.addEventListener("click", function () {
          var i = parseInt(el.getAttribute("data-del-role"), 10);
          var r = D.roles[i];
          if (!r || r.builtin) return;
          var mask = openModal({
            title: "删除角色",
            size: "modal--sm",
            body: "确定删除角色「" + esc(r.name) + "」吗？",
            footer:
              '<button class="btn btn--ghost" data-cancel>取消</button>' +
              '<button class="btn btn--danger" data-ok>删除</button>'
          });
          mask.querySelector("[data-cancel]").addEventListener("click", function () {
            closeModal(mask);
          });
          mask.querySelector("[data-ok]").addEventListener("click", function () {
            D.roles.splice(i, 1);
            closeModal(mask);
            toast("角色已删除");
            render();
          });
        });
      });
      app.querySelectorAll("[data-edit-role]").forEach(function (el) {
        el.addEventListener("click", function () {
          openRoleModal(D.roles[parseInt(el.getAttribute("data-edit-role"), 10)]);
        });
      });
      var add = document.getElementById("btn-add-role");
      if (add) {
        add.addEventListener("click", function () {
          openRoleModal(null);
        });
      }
      bindPagination(app.querySelector("#page-role"), route, D.roles.length, fitRows(155));
    }
  };

  function openRoleModal(role) {
    var permHtml = D.permTree
      .map(function (g) {
        return (
          '<div style="margin-bottom:12px"><div style="font-size:13px;font-weight:500;margin-bottom:8px;color:var(--text-1)">' +
          esc(g.group) +
          '</div><div class="flex" style="flex-wrap:wrap;gap:6px 18px">' +
          g.items
            .map(function (it) {
              return '<label class="switch"><input type="checkbox" checked><span class="track"></span>' + esc(it) + "</label>";
            })
            .join("") +
          "</div></div>"
        );
      })
      .join("");
    var mask = openModal({
      title: role ? "编辑角色" : "创建角色",
      size: "modal--lg",
      body:
        '<div class="form-grid">' +
        '<div class="form-item"><label><span class="req">*</span>角色名称</label><input class="input" value="' + (role ? esc(role.name) : "") + '" placeholder="请输入角色名称"></div>' +
        '<div class="form-item"><label>状态</label><div class="radio-group"><label class="radio"><input type="radio" name="role-status" ' + (!role || role.status === "正常" ? "checked" : "") + ">正常</label><label class=\"radio\"><input type=\"radio\" name=\"role-status\"" + (role && role.status === "停用" ? " checked" : "") + ">停用</label></div></div>" +
        '<div class="form-divider">权限配置</div>' +
        '<div class="form-item--full">' + permHtml + "</div>" +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>保存</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      closeModal(mask);
      toast(role ? "角色修改成功" : "角色创建成功");
      render();
    });
  }

  /* ---- 消息通知 ---- */
  ROUTES["notice"] = {
    render: function () {
      var route = "notice";
      var html =
        pageHead(
          "消息通知",
          "发票申请、到期与余额等运营提醒",
          '<button class="btn btn--ghost" id="btn-del-read">删除已读</button>'
        ) +
        filterBar(
          [
            '<div class="filter-item"><label>通知时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>',
            '<div class="filter-item"><label>消息类型</label><select class="select">' + selectOptions(["发票申请", "到期提醒", "次数不足提醒", "余额不足提醒"], null) + "</select></div>",
            '<div class="filter-item"><label>状态</label><select class="select">' + selectOptions(["已读", "未读"], null) + "</select></div>"
          ],
          '<div class="search-input">' + icon("search") + '<input class="input" placeholder="请输入消息标题和内容查询"></div>' +
            '<button class="btn btn--primary">查询</button>'
        ) +
        '<div class="card"><div class="notice-list">' +
        D.notices
          .map(function (n, i) {
            var typeMap = {
              invoice: ["notice-type--invoice", "invoice", "发票申请"],
              expire: ["notice-type--expire", "clock", "到期提醒"],
              count: ["notice-type--count", "warn", "次数不足"],
              balance: ["notice-type--balance", "wallet", "余额不足"]
            };
            var tm = typeMap[n.type];
            return (
              '<div class="notice-item' + (n.read ? "" : " unread") + '" data-notice="' + i + '">' +
              '<div class="notice-type ' + tm[0] + '">' + icon(tm[1]) + "</div>" +
              '<div class="notice-main">' +
              '<div class="notice-title-row">' +
              (!n.read ? '<span class="unread-dot"></span>' : "") +
              '<span class="notice-title">' + esc(tm[2]) + "</span>" +
              "<span>" + tag(n.read ? "已读" : "未读") + "</span>" +
              "</div>" +
              '<div class="notice-content">' + esc(n.content) + "</div>" +
              '<div class="notice-time">' + esc(n.time) + "</div>" +
              "</div></div>"
            );
          })
          .join("") +
        "</div></div>";
      return html;
    },
    after: function () {
      app.querySelectorAll("[data-notice]").forEach(function (el) {
        el.addEventListener("click", function () {
          var i = parseInt(el.getAttribute("data-notice"), 10);
          var n = D.notices[i];
          n.read = true;
          render();
          openModal({
            title: n.title,
            body: "<p style='line-height:1.8;color:var(--text-2);font-size:14px'>" + esc(n.content) + "</p>" +
              '<p style="margin-top:12px;font-size:12px;color:var(--text-3)">' + esc(n.time) + "</p>",
            footer: '<button class="btn btn--primary" data-ok>知道了</button>'
          });
          var mask = modalRoot.lastElementChild;
          mask.querySelector("[data-ok]").addEventListener("click", function () {
            closeModal(mask);
          });
        });
      });
      var del = document.getElementById("btn-del-read");
      if (del) {
        del.addEventListener("click", function () {
          D.notices = D.notices.filter(function (n) {
            return !n.read;
          });
          render();
          toast("已删除已读消息");
        });
      }
    }
  };

  /* ---------- 启动 ---------- */
  function boot() {
    try {
      var saved = sessionStorage.getItem("op_admin");
      if (saved) {
        state.user = { account: saved, name: saved === "admin" ? "管理员" : saved };
      }
    } catch (e) {}
    document.addEventListener("click", function () {
      app.querySelectorAll(".more-menu.show").forEach(function (m) {
        m.classList.remove("show");
      });
      closeThfMenus();
    });
    var hash = location.hash.replace(/^#\/?/, "");
    if (hash && ROUTES[hash]) {
      currentRoute = hash;
    } else if (state.user) {
      currentRoute = "statistics/api";
    }
    render();
    window.addEventListener("hashchange", function () {
      var h = location.hash.replace(/^#\/?/, "");
      if (h && ROUTES[h]) {
        currentRoute = h;
        render();
      }
    });
    window.addEventListener("resize", function () {
      if (currentRoute === "user/list") syncOrderExpandPanels();
    });
  }

  boot();
})();
