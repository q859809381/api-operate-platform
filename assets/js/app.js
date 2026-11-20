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
    editMessage: null,
    editSmsMessage: null,
    apiSort: {},
    pushSort: {},
    smsSort: {},
    messageCategories: null,
    messageCreateScope: null,
    smsCreateTemplateName: "",
    smsCreateVars: {},
    apiTestSelectedId: null,
    apiTestOpenCats: {},
    apiTestParams: {},
    apiTestResponse: null,
    apiCreateVisibility: "公开",
    orderSort: {},
    orderNoticeInvoice: null,
    accountSelected: {},
    roleSelected: {},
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
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>',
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

  function optionItems(items) {
    return items.map(function (it) {
      return {
        value: it,
        label: it
      };
    });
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

  var overflowTooltipEl = null;
  var activeOverflowTarget = null;

  function ensureOverflowTooltip() {
    if (!overflowTooltipEl) {
      overflowTooltipEl = document.createElement("div");
      overflowTooltipEl.className = "overflow-tooltip";
      overflowTooltipEl.setAttribute("role", "tooltip");
      overflowTooltipEl.hidden = true;
      document.body.appendChild(overflowTooltipEl);
    }
    return overflowTooltipEl;
  }

  function overflowTargetText(target) {
    var text = target.getAttribute("data-full-text");
    if (text == null) text = target.textContent || "";
    return String(text).replace(/\s+/g, " ").trim();
  }

  function isOverflowTarget(target) {
    return target.scrollWidth > target.clientWidth + 1 || target.scrollHeight > target.clientHeight + 1;
  }

  function findOverflowTarget(node) {
    if (!node || node.nodeType !== 1) return null;
    var explicit = node.closest("[data-full-text]");
    if (explicit && (app.contains(explicit) || modalRoot.contains(explicit))) return explicit;

    var cell = node.closest("table.table tbody td");
    if (!cell || !(app.contains(cell) || modalRoot.contains(cell))) return null;
    if (cell.classList.contains("message-content-cell") || cell.querySelector(".message-content-popover")) return null;
    if (cell.querySelector("button, input, select, textarea, .ops, .more-menu, .link--icon")) return null;
    return cell;
  }

  function positionOverflowTooltip(target) {
    var tip = ensureOverflowTooltip();
    var rect = target.getBoundingClientRect();
    var gap = 8;
    var pad = 8;

    tip.style.left = "0px";
    tip.style.top = "0px";
    tip.hidden = false;

    var width = tip.offsetWidth;
    var height = tip.offsetHeight;
    var left = Math.min(Math.max(pad, rect.left), Math.max(pad, window.innerWidth - width - pad));
    var top = rect.bottom + gap;
    if (top + height > window.innerHeight - pad) {
      top = Math.max(pad, rect.top - height - gap);
    }

    tip.style.left = Math.round(left) + "px";
    tip.style.top = Math.round(top) + "px";
  }

  function showOverflowTooltip(target) {
    if (!target || !document.body.contains(target) || !isOverflowTarget(target)) return;
    var text = overflowTargetText(target);
    if (!text || text === "-") return;
    activeOverflowTarget = target;
    var tip = ensureOverflowTooltip();
    tip.textContent = text;
    tip.classList.add("show");
    tip.style.visibility = "hidden";
    positionOverflowTooltip(target);
    tip.style.visibility = "";
  }

  function hideOverflowTooltip() {
    activeOverflowTarget = null;
    if (!overflowTooltipEl) return;
    overflowTooltipEl.classList.remove("show");
    overflowTooltipEl.hidden = true;
  }

  function refreshOverflowTooltip() {
    if (!activeOverflowTarget || !document.body.contains(activeOverflowTarget)) {
      hideOverflowTooltip();
      return;
    }
    if (!isOverflowTarget(activeOverflowTarget)) {
      hideOverflowTooltip();
      return;
    }
    positionOverflowTooltip(activeOverflowTarget);
  }

  function bindOverflowTooltips(root) {
    if (!root || root.getAttribute("data-overflow-tooltip-root") === "1") return;
    root.setAttribute("data-overflow-tooltip-root", "1");
    root.addEventListener("mouseover", function (e) {
      var target = findOverflowTarget(e.target);
      if (!target || target === activeOverflowTarget) return;
      showOverflowTooltip(target);
    });
    root.addEventListener("mouseout", function (e) {
      if (!activeOverflowTarget) return;
      var target = findOverflowTarget(e.target);
      if (target !== activeOverflowTarget) return;
      if (e.relatedTarget && activeOverflowTarget.contains(e.relatedTarget)) return;
      hideOverflowTooltip();
    });
    root.addEventListener("focusin", function (e) {
      var target = findOverflowTarget(e.target);
      if (target) showOverflowTooltip(target);
    });
    root.addEventListener("focusout", hideOverflowTooltip);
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
      公开: ["tag--primary", "dot--blue"],
      非公开: ["tag--info", "dot--gray"],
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

  function noticeUnreadCount() {
    return D.notices.filter(function (n) {
      return !n.read;
    }).length;
  }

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
    if (route === "message/push/create") {
      return {
        group: "",
        title: state.editMessage ? "编辑消息" : "发布消息",
        parentTitle: "推送管理",
        parentRoute: "message/push",
        activeRoute: "message/push"
      };
    }
    if (route === "message/sms/create") {
      return {
        group: "",
        title: state.editSmsMessage ? "编辑短信" : "新建短信",
        parentTitle: "短信管理",
        parentRoute: "message/sms",
        activeRoute: "message/sms"
      };
    }
    var out = null;
    D.nav.forEach(function (item) {
      if (item.route === route) {
        out = { group: "", title: item.title, badge: item.route === "notice" ? noticeUnreadCount() : item.badge };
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
        : route === "message/push/create" || route === "message/sms/create"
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
    bindOverflowTooltips(app);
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
        var badge = item.route === "notice" ? noticeUnreadCount() : item.badge;
        nav +=
          '<div class="nav-item' + (item.route === route ? " active" : "") + '" data-route="' + item.route + '">' +
          '<span class="nav-icon">' + icon(item.icon || "grid") + "</span>" +
          "<span>" + esc(item.title) + "</span>" +
          (badge ? '<span class="nav-badge">' + badge + "</span>" : "") +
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
      '<div class="user-menu" id="user-menu">' +
      '<span class="avatar">' + esc(state.user.name.slice(0, 1)) + "</span>" +
      '<span class="user-name">' + esc(state.user.name) + "</span>" +
      '<span class="user-menu-caret">' + icon("chevronDown") + "</span>" +
      '<div class="user-dropdown" data-user-dropdown>' +
      '<button type="button" class="user-dropdown-item" data-user-logout>' + icon("logout") + "<span>退出登录</span></button>" +
      "</div></div>" +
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
        if (e.target.closest("[data-user-logout]")) {
          state.user = null;
          try {
            sessionStorage.removeItem("op_admin");
          } catch (err) {}
          render();
          return;
        }
        um.classList.toggle("open");
      });
    }
  }

  /* ---------- 通用页面骨架 ---------- */
  function pageHead(title, desc, extra, meta) {
    return (
      '<div class="page-head"><div><div class="page-title">' + esc(title) + (meta ? '<small class="page-title-meta">' + esc(meta) + "</small>" : "") + "</div>" +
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
        if (f.sales === "未分配") return !userSalesAssigned(u);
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

  function userSalesAssigned(u) {
    return !!(u && u.sales && u.sales !== "-");
  }

  function accountAssigneeLabel(a) {
    if (!a) return "";
    return a.name && a.name !== a.account ? a.name + "（" + a.account + "）" : a.account;
  }

  function accountAssigneeOptions() {
    return D.accounts.map(function (a) {
      return {
        value: a.account,
        label: accountAssigneeLabel(a),
        name: a.name || a.account
      };
    });
  }

  function userSalesAccount(u) {
    if (!u) return "";
    if (u.salesAccount) return u.salesAccount;
    var matched = D.accounts.find(function (a) {
      return a.name === u.sales || a.account === u.sales;
    });
    return matched ? matched.account : "";
  }

  function userSalesFilterOptions() {
    var seen = { "未分配": true };
    var items = ["未分配"];
    D.users.forEach(function (u) {
      if (!userSalesAssigned(u) || seen[u.sales]) return;
      seen[u.sales] = true;
      items.push(u.sales);
    });
    D.accounts.forEach(function (a) {
      var name = a.name || a.account;
      if (seen[name]) return;
      seen[name] = true;
      items.push(name);
    });
    return items;
  }

  function userSalesCellHtml(u) {
    var assigned = userSalesAssigned(u);
    var value = assigned ? esc(u.sales) : "未分配";
    var fullText = assigned ? u.sales : "未分配";
    var title = assigned ? "变更分配" : "分配管理员";
    return (
      '<span class="user-sales-cell' + (assigned ? "" : " is-unassigned") + '">' +
      '<button type="button" class="user-sales-action" data-sales-assign="' + u.id + '" title="' + title + '" aria-label="' + title + '">' +
      icon(assigned ? "edit" : "plus") +
      "</button>" +
      '<span class="user-sales-name" data-full-text="' + esc(fullText) + '">' + value + "</span></span>"
    );
  }

  function userTypeOptions() {
    return ["普通用户", "试用用户", "付费用户"];
  }

  function userTypeCellHtml(u) {
    return (
      '<span class="user-tag-cell">' +
      '<button type="button" class="user-tag-action" data-user-type-edit="' + u.id + '" title="变更用户类型" aria-label="变更用户类型">' + icon("edit") + "</button>" +
      tag(u.type) +
      "</span>"
    );
  }

  function userTrialCellHtml(u) {
    var content = u.trial ? '<span class="tag tag--warning">是</span>' : '<span class="tag tag--info">否</span>';
    return (
      '<span class="user-tag-cell">' +
      content +
      (u.trial ? '<button type="button" class="user-tag-action user-tag-action--view" data-user-trial-info="' + u.id + '" title="查看申请试用信息" aria-label="查看申请试用信息">' + icon("eye") + "</button>" : "") +
      "</span>"
    );
  }

  function userMarkCellHtml(u) {
    var hasMark = u.mark && u.mark !== "-";
    return (
      '<span class="user-tag-cell">' +
      '<button type="button" class="user-tag-action" data-user-mark-edit="' + u.id + '" title="变更客户标记" aria-label="变更客户标记">' + icon("edit") + "</button>" +
      (hasMark ? tag(u.mark) : '<span class="user-tag-empty">-</span>') +
      "</span>"
    );
  }

  function userApplyCountCellHtml(u) {
    return (
      '<span class="user-tag-cell">' +
      '<button type="button" class="user-tag-action" data-user-apply-list="' + u.id + '" title="接口申请管理" aria-label="接口申请管理">' + icon("api") + "</button>" +
      u.applyCount + " 个" +
      "</span>"
    );
  }

  function userTrialApplicationInfo(u) {
    var account = String(u && u.account ? u.account : "");
    var industries = ["制造业", "金融业", "互联网服务", "企业服务", "批发零售"];
    var scenarios = [
      "用于金融机构企业信息查询",
      "用于企业客户资信评估与风险排查",
      "用于销售线索筛选与客户背景核验",
      "用于供应商准入审核与经营风险查询"
    ];
    var seed = Math.abs(parseInt(u.id, 10) || 0);
    return {
      name: u.name || "-",
      phone: u.phone || (/^1\d{10}$/.test(account) ? account : "18888888888"),
      company: u.customer || "-",
      industry: u.industry || industries[seed % industries.length],
      scenario: u.trialScenario || scenarios[seed % scenarios.length],
      time: u.trialApplyTime || (u.regTime && u.regTime !== "-" ? u.regTime : (u.trialTime || "-"))
    };
  }

  function salesAssignOptions(u) {
    var currentAccount = userSalesAccount(u);
    var opts = [];
    if (userSalesAssigned(u) && !currentAccount) {
      opts.push({ value: "__current__", label: "当前：" + u.sales + "（原分配）" });
    }
    opts.push({ value: "", label: "未分配" });
    accountAssigneeOptions().forEach(function (item) {
      var account = D.accounts.find(function (a) {
        return a.account === item.value;
      });
      opts.push({
        value: item.value,
        label: item.label + (account && account.status === "停用" ? "（停用）" : "")
      });
    });
    return opts;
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

  var MAIN_ORDER_FILTER_OPTIONS = {
    type: optionItems(["余额充值", "接口套餐", "包年套餐"]),
    payMethod: optionItems(["微信支付", "微信转账", "对公转账", "支付宝"]),
    status: optionItems(["已支付", "待支付", "交易关闭", "退款中", "已退款"]),
    openType: optionItems(["付费", "试用"]),
    invoice: optionItems(["未申请", "申请中", "已开票"])
  };

  function orderMainListData() {
    var route = "order/list";
    var f = state.filter[route] || (state.filter[route] = {});
    var rows = D.orders.slice();
    if (Array.isArray(f.orderNos) && f.orderNos.length) {
      rows = rows.filter(function (o) {
        return f.orderNos.indexOf(o.no) >= 0;
      });
    }
    ["type", "payMethod", "status", "openType", "invoice"].forEach(function (key) {
      var selected = f[key];
      if (!selected) return;
      rows = rows.filter(function (o) {
        return orderFilterValue(o, key) === selected;
      });
    });
    if (f.timeStart || f.timeEnd) {
      rows = rows.filter(function (o) {
        return pushDateInRange(o.time, f.timeStart, f.timeEnd);
      });
    }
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
    }
    return { rows: rows, total: rows.length, f: f };
  }

  function orderMainLinkedFilterHtml(f) {
    if (!Array.isArray(f.orderNos) || !f.orderNos.length) return "";
    return (
      '<div class="order-linked-filter" title="' + esc(f.orderNos.join("、")) + '">' +
      '<span>关联订单</span>' +
      '<b>' + f.orderNos.length + "笔</b>" +
      '<button type="button" data-order-linked-clear title="清除关联订单筛选" aria-label="清除关联订单筛选">' + icon("close") + "</button>" +
      "</div>"
    );
  }

  function orderMainTheadHtml(route) {
    return (
      "<th>订单编号</th><th>用户ID</th><th>账号/手机号</th><th>经办人</th>" +
      orderThHtml(route, "type", "订单类型", MAIN_ORDER_FILTER_OPTIONS.type, { sort: false }) +
      orderThHtml(route, "amount", "订单金额(元)", [], { filter: false }) +
      orderThHtml(route, "paidAmount", "实付金额(元)", [], { filter: false }) +
      orderThHtml(route, "time", "订单时间", [], { filter: false }) +
      orderThHtml(route, "payMethod", "支付方式", MAIN_ORDER_FILTER_OPTIONS.payMethod, { sort: false }) +
      orderThHtml(route, "status", "支付状态", MAIN_ORDER_FILTER_OPTIONS.status, { sort: false }) +
      orderThHtml(route, "openType", "开通类型", MAIN_ORDER_FILTER_OPTIONS.openType, { sort: false }) +
      orderThHtml(route, "invoice", "发票状态", MAIN_ORDER_FILTER_OPTIONS.invoice, { sort: false }) +
      "<th>操作</th>"
    );
  }

  function orderMainSummaryHtml(rows) {
    var orderAmount = rows.reduce(function (sum, o) {
      return sum + (parseFloat(o.amount) || 0);
    }, 0);
    var paidAmount = rows.reduce(function (sum, o) {
      return sum + (parseFloat(o.paidAmount) || 0);
    }, 0);
    return (
      '<div class="order-summary-strip invoke-stats">' +
      [
        { label: "订单金额", value: money(orderAmount), unit: "元" },
        { label: "实付金额", value: money(paidAmount), unit: "元" }
      ]
        .map(function (item) {
          return (
            '<div class="invoke-stat" title="' + esc(item.label + "：" + item.value + item.unit) + '">' +
            '<span class="invoke-stat-label">' + esc(item.label) + "</span>" +
            '<span class="invoke-stat-box"><b>' + esc(invokeCompactStatValue(item.value)) + "</b><em>" + esc(item.unit) + "</em></span></div>"
          );
        })
        .join("") +
      "</div>"
    );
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
    document.querySelectorAll(".thf-menu.show").forEach(function (m) {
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
          '<div class="filter-item"><label>开通时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>',
          '<div class="filter-item"><label>注册时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>'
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
      '<th class="th-filter">' + thFilterHtml("sales", "销售分配", userSalesFilterOptions(), f.sales) + "</th>" +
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
        "<td>" + userApplyCountCellHtml(u) + "</td>" +
        "<td>" + userTypeCellHtml(u) + "</td>" +
        '<td class="money">' + money(u.recharge) + "</td>" +
        '<td class="money">' + num(u.calls) + "</td>" +
        '<td class="money">' + num(u.remain) + "</td>" +
        '<td class="money">' + money(u.balance) + "</td>" +
        "<td>" + userTrialCellHtml(u) + "</td>" +
        "<td>" + (u.customer ? esc(u.customer) : "-") + "</td>" +
        "<td>" + (u.followup ? esc(u.followup) : "-") + "</td>" +
        "<td>" + userMarkCellHtml(u) + "</td>" +
        "<td>" + userSalesCellHtml(u) + "</td>" +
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

  function bindMainOrderHeader(route) {
    var f = state.filter[route] || (state.filter[route] = {});
    app.querySelectorAll("[data-order-sort]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        var key = el.getAttribute("data-order-sort");
        var sort = state.orderSort[route] || {};
        var dir = sort.key === key ? ((sort.dir || 0) % 3) + 1 : 1;
        if (dir === 3) dir = 0;
        state.orderSort[route] = dir === 0 ? { key: null, dir: 0 } : { key: key, dir: dir };
        state.page[route] = 1;
        render();
      });
    });
    app.querySelectorAll("[data-order-thf]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        if (e.target && e.target.closest && e.target.closest(".thf-menu")) return;
        var key = el.getAttribute("data-order-thf");
        var menu = app.querySelector('[data-order-thf-menu="' + key + '"]');
        if (!menu) return;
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
        e.preventDefault();
        e.stopPropagation();
        var menu = el.closest(".thf-menu");
        var key = menu ? menu.getAttribute("data-order-thf-menu") : "";
        if (!key) return;
        f[key] = el.getAttribute("data-order-thf-opt") || "";
        state.page[route] = 1;
        render();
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
      app.querySelectorAll("[data-sales-assign]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-sales-assign"), 10);
          });
          if (u) openSalesAssignModal(u);
        });
      });
      app.querySelectorAll("[data-user-type-edit]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-user-type-edit"), 10);
          });
          if (u) openUserTypeChangeModal(u);
        });
      });
      app.querySelectorAll("[data-user-mark-edit]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-user-mark-edit"), 10);
          });
          if (u) openUserMarkChangeModal(u);
        });
      });
      app.querySelectorAll("[data-user-trial-info]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-user-trial-info"), 10);
          });
          if (u) openTrialApplicationInfoModal(u);
        });
      });
      app.querySelectorAll("[data-user-apply-list]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var u = D.users.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-user-apply-list"), 10);
          });
          if (u) openUserApplyModal(u);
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

  function openUserTypeChangeModal(u) {
    var current = userTypeOptions().indexOf(u.type) >= 0 ? u.type : userTypeOptions()[0];
    var mask = openModal({
      title: "变更用户类型",
      size: "modal--sm",
      body:
        '<div class="user-tag-modal-form">' +
        '<div class="user-tag-modal-user"><span>用户ID：' + esc(u.id) + "</span><span>账号/手机号：" + esc(u.account) + "</span></div>" +
        '<label class="user-tag-modal-row"><span>用户类型</span><select class="select" data-user-type-select>' + selectRequiredOptions(userTypeOptions(), current) + "</select></label>" +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      var select = mask.querySelector("[data-user-type-select]");
      var val = select ? select.value : "";
      if (!val) {
        toast("请选择用户类型");
        return;
      }
      u.type = val;
      u.trial = val === "试用用户";
      if (u.trial && (!u.trialTime || u.trialTime === "-")) u.trialTime = nowStr();
      closeModal(mask);
      toast("用户类型已更新");
      renderKeepUserTableScroll();
    });
  }

  function userApplyRecords(u) {
    return D.userApis[u.id] || [];
  }

  function openDrawer(opt) {
    var mask = document.createElement("div");
    mask.className = "drawer-mask";
    mask.innerHTML =
      '<div class="drawer ' + (opt.size || "") + '">' +
      '<div class="drawer-head"><div class="drawer-title">' + esc(opt.title || "") + "</div>" +
      '<button class="modal-close" data-close>×</button></div>' +
      (opt.body || "") +
      "</div>";
    mask.addEventListener("click", function (e) {
      if (e.target === mask || e.target.getAttribute("data-close") === "") {
        closeModal(mask);
      }
    });
    modalRoot.appendChild(mask);
    return mask;
  }

  function openUserApplyModal(u) {
    var appliedRecords = userApplyRecords(u);
    var view = {
      tab: "applied",
      keyword: { applied: "", public: "", private: "" },
      cat: { applied: "", public: "", private: "" },
      vis: "",
      sort: { applied: { key: "time", dir: 2 }, public: { key: "time", dir: 2 }, private: { key: "time", dir: 2 } }
    };
    var publicApis = D.apis.filter(function (a) {
      return a.visibility !== "非公开";
    });
    var privateApis = D.apis.filter(function (a) {
      return a.visibility === "非公开";
    });
    var mask = openDrawer({
      title: "接口申请管理（用户ID：" + u.id + "）",
      body: '<div class="drawer-content" data-apply-content></div>'
    });

    function liveRecords() {
      return D.userApis[u.id] || [];
    }

    function tabRows(tabKey) {
      var rows;
      if (tabKey === "applied") {
        rows = liveRecords()
          .map(function (r) {
            var api = D.apis.find(function (a) {
              return a.id === r.apiId;
            });
            return api ? { api: api, time: r.time, applied: true } : null;
          })
          .filter(Boolean);
        if (view.vis) {
          rows = rows.filter(function (r) {
            return r.api.visibility === view.vis;
          });
        }
      } else {
        rows = (tabKey === "private" ? privateApis : publicApis).map(function (api) {
          var r = liveRecords().find(function (x) {
            return x.apiId === api.id;
          });
          return { api: api, time: r ? r.time : "-", applied: !!r };
        });
      }
      var cat = view.cat[tabKey] || "";
      if (cat) {
        rows = rows.filter(function (r) {
          return r.api.category === cat;
        });
      }
      var kw = (view.keyword[tabKey] || "").trim().toLowerCase();
      if (kw) {
        rows = rows.filter(function (r) {
          return r.api.name.toLowerCase().indexOf(kw) >= 0;
        });
      }
      var sort = view.sort[tabKey] || { key: "time", dir: 2 };
      if (sort.key === "time" && sort.dir) {
        rows.sort(function (a, b) {
          if (a.time === b.time) return a.api.id - b.api.id;
          if (a.time === "-") return 1;
          if (b.time === "-") return -1;
          var cmp = a.time < b.time ? -1 : 1;
          return sort.dir === 1 ? cmp : -cmp;
        });
      }
      return rows;
    }

    function applySortInd(tabKey) {
      var sort = view.sort[tabKey] || {};
      if (sort.key === "time") {
        return sort.dir === 1
          ? '<span class="sort-ind up">' + icon("arrowUp") + "</span>"
          : '<span class="sort-ind down">' + icon("arrowDown") + "</span>";
      }
      return '<span class="sort-ind">' + icon("sort") + "</span>";
    }

    function tableHtml(tabKey) {
      var rows = tabRows(tabKey);
      var isApplied = tabKey === "applied";
      var showVisibility = isApplied;
      var showStatus = !isApplied;
      var showOps = isApplied || tabKey === "private";
      var head =
        "<th>接口ID</th><th>接口名称</th><th>接口分类</th><th>价格（元/次）</th>" +
        (showVisibility ? "<th>可见性</th>" : "") +
        (showStatus ? "<th>申请状态</th>" : "") +
        '<th class="sortable" data-apply-sort>申请时间' + applySortInd(tabKey) + "</th>" +
        (showOps ? "<th>操作</th>" : "");
      var body = rows
        .map(function (r) {
          var visibility = showVisibility
            ? (r.api.visibility === "非公开"
                ? '<td><span class="tag tag--warning">非公开</span></td>'
                : '<td><span class="tag tag--info">公开</span></td>')
            : "";
          var statusCell = showStatus
            ? (r.applied
                ? '<td><span class="tag tag--success">已申请</span></td>'
                : '<td><span class="tag">未申请</span></td>')
            : "";
          var opCell = "";
          if (showOps) {
            if (isApplied) {
              opCell = r.api.visibility === "非公开"
                ? '<td><span class="link link--danger" data-apply-do="cancel" data-apply-api="' + r.api.id + '">取消申请</span></td>'
                : "<td>-</td>";
            } else {
              opCell = r.applied
                ? '<td><span class="link link--danger" data-apply-do="cancel" data-apply-api="' + r.api.id + '">取消申请</span></td>'
                : '<td><span class="link" data-apply-do="apply" data-apply-api="' + r.api.id + '">申请</span></td>';
            }
          }
          return (
            "<tr><td>" + r.api.id + "</td>" +
            '<td><span class="link user-apply-api-name">' + esc(r.api.name) + "</span></td>" +
            "<td>" + esc(r.api.category) + "</td>" +
            '<td class="money">' + esc(r.api.price) + "</td>" +
            visibility +
            statusCell +
            "<td>" + esc(r.time) + "</td>" +
            opCell +
            "</tr>"
          );
        })
        .join("");
      if (!rows.length) {
        var cols = 4 + (showVisibility ? 1 : 0) + (showStatus ? 1 : 0) + 1 + (showOps ? 1 : 0);
        body = '<tr><td colspan="' + cols + '"><div class="table-empty">暂无数据</div></td></tr>';
      }
      return (
        '<div class="table-wrap"><table class="table user-apply-table"><thead><tr>' +
        head +
        "</tr></thead><tbody>" + body + "</tbody></table></div>"
      );
    }

    function footHtml(tabKey) {
      var rows = tabRows(tabKey);
      var total = rows.length;
      var appliedCnt = rows.filter(function (r) {
        return r.applied;
      }).length;
      var text;
      if (tabKey === "applied") {
        var pub = rows.filter(function (r) {
          return r.api.visibility !== "非公开";
        }).length;
        text = "共有 " + total + " 个已申请接口，其中公开 " + pub + " 个、非公开 " + (total - pub) + " 个";
      } else {
        var visLabel = tabKey === "private" ? "非公开" : "公开";
        text = "共有 " + total + " 个" + visLabel + "接口，其中已申请 " + appliedCnt + " 个、未申请 " + (total - appliedCnt) + " 个";
      }
      var btn = "";
      if (tabKey === "private" && total) {
        btn =
          '<button class="btn ' +
          (appliedCnt === total ? "btn--danger" : "btn--primary") +
          '" data-apply-all>' +
          (appliedCnt === total ? "全部取消" : "申请全部") +
          "</button>";
      }
      return '<div class="user-apply-foot"><span>' + esc(text) + "</span>" + btn + "</div>";
    }

    function bindSort() {
      var head = mask.querySelector("[data-apply-sort]");
      if (!head) return;
      head.addEventListener("click", function () {
        var sort = view.sort[view.tab];
        sort.dir = sort.dir === 1 ? 2 : 1;
        renderTable();
      });
    }

    function bindOps() {
      mask.querySelectorAll("[data-apply-do]").forEach(function (el) {
        el.addEventListener("click", function () {
          var apiId = parseInt(el.getAttribute("data-apply-api"), 10);
          var api = D.apis.find(function (a) {
            return a.id === apiId;
          });
          if (!api) return;
          if (el.getAttribute("data-apply-do") === "apply") {
            var recs = liveRecords();
            recs.push({ apiId: api.id, time: nowStr() });
            recs.sort(function (a, b) {
              return a.time < b.time ? 1 : -1;
            });
            D.userApis[u.id] = recs;
            u.applyCount = recs.length;
            toast("已为用户申请接口「" + api.name + "」");
          } else {
            D.userApis[u.id] = liveRecords().filter(function (r) {
              return r.apiId !== api.id;
            });
            u.applyCount = liveRecords().length;
            toast("已取消接口「" + api.name + "」的申请");
          }
          renderBody();
        });
      });
    }

    function bindApplyAll() {
      var btn = mask.querySelector("[data-apply-all]");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var rows = tabRows(view.tab);
        var pending = rows.filter(function (r) {
          return !r.applied;
        });
        if (pending.length) {
          var recs = liveRecords();
          pending.forEach(function (r) {
            recs.push({ apiId: r.api.id, time: nowStr() });
          });
          recs.sort(function (a, b) {
            return a.time < b.time ? 1 : -1;
          });
          D.userApis[u.id] = recs;
          u.applyCount = recs.length;
          toast("已申请 " + pending.length + " 个非公开接口");
        } else {
          var appliedIds = {};
          rows.forEach(function (r) {
            appliedIds[r.api.id] = true;
          });
          D.userApis[u.id] = liveRecords().filter(function (r) {
            return !appliedIds[r.apiId];
          });
          u.applyCount = liveRecords().length;
          toast("已取消 " + rows.length + " 个非公开接口的申请");
        }
        renderBody();
      });
    }

    function renderTable() {
      mask.querySelector("[data-apply-table-wrap]").innerHTML = tableHtml(view.tab);
      mask.querySelector("[data-apply-foot]").innerHTML = footHtml(view.tab);
      bindSort();
      bindOps();
      bindApplyAll();
    }

    function renderBody() {
      var content = mask.querySelector("[data-apply-content]");
      var tabs = [
        { key: "applied", label: "已申请接口" },
        { key: "private", label: "非公开接口" },
        { key: "public", label: "公开接口" }
      ];
      var visOptions = [["", "全部可见性"], ["公开", "公开"], ["非公开", "非公开"]]
        .map(function (o) {
          return '<option value="' + o[0] + '"' + (view.vis === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
        })
        .join("");
      var catOptions = ["<option value=\"\">全部分类</option>"].concat(
        D.apiCategories.map(function (c) {
          return '<option value="' + esc(c) + '"' + (view.cat[view.tab] === c ? " selected" : "") + ">" + esc(c) + "</option>";
        })
      ).join("");
      content.innerHTML =
        '<div class="user-apply-toolbar">' +
        '<div class="consume-tabs">' +
        tabs
          .map(function (t) {
            return '<button class="consume-tab' + (view.tab === t.key ? " active" : "") + '" data-apply-tab="' + t.key + '">' + esc(t.label) + "</button>";
          })
          .join("") +
        "</div>" +
        '<div class="user-apply-filters">' +
        (view.tab === "applied" ? '<select class="select user-apply-filter" data-apply-vis>' + visOptions + "</select>" : "") +
        '<select class="select user-apply-filter" data-apply-cat>' + catOptions + "</select>" +
        '<div class="search-input user-apply-search">' + icon("search") +
        '<input class="input" placeholder="请输入接口名称" data-apply-search value="' + esc(view.keyword[view.tab] || "") + '"></div>' +
        "</div>" +
        "</div>" +
        '<div data-apply-table-wrap>' + tableHtml(view.tab) + "</div>" +
        '<div data-apply-foot>' + footHtml(view.tab) + "</div>";
      content.querySelectorAll("[data-apply-tab]").forEach(function (el) {
        el.addEventListener("click", function () {
          var tabKey = el.getAttribute("data-apply-tab");
          if (view.tab === tabKey) return;
          view.tab = tabKey;
          renderBody();
        });
      });
      var search = content.querySelector("[data-apply-search]");
      if (search) {
        search.addEventListener("input", function () {
          view.keyword[view.tab] = search.value;
          renderTable();
        });
      }
      var visSel = content.querySelector("[data-apply-vis]");
      if (visSel) {
        visSel.addEventListener("change", function () {
          view.vis = visSel.value;
          renderTable();
        });
      }
      var catSel = content.querySelector("[data-apply-cat]");
      if (catSel) {
        catSel.addEventListener("change", function () {
          view.cat[view.tab] = catSel.value;
          renderTable();
        });
      }
      bindSort();
      bindOps();
      bindApplyAll();
    }

    renderBody();
  }

  function openUserMarkChangeModal(u) {
    var current = u.mark && u.mark !== "-" ? u.mark : MARK_SETTINGS[0];
    var mask = openModal({
      title: "变更客户标记",
      size: "modal--sm",
      body:
        '<div class="user-tag-modal-form">' +
        '<div class="user-tag-modal-user"><span>用户ID：' + esc(u.id) + "</span><span>账号/手机号：" + esc(u.account) + "</span></div>" +
        '<label class="user-tag-modal-row"><span>客户标记</span><select class="select" data-user-mark-select>' + selectRequiredOptions(MARK_SETTINGS, current) + "</select></label>" +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      var select = mask.querySelector("[data-user-mark-select]");
      var val = select ? select.value : "";
      if (!val) {
        toast("请选择客户标记");
        return;
      }
      u.mark = val;
      closeModal(mask);
      toast("客户标记已更新");
      renderKeepUserTableScroll();
    });
  }

  function openTrialApplicationInfoModal(u) {
    var info = userTrialApplicationInfo(u);
    openModal({
      title: "申请试用信息",
      size: "modal--trial-apply",
      body:
        '<div class="trial-apply-view">' +
        '<div class="trial-apply-row"><span>姓名：</span><b>' + esc(info.name) + "</b></div>" +
        '<div class="trial-apply-row"><span>联系电话：</span><b>' + esc(info.phone) + "</b></div>" +
        '<div class="trial-apply-row"><span>公司名称：</span><b>' + esc(info.company) + "</b></div>" +
        '<div class="trial-apply-row"><span>所属行业：</span><b>' + esc(info.industry) + "</b></div>" +
        '<div class="trial-apply-row"><span>应用场景：</span><b>' + esc(info.scenario) + "</b></div>" +
        '<div class="trial-apply-row"><span>申请时间：</span><b>' + esc(info.time) + "</b></div>" +
        "</div>"
    });
  }

  function openSalesAssignModal(u) {
    var current = userSalesAccount(u) || (userSalesAssigned(u) ? "__current__" : "");
    var mask = openModal({
      title: "分配管理员",
      size: "modal--sales-assign",
      body:
        '<div class="sales-assign-form">' +
        '<div class="sales-assign-user">' +
        '<span>用户ID：' + esc(u.id) + "</span>" +
        '<span>账号/手机号：' + esc(u.account) + "</span>" +
        "</div>" +
        '<div class="sales-assign-note">' +
        '<span class="sales-assign-note-icon">' + icon("shield") + "</span>" +
        '<div><b>权限说明</b><p>被分配为该用户销售的管理员，登录运营端后才可查看该用户相关数据；生效范围包括用户管理-用户列表、用户管理-调用列表、订单管理、消息通知。</p></div>' +
        "</div>" +
        '<label class="sales-assign-row">' +
        '<span>当前分配</span>' +
        '<b class="' + (userSalesAssigned(u) ? "" : "is-unassigned") + '">' + esc(userSalesAssigned(u) ? u.sales : "未分配") + "</b>" +
        "</label>" +
        '<label class="sales-assign-row">' +
        '<span>分配管理员</span>' +
        '<select class="select" data-sales-select>' + selectRequiredOptions(salesAssignOptions(u), current) + "</select>" +
        "</label>" +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      var select = mask.querySelector("[data-sales-select]");
      var val = select ? select.value : "";
      if (val === "__current__") {
        closeModal(mask);
        return;
      }
      if (!val) {
        u.sales = "-";
        delete u.salesAccount;
      } else {
        var account = D.accounts.find(function (a) {
          return a.account === val;
        });
        if (!account) {
          toast("请选择有效管理员");
          return;
        }
        u.salesAccount = account.account;
        u.sales = account.name || account.account;
      }
      closeModal(mask);
      toast("分配已更新");
      renderKeepUserTableScroll();
    });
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
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table table--standard-head"><thead><tr>' +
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
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table table--standard-head"><thead><tr>' +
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

  function invokeApplyFilters(rows, f) {
    f = f || {};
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
    return rows;
  }

  function invokeFiltered() {
    var tab = state.invokeTab || "balance";
    var f = state.invokeFilter || (state.invokeFilter = {});
    var rows = invokeApplyFilters(invokeRows(tab), f);
    var summaryRows = rows.slice();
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
      summaryRows: summaryRows,
      total: rows.length
    };
  }

  function invokeSummaryItems(data, f) {
    var tab = data.tab;
    var summaryRows = data.summaryRows || data.rows || [];
    if (tab === "balance") {
      var sm = D.invokeSummary.balance;
      var filtered = invokeHasFilter(f);
      var consumed = filtered
        ? summaryRows.reduce(function (sum, v) {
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
    var filteredCount = summaryRows.reduce(function (sum, v) {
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
        '<div class="invoke-tabs">' +
        '<div class="invoke-tab-list">' + tabsHtml + "</div>" +
        '<div class="invoke-tab-summary">' + invokeSummaryHtml(data, f) + "</div>" +
        "</div>" +
        '<div class="invoke-filter-row">' +
        '<div class="invoke-left-controls">' +
        '<div class="search-input search-input--wide">' + icon("search") + '<input class="input" data-invoke-keyword placeholder="请输入用户ID/手机号" value="' + esc(f.keyword || "") + '"></div>' +
        '<div class="filter-item"><label>调用时间</label><span class="date-range">' +
        '<input class="input" data-invoke-filter="start" placeholder="开始日期" value="' + esc(f.start || "") + '"><span class="dash">-</span>' +
        '<input class="input" data-invoke-filter="end" placeholder="结束日期" value="' + esc(f.end || "") + '"></span></div>' +
        "</div>" +
        '<div class="invoke-right-controls">' +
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

  /* ---- 企业认证 ---- */
  var CERT_STATUS_OPTIONS = ["", "待审核", "已认证", "认证未通过"];

  // 再次认证：本次提交与原认证的对比字段
  var CERT_RECOMPARE_FIELDS = [
    { label: "企业名称", key: "company" },
    { label: "统一社会信用代码", key: "code" },
    { label: "法定代表人", key: "legal" },
    { label: "注册资本", key: "capital" },
    { label: "成立日期", key: "foundDate" },
    { label: "企业类型", key: "type" },
    { label: "营业期限", key: "term" },
    { label: "注册地址", key: "addr" },
    { label: "经营范围", key: "scope" },
    { label: "营业执照", key: "license" },
    { label: "部门名称", key: "dept" },
    { label: "联系人姓名", key: "contact" },
    { label: "应用场景", key: "scene" },
    { label: "场景描述", key: "sceneDesc" }
  ];

  function certFiltered() {
    var f = state.certFilter || (state.certFilter = {});
    var kw = (f.keyword || "").trim().toLowerCase();
    var rows = D.certs.filter(function (c) {
      if (f.status && c.status !== f.status) return false;
      if (f.recert === "yes" && !c.isRecert) return false;
      if (f.recert === "no" && c.isRecert) return false;
      if (kw) {
        // 申请编号/企业名称/统一社会信用代码：模糊匹配
        var fuzzy = [c.no, c.company, c.code].join("|").toLowerCase();
        // 用户ID/账号/手机号/联系人：完全匹配
        var exact = [String(c.userId), String(c.account || ""), String(c.contact || "")].map(function (s) {
          return s.toLowerCase();
        });
        if (fuzzy.indexOf(kw) < 0 && exact.indexOf(kw) < 0) return false;
      }
      // 提交时间 / 审核时间 日期区间筛选
      var submitStart = normalizeDateValue(f.submitTimeStart);
      var submitEnd = normalizeDateValue(f.submitTimeEnd);
      var auditStart = normalizeDateValue(f.auditTimeStart);
      var auditEnd = normalizeDateValue(f.auditTimeEnd);
      var sd = (c.submitTime || "").slice(0, 10);
      var ad = (c.auditTime || "").slice(0, 10);
      if (submitStart && (!sd || sd < submitStart)) return false;
      if (submitEnd && (!sd || sd > submitEnd)) return false;
      if (auditStart && (!ad || ad < auditStart)) return false;
      if (auditEnd && (!ad || ad > auditEnd)) return false;
      return true;
    });
    var sort = state.certSort || (state.certSort = { key: "submitTime", dir: 0 });
    // dir: 0=默认（数据原顺序） 1=正序 2=倒序
    if (sort.dir) {
      rows.sort(function (a, b) {
        var va = sort.key === "submitTime" ? a.submitTime : (a.auditTime || "");
        var vb = sort.key === "submitTime" ? b.submitTime : (b.auditTime || "");
        if (va !== vb) {
          if (!va) return 1;
          if (!vb) return -1;
          return sort.dir === 1 ? (va < vb ? -1 : 1) : (va > vb ? -1 : 1);
        }
        return a.no < b.no ? 1 : -1;
      });
    }
    return rows;
  }

  // 企业认证三态排序图标：默认 / 正序 / 倒序
  function certSortInd(key) {
    var s = state.certSort || (state.certSort = { key: "submitTime", dir: 0 });
    if (s.key === key && s.dir === 1) return '<span class="sort-ind up">' + icon("arrowUp") + "</span>";
    if (s.key === key && s.dir === 2) return '<span class="sort-ind down">' + icon("arrowDown") + "</span>";
    return '<span class="sort-ind">' + icon("sort") + "</span>";
  }

  // 企业认证时间列表头：仅保留排序（日期筛选已移至顶部筛选栏）
  function certDateThHtml(key, name) {
    return (
      '<th class="cert-date-th">' +
      '<span class="cert-date-sort" data-cert-sort="' + key + '" title="点击排序">' + esc(name) + certSortInd(key) + "</span>" +
      "</th>"
    );
  }

  // 顶部筛选栏日期区间：提交时间 / 审核时间
  function certDateRangeFilterHtml(key, name) {
    var f = state.certFilter || (state.certFilter = {});
    var startKey = key + "Start";
    var endKey = key + "End";
    var hasValue = !!(f[startKey] || f[endKey]);
    return (
      '<div class="filter-item cert-top-date-item">' +
      "<label>" + esc(name) + "</label>" +
      '<div class="date-range cert-top-date-range">' +
      '<input class="input" data-cert-date="' + startKey + '" placeholder="开始日期" value="' + esc(f[startKey] || "") + '">' +
      '<span class="dash">-</span>' +
      '<input class="input" data-cert-date="' + endKey + '" placeholder="结束日期" value="' + esc(f[endKey] || "") + '">' +
      "</div>" +
      '<button type="button" class="cert-date-clear' + (hasValue ? " show" : "") + '" data-cert-date-clear="' + key + '" title="清除' + esc(name) + '">' + icon("close") + "</button>" +
      "</div>"
    );
  }

  function certStatusTag(status) {
    if (status === "待审核") return '<span class="tag tag--warning">待审核</span>';
    if (status === "已认证") return '<span class="tag tag--success">已认证</span>';
    return '<span class="tag tag--danger">认证未通过</span>';
  }

  function openCertLicensePreview(c) {
    openModal({
      title: "营业执照预览",
      size: "modal--cert-license",
      body:
        '<div class="cert-license-preview">' +
        '<div class="cert-license-box">' + icon("order") + "</div>" +
        '<div class="cert-license-name">' + esc(c.license) + "</div>" +
        '<div class="cert-license-tip">原型演示：此处展示用户上传的营业执照原件</div>' +
        "</div>"
    });
  }

  function openCertDrawer(c, auditMode) {
    var mask = openDrawer({
      title: (auditMode ? "企业认证审核" : "企业认证详情") + "（用户ID：" + c.userId + "）",
      body: '<div class="drawer-content drawer-content--cert" data-cert-content></div>' +
        '<div class="drawer-foot drawer-foot--cert" data-cert-foot></div>'
    });
    var view = { tab: "submit", reason: "" };

    function kv(label, value, wrap) {
      return (
        '<div class="cert-kv' + (wrap ? " cert-kv--wrap" : "") + '"><span class="cert-kv-k">' + label +
        '</span><span class="cert-kv-v">' + (value == null || value === "" ? "-" : value) + "</span></div>"
      );
    }

    function detailHtml() {
      var html =
        '<div class="cert-detail-head"><div>' +
        '<span class="cert-detail-no">申请编号：' + esc(c.no) + "</span>" +
        '<span class="cert-detail-user">用户ID：' + esc(c.userId) + " / " + esc(c.account) + "</span>" +
        "</div>" +
        certStatusTag(c.status) +
        "</div>";

      // 提交次数记录：累计 >= 2 次才记录展示（审核通过与否都保留，作为历史留痕）
      if ((c.submitCount || 0) >= 2) {
        html +=
          '<div class="cert-submit-record">' +
          '<span class="cert-submit-record-icon">' + icon("clock") + "</span>" +
          '<span>该用户累计提交企业认证 <b>' + c.submitCount + "</b> 次（含本次）</span>" +
          "</div>";
      }

      // 仅"待审核"的再次认证才需要对比审核；审核完成后收敛为单页，只展示本次认证信息
      var p = (c.isRecert && c.status === "待审核" && c.prevCert) ? c.prevCert : null;
      if (p) {
        html +=
          '<div class="cert-recert-notice">' +
          '<span class="cert-recert-notice-icon">' + icon("warn") + "</span>" +
          '<div class="cert-recert-notice-body">' +
          '<div class="cert-recert-notice-title">再次认证 · 该用户已有认证记录</div>' +
          '<div class="cert-recert-notice-desc">用户已于 ' + esc(p.auditTime) + " 通过企业认证（认证编号 " + esc(p.certNo) + "），本次为修改认证内容的再次提交，请核对变更内容后审核。</div>" +
          "</div></div>";

        html +=
          '<div class="cert-tabs">' +
          '<button type="button" class="consume-tab' + (view.tab === "submit" ? " active" : "") + '" data-cert-tab="submit">最新认证信息</button>' +
          '<button type="button" class="consume-tab' + (view.tab === "prev" ? " active" : "") + '" data-cert-tab="prev">生效认证信息</button>' +
          "</div>";
      }

      html += '<div class="cert-tab-panel">';

      if (view.tab === "prev" && p) {
        // ===== 状态横幅：该用户当前生效的认证 =====
        html +=
          '<div class="cert-status-banner">' +
          '<span class="cert-status-banner-icon">' + icon("check") + "</span>" +
          '<div class="cert-status-banner-body">' +
          '<div class="cert-status-banner-title">该用户当前生效的认证<span class="tag tag--success">已认证</span></div>' +
          '<div class="cert-status-banner-desc">认证编号 ' + esc(p.certNo) + " · 认证时间 " + esc(p.auditTime) + " · 审核人 " + esc(p.auditAdmin) + "</div>" +
          "</div></div>";

        // ===== 页签：生效认证信息（尽量完善） =====
        html += '<div class="cert-section"><div class="cert-section-title">认证结果</div><div class="cert-kv-list">';
        html +=
          kv("原申请编号", esc(p.no)) +
          kv("认证编号", esc(p.certNo)) +
          kv("认证结果", '<span class="tag tag--success">已认证</span>') +
          kv("认证时间", esc(p.auditTime)) +
          kv("审核人", esc(p.auditAdmin)) +
          kv("原提交时间", esc(p.submitTime));
        html += "</div></div>";

        html += '<div class="cert-section"><div class="cert-section-title">企业信息</div><div class="cert-kv-list">';
        html +=
          kv("企业名称", esc(p.company)) +
          kv("统一社会信用代码", esc(p.code)) +
          kv("法定代表人", esc(p.legal)) +
          kv("注册资本", esc(p.capital)) +
          kv("成立日期", esc(p.foundDate)) +
          kv("类型", esc(p.type)) +
          kv("营业期限", esc(p.term)) +
          kv("注册地址", esc(p.addr), true) +
          kv("经营范围", esc(p.scope), true);
        html += "</div></div>";

        html += '<div class="cert-section"><div class="cert-section-title">联系人信息</div><div class="cert-kv-list">';
        html +=
          kv("部门名称", esc(p.dept)) +
          kv("联系人姓名", esc(p.contact)) +
          kv("应用场景", esc(p.scene)) +
          kv("场景描述", esc(p.sceneDesc), true);
        html += "</div></div>";

        html += '<div class="cert-section"><div class="cert-section-title">提交材料</div><div class="cert-kv-list">';
        html +=
          '<div class="cert-kv"><span class="cert-kv-k">营业执照</span><span class="cert-kv-v"><span class="cert-attach">' +
          '<span class="cert-attach-icon">' + icon("order") + '</span>' +
          '<span class="cert-attach-name">' + esc(p.license) + '</span>' +
          '<span class="link" data-cert-license="prev">预览</span>' +
          "</span></span></div>";
        html += kv("原提交时间", esc(p.submitTime));
        html += "</div></div>";
      } else {
        // ===== 页签：最新认证信息（或非再次认证单页） =====
        if (p) {
          var diffs = CERT_RECOMPARE_FIELDS.filter(function (f) {
            return String(p[f.key] == null ? "" : p[f.key]) !== String(c[f.key] == null ? "" : c[f.key]);
          });
          if (diffs.length) {
            html +=
              '<div class="cert-section cert-section--diff">' +
              '<div class="cert-diff-wrap"><table class="cert-diff-table"><thead><tr><th>变更字段</th><th>原认证内容</th><th>本次提交内容</th></tr></thead><tbody>';
            diffs.forEach(function (df) {
              html +=
                "<tr><td>" + esc(df.label) + "</td>" +
                "<td>" + esc(p[df.key] == null ? "" : p[df.key]) + "</td>" +
                "<td>" + esc(c[df.key] == null ? "" : c[df.key]) + "</td></tr>";
            });
            html += "</tbody></table></div></div>";
          }
        }

        html += '<div class="cert-section"><div class="cert-section-title">企业信息</div><div class="cert-kv-list">';
        html +=
          kv("企业名称", esc(c.company)) +
          kv("统一社会信用代码", esc(c.code)) +
          kv("法定代表人", esc(c.legal)) +
          kv("注册资本", esc(c.capital)) +
          kv("成立日期", esc(c.foundDate)) +
          kv("类型", esc(c.type)) +
          kv("营业期限", esc(c.term)) +
          kv("注册地址", esc(c.addr), true) +
          kv("经营范围", esc(c.scope), true);
        html += "</div></div>";

        html += '<div class="cert-section"><div class="cert-section-title">联系人信息</div><div class="cert-kv-list">';
        html +=
          kv("部门名称", esc(c.dept)) +
          kv("联系人姓名", esc(c.contact)) +
          kv("应用场景", esc(c.scene)) +
          kv("场景描述", esc(c.sceneDesc), true);
        html += "</div></div>";

        html += '<div class="cert-section"><div class="cert-section-title">提交材料</div><div class="cert-kv-list">';
        html +=
          '<div class="cert-kv"><span class="cert-kv-k">营业执照</span><span class="cert-kv-v"><span class="cert-attach">' +
          '<span class="cert-attach-icon">' + icon("order") + '</span>' +
          '<span class="cert-attach-name">' + esc(c.license) + '</span>' +
          '<span class="link" data-cert-license>预览</span>' +
          "</span></span></div>";
        html += kv("提交时间", esc(c.submitTime));
        html += "</div></div>";

        if (c.status !== "待审核") {
          html += '<div class="cert-section"><div class="cert-section-title">审核信息</div><div class="cert-kv-list">';
          html += kv("审核结果", c.status === "已认证" ? '<span class="tag tag--success">已认证</span>' : '<span class="tag tag--danger">认证未通过</span>');
          html += kv("审核人", esc(c.auditAdmin)) + kv("审核时间", esc(c.auditTime));
          if (c.status === "已认证") {
            html += kv("认证编号", esc(c.certNo));
          } else {
            html += kv("驳回原因", esc(c.reason), true);
          }
          html += "</div></div>";
        }
      }

      html += "</div>";
      return html;
    }

    // 抽屉固定底栏：驳回原因 + 操作按钮（不随内容滚动）
    function footHtml() {
      if (auditMode && c.status === "待审核") {
        return (
          '<div class="cert-audit-box">' +
          '<label class="cert-audit-label">驳回原因<span class="cert-audit-tip">驳回时必填，将同步展示给用户</span></label>' +
          '<textarea class="input" rows="2" data-cert-reason placeholder="请输入驳回原因">' + esc(view.reason || "") + "</textarea>" +
          "</div>" +
          '<div class="cert-audit-actions">' +
          '<button class="btn btn--ghost" data-cert-close>关闭</button>' +
          '<button class="btn btn--danger" data-cert-reject>驳回</button>' +
          '<button class="btn btn--primary" data-cert-approve>通过</button>' +
          "</div>"
        );
      }
      return '<div class="cert-audit-actions"><button class="btn btn--ghost" data-cert-close>关闭</button></div>';
    }

    function renderContent() {
      // 切换页签/重绘前保存已填写的驳回原因
      var oldReason = mask.querySelector("[data-cert-reason]");
      if (oldReason) view.reason = oldReason.value;

      mask.querySelector("[data-cert-content]").innerHTML = detailHtml();
      mask.querySelector("[data-cert-foot]").innerHTML = footHtml();

      mask.querySelector("[data-cert-close]").addEventListener("click", function () {
        closeModal(mask);
      });
      // 页签切换
      mask.querySelectorAll("[data-cert-tab]").forEach(function (tab) {
        tab.addEventListener("click", function () {
          view.tab = tab.getAttribute("data-cert-tab");
          renderContent();
        });
      });
      var lic = mask.querySelector("[data-cert-license]");
      if (lic) {
        lic.addEventListener("click", function () {
          openCertLicensePreview(lic.getAttribute("data-cert-license") === "prev" && c.prevCert ? c.prevCert : c);
        });
      }
      var approve = mask.querySelector("[data-cert-approve]");
      if (approve) {
        approve.addEventListener("click", function () {
          c.status = "已认证";
          var d = nowStr();
          c.certNo = "WD-CERT-" + d.slice(0, 10).replace(/-/g, "") + "-" + (1000 + Math.floor(Math.random() * 9000));
          c.auditTime = d;
          c.auditAdmin = state.user.name;
          c.reason = null;
          toast("企业认证已通过");
          renderContent();
          render();
        });
      }
      var reject = mask.querySelector("[data-cert-reject]");
      if (reject) {
        reject.addEventListener("click", function () {
          var reason = mask.querySelector("[data-cert-reason]");
          var val = (reason && reason.value || "").trim();
          if (!val) {
            toast("请输入驳回原因");
            if (reason) reason.focus();
            return;
          }
          c.status = "认证未通过";
          c.reason = val;
          c.auditTime = nowStr();
          c.auditAdmin = state.user.name;
          c.certNo = null;
          toast("企业认证已驳回");
          renderContent();
          render();
        });
      }
    }

    renderContent();
  }

  ROUTES["user/cert"] = {
    render: function () {
      var route = "user/cert";
      var rows = certFiltered();
      var f = state.certFilter || (state.certFilter = {});
      var pageSize = fitRows(300);
      var cur = state.page[route] || 1;
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var pending = D.certs.filter(function (c) {
        return c.status === "待审核";
      }).length;
      var html =
        pageHead("企业认证", "", "", "待审核 " + pending + " 条") +
        filterBar(
          [
            '<div class="search-input search-input--wide" title="可输入申请编号/用户ID/账号/手机号/企业名称/统一社会信用代码/联系人进行关键词查询；其中用户ID/账号/手机号/联系人需完全匹配才算命中。">' + icon("search") +
            '<input class="input" data-cert-keyword placeholder="请输入申请编号/企业名称等" value="' + esc(f.keyword || "") + '"></div>',
            '<div class="filter-item"><label>认证类型</label><select class="select" data-cert-recert>' +
            selectOptions([{ value: "yes", label: "再次认证" }, { value: "no", label: "首次认证" }], f.recert || "", "全部") +
            "</select></div>",
            certDateRangeFilterHtml("submitTime", "提交时间"),
            certDateRangeFilterHtml("auditTime", "审核时间")
          ],
          ""
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table cert-table"><thead><tr>' +
        "<th>申请编号</th><th>用户ID</th><th>账号/手机号</th><th>企业名称</th><th>统一社会信用代码</th><th>联系人</th>" +
        certDateThHtml("submitTime", "提交时间") +
        certDateThHtml("auditTime", "审核时间") +
        "<th>" + thFilterHtml("status", "审核状态", CERT_STATUS_OPTIONS.slice(1), f.status || "") + "</th><th>操作</th>" +
        "</tr></thead><tbody>";
      if (!slice.length) {
        html += '<tr><td colspan="10"><div class="table-empty">暂无符合筛选条件的认证申请</div></td></tr>';
      }
      slice.forEach(function (c) {
        var op =
          '<div class="ops ops--icon">' +
          (c.status === "待审核"
            ? '<span class="link link--icon" data-cert-audit="' + esc(c.no) + '" title="审核" aria-label="审核">' + icon("edit") + "</span>"
            : '<span class="link link--icon" data-cert-view="' + esc(c.no) + '" title="查看详情" aria-label="查看详情">' + icon("eye") + "</span>") +
          "</div>";
        html +=
          "<tr><td>" + esc(c.no) + (c.isRecert && c.status === "待审核" ? ' <span class="tag tag--recert">再次认证</span>' : "") + "</td>" +
          "<td>" + esc(c.userId) + "</td>" +
          "<td>" + esc(c.account) + "</td>" +
          "<td>" + esc(c.company) + "</td>" +
          "<td>" + esc(c.code) + "</td>" +
          "<td>" + esc(c.contact) + "</td>" +
          "<td>" + esc(c.submitTime) + "</td>" +
          "<td>" + esc(c.auditTime || "-") + "</td>" +
          "<td>" + certStatusTag(c.status) + "</td>" +
          "<td>" + op + "</td></tr>";
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-cert">' + pagination(route, rows.length, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      var f = state.certFilter || (state.certFilter = {});
      var keyword = app.querySelector("[data-cert-keyword]");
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
      var recertSel = app.querySelector("[data-cert-recert]");
      if (recertSel) {
        recertSel.addEventListener("change", function () {
          f.recert = recertSel.value;
          state.page[route] = 1;
          render();
        });
      }
      app.querySelectorAll("[data-thf]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          if (e.target && e.target.closest && e.target.closest(".thf-menu")) return;
          var key = el.getAttribute("data-thf");
          var menu = app.querySelector('[data-thf-menu="' + key + '"]');
          if (!menu) return;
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
      app.querySelectorAll("[data-cert-sort]").forEach(function (sortHead) {
        sortHead.addEventListener("click", function () {
          var key = sortHead.getAttribute("data-cert-sort");
          var sort = state.certSort || (state.certSort = { key: "submitTime", dir: 0 });
          if (sort.key === key) {
            // 同一列：默认 → 正序 → 倒序 → 默认
            sort.dir = sort.dir === 0 ? 1 : sort.dir === 1 ? 2 : 0;
          } else {
            // 切换列：新列从正序开始
            sort.key = key;
            sort.dir = 1;
          }
          state.page[route] = 1;
          render();
        });
      });
      // 顶部筛选栏日期区间筛选
      app.querySelectorAll("[data-cert-date]").forEach(function (el) {
        el.addEventListener("change", function () {
          f[el.getAttribute("data-cert-date")] = normalizeDateValue(el.value);
          el.value = f[el.getAttribute("data-cert-date")];
          state.page[route] = 1;
          // 延后重绘，避免与原生日期选择器的事件派发冲突
          setTimeout(render, 0);
        });
      });
      app.querySelectorAll("[data-cert-date-clear]").forEach(function (el) {
        el.addEventListener("click", function () {
          var key = el.getAttribute("data-cert-date-clear");
          f[key + "Start"] = "";
          f[key + "End"] = "";
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-cert-audit]").forEach(function (el) {
        el.addEventListener("click", function () {
          var c = D.certs.find(function (x) {
            return x.no === el.getAttribute("data-cert-audit");
          });
          if (c) openCertDrawer(c, true);
        });
      });
      app.querySelectorAll("[data-cert-view]").forEach(function (el) {
        el.addEventListener("click", function () {
          var c = D.certs.find(function (x) {
            return x.no === el.getAttribute("data-cert-view");
          });
          if (c) openCertDrawer(c, false);
        });
      });
      bindPagination(app.querySelector("#page-cert"), route, certFiltered().length, fitRows(300));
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

  function apiVisibilityLabel(a) {
    var value = a && a.visibility;
    if (value === "非公开" || value === "private" || value === false || (a && a.isPublic === false)) return "非公开";
    return "公开";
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
    if (!isDraft && f.visibility) {
      rows = rows.filter(function (a) {
        return apiVisibilityLabel(a) === f.visibility;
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
    var statusHtml =
      a.status === "定时"
        ? '<span class="api-scheduled-status">' +
          tag(a.status) +
          '<span class="api-schedule-help" data-tip="定时上线时间：' + esc(a.scheduleAt || "未设置") + '" title="查看定时上线时间">' +
          icon("help") +
          "</span></span>"
        : tag(a.status);
    return '<span class="api-status-badges">' + statusHtml + tag(apiVisibilityLabel(a)) + "</span>";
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
      '<td class="api-status-cell"><span class="api-status-wrap">' + (isDraft ? tag(a.status) : apiStatusHtml(a)) + "</span></td>";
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
            '<div class="filter-item"><label>接口分类</label><select class="select" data-api-f="category">' + selectOptions(D.apiCategories, f.category || "") + "</select></div>",
            isDraft ? "" : '<div class="filter-item api-status-filter-item"><label>状态</label><div class="api-status-filters"><select class="select" data-api-f="status">' + selectOptions(["上线", "定时", "下线"], f.status || "") + '</select><select class="select" data-api-f="visibility">' + selectOptions(["公开", "非公开"], f.visibility || "") + "</select></div></div>",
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
    state.apiCreateVisibility = a ? apiVisibilityLabel(a) : "公开";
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
    var visibilityEl = app.querySelector("[data-api-visibility]:checked");
    var visibility = (visibilityEl && visibilityEl.value) || state.apiCreateVisibility || apiVisibilityLabel(base);
    return {
      id: base.id || null,
      sourceApiId: sourceApiId || null,
      name: (draft.name || "").trim() || base.name || "未命名接口",
      category: (categoryEl && categoryEl.value) || state.apiCreateCategory || base.category || D.apiCategories[0],
      icon: draft.icon || base.icon || "",
      price: (draft.price || "").trim() || base.price || "0.00",
      desc: (draft.desc || "").trim() || base.desc || "",
      visibility: visibility,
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
    target.visibility = payload.visibility || apiVisibilityLabel(payload);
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
    var visibility = state.apiCreateVisibility || (a ? apiVisibilityLabel(a) : "公开");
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
      '<div class="form-item--full api-visibility-field"><label><span class="req">*</span>是否公开</label><div class="radio-group api-visibility-radios">' +
      '<label class="radio"><input type="radio" name="api-visibility" data-api-visibility value="公开" ' + (visibility === "公开" ? "checked" : "") + ">公开</label>" +
      '<label class="radio"><input type="radio" name="api-visibility" data-api-visibility value="非公开" ' + (visibility === "非公开" ? "checked" : "") + ">非公开</label>" +
      "</div></div>" +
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
      app.querySelectorAll("[data-api-visibility]").forEach(function (el) {
        el.addEventListener("change", function () {
          state.apiCreateVisibility = el.value;
        });
      });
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

  function pushTypeTag(type, tip) {
    var map = {
      即时推送: "tag--primary",
      定时推送: "tag--warning"
    };
    var tagHtml = '<span class="tag ' + (map[type] || "tag--info") + '">' + esc(type) + "</span>";
    if (type !== "定时推送") return tagHtml;
    return (
      '<span class="push-type-cell api-scheduled-status">' +
      tagHtml +
      '<span class="api-schedule-help" data-tip="定时设定时间：' + esc(tip || "-") + '" title="查看定时时间">' + icon("help") + "</span>" +
      "</span>"
    );
  }

  function pushTypePlainTag(type) {
    var map = {
      即时推送: "tag--primary",
      定时推送: "tag--warning"
    };
    return '<span class="tag ' + (map[type] || "tag--info") + '">' + esc(type || "-") + "</span>";
  }

  function pushFindMessageById(id) {
    return (
      D.messages.find(function (m) {
        return String(m.id) === String(id);
      }) || null
    );
  }

  function pushFindUserById(id) {
    return (
      D.users.find(function (u) {
        return String(u.id) === String(id);
      }) || null
    );
  }

  function pushUsersByIds(ids) {
    return (Array.isArray(ids) ? ids : [])
      .map(function (id) {
        return pushFindUserById(id);
      })
      .filter(Boolean);
  }

  function pushCountText(v) {
    if (v === "/" || v === "-" || v == null || v === "") return "-";
    return String(v);
  }

  function pushShuffleIds(ids) {
    var pool = ids.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool;
  }

  function pushBuildMessageDeliveryState(targetUserIds, status, method) {
    var ids = Array.isArray(targetUserIds) ? targetUserIds.slice() : [];
    var targetCount = ids.length;
    if (status !== "已发送") {
      return {
        sendCount: 0,
        readCount: "-",
        unreadCount: "-",
        readUserIds: [],
        unreadUserIds: []
      };
    }
    if (String(method || "") === "邮箱") {
      return {
        sendCount: targetCount,
        readCount: "-",
        unreadCount: "-",
        readUserIds: [],
        unreadUserIds: []
      };
    }
    ids = pushShuffleIds(ids);
    var readCount = targetCount ? Math.floor(Math.random() * (targetCount + 1)) : 0;
    var readUserIds = ids.slice(0, readCount);
    var unreadUserIds = ids.slice(readCount);
    return {
      sendCount: targetCount,
      readCount: readUserIds.length,
      unreadCount: unreadUserIds.length,
      readUserIds: readUserIds,
      unreadUserIds: unreadUserIds
    };
  }

  function pushResolveMessageRecipients(m) {
    var method = String(m.method || "");
    var trackable = m.status === "已发送" && method !== "邮箱";
    var readUserIds = Array.isArray(m.readUserIds) ? m.readUserIds.slice() : [];
    var unreadUserIds = Array.isArray(m.unreadUserIds) ? m.unreadUserIds.slice() : [];
    if (!readUserIds.length && !unreadUserIds.length && trackable) {
      var delivery = pushBuildMessageDeliveryState(m.targetUserIds, m.status, m.method);
      readUserIds = delivery.readUserIds;
      unreadUserIds = delivery.unreadUserIds;
    }
    return {
      trackable: trackable,
      readUserIds: readUserIds,
      unreadUserIds: unreadUserIds
    };
  }

  function pushReceiptStatusTag(status) {
    return tag(status);
  }

  function pushMessageReceiptRows(readUsers, unreadUsers) {
    var rows = [];
    readUsers.forEach(function (u) {
      rows.push({ user: u, receiptStatus: "已读" });
    });
    unreadUsers.forEach(function (u) {
      rows.push({ user: u, receiptStatus: "未读" });
    });
    return rows;
  }

  function pushMessageReceiptFilteredRows(rows, view) {
    return rows.filter(function (row) {
      if (view.userType && row.user.type !== view.userType) return false;
      if (view.receiptStatus && row.receiptStatus !== view.receiptStatus) return false;
      return true;
    });
  }

  function pushMessageDetailPagerHtml(page, total, pageSize) {
    var pages = Math.max(1, Math.ceil(total / pageSize));
    var html =
      '<div class="pagination message-detail-pagination">' +
      '<span class="total">共 ' + total + " 条</span>" +
      '<button class="page-btn" data-message-detail-page="' + (page - 1) + '"' + (page <= 1 ? " disabled" : "") + ">上一页</button>";
    var start = Math.max(1, page - 2);
    var end = Math.min(pages, start + 4);
    start = Math.max(1, end - 4);
    for (var i = start; i <= end; i++) {
      html += '<button class="page-btn' + (i === page ? " current" : "") + '" data-message-detail-page="' + i + '">' + i + "</button>";
    }
    html +=
      '<button class="page-btn" data-message-detail-page="' + (page + 1) + '"' + (page >= pages ? " disabled" : "") + ">下一页</button>" +
      '<span class="jump">跳至 <input class="input" type="number" min="1" max="' + pages + '" value="' + page + '" data-message-detail-jump> 页</span>' +
      '<span>每页 ' + pageSize + " 条</span>" +
      "</div>";
    return html;
  }

  function pushMessageDetailFilterTh(key, name, options, selected) {
    var opts = options
      .map(function (o) {
        return '<div class="thf-opt' + (selected === o ? " active" : "") + '" data-message-detail-thf-opt="' + esc(o) + '">' + esc(o) + "</div>";
      })
      .join("");
    return (
      "<th>" +
      '<div class="invoke-th-head message-detail-th-filter">' +
      '<div class="thf order-th-filter' + (selected ? " active" : "") + '" data-message-detail-thf="' + esc(key) + '" title="筛选">' +
      '<span class="thf-name order-th-name">' + esc(name) + "</span>" +
      '<span class="thf-icon">' + icon("filter") + "</span>" +
      '<div class="thf-menu order-thf-menu message-detail-thf-menu" data-message-detail-thf-menu="' + esc(key) + '">' +
      '<div class="thf-opt' + (!selected ? " active" : "") + '" data-message-detail-thf-opt="">全部</div>' +
      opts +
      "</div></div></div></th>"
    );
  }

  function pushReceiptTableRows(rows, emptyText) {
    if (!rows.length) {
      return '<tr><td colspan="6"><div class="table-empty">' + esc(emptyText || "暂无数据") + "</div></td></tr>";
    }
    return rows
      .map(function (row) {
        var u = row.user;
        return (
          "<tr>" +
          "<td>" + esc(u.id) + "</td>" +
          "<td>" + esc(u.account) + "</td>" +
          "<td>" + esc(u.name || "-") + "</td>" +
          "<td>" + pushScopeUserTypeTag(u.type) + "</td>" +
          "<td>" + esc(u.customer || u.name || "-") + "</td>" +
          "<td>" + pushReceiptStatusTag(row.receiptStatus) + "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function pushMessageReceiptCard(rows, view, trackable) {
    var pageSize = 10;
    var filteredRows = pushMessageReceiptFilteredRows(rows, view);
    var pages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
    view.page = Math.min(Math.max(1, view.page || 1), pages);
    var slice = filteredRows.slice((view.page - 1) * pageSize, view.page * pageSize);
    var hasFilter = !!(view.userType || view.receiptStatus);
    var countText = trackable
      ? hasFilter
        ? filteredRows.length + " / " + rows.length + " 人"
        : rows.length + " 人"
      : "暂无明细";
    var emptyText = trackable ? "暂无符合条件的用户" : "当前发送方式暂无查收明细";
    return (
      '<section class="user-detail-card message-detail-receipt-card">' +
      '<div class="user-detail-card-head">' +
      '<div class="user-detail-title">用户查收明细</div>' +
      '<div class="user-detail-actions"><span class="message-detail-count">' + esc(countText) + "</span></div>" +
      "</div>" +
      '<div class="message-detail-table-wrap message-detail-receipt-wrap">' +
      '<table class="table table--standard-head message-detail-table"><thead><tr>' +
      "<th>用户ID</th><th>账号/手机号</th><th>姓名</th>" +
      pushMessageDetailFilterTh("userType", "用户类型", ["普通用户", "试用用户", "付费用户", "内部用户"], view.userType || "") +
      "<th>客户名称</th>" +
      pushMessageDetailFilterTh("receiptStatus", "查收状态", ["已读", "未读"], view.receiptStatus || "") +
      "</tr></thead><tbody>" +
      pushReceiptTableRows(slice, emptyText) +
      "</tbody></table></div>" +
      pushMessageDetailPagerHtml(view.page, filteredRows.length, pageSize) +
      "</section>"
    );
  }

  function pushMessageDetailHtml(m, view) {
    view = view || {};
    var recipientState = pushResolveMessageRecipients(m);
    var readUsers = pushUsersByIds(recipientState.readUserIds);
    var unreadUsers = pushUsersByIds(recipientState.unreadUserIds);
    var trackable = recipientState.trackable;
    var summaryItems = [
      { k: "消息分类", v: esc(m.category || "-") },
      { k: "推送类型", v: pushTypePlainTag(m.pushType) },
      { k: "发送方式", v: esc(m.method || "-") },
      { k: "消息状态", v: tag(m.status) },
      { k: "操作人", v: esc(m.operator || "-") },
      { k: "发送数量", v: esc(pushCountText(m.sendCount)) },
      { k: "已读", v: esc(pushCountText(m.readCount)) },
      { k: "未读", v: esc(pushCountText(m.unreadCount)) },
      { k: "最近修改时间", v: esc(m.updateTime || "-") },
      { k: "发送时间", v: esc(m.sendTime || "-") }
    ];
    if (m.pushType === "定时推送") {
      summaryItems.splice(2, 0, { k: "定时设定时间", v: esc(m.scheduleAt || m.sendTime || "-") });
    }
    var summaryHtml = summaryItems
      .map(function (item) {
        return '<div class="desc-item"><div class="k">' + esc(item.k) + '</div><div class="v">' + item.v + "</div></div>";
      })
      .join("");
    var bodyHtml =
      '<div class="message-detail-layout">' +
      '<section class="user-detail-card">' +
      '<div class="user-detail-card-head"><div class="user-detail-title">消息基本信息</div></div>' +
      '<div class="desc-grid message-detail-desc-grid">' + summaryHtml + "</div>" +
      "</section>" +
      '<section class="user-detail-card">' +
      '<div class="user-detail-card-head"><div class="user-detail-title">消息内容</div></div>' +
      '<div class="message-detail-content">' +
      '<div class="message-preview">' +
      '<div class="message-preview-title">' + esc(m.title || "-") + "</div>" +
      '<div class="message-preview-content message-preview-rich">' + (m.contentHtml || esc(m.content || "-")) + "</div>" +
      "</div>" +
      "</div>" +
      "</section>" +
      pushMessageReceiptCard(pushMessageReceiptRows(readUsers, unreadUsers), view, trackable) +
      "</div>";
    return bodyHtml;
  }

  function openMessageDetail(m) {
    if (!m) return;
    var view = {
      userType: "",
      receiptStatus: "",
      page: 1
    };
    var mask = openModal({
      title: "消息详情 · " + m.title,
      size: "modal--message-detail",
      bodyClass: "message-detail-body",
      body: ""
    });
    var renderDetail = function () {
      var body = mask.querySelector(".modal-body");
      if (!body) return;
      body.innerHTML = pushMessageDetailHtml(m, view);
      body.querySelectorAll("[data-message-detail-thf]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          if (e.target && e.target.closest && e.target.closest(".thf-menu")) return;
          var key = el.getAttribute("data-message-detail-thf");
          var menu = body.querySelector('[data-message-detail-thf-menu="' + key + '"]');
          if (!menu) return;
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
      body.querySelectorAll("[data-message-detail-thf-opt]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var menu = el.closest(".thf-menu");
          var key = menu ? menu.getAttribute("data-message-detail-thf-menu") : "";
          view[key] = el.getAttribute("data-message-detail-thf-opt") || "";
          view.page = 1;
          renderDetail();
        });
      });
      body.querySelectorAll("[data-message-detail-page]").forEach(function (el) {
        el.addEventListener("click", function () {
          if (el.disabled) return;
          view.page = parseInt(el.getAttribute("data-message-detail-page"), 10) || 1;
          renderDetail();
        });
      });
      body.querySelectorAll("[data-message-detail-jump]").forEach(function (el) {
        el.addEventListener("change", function () {
          view.page = parseInt(el.value, 10) || 1;
          renderDetail();
        });
      });
    };
    renderDetail();
  }

  function pushEditScheduleText() {
    var m = state.editMessage;
    if (!m || m.pushType !== "定时推送") return "";
    return m.scheduleAt || m.sendTime || "";
  }

  function pushEditScheduleInputValue() {
    return apiToDateTimeLocalValue(pushEditScheduleText() || apiNowText());
  }

  function pushInitCreateScopeFromMessage(message) {
    if (!message) {
      state.messageCreateScope = null;
      return;
    }
    var selected = {};
    var ids = Array.isArray(message.targetUserIds) ? message.targetUserIds.slice() : [];
    if (!ids.length) {
      pushScopeUsers().forEach(function (u) {
        ids.push(u.id);
      });
    }
    ids.forEach(function (id) {
      selected[String(id)] = true;
    });
    state.messageCreateScope = {
      type: "",
      types: [],
      api: message.targetApiName ? "name:" + message.targetApiName : (message.targetApi || ""),
      keyword: "",
      selected: selected,
      view: "select"
    };
  }

  function pushMethodSelectedValues(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (!value) return [];
    return String(value)
      .split(/[，,]/)
      .map(function (s) {
        return s.trim();
      })
      .filter(Boolean);
  }

  function pushMethodMatches(rowMethod, selected) {
    if (!selected.length) return true;
    var values = String(rowMethod || "")
      .split(/[，,]/)
      .map(function (s) {
        return s.trim();
      })
      .filter(Boolean);
    if (!values.length) values = [String(rowMethod || "").trim()];
    return values.some(function (v) {
      return selected.indexOf(v) >= 0;
    });
  }

  function pushScopeUserTypeTag(type) {
    var map = {
      普通用户: "tag--info",
      试用用户: "tag--warning",
      付费用户: "tag--primary",
      内部用户: "tag--success"
    };
    return '<span class="tag ' + (map[type] || "tag--info") + '">' + esc(type) + "</span>";
  }

  function fitPushRows() {
    var c = app.querySelector(".content");
    var avail = Math.max(160, c.clientHeight - 190);
    return Math.max(6, Math.min(30, Math.floor(avail / 52)));
  }

  function pushMessageCategories() {
    if (!state.messageCategories) {
      var seen = {};
      state.messageCategories = ["系统通知", "接口变更", "版本更新"];
      D.messages.forEach(function (m) {
        var name = String(m.category || "").trim();
        if (name && !seen[name] && state.messageCategories.indexOf(name) < 0) {
          state.messageCategories.push(name);
        }
        seen[name] = true;
      });
    }
    return state.messageCategories;
  }

  function pushSortState() {
    return state.pushSort || (state.pushSort = {});
  }

  function pushNumberValue(v) {
    if (v === "/" || v == null || v === "") return -1;
    var n = parseFloat(String(v).replace(/,/g, ""));
    return isNaN(n) ? -1 : n;
  }

  function pushSortValue(m, key) {
    if (key === "sendCount") return pushNumberValue(m.sendCount);
    if (key === "readCount") return pushNumberValue(m.readCount);
    if (key === "unreadCount") return pushNumberValue(m.unreadCount);
    if (key === "updateTime") return m.updateTime || "";
    if (key === "sendTime") return m.sendTime || "";
    return "";
  }

  function pushDateInRange(value, start, end) {
    var d = String(value || "").slice(0, 10);
    var s = normalizeDateValue(start);
    var e = normalizeDateValue(end);
    if (s && d < s) return false;
    if (e && d > e) return false;
    return true;
  }

  function pushListData() {
    var route = "message/push";
    var f = state.filter[route] || (state.filter[route] = {});
    var rows = D.messages.slice();
    if (f.keyword) {
      var kw = f.keyword.toLowerCase();
      rows = rows.filter(function (m) {
        return (
          String(m.title || "").toLowerCase().indexOf(kw) >= 0 ||
          String(m.content || "").toLowerCase().indexOf(kw) >= 0 ||
          String(m.operator || "").toLowerCase().indexOf(kw) >= 0
        );
      });
    }
    if (f.category) {
      rows = rows.filter(function (m) {
        return m.category === f.category;
      });
    }
    var methodSelected = pushMethodSelectedValues(f.method);
    if (methodSelected.length) {
      rows = rows.filter(function (m) {
        return pushMethodMatches(m.method, methodSelected);
      });
    }
    if (f.pushType) {
      rows = rows.filter(function (m) {
        return m.pushType === f.pushType;
      });
    }
    if (f.status) {
      rows = rows.filter(function (m) {
        return m.status === f.status;
      });
    }
    if (f.updateStart || f.updateEnd) {
      rows = rows.filter(function (m) {
        return pushDateInRange(m.updateTime, f.updateStart, f.updateEnd);
      });
    }
    if (f.sendStart || f.sendEnd) {
      rows = rows.filter(function (m) {
        return pushDateInRange(m.sendTime, f.sendStart, f.sendEnd);
      });
    }
    var sort = pushSortState();
    if (sort.key && sort.dir) {
      var dir = sort.dir === 1 ? 1 : -1;
      rows.sort(function (a, b) {
        var av = pushSortValue(a, sort.key);
        var bv = pushSortValue(b, sort.key);
        if (typeof av === "number" && typeof bv === "number") {
          if (av === bv) return 0;
          return av < bv ? -dir : dir;
        }
        return String(av).localeCompare(String(bv), "zh-CN") * dir;
      });
    }
    return { rows: rows, total: rows.length, f: f };
  }

  function pushSortTh(key, name) {
    return (
      "<th>" +
      '<span class="order-th-sort" data-push-sort="' + key + '" title="点击排序">' +
      '<span class="order-th-name">' + esc(name) + "</span>" +
      sortIndFrom(pushSortState(), key) +
      "</span></th>"
    );
  }

  function pushFilterTh(key, name, options, selected, cfg) {
    cfg = cfg || {};
    var selectedValues = cfg.multiple ? pushMethodSelectedValues(selected) : [];
    var active = cfg.multiple ? selectedValues.length > 0 : !!selected;
    var opts = options
      .map(function (o) {
        var isActive = cfg.multiple ? selectedValues.indexOf(o) >= 0 : selected === o;
        if (cfg.multiple) {
          return (
            '<div class="thf-opt thf-opt--check' + (isActive ? " active" : "") + '" data-push-thf-opt="' + esc(o) + '">' +
            '<label><input type="checkbox" ' + (isActive ? "checked" : "") + '><span>' + esc(o) + "</span></label>" +
            "</div>"
          );
        }
        return '<div class="thf-opt' + (isActive ? " active" : "") + '" data-push-thf-opt="' + esc(o) + '">' + esc(o) + "</div>";
      })
      .join("");
    return (
      "<th>" +
      '<div class="invoke-th-head">' +
      '<div class="thf order-th-filter' + (active ? " active" : "") + '" data-push-thf="' + key + '" title="筛选">' +
      '<span class="thf-name order-th-name">' + esc(name) + "</span>" +
      '<span class="thf-icon">' + icon("filter") + "</span>" +
      '<div class="thf-menu order-thf-menu" data-push-thf-menu="' + key + '">' +
      '<div class="thf-opt' + (!active ? " active" : "") + '" data-push-thf-opt="">全部</div>' +
      opts +
      "</div></div></div></th>"
    );
  }

  function smsFindMessageById(id) {
    return (
      D.sms.find(function (m) {
        return String(m.id) === String(id);
      }) || null
    );
  }

  function smsSortState() {
    return state.smsSort || (state.smsSort = {});
  }

  function smsSortValue(m, key) {
    if (key === "sendCount") return pushNumberValue(m.sendCount);
    if (key === "updateTime") return m.updateTime || "";
    if (key === "sendTime") return m.sendTime || "";
    return "";
  }

  function smsSortTh(key, name) {
    return (
      "<th>" +
      '<span class="order-th-sort" data-sms-sort="' + key + '" title="点击排序">' +
      '<span class="order-th-name">' + esc(name) + "</span>" +
      sortIndFrom(smsSortState(), key) +
      "</span></th>"
    );
  }

  function smsFilterTh(key, name, options, selected) {
    var opts = options
      .map(function (o) {
        return '<div class="thf-opt' + (selected === o ? " active" : "") + '" data-sms-thf-opt="' + esc(o) + '">' + esc(o) + "</div>";
      })
      .join("");
    return (
      "<th>" +
      '<div class="order-th-head">' +
      '<span class="thf order-th-filter' + (selected ? " active" : "") + '" data-sms-thf="' + esc(key) + '" title="筛选">' +
      '<span class="thf-name order-th-name">' + esc(name) + "</span>" +
      '<span class="thf-icon">' + icon("filter") + "</span>" +
      '<div class="thf-menu order-thf-menu" data-sms-thf-menu="' + esc(key) + '">' +
      '<div class="thf-opt' + (!selected ? " active" : "") + '" data-sms-thf-opt="">全部</div>' +
      opts +
      "</div></span></div></th>"
    );
  }

  function smsListData() {
    var route = "message/sms";
    var f = state.filter[route] || (state.filter[route] = {});
    var rows = D.sms.slice();
    if (f.keyword) {
      var kw = f.keyword.toLowerCase();
      rows = rows.filter(function (m) {
        return String(m.content || "").toLowerCase().indexOf(kw) >= 0 || String(m.operator || "").toLowerCase().indexOf(kw) >= 0;
      });
    }
    if (f.updateStart || f.updateEnd) {
      rows = rows.filter(function (m) {
        return pushDateInRange(m.updateTime, f.updateStart, f.updateEnd);
      });
    }
    if (f.sendStart || f.sendEnd) {
      rows = rows.filter(function (m) {
        return pushDateInRange(m.sendTime, f.sendStart, f.sendEnd);
      });
    }
    if (f.pushType) {
      rows = rows.filter(function (m) {
        return m.pushType === f.pushType;
      });
    }
    if (f.status) {
      rows = rows.filter(function (m) {
        return m.status === f.status;
      });
    }
    if (f.templateName) {
      rows = rows.filter(function (m) {
        return m.templateName === f.templateName;
      });
    }
    var sort = smsSortState();
    if (sort.key && sort.dir) {
      var dir = sort.dir === 1 ? 1 : -1;
      rows.sort(function (a, b) {
        var av = smsSortValue(a, sort.key);
        var bv = smsSortValue(b, sort.key);
        if (typeof av === "number" && typeof bv === "number") {
          if (av === bv) return 0;
          return av < bv ? -dir : dir;
        }
        return String(av).localeCompare(String(bv), "zh-CN") * dir;
      });
    }
    return { rows: rows, total: rows.length, f: f };
  }

  function smsMessageContentCell(m) {
    return (
      '<td class="message-content-cell message-sms-content-cell">' +
      '<div class="message-content-preview">' +
      '<div class="message-content-text">' + esc(m.content || "-") + "</div>" +
      "</div>" +
      '<div class="message-content-popover">' +
      '<div class="message-popover-title">短信内容</div>' +
      '<div class="message-popover-text">' + esc(m.content || "-") + "</div>" +
      "</div>" +
      "</td>"
    );
  }

  function smsSentUserTableRows(rows, emptyText) {
    if (!rows.length) {
      return '<tr><td colspan="5"><div class="table-empty">' + esc(emptyText || "暂无数据") + "</div></td></tr>";
    }
    return rows
      .map(function (u) {
        return (
          "<tr>" +
          "<td>" + esc(u.id) + "</td>" +
          "<td>" + esc(u.account) + "</td>" +
          "<td>" + esc(u.name || "-") + "</td>" +
          "<td>" + pushScopeUserTypeTag(u.type) + "</td>" +
          "<td>" + esc(u.customer || u.name || "-") + "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function smsSentUserCard(m, view) {
    var pageSize = 10;
    var rows = pushUsersByIds(m.targetUserIds || []);
    var filteredRows = rows.filter(function (u) {
      return !view.userType || u.type === view.userType;
    });
    var pages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
    view.page = Math.min(Math.max(1, view.page || 1), pages);
    var slice = filteredRows.slice((view.page - 1) * pageSize, view.page * pageSize);
    var hasFilter = !!view.userType;
    var countText = hasFilter ? filteredRows.length + " / " + rows.length + " 人" : rows.length + " 人";
    var emptyText = rows.length ? "暂无符合条件的用户" : "暂无发送用户";
    return (
      '<section class="user-detail-card message-detail-receipt-card">' +
      '<div class="user-detail-card-head">' +
      '<div class="user-detail-title">发送用户</div>' +
      '<div class="user-detail-actions"><span class="message-detail-count">' + esc(countText) + "</span></div>" +
      "</div>" +
      '<div class="message-detail-table-wrap sms-detail-user-wrap">' +
      '<table class="table table--standard-head message-detail-table sms-detail-user-table"><thead><tr>' +
      "<th>用户ID</th><th>账号/手机号</th><th>姓名</th>" +
      pushMessageDetailFilterTh("userType", "用户类型", ["普通用户", "试用用户", "付费用户", "内部用户"], view.userType || "") +
      "<th>客户名称</th>" +
      "</tr></thead><tbody>" +
      smsSentUserTableRows(slice, emptyText) +
      "</tbody></table></div>" +
      pushMessageDetailPagerHtml(view.page, filteredRows.length, pageSize) +
      "</section>"
    );
  }

  function smsDetailHtml(m, view) {
    view = view || {};
    var summaryItems = [
      { k: "短信模板", v: esc(m.templateName || "-") },
      { k: "推送类型", v: pushTypePlainTag(m.pushType) },
      { k: "状态", v: tag(m.status) },
      { k: "操作人", v: esc(m.operator || "-") },
      { k: "发送数量", v: esc(pushCountText(m.sendCount)) },
      { k: "最近修改时间", v: esc(m.updateTime || "-") },
      { k: "发送时间", v: esc(m.sendTime || "-") }
    ];
    if (m.pushType === "定时推送") {
      summaryItems.splice(2, 0, { k: "定时设定时间", v: esc(m.scheduleAt || m.sendTime || "-") });
    }
    var summaryHtml = summaryItems
      .map(function (item) {
        return '<div class="desc-item"><div class="k">' + esc(item.k) + '</div><div class="v">' + item.v + "</div></div>";
      })
      .join("");
    return (
      '<div class="message-detail-layout">' +
      '<section class="user-detail-card">' +
      '<div class="user-detail-card-head"><div class="user-detail-title">短信基本信息</div></div>' +
      '<div class="desc-grid message-detail-desc-grid">' + summaryHtml + "</div>" +
      "</section>" +
      '<section class="user-detail-card">' +
      '<div class="user-detail-card-head"><div class="user-detail-title">短信内容</div></div>' +
      '<div class="message-detail-content">' +
      '<div class="message-preview">' +
      '<div class="message-preview-content message-preview-rich">' + esc(m.content || "-") + "</div>" +
      "</div>" +
      "</div>" +
      "</section>" +
      smsSentUserCard(m, view) +
      "</div>"
    );
  }

  function smsNextId() {
    return D.sms.reduce(function (max, m) {
      var v = parseInt(m.id, 10);
      return isNaN(v) ? max : Math.max(max, v);
    }, 0) + 1;
  }

  function smsOpenDetail(m) {
    if (!m) return;
    var view = {
      userType: "",
      page: 1
    };
    var mask = openModal({
      title: "短信详情",
      size: "modal--message-detail",
      bodyClass: "message-detail-body",
      body: ""
    });
    var renderDetail = function () {
      var body = mask.querySelector(".modal-body");
      if (!body) return;
      body.innerHTML = smsDetailHtml(m, view);
      body.querySelectorAll("[data-message-detail-thf]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          if (e.target && e.target.closest && e.target.closest(".thf-menu")) return;
          var key = el.getAttribute("data-message-detail-thf");
          var menu = body.querySelector('[data-message-detail-thf-menu="' + key + '"]');
          if (!menu) return;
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
      body.querySelectorAll("[data-message-detail-thf-opt]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var menu = el.closest(".thf-menu");
          var key = menu ? menu.getAttribute("data-message-detail-thf-menu") : "";
          if (!key) return;
          view[key] = el.getAttribute("data-message-detail-thf-opt") || "";
          view.page = 1;
          renderDetail();
        });
      });
      body.querySelectorAll("[data-message-detail-page]").forEach(function (el) {
        el.addEventListener("click", function () {
          if (el.disabled) return;
          view.page = parseInt(el.getAttribute("data-message-detail-page"), 10) || 1;
          renderDetail();
        });
      });
      body.querySelectorAll("[data-message-detail-jump]").forEach(function (el) {
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            view.page = parseInt(el.value, 10) || 1;
            renderDetail();
          }
        });
        el.addEventListener("change", function () {
          view.page = parseInt(el.value, 10) || 1;
          renderDetail();
        });
      });
    };
    renderDetail();
  }

  function smsTemplates() {
    return D.smsTemplates && D.smsTemplates.length
      ? D.smsTemplates
      : [
          {
            name: "接口上线",
            content: "【五度易链API开放平台】${name}接口将在${time}准时上线，期待为您带来更多功能和更好的体验。",
            fields: { name: "接口名称", time: "上线时间" }
          }
        ];
  }

  function smsTemplateNames() {
    return smsTemplates().map(function (tpl) {
      return tpl.name;
    });
  }

  function smsTemplateByName(name) {
    var list = smsTemplates();
    return (
      list.find(function (tpl) {
        return tpl.name === name;
      }) || list[0]
    );
  }

  function smsTemplateFieldKeys(template) {
    var keys = [];
    String((template && template.content) || "").replace(/\$\{(\w+)\}/g, function (_, key) {
      if (keys.indexOf(key) < 0) keys.push(key);
      return "";
    });
    return keys;
  }

  function smsTemplateEmptyVars(template) {
    var values = {};
    smsTemplateFieldKeys(template).forEach(function (key) {
      values[key] = "";
    });
    return values;
  }

  function smsTemplateValuesFor(template, values) {
    return Object.assign(smsTemplateEmptyVars(template), values || {});
  }

  function smsTemplateFieldLabel(template, key) {
    return (template && template.fields && template.fields[key]) || key;
  }

  function smsTemplateContent(template, values) {
    values = values || {};
    return String((template && template.content) || "").replace(/\$\{(\w+)\}/g, function (_, key) {
      return values[key] || "";
    });
  }

  function smsTemplateEditorHtml(template, values) {
    values = smsTemplateValuesFor(template, values);
    var parts = String((template && template.content) || "").split(/(\$\{\w+\})/g);
    return parts
      .map(function (part) {
        var m = part.match(/^\$\{(\w+)\}$/);
        if (!m) return '<span class="sms-template-text">' + esc(part) + "</span>";
        var key = m[1];
        var label = smsTemplateFieldLabel(template, key);
        return '<input class="input sms-template-input" data-sms-var="' + esc(key) + '" placeholder="请输入' + esc(label) + '" value="' + esc(values[key] || "") + '">';
      })
      .join("");
  }

  function smsCreateTemplateName() {
    var template = smsTemplateByName(state.smsCreateTemplateName);
    return template ? template.name : "";
  }

  function smsCreateFormHtml() {
    var template = smsTemplateByName(smsCreateTemplateName());
    var values = smsTemplateValuesFor(template, state.smsCreateVars);
    return (
      '<div class="message-create-page message-sms-create-page">' +
      '<div class="message-create-layout">' +
      pushScopePanelHtml() +
      '<section class="message-create-section">' +
      '<div class="message-create-section-head"><div class="message-create-section-title">短信内容维护</div></div>' +
      '<div class="message-create-section-body">' +
      '<div class="form-grid message-create-grid sms-create-grid">' +
      '<div class="form-item--full"><label><span class="req">*</span>选择短信模板</label><select class="select" data-sms-template>' + selectRequiredOptions(smsTemplateNames(), template.name) + "</select></div>" +
      '<div class="form-item--full sms-template-field"><label><span class="req">*</span>短信内容</label>' +
      '<div class="sms-template-content" data-sms-template-editor>' + smsTemplateEditorHtml(template, values) + "</div>" +
      '<div class="hint">选择短信模板后，请按模板补齐短信内容中的可填字段。</div></div>' +
      "</div></div></section>" +
      "</div></div>"
    );
  }

  function smsCollectTemplateVars(root) {
    var values = {};
    (root || app).querySelectorAll("[data-sms-var]").forEach(function (input) {
      values[input.getAttribute("data-sms-var")] = String(input.value || "").trim();
    });
    return values;
  }

  function smsRenderTemplateEditor(values) {
    var template = smsTemplateByName(state.smsCreateTemplateName);
    var editor = app.querySelector("[data-sms-template-editor]");
    if (!editor) return;
    state.smsCreateVars = smsTemplateValuesFor(template, values || state.smsCreateVars);
    editor.innerHTML = smsTemplateEditorHtml(template, state.smsCreateVars);
    smsBindTemplateInputs(editor);
  }

  function smsBindTemplateInputs(root) {
    (root || app).querySelectorAll("[data-sms-var]").forEach(function (input) {
      input.addEventListener("input", function () {
        state.smsCreateVars = smsCollectTemplateVars(app);
      });
    });
  }

  function smsCreatePayload() {
    var template = smsTemplateByName(app.querySelector("[data-sms-template]") ? app.querySelector("[data-sms-template]").value : state.smsCreateTemplateName);
    var values = smsCollectTemplateVars(app);
    state.smsCreateTemplateName = template.name;
    state.smsCreateVars = smsTemplateValuesFor(template, values);
    return {
      templateName: template.name,
      templateValues: Object.assign({}, state.smsCreateVars),
      content: smsTemplateContent(template, state.smsCreateVars),
      targetUserIds: pushScopeSelectedIds(),
      targetCount: pushScopeSelectedUsers().length,
      targetApiName: pushScopeSelectedApiName()
    };
  }

  function smsValidatePayload(payload) {
    if (!payload.targetCount) return "请选择发送范围";
    if (!payload.templateName) return "请选择短信模板";
    var template = smsTemplateByName(payload.templateName);
    var keys = smsTemplateFieldKeys(template);
    for (var i = 0; i < keys.length; i++) {
      if (!payload.templateValues[keys[i]]) return "请填写" + smsTemplateFieldLabel(template, keys[i]);
    }
    if (!payload.content) return "请填写短信内容";
    return "";
  }

  function smsPreviewHtml(payload, sendTimeText) {
    return (
      '<div class="message-preview">' +
      '<div class="message-preview-meta">' +
      '<span>' + esc(payload.templateName) + "</span>" +
      '<span>发送范围：' + payload.targetCount + " 位用户</span>" +
      (payload.targetApiName ? '<span>指定接口：' + esc(payload.targetApiName) + "</span>" : "") +
      (sendTimeText ? '<span>' + esc(sendTimeText) + "</span>" : "") +
      "</div>" +
      '<div class="message-preview-title">短信内容</div>' +
      '<div class="message-preview-content">' + esc(payload.content || "-") + "</div>" +
      "</div>"
    );
  }

  function smsBackToList() {
    state.editSmsMessage = null;
    state.smsCreateTemplateName = "";
    state.smsCreateVars = {};
    state.messageCreateScope = null;
    currentRoute = "message/sms";
    state.page["message/sms"] = 1;
    syncRouteHash(currentRoute);
    render();
  }

  function smsEditScheduleText() {
    var m = state.editSmsMessage;
    if (!m || m.pushType !== "定时推送") return "";
    return m.scheduleAt || m.sendTime || "";
  }

  function smsScheduleInputValue() {
    return apiToDateTimeLocalValue(smsEditScheduleText() || apiNowText());
  }

  function smsNextPayloadId(existing) {
    if (existing) return existing.id;
    return smsNextId();
  }

  function smsSaveMessage(payload, action, scheduleAt) {
    var now = apiNowText();
    var existing = state.editSmsMessage ? smsFindMessageById(state.editSmsMessage.id) : null;
    var isScheduled = action === "schedule";
    var status = isScheduled && scheduleAt && scheduleAt > now ? "未发送" : "已发送";
    var targetCount = payload.targetCount || 0;
    var next = {
      id: smsNextPayloadId(existing),
      content: payload.content,
      templateName: payload.templateName,
      templateValues: Object.assign({}, payload.templateValues || {}),
      targetApiName: payload.targetApiName || "",
      targetUserIds: (payload.targetUserIds || []).slice(),
      targetCount: targetCount,
      pushType: isScheduled ? "定时推送" : "即时推送",
      status: status,
      sendCount: status === "已发送" ? targetCount : 0,
      operator: state.user ? state.user.account : "admin",
      updateTime: now,
      sendTime: isScheduled ? scheduleAt : now,
      scheduleAt: isScheduled ? scheduleAt : ""
    };
    if (existing) {
      Object.assign(existing, next);
    } else {
      D.sms.unshift(next);
    }
    toast(isScheduled ? (status === "已发送" ? "定时短信已发送" : "定时短信已保存") : "短信已立即推送");
    smsBackToList();
  }

  function smsOpenPreview() {
    var payload = smsCreatePayload();
    var err = smsValidatePayload(payload);
    if (err) {
      toast(err);
      return;
    }
    var mask = openModal({
      title: "短信预览",
      size: "modal--lg",
      body: smsPreviewHtml(payload, smsEditScheduleText()),
      footer: '<button class="btn btn--primary" data-close-preview>知道了</button>'
    });
    mask.querySelector("[data-close-preview]").addEventListener("click", function () {
      closeModal(mask);
    });
  }

  function smsOpenSchedule() {
    var payload = smsCreatePayload();
    var err = smsValidatePayload(payload);
    if (err) {
      toast(err);
      return;
    }
    var mask = openModal({
      title: "定时推送",
      size: "modal--api-schedule",
      body:
        '<div class="api-schedule-form">' +
        '<div class="form-item"><label><span class="req">*</span>推送时间</label><input class="input" type="datetime-local" step="1" data-sms-schedule-time value="' + esc(smsScheduleInputValue()) + '"></div>' +
        '<div class="api-schedule-note">设置成功后，短信将在指定时间进入待发送队列。</div>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-ok>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      var time = apiFormatScheduleTime(mask.querySelector("[data-sms-schedule-time]").value);
      if (!time) {
        toast("请选择定时推送时间");
        return;
      }
      closeModal(mask);
      smsSaveMessage(payload, "schedule", time);
    });
  }

  function smsStartCreate(message) {
    state.editSmsMessage = message
      ? Object.assign({}, message, {
          targetUserIds: Array.isArray(message.targetUserIds) ? message.targetUserIds.slice() : []
        })
      : null;
    var template = smsTemplateByName(state.editSmsMessage && state.editSmsMessage.templateName);
    state.smsCreateTemplateName = template.name;
    state.smsCreateVars = smsTemplateValuesFor(template, state.editSmsMessage ? state.editSmsMessage.templateValues : {});
    if (state.editSmsMessage) pushInitCreateScopeFromMessage(state.editSmsMessage);
    else state.messageCreateScope = null;
    currentRoute = "message/sms/create";
    syncRouteHash(currentRoute);
    render();
  }

  function smsOpenEditor(m) {
    smsStartCreate(m || null);
  }

  function pushScopeUsers() {
    return (D.users || []).slice();
  }

  function pushScopeState() {
    if (!state.messageCreateScope) {
      var selected = {};
      pushScopeUsers().forEach(function (u) {
        selected[String(u.id)] = true;
      });
      state.messageCreateScope = { type: "", types: [], api: "", keyword: "", selected: selected, view: "select" };
    }
    if (!state.messageCreateScope.view) state.messageCreateScope.view = "select";
    if (state.messageCreateScope.api == null) state.messageCreateScope.api = "";
    if (!Array.isArray(state.messageCreateScope.types)) {
      state.messageCreateScope.types = state.messageCreateScope.type ? [state.messageCreateScope.type] : [];
    }
    return state.messageCreateScope;
  }

  function pushScopeView() {
    return pushScopeState().view || "select";
  }

  function pushScopeSetView(view) {
    var scope = pushScopeState();
    scope.view = view === "selected" ? "selected" : "select";
    scope.typeMenuOpen = false;
    scope.apiMenuOpen = false;
  }

  function pushScopeApplyFilter(rows) {
    var scope = pushScopeState();
    var types = scope.types || [];
    var keyword = String(scope.keyword || "").trim().toLowerCase();
    if (types.length) {
      rows = rows.filter(function (u) {
        return types.indexOf(u.type) >= 0;
      });
    }
    var apiMeta = pushScopeApiFilterMeta(scope.api);
    if (apiMeta.type === "name") {
      rows = rows.filter(function (u) {
        return pushScopeUserHasApi(u, apiMeta.value);
      });
    } else if (apiMeta.type === "cat") {
      rows = rows.filter(function (u) {
        return pushScopeUserHasApiCategory(u, apiMeta.value);
      });
    }
    if (keyword) {
      rows = rows.filter(function (u) {
        return [u.id, u.account, u.customer || u.name || ""].some(function (field) {
          return String(field == null ? "" : field).toLowerCase().indexOf(keyword) >= 0;
        });
      });
    }
    return rows;
  }

  function pushScopeFilteredUsers() {
    return pushScopeApplyFilter(pushScopeUsers());
  }

  function pushScopeSelectedUsers() {
    var scope = pushScopeState();
    return pushScopeUsers().filter(function (u) {
      return !!scope.selected[String(u.id)];
    });
  }

  function pushScopeSelectedIds() {
    return pushScopeSelectedUsers().map(function (u) {
      return u.id;
    });
  }

  function pushScopeTypeLabel(types) {
    types = types || [];
    if (!types.length) return "全部用户";
    if (types.length === 1) return types[0];
    return "已选 " + types.length + " 类用户";
  }

  function pushScopeTypeFilterHtml(scope) {
    var selectedTypes = scope.types || [];
    var types = ["付费用户", "试用用户", "普通用户"];
    var typeOptions = types
      .map(function (type) {
        var checked = selectedTypes.indexOf(type) >= 0;
        return '<label class="message-scope-type-option"><input type="checkbox" data-scope-type-opt="' + esc(type) + '"' + (checked ? " checked" : "") + '><span>' + esc(type) + "</span></label>";
      })
      .join("");
    var typeFilter =
      '<div class="message-scope-type-filter">' +
      '<button type="button" class="message-scope-type-trigger" data-scope-type-trigger><span>' + esc(pushScopeTypeLabel(selectedTypes)) + "</span>" + icon("chevronDown") + "</button>" +
      '<div class="message-scope-type-menu' + (scope.typeMenuOpen ? " show" : "") + '" data-scope-type-menu>' +
      '<label class="message-scope-type-option"><input type="checkbox" data-scope-type-all' + (!selectedTypes.length ? " checked" : "") + '><span>全部用户</span></label>' +
      typeOptions +
      "</div>" +
      "</div>";
    return typeFilter;
  }

  function pushScopeApiFilterMeta(raw) {
    var meta = invokeApiFilterMeta(raw);
    if (!meta.type) return { type: "", value: "", label: "全部接口" };
    return meta;
  }

  function pushScopeUserHasApi(u, apiName) {
    if (!u || !apiName) return true;
    var uid = String(u.id);
    var hasOrder = (D.orders || []).some(function (o) {
      return String(o.userId) === uid && Array.isArray(o.interfaces) && o.interfaces.indexOf(apiName) >= 0;
    });
    if (hasOrder) return true;
    var invokeData = D.invokeData || {};
    return Object.keys(invokeData).some(function (key) {
      return (invokeData[key] || []).some(function (row) {
        return String(row.userId) === uid && row.interfaceName === apiName;
      });
    });
  }

  function pushScopeUserHasApiCategory(u, category) {
    if (!category) return true;
    return (D.apis || []).some(function (api) {
      return api.category === category && pushScopeUserHasApi(u, api.name);
    });
  }

  function pushScopeApiCategories() {
    var seen = {};
    var cats = [];
    (D.apiCategories || []).forEach(function (cat) {
      if (!seen[cat]) {
        seen[cat] = true;
        cats.push(cat);
      }
    });
    (D.apis || []).forEach(function (api) {
      if (api.category && !seen[api.category]) {
        seen[api.category] = true;
        cats.push(api.category);
      }
    });
    return cats.filter(function (cat) {
      return (D.apis || []).some(function (api) {
        return api.category === cat;
      });
    });
  }

  function pushScopeApiTreeHtml(selected) {
    var selectedMeta = pushScopeApiFilterMeta(selected);
    return pushScopeApiCategories()
      .map(function (cat) {
        var leaves = (D.apis || [])
          .filter(function (api) {
            return api.category === cat;
          })
          .map(function (api) {
            var value = "name:" + api.name;
            var active = selectedMeta.type === "name" && selectedMeta.value === api.name;
            return (
              '<label class="message-scope-api-option' + (active ? " active" : "") + '" data-scope-api-opt="' + esc(value) + '">' +
              '<input type="radio" name="message-scope-api"' + (active ? " checked" : "") + ">" +
              '<span>' + esc(api.name) + "</span></label>"
            );
          })
          .join("");
        return '<div class="message-scope-api-cat"><span>' + esc(cat) + "</span></div>" + leaves;
      })
      .join("");
  }

  function pushScopeApiFilterHtml(scope) {
    var selected = scope.api || "";
    var selectedMeta = pushScopeApiFilterMeta(selected);
    return (
      '<div class="message-scope-api-filter' + (selected ? " active" : "") + '" data-scope-api-filter>' +
      '<button type="button" class="message-scope-api-trigger" data-scope-api-trigger title="筛选接口">' +
      '<span>' + esc(selectedMeta.label) + "</span>" +
      '<span class="message-scope-api-actions">' +
      '<span class="message-scope-api-clear" data-scope-api-clear' + (selected ? "" : " hidden") + '>' + icon("close") + "</span>" +
      icon("chevronDown") +
      "</span></button>" +
      '<div class="message-scope-api-menu' + (scope.apiMenuOpen ? " show" : "") + '" data-scope-api-menu>' +
      '<label class="message-scope-api-option' + (!selected ? " active" : "") + '" data-scope-api-opt=""><input type="radio" name="message-scope-api"' + (!selected ? " checked" : "") + "><span>全部接口</span></label>" +
      pushScopeApiTreeHtml(selected) +
      "</div></div>"
    );
  }

  function pushScopeSelectedApiName() {
    var meta = pushScopeApiFilterMeta(pushScopeState().api);
    return meta.type === "name" ? meta.value : "";
  }

  function pushScopeKeywordHtml(scope) {
    return (
      '<label class="message-scope-search">' +
      icon("search") +
      '<input class="input" data-scope-keyword placeholder="输入用户ID/账号/手机号/名称进行查询" value="' + esc(scope.keyword || "") + '">' +
      "</label>"
    );
  }

  function pushScopeToolbarHtml(scope, actionHtml, extraClass) {
    return (
      '<div class="message-scope-toolbar' + (extraClass ? " " + extraClass : "") + '">' +
      '<div class="message-scope-filter-row message-scope-filter-row--search">' + pushScopeKeywordHtml(scope) + "</div>" +
      '<div class="message-scope-filter-row message-scope-filter-row--actions">' +
      '<div class="message-scope-filters">' + pushScopeTypeFilterHtml(scope) + pushScopeApiFilterHtml(scope) + "</div>" +
      (actionHtml || "") +
      "</div>" +
      "</div>"
    );
  }
  function pushScopeSelectBodyHtml(scope, rows, selectedUsers, allVisible, someVisible) {
    var body = rows.length
      ? rows
          .map(function (u) {
            var checked = !!scope.selected[String(u.id)];
            return (
              '<tr class="' + (checked ? "is-selected" : "") + '">' +
              '<td><input type="checkbox" data-scope-user="' + u.id + '"' + (checked ? " checked" : "") + "></td>" +
              "<td>" + u.id + "</td>" +
              "<td>" + esc(u.account) + "</td>" +
              "<td>" + pushScopeUserTypeTag(u.type) + "</td>" +
              "<td>" + esc(u.customer || u.name || "-") + "</td>" +
              "</tr>"
            );
          })
          .join("")
      : '<tr><td colspan="5"><div class="table-empty">暂无可选用户</div></td></tr>';
    return (
      pushScopeToolbarHtml(scope, '<button type="button" class="btn btn--ghost btn--sm" data-scope-import>' + icon("upload") + "从文件导入</button>") +
      '<input type="file" data-scope-import-file accept=".csv,.txt,.xls,.xlsx" hidden>' +
      '<div class="message-scope-table-wrap message-scope-table-wrap--select">' +
      '<table class="table message-scope-table"><thead><tr>' +
      '<th><label class="message-scope-all"><input type="checkbox" data-scope-check-all' + (allVisible ? " checked" : "") + ' data-scope-some="' + (someVisible && !allVisible ? "1" : "") + '"><span>全选</span></label></th>' +
      "<th>用户ID</th><th>账号/手机号</th><th>用户类型</th><th>客户名称</th>" +
      "</tr></thead><tbody>" + body + "</tbody></table>" +
      "</div>"
    );
  }

  function pushScopeSelectedBodyHtml(scope, selectedUsers) {
    var visibleUsers = pushScopeApplyFilter(selectedUsers);
    var body = visibleUsers.length
      ? visibleUsers
          .map(function (u, idx) {
            return (
              '<tr class="is-selected">' +
              "<td>" + (idx + 1) + "</td>" +
              "<td>" + u.id + "</td>" +
              "<td>" + esc(u.account) + "</td>" +
              "<td>" + pushScopeUserTypeTag(u.type) + "</td>" +
              "<td>" + esc(u.customer || u.name || "-") + "</td>" +
              '<td><span class="link text-danger" data-scope-remove="' + u.id + '">移除</span></td>' +
              "</tr>"
            );
          })
          .join("")
      : '<tr><td colspan="6"><div class="table-empty">暂无符合筛选条件的已选用户</div></td></tr>';
    return (
      pushScopeToolbarHtml(scope, '<button type="button" class="btn btn--ghost btn--sm message-scope-clear-btn" data-scope-clear>' + icon("trash") + "清空已选</button>", "message-scope-toolbar--selected") +
      '<div class="message-scope-table-wrap message-scope-table-wrap--selected">' +
      '<table class="table message-scope-table message-scope-table--selected"><thead><tr>' +
      "<th>序号</th><th>用户ID</th><th>账号/手机号</th><th>用户类型</th><th>客户名称</th><th>操作</th>" +
      "</tr></thead><tbody>" + body + "</tbody></table>" +
      "</div>"
    );
  }

  function pushScopePanelHtml() {
    var scope = pushScopeState();
    var rows = pushScopeFilteredUsers();
    var selectedUsers = pushScopeSelectedUsers();
    var allUsers = pushScopeUsers();
    var allVisible = rows.length > 0 && rows.every(function (u) {
      return !!scope.selected[String(u.id)];
    });
    var someVisible = rows.some(function (u) {
      return !!scope.selected[String(u.id)];
    });
    var view = pushScopeView();
    return (
      '<aside class="message-scope-panel" data-message-scope-panel>' +
      '<div class="message-scope-head">' +
      '<div class="message-scope-head-main"><div class="message-scope-title">发送范围</div><div class="message-scope-sub">已选 ' + selectedUsers.length + " / " + allUsers.length + " 位用户</div></div>" +
      '<div class="seg-tabs message-scope-tabs">' +
      '<button type="button" class="seg' + (view === "select" ? " active" : "") + '" data-scope-view="select">选择用户</button>' +
      '<button type="button" class="seg' + (view === "selected" ? " active" : "") + '" data-scope-view="selected">已选用户 ' + selectedUsers.length + "</button>" +
      "</div>" +
      "</div>" +
      (view === "selected"
        ? pushScopeSelectedBodyHtml(scope, selectedUsers)
        : pushScopeSelectBodyHtml(scope, rows, selectedUsers, allVisible, someVisible)) +
      "</aside>"
    );
  }

  function pushRenderScopePanel() {
    var panel = app.querySelector("[data-message-scope-panel]");
    if (!panel) return;
    panel.outerHTML = pushScopePanelHtml();
    pushBindScopePanel();
  }

  function pushImportScopeFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var raw = String(reader.result || "");
      var tokenMap = {};
      raw.split(/[\s,，;；、|]+/).forEach(function (token) {
        token = token.trim();
        if (token) tokenMap[token] = true;
      });
      var scope = pushScopeState();
      var imported = {};
      var count = 0;
      pushScopeUsers().forEach(function (u) {
        if (tokenMap[String(u.id)] || tokenMap[String(u.account)]) {
          imported[String(u.id)] = true;
          count++;
        }
      });
      if (count) scope.selected = imported;
      if (count) scope.view = "selected";
      pushRenderScopePanel();
      toast(count ? "已按文件导入选择 " + count + " 位用户" : "未匹配到可选用户");
    };
    reader.readAsText(file);
  }

  function pushBindScopePanel() {
    var panel = app.querySelector("[data-message-scope-panel]");
    if (!panel) return;
    panel.querySelectorAll("[data-scope-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pushScopeSetView(btn.getAttribute("data-scope-view"));
        pushRenderScopePanel();
      });
    });
    var all = panel.querySelector("[data-scope-check-all]");
    if (all) {
      all.indeterminate = all.getAttribute("data-scope-some") === "1";
      all.addEventListener("change", function () {
        var scope = pushScopeState();
        pushScopeFilteredUsers().forEach(function (u) {
          if (all.checked) scope.selected[String(u.id)] = true;
          else delete scope.selected[String(u.id)];
        });
        pushRenderScopePanel();
      });
    }
    var keyword = panel.querySelector("[data-scope-keyword]");
    if (keyword) {
      var commitScopeKeyword = function () {
        var scope = pushScopeState();
        var val = keyword.value.trim();
        if (val === (scope.keyword || "")) return;
        scope.keyword = val;
        scope.typeMenuOpen = false;
        scope.apiMenuOpen = false;
        pushRenderScopePanel();
      };
      keyword.addEventListener("blur", commitScopeKeyword);
      keyword.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          commitScopeKeyword();
        }
      });
    }
    var typeTrigger = panel.querySelector("[data-scope-type-trigger]");
    var typeMenu = panel.querySelector("[data-scope-type-menu]");
    if (typeTrigger && typeMenu) {
      typeTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var scope = pushScopeState();
        scope.typeMenuOpen = !scope.typeMenuOpen;
        scope.apiMenuOpen = false;
        var apiMenu = panel.querySelector("[data-scope-api-menu]");
        if (apiMenu) apiMenu.classList.remove("show");
        typeMenu.classList.toggle("show", scope.typeMenuOpen);
      });
      typeMenu.addEventListener("click", function (e) {
        e.stopPropagation();
      });
      if (!pushBindScopePanel._typeMenuCloser) {
        pushBindScopePanel._typeMenuCloser = function (e) {
          var activePanel = app.querySelector("[data-message-scope-panel]");
          if (!activePanel) return;
          var activeMenu = activePanel.querySelector("[data-scope-type-menu]");
          var activeTrigger = activePanel.querySelector("[data-scope-type-trigger]");
          if (!activeMenu || !activeMenu.classList.contains("show")) return;
          if (activePanel.contains(e.target) && (!activeTrigger || activeTrigger.contains(e.target) || activeMenu.contains(e.target))) {
            return;
          }
          if (state.messageCreateScope) state.messageCreateScope.typeMenuOpen = false;
          activeMenu.classList.remove("show");
        };
        document.addEventListener("click", pushBindScopePanel._typeMenuCloser);
      }
    }
    var typeAll = panel.querySelector("[data-scope-type-all]");
    if (typeAll) {
      typeAll.addEventListener("change", function () {
        var scope = pushScopeState();
        scope.types = [];
        scope.type = "";
        scope.typeMenuOpen = true;
        pushRenderScopePanel();
      });
    }
    panel.querySelectorAll("[data-scope-type-opt]").forEach(function (input) {
      input.addEventListener("change", function () {
        var scope = pushScopeState();
        var type = input.getAttribute("data-scope-type-opt");
        var types = (scope.types || []).slice();
        if (input.checked && types.indexOf(type) < 0) types.push(type);
        if (!input.checked) {
          types = types.filter(function (item) {
            return item !== type;
          });
        }
        scope.types = types;
        scope.type = types.length === 1 ? types[0] : "";
        scope.typeMenuOpen = true;
        scope.apiMenuOpen = false;
        pushRenderScopePanel();
      });
    });
    var apiTrigger = panel.querySelector("[data-scope-api-trigger]");
    var apiMenu = panel.querySelector("[data-scope-api-menu]");
    if (apiTrigger && apiMenu) {
      apiTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        if (e.target && e.target.closest("[data-scope-api-clear]")) return;
        var scope = pushScopeState();
        scope.apiMenuOpen = !scope.apiMenuOpen;
        scope.typeMenuOpen = false;
        var typeMenu = panel.querySelector("[data-scope-type-menu]");
        if (typeMenu) typeMenu.classList.remove("show");
        apiMenu.classList.toggle("show", scope.apiMenuOpen);
      });
      apiMenu.addEventListener("click", function (e) {
        e.stopPropagation();
      });
      if (!pushBindScopePanel._scopeMenuCloser) {
        pushBindScopePanel._scopeMenuCloser = function (e) {
          var activePanel = app.querySelector("[data-message-scope-panel]");
          var keepOpen =
            activePanel &&
            activePanel.contains(e.target) &&
            e.target.closest("[data-scope-type-trigger], [data-scope-type-menu], [data-scope-api-trigger], [data-scope-api-menu]");
          if (keepOpen) return;
          if (state.messageCreateScope) {
            state.messageCreateScope.typeMenuOpen = false;
            state.messageCreateScope.apiMenuOpen = false;
          }
          document.querySelectorAll("[data-scope-type-menu], [data-scope-api-menu]").forEach(function (menu) {
            menu.classList.remove("show");
          });
        };
        document.addEventListener("click", pushBindScopePanel._scopeMenuCloser);
      }
    }
    var apiClear = panel.querySelector("[data-scope-api-clear]");
    if (apiClear) {
      apiClear.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var scope = pushScopeState();
        scope.api = "";
        scope.apiMenuOpen = false;
        pushRenderScopePanel();
      });
    }
    panel.querySelectorAll("[data-scope-api-opt]").forEach(function (opt) {
      opt.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var scope = pushScopeState();
        scope.api = opt.getAttribute("data-scope-api-opt") || "";
        scope.apiMenuOpen = false;
        scope.typeMenuOpen = false;
        pushRenderScopePanel();
      });
    });
    panel.querySelectorAll("[data-scope-user]").forEach(function (input) {
      input.addEventListener("change", function () {
        var scope = pushScopeState();
        var id = input.getAttribute("data-scope-user");
        if (input.checked) scope.selected[id] = true;
        else delete scope.selected[id];
        pushRenderScopePanel();
      });
    });
    panel.querySelectorAll("[data-scope-remove]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        delete pushScopeState().selected[btn.getAttribute("data-scope-remove")];
        pushRenderScopePanel();
      });
    });
    var clear = panel.querySelector("[data-scope-clear]");
    if (clear) {
      clear.addEventListener("click", function () {
        pushScopeState().selected = {};
        pushRenderScopePanel();
      });
    }
    var importBtn = panel.querySelector("[data-scope-import]");
    var importFile = panel.querySelector("[data-scope-import-file]");
    if (importBtn && importFile) {
      importBtn.addEventListener("click", function () {
        importFile.click();
      });
      importFile.addEventListener("change", function () {
        pushImportScopeFile(importFile.files && importFile.files[0]);
        importFile.value = "";
      });
    }
  }

  function pushCreateFormHtml() {
    var draft = state.editMessage || {};
    var draftMethods = pushMethodSelectedValues(draft.method);
    if (!draftMethods.length) draftMethods = ["站内信"];
    var draftContent = draft.contentHtml ? pushSanitizeRichHtml(draft.contentHtml) : esc(draft.content || "").replace(/\n/g, "<br>");
    var categories = pushMessageCategories();
    return (
      '<div class="message-create-page">' +
      '<div class="message-create-layout">' +
      pushScopePanelHtml() +
      '<section class="message-create-section">' +
      '<div class="message-create-section-head"><div class="message-create-section-title">消息内容维护</div></div>' +
      '<div class="message-create-section-body">' +
      '<div class="form-grid message-create-grid">' +
      '<div class="form-item"><label><span class="req">*</span>消息分类</label><div class="message-category-field"><select class="select" data-msg-field="category">' + selectRequiredOptions(categories, draft.category || categories[0] || "") + '</select><button class="btn btn--text" data-msg-category-add>' + icon("plus") + "新建</button></div></div>" +
      '<div class="form-item"><label><span class="req">*</span>发送方式</label><div class="message-method-checks" data-msg-method-group>' +
      '<label class="message-check"><input type="checkbox" data-msg-method="站内信"' + (draftMethods.indexOf("站内信") >= 0 ? " checked" : "") + '><span>站内信</span></label>' +
      '<label class="message-check"><input type="checkbox" data-msg-method="邮箱"' + (draftMethods.indexOf("邮箱") >= 0 ? " checked" : "") + '><span>邮箱</span></label>' +
      "</div></div>" +
      '<div class="form-item--full"><label><span class="req">*</span>消息标题</label><input class="input" data-msg-field="title" maxlength="100" value="' + esc(draft.title || "") + '" placeholder="请输入消息标题，最多100个字符"><div class="form-counter"><span data-title-count>' + String((draft.title || "").length) + '</span>/100</div></div>' +
      '<div class="form-item--full message-content-field"><label><span class="req">*</span>消息内容</label><div class="message-editor-shell" role="group" aria-label="消息富文本编辑器">' +
      '<div class="message-editor-toolbar" aria-label="富文本工具栏">' +
      '<div class="rich-tool-group rich-tool-group--select">' +
      '<select class="select select--sm rich-tool-select" data-rich-font aria-label="字体"><option value="">字体</option><option value="Microsoft YaHei">微软雅黑</option><option value="SimSun">宋体</option><option value="SimHei">黑体</option><option value="Arial">Arial</option></select>' +
      '<select class="select select--sm rich-tool-select" data-rich-size aria-label="字号"><option value="">字号</option><option value="2">12px</option><option value="3">14px</option><option value="4">16px</option><option value="5">18px</option><option value="6">24px</option></select>' +
      "</div>" +
      '<span class="rich-tool-divider"></span>' +
      '<div class="rich-tool-group">' +
      '<button type="button" class="rich-tool-btn" data-rich-command="bold" data-rich-state="bold" title="加粗" aria-label="加粗"><span class="rich-tool-bold">B</span></button>' +
      "</div>" +
      '<span class="rich-tool-divider"></span>' +
      '<div class="rich-tool-group">' +
      '<button type="button" class="rich-tool-btn" data-rich-command="justifyLeft" data-rich-state="justifyLeft" title="左对齐" aria-label="左对齐">左</button>' +
      '<button type="button" class="rich-tool-btn" data-rich-command="justifyCenter" data-rich-state="justifyCenter" title="居中" aria-label="居中">中</button>' +
      '<button type="button" class="rich-tool-btn" data-rich-command="justifyRight" data-rich-state="justifyRight" title="右对齐" aria-label="右对齐">右</button>' +
      "</div>" +
      '<span class="rich-tool-divider"></span>' +
      '<div class="rich-tool-group">' +
      '<button type="button" class="rich-tool-btn rich-tool-btn--wide" data-rich-link title="插入超链接">链接</button>' +
      '<button type="button" class="rich-tool-btn rich-tool-btn--wide" data-rich-image title="插入图片">图片</button>' +
      "</div>" +
      "</div>" +
      '<div class="message-rich-editor" data-msg-field="content" contenteditable="true" role="textbox" aria-multiline="true" spellcheck="false" data-placeholder="请输入消息内容">' + draftContent + "</div>" +
      "</div></div>" +
      "</div></div></section>" +
      "</div></div>"
    );
  }

  function pushMessageMethodValue() {
    var selected = [];
    app.querySelectorAll("[data-msg-method]").forEach(function (el) {
      if (el.checked) selected.push(el.getAttribute("data-msg-method"));
    });
    if (selected.indexOf("站内信") >= 0 && selected.indexOf("邮箱") >= 0) return "站内信，邮箱";
    return selected[0] || "";
  }

  function pushSanitizeRichHtml(html) {
    var template = document.createElement("template");
    template.innerHTML = String(html || "");
    var allowed = {
      A: true,
      B: true,
      BR: true,
      DIV: true,
      EM: true,
      FONT: true,
      I: true,
      IMG: true,
      LI: true,
      OL: true,
      P: true,
      SPAN: true,
      STRONG: true,
      U: true,
      UL: true
    };
    var clean = function (root) {
      Array.prototype.slice.call(root.childNodes).forEach(function (node) {
        if (node.nodeType === 3) return;
        if (node.nodeType !== 1) {
          node.parentNode.removeChild(node);
          return;
        }
        if (!allowed[node.tagName]) {
          while (node.firstChild) node.parentNode.insertBefore(node.firstChild, node);
          node.parentNode.removeChild(node);
          return;
        }
        Array.prototype.slice.call(node.attributes).forEach(function (attr) {
          var name = attr.name.toLowerCase();
          var value = String(attr.value || "");
          var keep = false;
          if (name === "href") keep = /^(https?:|mailto:|#)/i.test(value);
          if (name === "src") keep = /^(https?:|data:image\/)/i.test(value);
          if (name === "alt" || name === "title" || name === "target" || name === "face" || name === "size") keep = true;
          if (name === "style") keep = !/(javascript:|expression|url\s*\()/i.test(value);
          if (!keep || name.indexOf("on") === 0) node.removeAttribute(attr.name);
        });
        if (node.tagName === "A" && node.getAttribute("href")) node.setAttribute("target", "_blank");
        clean(node);
      });
    };
    clean(template.content);
    return template.innerHTML;
  }

  function pushCreatePayload() {
    var get = function (field) {
      var el = app.querySelector('[data-msg-field="' + field + '"]');
      return el ? String(el.value || "").trim() : "";
    };
    var editor = app.querySelector('[data-msg-field="content"]');
    var contentText = editor ? String(editor.innerText || "").trim() : "";
    var contentHtml = editor ? pushSanitizeRichHtml(editor.innerHTML) : "";
    var targetUsers = pushScopeSelectedUsers();
    return {
      category: get("category"),
      method: pushMessageMethodValue(),
      title: get("title"),
      content: contentText,
      contentHtml: contentHtml,
      targetUserIds: pushScopeSelectedIds(),
      targetCount: targetUsers.length,
      targetApiName: pushScopeSelectedApiName()
    };
  }

  function pushValidatePayload(payload) {
    if (!payload.category) return "请选择消息分类";
    if (!payload.method) return "请选择发送方式";
    if (!payload.title) return "请输入消息标题";
    if (payload.title.length > 100) return "消息标题最多输入100个字符";
    if (!payload.content) return "请输入消息内容";
    if (!payload.targetCount) return "请选择发送范围";
    return "";
  }

  function pushPreviewHtml(payload, sendTimeText) {
    return (
      '<div class="message-preview">' +
      '<div class="message-preview-meta">' +
      '<span>' + esc(payload.category) + "</span>" +
      '<span>' + esc(payload.method) + "</span>" +
      '<span>发送范围：' + payload.targetCount + " 位用户</span>" +
      (payload.targetApiName ? '<span>指定接口：' + esc(payload.targetApiName) + "</span>" : "") +
      (sendTimeText ? '<span>' + esc(sendTimeText) + "</span>" : "") +
      "</div>" +
      '<div class="message-preview-title">' + esc(payload.title) + "</div>" +
      '<div class="message-preview-content message-preview-rich">' + (payload.contentHtml || esc(payload.content)) + "</div>" +
      "</div>"
    );
  }

  function pushBackToList() {
    state.editMessage = null;
    state.messageCreateScope = null;
    currentRoute = "message/push";
    state.page["message/push"] = 1;
    syncRouteHash(currentRoute);
    render();
  }

  function pushSaveMessage(payload, action, scheduleAt) {
    var now = apiNowText();
    var method = payload.method;
    var targetCount = payload.targetCount || 0;
    var existing = state.editMessage ? pushFindMessageById(state.editMessage.id) : null;
    var isScheduled = action === "schedule";
    var status = isScheduled && scheduleAt && scheduleAt > now ? "未发送" : "已发送";
    var delivery = pushBuildMessageDeliveryState(payload.targetUserIds, status, method);
    var nextId = existing ? existing.id : D.messages.reduce(function (max, m) {
      var v = parseInt(m.id, 10);
      return isNaN(v) ? max : Math.max(max, v);
    }, 0) + 1;
    var next = {
      id: nextId,
      category: payload.category,
      title: payload.title,
      content: payload.content,
      contentHtml: payload.contentHtml,
      targetApiName: payload.targetApiName || "",
      targetUserIds: (payload.targetUserIds || []).slice(),
      targetCount: targetCount,
      pushType: isScheduled ? "定时推送" : "即时推送",
      method: method,
      status: status,
      sendCount: delivery.sendCount,
      readCount: delivery.readCount,
      unreadCount: delivery.unreadCount,
      readUserIds: delivery.readUserIds,
      unreadUserIds: delivery.unreadUserIds,
      operator: state.user ? state.user.account : "admin",
      updateTime: now,
      sendTime: isScheduled ? scheduleAt : now,
      scheduleAt: isScheduled ? scheduleAt : ""
    };
    if (existing) {
      Object.assign(existing, next);
    } else {
      D.messages.unshift(next);
    }
    state.editMessage = null;
    state.messageCreateScope = null;
    toast(isScheduled ? (status === "已发送" ? "定时推送已发送" : "定时推送已设置") : "消息已立即推送");
    pushBackToList();
  }

  function pushOpenPreview() {
    var payload = pushCreatePayload();
    var err = pushValidatePayload(payload);
    if (err) {
      toast(err);
      return;
    }
    var mask = openModal({
      title: "消息预览",
      size: "modal--lg",
      body: pushPreviewHtml(payload, pushEditScheduleText()),
      footer: '<button class="btn btn--primary" data-close-preview>知道了</button>'
    });
    mask.querySelector("[data-close-preview]").addEventListener("click", function () {
      closeModal(mask);
    });
  }

  function pushOpenSchedule() {
    var payload = pushCreatePayload();
    var err = pushValidatePayload(payload);
    if (err) {
      toast(err);
      return;
    }
    var mask = openModal({
      title: "定时推送",
      size: "modal--api-schedule",
      body:
        '<div class="api-schedule-form">' +
        '<div class="form-item"><label><span class="req">*</span>推送时间</label><input class="input" type="datetime-local" step="1" data-push-schedule-time value="' + esc(pushEditScheduleInputValue()) + '"></div>' +
        '<div class="api-schedule-note">设置成功后，消息将在指定时间进入待发送队列。</div>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-ok>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      var time = apiFormatScheduleTime(mask.querySelector("[data-push-schedule-time]").value);
      if (!time) {
        toast("请选择定时推送时间");
        return;
      }
      payload.pushType = "定时推送";
      closeModal(mask);
      pushSaveMessage(payload, "schedule", time);
    });
  }

  function pushOpenCategoryCreate() {
    var mask = openModal({
      title: "批量新建消息分类",
      size: "modal--lg",
      body:
        '<div class="message-category-create">' +
        '<div class="form-item"><label><span class="req">*</span>分类名称</label><textarea class="textarea" data-msg-category-names placeholder="请输入分类名称，多个分类可换行或用逗号分隔"></textarea></div>' +
        '<div class="api-schedule-note">保存后会加入消息分类下拉，可一次创建多个分类。</div>' +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-ok>确定</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      var raw = mask.querySelector("[data-msg-category-names]").value || "";
      var names = raw
        .split(/[\n,，;；、]+/)
        .map(function (name) {
          return name.trim();
        })
        .filter(Boolean);
      var list = pushMessageCategories();
      var added = [];
      names.forEach(function (name) {
        if (list.indexOf(name) < 0 && added.indexOf(name) < 0) added.push(name);
      });
      if (!added.length) {
        toast("请输入新的分类名称");
        return;
      }
      Array.prototype.push.apply(list, added);
      var select = app.querySelector('[data-msg-field="category"]');
      if (select) {
        select.innerHTML = selectRequiredOptions(list, added[0]);
        select.value = added[0];
      }
      closeModal(mask);
      toast("已新增 " + added.length + " 个分类");
    });
  }

  function pushBindRichEditor() {
    var editor = app.querySelector(".message-rich-editor");
    if (!editor) return;
    var focusEditor = function () {
      editor.focus();
    };
    var updateActiveState = function () {
      app.querySelectorAll("[data-rich-state]").forEach(function (btn) {
        var command = btn.getAttribute("data-rich-state");
        var active = false;
        try {
          active = document.queryCommandState(command);
        } catch (err) {
          active = false;
        }
        btn.classList.toggle("is-active", !!active);
      });
    };
    app.querySelectorAll("[data-rich-command]").forEach(function (btn) {
      btn.addEventListener("mousedown", function (e) {
        e.preventDefault();
      });
      btn.addEventListener("click", function () {
        focusEditor();
        document.execCommand(btn.getAttribute("data-rich-command"), false, null);
        updateActiveState();
      });
    });
    var font = app.querySelector("[data-rich-font]");
    if (font) {
      font.addEventListener("change", function () {
        if (!font.value) return;
        focusEditor();
        document.execCommand("fontName", false, font.value);
        font.value = "";
        updateActiveState();
      });
    }
    var size = app.querySelector("[data-rich-size]");
    if (size) {
      size.addEventListener("change", function () {
        if (!size.value) return;
        focusEditor();
        document.execCommand("fontSize", false, size.value);
        size.value = "";
        updateActiveState();
      });
    }
    var link = app.querySelector("[data-rich-link]");
    if (link) {
      link.addEventListener("mousedown", function (e) {
        e.preventDefault();
      });
      link.addEventListener("click", function () {
        focusEditor();
        var url = window.prompt("请输入链接地址");
        if (!url) return;
        url = url.trim();
        if (!/^https?:\/\//i.test(url) && url.indexOf("mailto:") !== 0) url = "https://" + url;
        var selected = window.getSelection ? String(window.getSelection().toString() || "") : "";
        if (selected) {
          document.execCommand("createLink", false, url);
        } else {
          document.execCommand("insertHTML", false, '<a href="' + esc(url) + '" target="_blank">' + esc(url) + "</a>");
        }
        updateActiveState();
      });
    }
    var image = app.querySelector("[data-rich-image]");
    if (image) {
      image.addEventListener("mousedown", function (e) {
        e.preventDefault();
      });
      image.addEventListener("click", function () {
        focusEditor();
        var url = window.prompt("请输入图片地址");
        if (!url) return;
        url = url.trim();
        if (!/^https?:\/\//i.test(url) && !/^data:image\//i.test(url)) url = "https://" + url;
        document.execCommand("insertHTML", false, '<img src="' + esc(url) + '" alt="图片">');
        updateActiveState();
      });
    }
    editor.addEventListener("keyup", updateActiveState);
    editor.addEventListener("mouseup", updateActiveState);
    editor.addEventListener("focus", updateActiveState);
  }

  ROUTES["message/push/create"] = {
    render: function () {
      if (state.editMessage) {
        pushInitCreateScopeFromMessage(state.editMessage);
      }
      return (
        pageHead(
          state.editMessage ? "编辑消息" : "发布消息",
          "",
          '<div class="message-create-actions">' +
            '<button class="btn btn--ghost" id="btn-message-cancel">取消</button>' +
            '<button class="btn btn--ghost" id="btn-message-preview">预览</button>' +
            '<button class="btn btn--ghost" id="btn-message-schedule">' + icon("clock") + "定时推送</button>" +
            '<button class="btn btn--primary" id="btn-message-send">' + icon("check") + "立即推送</button>" +
          "</div>",
          pushEditScheduleText() ? "定时设定时间：" + pushEditScheduleText() : ""
        ) +
        pushCreateFormHtml()
      );
    },
    after: function () {
      var title = app.querySelector('[data-msg-field="title"]');
      var count = app.querySelector("[data-title-count]");
      if (title && count) {
        title.addEventListener("input", function () {
          count.textContent = String(title.value.length);
        });
      }
      pushBindRichEditor();
      pushBindScopePanel();
      var addCategory = app.querySelector("[data-msg-category-add]");
      if (addCategory) {
        addCategory.addEventListener("click", pushOpenCategoryCreate);
      }
      var cancel = document.getElementById("btn-message-cancel");
      if (cancel) {
        cancel.addEventListener("click", pushBackToList);
      }
      var preview = document.getElementById("btn-message-preview");
      if (preview) {
        preview.addEventListener("click", pushOpenPreview);
      }
      var schedule = document.getElementById("btn-message-schedule");
      if (schedule) {
        schedule.addEventListener("click", pushOpenSchedule);
      }
      var send = document.getElementById("btn-message-send");
      if (send) {
        send.addEventListener("click", function () {
          var payload = pushCreatePayload();
          var err = pushValidatePayload(payload);
          if (err) {
            toast(err);
            return;
          }
          payload.pushType = "即时推送";
          pushSaveMessage(payload, "send");
        });
      }
    }
  };

  ROUTES["message/push"] = {
    render: function () {
      var route = "message/push";
      var data = pushListData();
      var f = data.f;
      var rows = data.rows;
      var total = data.total;
      var pageSize = fitPushRows();
      var pages = Math.max(1, Math.ceil(total / pageSize));
      var cur = Math.min(state.page[route] || 1, pages);
      state.page[route] = cur;
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead(
          "推送管理",
          "站内信 / 邮箱消息的发布与发送记录",
          '<button class="btn btn--primary" id="btn-push-create">' + icon("plus") + "发送消息</button>"
        ) +
        filterBar(
          [
            '<div class="search-input search-input--long">' + icon("search") + '<input class="input" data-push-f="keyword" placeholder="请输入消息标题/内容/操作人" value="' + esc(f.keyword || "") + '"></div>',
            '<div class="filter-item"><label>最近修改时间</label><span class="date-range"><input class="input" data-push-f="updateStart" placeholder="开始日期" value="' + esc(f.updateStart || "") + '"><span class="dash">-</span><input class="input" data-push-f="updateEnd" placeholder="结束日期" value="' + esc(f.updateEnd || "") + '"></span></div>',
            '<div class="filter-item"><label>发送时间</label><span class="date-range"><input class="input" data-push-f="sendStart" placeholder="开始日期" value="' + esc(f.sendStart || "") + '"><span class="dash">-</span><input class="input" data-push-f="sendEnd" placeholder="结束日期" value="' + esc(f.sendEnd || "") + '"></span></div>'
          ],
          ""
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap message-push-wrap"><table class="table table--standard-head message-push-table"><thead><tr>' +
        pushFilterTh("category", "消息分类", pushMessageCategories(), f.category || "") +
        "<th>消息内容</th>" +
        pushFilterTh("pushType", "推送类型", ["即时推送", "定时推送"], f.pushType || "") +
        pushFilterTh("method", "发送方式", ["站内信", "邮箱"], f.method, { multiple: true }) +
        pushFilterTh("status", "状态", ["已发送", "未发送"], f.status || "") +
        pushSortTh("sendCount", "发送数量") +
        pushSortTh("readCount", "已读") +
        pushSortTh("unreadCount", "未读") +
        pushSortTh("updateTime", "最近修改时间") +
        pushSortTh("sendTime", "发送时间") +
        "<th>操作</th></tr></thead><tbody>";
      if (!slice.length) {
        html += '<tr><td colspan="11"><div class="table-empty">暂无数据</div></td></tr>';
      } else {
        slice.forEach(function (m) {
          var canEdit = m.status === "未发送" && m.pushType === "定时推送";
          var canView = m.status === "已发送";
          var ops = '<div class="ops ops--icon">';
          if (canEdit) {
            ops += '<span class="link link--icon" data-edit-msg="' + esc(m.id) + '" title="编辑">' + icon("edit") + "</span>";
          } else if (canView) {
            ops += '<span class="link link--icon" data-view-msg="' + esc(m.id) + '" title="查看详情">' + icon("eye") + "</span>";
          }
          ops += '<span class="link link--icon text-danger" data-del-msg="' + esc(m.id) + '" title="删除">' + icon("trash") + "</span></div>";
          html +=
            "<tr><td>" + esc(m.category) + "</td>" +
            pushMessageContentCell(m) +
            '<td class="message-push-type-cell">' + pushTypeTag(m.pushType, m.scheduleAt || m.sendTime) + "</td>" +
            "<td>" + esc(m.method) + "</td>" +
            "<td>" + tag(m.status) + "</td>" +
            "<td>" + pushCountText(m.sendCount) + "</td>" +
            "<td>" + pushCountText(m.readCount) + "</td>" +
            "<td>" + pushCountText(m.unreadCount) + "</td>" +
            "<td>" + esc(m.updateTime) + "</td>" +
            "<td>" + esc(m.sendTime) + "</td>" +
            "<td>" + ops + "</td></tr>";
        });
      }
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-push">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      var pageSize = fitRows(155);
      var f = state.filter[route] || (state.filter[route] = {});
      app.querySelectorAll("[data-push-f]").forEach(function (el) {
        var field = el.getAttribute("data-push-f");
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
        var commitValue = function () {
          var val = el.value;
          if (field === "updateStart" || field === "updateEnd" || field === "sendStart" || field === "sendEnd") {
            val = normalizeDateValue(val) || String(val || "").trim();
          }
          if (val === (f[field] || "")) return;
          f[field] = val;
          state.page[route] = 1;
          render();
        };
        el.addEventListener("change", commitValue);
        if (el.tagName === "INPUT") {
          el.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
              e.preventDefault();
              commitValue();
            }
          });
        }
      });
      app.querySelectorAll("[data-push-sort]").forEach(function (el) {
        el.addEventListener("click", function () {
          var key = el.getAttribute("data-push-sort");
          var s = pushSortState();
          var dir = s.key === key ? ((s.dir || 0) % 3) + 1 : 1;
          if (dir === 3) dir = 0;
          state.pushSort = dir === 0 ? { key: null, dir: 0 } : { key: key, dir: dir };
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-push-thf]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          if (e.target && e.target.closest && e.target.closest(".thf-menu")) return;
          var key = el.getAttribute("data-push-thf");
          var menu = app.querySelector('[data-push-thf-menu="' + key + '"]');
          var open = menu.classList.contains("show");
          if (key !== "method") f.methodMenuOpen = false;
          closeThfMenus(menu);
          if (open) {
            menu.classList.remove("show");
            resetThfMenu(menu);
            if (key === "method") f.methodMenuOpen = false;
          } else {
            positionThfMenu(el, menu);
            if (key === "method") f.methodMenuOpen = true;
          }
        });
      });
      app.querySelectorAll("[data-push-thf-opt]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var menu = el.closest(".thf-menu");
          var key = menu.getAttribute("data-push-thf-menu");
          var value = el.getAttribute("data-push-thf-opt");
          if (key === "method") {
            var selected = pushMethodSelectedValues(f.method);
            if (!value) {
              selected = [];
            } else if (selected.indexOf(value) >= 0) {
              selected = selected.filter(function (v) {
                return v !== value;
              });
            } else {
              selected.push(value);
            }
            f.method = selected;
            f.methodMenuOpen = true;
          } else {
            f[key] = value;
            f.methodMenuOpen = false;
          }
          state.page[route] = 1;
          render();
        });
      });
      if (f.methodMenuOpen) {
        var methodTrigger = app.querySelector('[data-push-thf="method"]');
        var methodMenu = app.querySelector('[data-push-thf-menu="method"]');
        if (methodTrigger && methodMenu) positionThfMenu(methodTrigger, methodMenu);
      }
      app.querySelectorAll("[data-edit-msg]").forEach(function (el) {
        el.addEventListener("click", function () {
          var id = el.getAttribute("data-edit-msg");
          var msg = pushFindMessageById(id);
          if (!msg) return;
          state.editMessage = Object.assign({}, msg, {
            targetUserIds: Array.isArray(msg.targetUserIds) ? msg.targetUserIds.slice() : []
          });
          pushInitCreateScopeFromMessage(state.editMessage);
          currentRoute = "message/push/create";
          syncRouteHash(currentRoute);
          render();
        });
      });
      app.querySelectorAll("[data-view-msg]").forEach(function (el) {
        el.addEventListener("click", function () {
          var id = el.getAttribute("data-view-msg");
          var msg = pushFindMessageById(id);
          if (!msg) return;
          openMessageDetail(msg);
        });
      });
      app.querySelectorAll("[data-del-msg]").forEach(function (el) {
        el.addEventListener("click", function () {
          var id = el.getAttribute("data-del-msg");
          var msg = pushFindMessageById(id);
          if (!msg) return;
          var mask = openModal({
            title: "删除消息",
            size: "modal--sm",
            body: "确定删除消息「" + esc(msg.title) + "」吗？",
            footer:
              '<button class="btn btn--ghost" data-cancel>取消</button>' +
              '<button class="btn btn--danger" data-ok>删除</button>'
          });
          mask.querySelector("[data-cancel]").addEventListener("click", function () {
            closeModal(mask);
          });
          mask.querySelector("[data-ok]").addEventListener("click", function () {
            D.messages = D.messages.filter(function (x) {
              return String(x.id) !== String(id);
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
          state.editMessage = null;
          state.messageCreateScope = null;
          currentRoute = "message/push/create";
          syncRouteHash(currentRoute);
          render();
        });
      }
      bindPagination(app.querySelector("#page-push"), route, pushListData().total, fitPushRows());
    }
  };

  /* ---- 短信管理 ---- */
  ROUTES["message/sms/create"] = {
    render: function () {
      return (
        pageHead(
          state.editSmsMessage ? "编辑短信" : "新建短信",
          "",
          '<div class="message-create-actions">' +
            '<button class="btn btn--ghost" id="btn-sms-cancel">取消</button>' +
            '<button class="btn btn--ghost" id="btn-sms-preview">预览</button>' +
            '<button class="btn btn--ghost" id="btn-sms-schedule">' + icon("clock") + "定时推送</button>" +
            '<button class="btn btn--primary" id="btn-sms-send">' + icon("check") + "立即推送</button>" +
          "</div>",
          smsEditScheduleText() ? "定时设定时间：" + smsEditScheduleText() : ""
        ) +
        smsCreateFormHtml()
      );
    },
    after: function () {
      pushBindScopePanel();
      smsBindTemplateInputs(app);
      var templateSelect = app.querySelector("[data-sms-template]");
      if (templateSelect) {
        templateSelect.addEventListener("change", function () {
          var oldValues = smsCollectTemplateVars(app);
          state.smsCreateTemplateName = templateSelect.value;
          smsRenderTemplateEditor(oldValues);
        });
      }
      var cancel = document.getElementById("btn-sms-cancel");
      if (cancel) cancel.addEventListener("click", smsBackToList);
      var preview = document.getElementById("btn-sms-preview");
      if (preview) preview.addEventListener("click", smsOpenPreview);
      var schedule = document.getElementById("btn-sms-schedule");
      if (schedule) schedule.addEventListener("click", smsOpenSchedule);
      var send = document.getElementById("btn-sms-send");
      if (send) {
        send.addEventListener("click", function () {
          var payload = smsCreatePayload();
          var err = smsValidatePayload(payload);
          if (err) {
            toast(err);
            return;
          }
          smsSaveMessage(payload, "send");
        });
      }
    }
  };

  ROUTES["message/sms"] = {
    render: function () {
      var route = "message/sms";
      var pageSize = fitRows(155);
      var data = smsListData();
      var f = data.f;
      var rows = data.rows;
      var total = data.total;
      var pages = Math.max(1, Math.ceil(total / pageSize));
      var cur = Math.min(state.page[route] || 1, pages);
      state.page[route] = cur;
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead(
          "短信管理",
          "短信发送记录与模板维护",
          '<button class="btn btn--primary" id="btn-sms-create">' + icon("plus") + "新建短信</button>"
        ) +
        filterBar(
          [
            '<div class="search-input search-input--long">' + icon("search") + '<input class="input" data-sms-f="keyword" placeholder="请输入短信内容/操作人" value="' + esc(f.keyword || "") + '"></div>',
            '<div class="filter-item"><label>最近修改时间</label><span class="date-range"><input class="input" data-sms-f="updateStart" placeholder="开始日期" value="' + esc(f.updateStart || "") + '"><span class="dash">-</span><input class="input" data-sms-f="updateEnd" placeholder="结束日期" value="' + esc(f.updateEnd || "") + '"></span></div>',
            '<div class="filter-item"><label>发送时间</label><span class="date-range"><input class="input" data-sms-f="sendStart" placeholder="开始日期" value="' + esc(f.sendStart || "") + '"><span class="dash">-</span><input class="input" data-sms-f="sendEnd" placeholder="结束日期" value="' + esc(f.sendEnd || "") + '"></span></div>'
          ],
          ""
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap message-sms-wrap"><table class="table table--standard-head message-sms-table"><thead><tr>' +
        smsFilterTh("templateName", "短信模板", smsTemplateNames(), f.templateName || "") +
        "<th>短信内容</th>" +
        smsFilterTh("pushType", "推送类型", ["即时推送", "定时推送"], f.pushType || "") +
        smsFilterTh("status", "状态", ["已发送", "未发送"], f.status || "") +
        smsSortTh("sendCount", "发送数量") +
        smsSortTh("updateTime", "最近修改时间") +
        smsSortTh("sendTime", "发送时间") +
        "<th>操作</th></tr></thead><tbody>";
      if (!slice.length) {
        html += '<tr><td colspan="8"><div class="table-empty">暂无数据</div></td></tr>';
      } else {
        slice.forEach(function (m) {
          var canEdit = m.status === "未发送" && m.pushType === "定时推送";
          var canView = m.status === "已发送";
          var ops = '<div class="ops ops--icon">';
          if (canEdit) {
            ops += '<span class="link link--icon" data-edit-sms="' + esc(m.id) + '" title="编辑">' + icon("edit") + "</span>";
          } else if (canView) {
            ops += '<span class="link link--icon" data-view-sms="' + esc(m.id) + '" title="查看详情">' + icon("eye") + "</span>";
          }
          ops += '<span class="link link--icon text-danger" data-del-sms="' + esc(m.id) + '" title="删除">' + icon("trash") + "</span></div>";
          html +=
            "<tr>" +
            "<td>" + esc(m.templateName || "-") + "</td>" +
            smsMessageContentCell(m) +
            "<td>" + pushTypePlainTag(m.pushType) + "</td>" +
            "<td>" + tag(m.status) + "</td>" +
            "<td>" + esc(pushCountText(m.sendCount)) + "</td>" +
            "<td>" + esc(m.updateTime || "-") + "</td>" +
            "<td>" + esc(m.sendTime || "-") + "</td>" +
            "<td>" + ops + "</td></tr>";
        });
      }
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-sms">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      var f = state.filter[route] || (state.filter[route] = {});
      app.querySelectorAll("[data-sms-f]").forEach(function (el) {
        var field = el.getAttribute("data-sms-f");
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
        var commitValue = function () {
          var val = el.value;
          if (field === "updateStart" || field === "updateEnd" || field === "sendStart" || field === "sendEnd") {
            val = normalizeDateValue(val) || String(val || "").trim();
          }
          if (val === (f[field] || "")) return;
          f[field] = val;
          state.page[route] = 1;
          render();
        };
        el.addEventListener("change", commitValue);
        if (el.tagName === "INPUT") {
          el.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
              e.preventDefault();
              commitValue();
            }
          });
        }
      });
      app.querySelectorAll("[data-sms-sort]").forEach(function (el) {
        el.addEventListener("click", function () {
          var key = el.getAttribute("data-sms-sort");
          var s = smsSortState();
          var dir = s.key === key ? ((s.dir || 0) % 3) + 1 : 1;
          if (dir === 3) dir = 0;
          state.smsSort = dir === 0 ? { key: null, dir: 0 } : { key: key, dir: dir };
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-sms-thf]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          if (e.target && e.target.closest && e.target.closest(".thf-menu")) return;
          var key = el.getAttribute("data-sms-thf");
          var menu = app.querySelector('[data-sms-thf-menu="' + key + '"]');
          if (!menu) return;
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
      app.querySelectorAll("[data-sms-thf-opt]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var menu = el.closest(".thf-menu");
          var key = menu ? menu.getAttribute("data-sms-thf-menu") : "";
          if (!key) return;
          f[key] = el.getAttribute("data-sms-thf-opt") || "";
          state.page[route] = 1;
          render();
        });
      });
      app.querySelectorAll("[data-edit-sms]").forEach(function (el) {
        el.addEventListener("click", function () {
          var msg = smsFindMessageById(el.getAttribute("data-edit-sms"));
          if (!msg) return;
          smsOpenEditor(msg);
        });
      });
      app.querySelectorAll("[data-view-sms]").forEach(function (el) {
        el.addEventListener("click", function () {
          var msg = smsFindMessageById(el.getAttribute("data-view-sms"));
          if (!msg) return;
          smsOpenDetail(msg);
        });
      });
      app.querySelectorAll("[data-del-sms]").forEach(function (el) {
        el.addEventListener("click", function () {
          var id = el.getAttribute("data-del-sms");
          var msg = smsFindMessageById(id);
          if (!msg) return;
          var mask = openModal({
            title: "删除短信",
            size: "modal--sm",
            body: "确定删除短信吗？",
            footer:
              '<button class="btn btn--ghost" data-cancel>取消</button>' +
              '<button class="btn btn--danger" data-ok>删除</button>'
          });
          mask.querySelector("[data-cancel]").addEventListener("click", function () {
            closeModal(mask);
          });
          mask.querySelector("[data-ok]").addEventListener("click", function () {
            D.sms = D.sms.filter(function (x) {
              return String(x.id) !== String(id);
            });
            closeModal(mask);
            toast("短信已删除");
            render();
          });
        });
      });
      var cb = document.getElementById("btn-sms-create");
      if (cb) {
        cb.addEventListener("click", function () {
          smsOpenEditor(null);
        });
      }
      bindPagination(app.querySelector("#page-sms"), route, smsListData().total, fitRows(155));
    }
  };

  /* ---- 订单管理 ---- */
  ROUTES["order/list"] = {
    render: function () {
      var route = "order/list";
      var pageSize = fitRows(230);
      var data = orderMainListData();
      var rows = data.rows;
      var total = data.total;
      var pages = Math.max(1, Math.ceil(total / pageSize));
      var cur = Math.min(state.page[route] || 1, pages);
      state.page[route] = cur;
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead("订单管理", "订单、支付与发票状态查询") +
        filterBar(
          [
            '<div class="search-input search-input--long">' + icon("search") + '<input class="input" placeholder="请输入订单编号/经办人/用户ID/手机号"></div>',
            '<div class="filter-item"><label>订单时间</label><span class="date-range"><input class="input" data-order-main-f="timeStart" placeholder="开始日期" value="' + esc(data.f.timeStart || "") + '"><span class="dash">-</span><input class="input" data-order-main-f="timeEnd" placeholder="结束日期" value="' + esc(data.f.timeEnd || "") + '"></span></div>',
            orderMainLinkedFilterHtml(data.f)
          ],
          orderMainSummaryHtml(rows) + '<button class="btn btn--primary" id="btn-order-export">' + icon("download") + "导出</button>"
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table table--standard-head order-main-table"><thead><tr>' +
        orderMainTheadHtml(route) +
        "</tr></thead><tbody>";
      if (!slice.length) {
        html += '<tr><td colspan="13"><div class="table-empty">暂无数据</div></td></tr>';
      } else {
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
            '<td class="order-invoice-status-td">' + orderInvoiceCellHtml(o) + "</td>" +
            '<td><span class="link" data-order-detail="' + esc(o.no) + '">详情</span></td></tr>';
        });
      }
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-order">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      bindMainOrderHeader(route);
      var f = state.filter[route] || (state.filter[route] = {});
      app.querySelectorAll("[data-order-main-f]").forEach(function (el) {
        var field = el.getAttribute("data-order-main-f");
        var commitValue = function () {
          var val = normalizeDateValue(el.value) || String(el.value || "").trim();
          if (val === (f[field] || "")) return;
          f[field] = val;
          state.page[route] = 1;
          render();
        };
        el.addEventListener("change", commitValue);
        el.addEventListener("input", commitValue);
      });
      var linkedClear = app.querySelector("[data-order-linked-clear]");
      if (linkedClear) {
        linkedClear.addEventListener("click", function () {
          delete f.orderNos;
          state.page[route] = 1;
          render();
        });
      }
      app.querySelectorAll("[data-order-detail]").forEach(function (el) {
        el.addEventListener("click", function () {
          var o = D.orders.find(function (x) {
            return x.no === el.getAttribute("data-order-detail");
          });
          if (o) openOrderDetail(o);
        });
      });
      app.querySelectorAll("[data-order-invoice-upload]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          var o = D.orders.find(function (x) {
            return x.no === el.getAttribute("data-order-invoice-upload");
          });
          if (o) openInvoiceUpload(o, null, render);
        });
      });
      app.querySelectorAll("[data-order-invoice-view]").forEach(function (el) {
        el.addEventListener("click", function (e) {
          e.stopPropagation();
          var o = D.orders.find(function (x) {
            return x.no === el.getAttribute("data-order-invoice-view");
          });
          if (o) openInvoiceView(orderInvoiceViewTargetForOrder(o));
        });
      });
      var ex = document.getElementById("btn-order-export");
      if (ex) {
        ex.addEventListener("click", function () {
          toast("导出任务已创建，请稍后下载");
        });
      }
      bindPagination(app.querySelector("#page-order"), route, orderMainListData().total, fitRows(230));
      if (state.orderNoticeInvoice && Array.isArray(state.orderNoticeInvoice.orderNos)) {
        var autoInvoice = state.orderNoticeInvoice;
        state.orderNoticeInvoice = null;
        var linkedOrders = ordersByNos(autoInvoice.orderNos);
        if (!linkedOrders.length) {
          toast("未找到关联订单");
        } else if (orderInvoiceGroupStatus(linkedOrders) === "已开票") {
          openInvoiceView(linkedOrders);
        } else {
          openInvoiceUpload(linkedOrders, null, render);
        }
      }
    }
  };

  function orderDetailValue(value) {
    return esc(value == null || value === "" ? "-" : value);
  }

  function orderDetailCountText(value) {
    if (value == null || value === "" || value === "-") return "-";
    return numVal(value) + " 次";
  }

  function orderDetailAmountText(value, highlight) {
    return '<span class="' + (highlight ? "order-detail-money order-detail-money--highlight" : "order-detail-money") + '">￥' + esc(money(value)) + "</span>";
  }

  function orderDetailField(label, valueHtml) {
    return '<div class="desc-item"><div class="k">' + esc(label) + '</div><div class="v">' + valueHtml + "</div></div>";
  }

  function orderDetailSection(title, fields, extraClass) {
    return (
      '<section class="user-detail-card order-detail-card ' + (extraClass || "") + '">' +
      '<div class="user-detail-card-head"><div class="user-detail-title">' + esc(title) + "</div></div>" +
      '<div class="desc-grid order-detail-desc-grid">' +
      fields.join("") +
      "</div></section>"
    );
  }

  function orderDetailApiByName(name) {
    return D.apis.find(function (api) {
      return api.name === name;
    }) || null;
  }

  function orderDetailDiscount(o) {
    var amount = parseFloat(o.amount) || 0;
    var paid = parseFloat(o.paidAmount) || 0;
    return Math.max(0, amount - paid);
  }

  function orderDetailPayTime(o) {
    return o.payTime || (o.status === "已支付" ? o.time : "-");
  }

  function orderDetailPriceText(api) {
    if (!api) return "-";
    return "￥" + money(api.price) + "/次";
  }

  function orderDetailPackagePrice(api) {
    if (!api) return "-";
    if (api.priceItems && api.priceItems.length) {
      var sorted = api.priceItems.slice().sort(function (a, b) {
        var diff = apiPriceAmountValue(a) - apiPriceAmountValue(b);
        if (diff === 0) diff = apiPriceCountValue(a) - apiPriceCountValue(b);
        return diff;
      });
      var pkg = sorted[0];
      return "￥" + money(pkg.amount) + " / " + numVal(pkg.count) + "次";
    }
    return orderDetailPriceText(api);
  }

  function orderDetailInterfaceFee(api, o) {
    if (!api) return "-";
    var price = parseFloat(api.price);
    var count = parseFloat(o.openCount);
    if (!isNaN(price) && !isNaN(count)) return "￥" + money(price * count);
    return orderDetailPackagePrice(api);
  }

  function orderDetailYearPackagePrice(o) {
    return "￥" + money(o.amount) + " / " + numVal(o.openCount) + "次";
  }

  function orderDetailYearFee(o) {
    return "￥" + money(o.amount);
  }

  function orderDetailInterfaceNameCell(name, o) {
    var api = orderDetailApiByName(name);
    return (
      '<div class="order-detail-interface-main">' +
      '<div class="order-detail-interface-name">' + esc(name) + "</div>" +
      '<div class="order-detail-interface-meta">接口价格：' + esc(orderDetailPriceText(api)) + "</div>" +
      '<div class="order-detail-interface-meta">套餐购买额度：' + esc(orderDetailCountText(o.openCount)) + "</div>" +
      "</div>"
    );
  }

  function orderDetailInterfaceSection(o) {
    if (o.type !== "接口套餐" && o.type !== "包年套餐") return "";
    var rows = "";
    if (o.type === "包年套餐") {
      rows =
        "<tr>" +
        '<td><div class="order-detail-interface-main">' +
        '<div class="order-detail-interface-name">包年套餐</div>' +
        '<div class="order-detail-interface-meta">接口价格：' + esc(orderDetailYearPackagePrice(o)) + "</div>" +
        '<div class="order-detail-interface-meta">套餐购买额度：' + esc(orderDetailCountText(o.openCount)) + "</div>" +
        "</div></td>" +
        '<td class="order-detail-fee-cell">' + esc(orderDetailYearFee(o)) + "</td>" +
        "</tr>";
    } else {
      var interfaces = o.interfaces && o.interfaces.length ? o.interfaces : [];
      rows = interfaces.length
        ? interfaces
            .map(function (name) {
              var api = orderDetailApiByName(name);
              return (
                "<tr>" +
                "<td>" + orderDetailInterfaceNameCell(name, o) + "</td>" +
                '<td class="order-detail-fee-cell">' + esc(orderDetailInterfaceFee(api, o)) + "</td>" +
                "</tr>"
              );
            })
            .join("")
        : '<tr><td colspan="2"><div class="table-empty">暂无接口数据</div></td></tr>';
    }
    return (
      '<section class="user-detail-card order-detail-card order-detail-interface-card">' +
      '<div class="user-detail-card-head"><div class="user-detail-title">接口详情</div></div>' +
      '<div class="order-detail-table-wrap">' +
      '<table class="table table--standard-head order-detail-interface-table"><thead><tr>' +
      "<th>接口名称</th><th>资费</th>" +
      "</tr></thead><tbody>" +
      rows +
      "</tbody></table></div></section>"
    );
  }

  function orderInvoiceCellHtml(o) {
    var invoice = orderInvoice(o);
    var action = "";
    if (invoice === "申请中") {
      action =
        '<button type="button" class="order-invoice-action" data-order-invoice-upload="' + esc(o.no) + '" title="上传发票" aria-label="上传发票">' +
        icon("upload") +
        "</button>";
    } else if (invoice === "已开票") {
      action =
        '<button type="button" class="order-invoice-action" data-order-invoice-view="' + esc(o.no) + '" title="查看发票" aria-label="查看发票">' +
        icon("eye") +
        "</button>";
    }
    return '<span class="order-invoice-status-cell">' + tag(invoice) + action + "</span>";
  }

  function orderInvoiceOrders(target) {
    if (Array.isArray(target)) {
      return target.filter(function (o) {
        return !!o;
      });
    }
    return target ? [target] : [];
  }

  function orderInvoicePrimary(target) {
    return orderInvoiceOrders(target)[0] || {};
  }

  function orderInvoiceGroupStatus(target) {
    var orders = orderInvoiceOrders(target);
    if (orders.some(function (o) { return orderInvoice(o) === "申请中"; })) return "申请中";
    if (orders.length && orders.every(function (o) { return orderInvoice(o) === "已开票"; })) return "已开票";
    if (orders.some(function (o) { return orderInvoice(o) === "已开票"; })) return "已开票";
    return orders.length ? orderInvoice(orders[0]) : "未申请";
  }

  function orderInvoiceGroupAmount(target) {
    return orderInvoiceOrders(target).reduce(function (sum, o) {
      return sum + orderInvoiceAmount(o);
    }, 0);
  }

  function orderInvoiceIssuedTime(target) {
    var orders = orderInvoiceOrders(target);
    var issued = orders.find(function (o) {
      return !!o.invoiceTime;
    });
    if (issued) return issued.invoiceTime;
    var paid = orders.find(function (o) {
      return orderDetailPayTime(o) !== "-";
    });
    return paid ? orderDetailPayTime(paid) : (orders[0] && orders[0].time) || "-";
  }

  function orderInvoiceUser(target) {
    var o = orderInvoicePrimary(target);
    return (
      D.users.find(function (u) {
        return String(u.id) === String(o.userId);
      }) || {}
    );
  }

  function orderInvoiceAmount(o) {
    var paid = parseFloat(o.paidAmount);
    var amount = parseFloat(o.amount);
    if (!isNaN(paid) && paid > 0) return paid;
    if (!isNaN(amount)) return amount;
    return 0;
  }

  function orderInvoiceApplyInfo(o) {
    var primary = orderInvoicePrimary(o);
    var u = orderInvoiceUser(o);
    return {
      type: primary.invoiceType || "普通发票",
      company: primary.invoiceCompany || u.customer || "北京笃威尔数字技术有限公司",
      taxNo: primary.invoiceTaxNo || "91110108MA01QCT15H",
      format: primary.invoiceFormat || "PDF格式",
      amount: orderInvoiceGroupAmount(o),
      address: primary.invoiceAddress || "--",
      phone: primary.invoicePhone || "--",
      bank: primary.invoiceBank || "--",
      bankNo: primary.invoiceBankNo || "--",
      remark: primary.invoiceRemark || "--"
    };
  }

  function orderInvoiceFileNames(o) {
    var orders = orderInvoiceOrders(o);
    var withFiles = orders.find(function (item) {
      return (Array.isArray(item.invoiceFileNames) && item.invoiceFileNames.length) || item.invoiceFileName;
    });
    if (withFiles && Array.isArray(withFiles.invoiceFileNames) && withFiles.invoiceFileNames.length) return withFiles.invoiceFileNames;
    if (withFiles && withFiles.invoiceFileName) return [withFiles.invoiceFileName];
    if (orders.length > 1) return ["合并订单电子发票.pdf"];
    return ["订单" + (orders[0] ? orders[0].no : "") + "-电子发票.pdf"];
  }

  function orderInvoiceInfoRow(label, valueHtml) {
    return '<div class="order-invoice-info-row"><span>' + esc(label) + "：</span><b>" + valueHtml + "</b></div>";
  }

  function orderInvoiceOrderTable(o) {
    var orders = orderInvoiceOrders(o);
    var rows = orders
      .map(function (item) {
        return (
          "<tr>" +
          "<td>" + esc(item.no) + "</td>" +
          "<td>" + esc(item.type) + "</td>" +
          '<td class="order-invoice-order-amount">￥' + esc(money(orderInvoiceAmount(item))) + "</td>" +
          "</tr>"
        );
      })
      .join("");
    if (orders.length > 1) {
      rows +=
        '<tr class="order-invoice-order-total">' +
        '<td colspan="2">合计</td>' +
        '<td class="order-invoice-order-amount">￥' + esc(money(orderInvoiceGroupAmount(orders))) + "</td>" +
        "</tr>";
    }
    return (
      '<table class="table table--standard-head order-invoice-order-table"><thead><tr>' +
      "<th>订单编号</th><th>购买套餐</th><th>实付金额</th>" +
      "</tr></thead><tbody>" +
      rows +
      "</tbody></table>"
    );
  }

  function orderInvoiceViewTargetForOrder(o) {
    if (!o || orderInvoice(o) !== "已开票" || !o.invoiceGroupId) return o;
    var group = D.orders.filter(function (item) {
      return item.invoiceGroupId === o.invoiceGroupId && orderInvoice(item) === "已开票";
    });
    return group.length > 1 ? group : o;
  }

  function orderInvoiceApplyKey(o) {
    var info = orderInvoiceApplyInfo(o);
    return [info.company, info.taxNo, info.format].join("|");
  }

  function uniqueInvoiceOrders(orders) {
    var seen = {};
    return orderInvoiceOrders(orders).filter(function (o) {
      if (!o || seen[o.no]) return false;
      seen[o.no] = true;
      return true;
    });
  }

  function orderInvoiceMergeCandidates(orders) {
    var currentOrders = uniqueInvoiceOrders(orders);
    var selected = {};
    currentOrders.forEach(function (o) {
      selected[o.no] = true;
    });
    var key = orderInvoiceApplyKey(currentOrders);
    return D.orders.filter(function (o) {
      return !selected[o.no] && orderInvoice(o) === "申请中" && orderInvoiceApplyKey(o) === key;
    });
  }

  function orderInvoiceMergeActionHtml(o, mode) {
    if (mode === "view") {
      return '<div class="order-invoice-order-head"><div class="order-invoice-section-title">关联订单</div></div>';
    }
    if (mode !== "upload") return "";
    var count = orderInvoiceMergeCandidates(o).length;
    return (
      '<div class="order-invoice-order-head">' +
      '<div class="order-invoice-section-title">关联订单</div>' +
      '<button type="button" class="btn btn--sm order-invoice-merge-btn" data-invoice-merge-orders>' +
      icon("plus") +
      "添加合并订单" +
      (count ? '<span>' + count + "笔可选</span>" : "") +
      "</button>" +
      "</div>"
    );
  }

  function orderInvoiceAttachmentListHtml(o) {
    return (
      '<div class="order-invoice-attachment-list">' +
      orderInvoiceFileNames(o)
        .map(function (fileName, index) {
          return (
            '<div class="order-invoice-attachment-row">' +
            '<span class="order-invoice-attachment-icon">' + icon("invoice") + "</span>" +
            '<span class="order-invoice-attachment-name" title="' + esc(fileName) + '">' + esc(fileName) + "</span>" +
            '<span class="order-invoice-attachment-actions">' +
            '<button type="button" class="order-invoice-attachment-action" data-invoice-preview="' + index + '" title="预览" aria-label="预览发票">' + icon("eye") + "</button>" +
            '<button type="button" class="order-invoice-attachment-action" data-invoice-download="' + index + '" title="下载" aria-label="下载发票">' + icon("download") + "</button>" +
            "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function orderInvoiceApplicationHtml(o, mode) {
    var info = orderInvoiceApplyInfo(o);
    var orders = orderInvoiceOrders(o);
    var issuedTime = orderInvoiceIssuedTime(o);
    return (
      '<div class="order-invoice-layout">' +
      (mode === "view" ? '<div class="order-invoice-issued-time">开票时间：' + esc(issuedTime) + "</div>" : "") +
      '<section class="order-invoice-panel">' +
      '<div class="order-invoice-section-title">发票申请信息</div>' +
      '<div class="order-invoice-info-grid">' +
      orderInvoiceInfoRow("发票类型", esc(info.type)) +
      orderInvoiceInfoRow("公司名称", esc(info.company)) +
      orderInvoiceInfoRow("纳税人识别号", esc(info.taxNo)) +
      orderInvoiceInfoRow("发票格式", esc(info.format)) +
      '<details class="order-invoice-extra-collapse">' +
      '<summary><span>选填信息</span><em>地址、电话、备注等</em><i>' + icon("chevronDown") + "</i></summary>" +
      '<div class="order-invoice-extra-grid">' +
      orderInvoiceInfoRow("公司地址", esc(info.address)) +
      orderInvoiceInfoRow("公司电话", esc(info.phone)) +
      orderInvoiceInfoRow("开户行", esc(info.bank)) +
      orderInvoiceInfoRow("开户行账号", esc(info.bankNo)) +
      orderInvoiceInfoRow("备注", esc(info.remark)) +
      "</div></details></div>" +
      '<div class="order-invoice-amount-row"><span>开票金额：</span><b>￥' +
      esc(money(info.amount)) +
      '</b><em>共1张发票' + (orders.length > 1 ? " · 关联" + orders.length + "笔订单" : "") + "</em></div>" +
      orderInvoiceMergeActionHtml(o, mode) +
      '<div class="order-invoice-table-wrap">' +
      orderInvoiceOrderTable(o) +
      "</div>" +
      "</section>" +
      (mode === "view"
        ? '<section class="order-invoice-panel order-invoice-attachment-panel">' +
          '<div class="order-invoice-section-title">发票附件</div>' +
          orderInvoiceAttachmentListHtml(o) +
          "</section>"
        : '<section class="order-invoice-panel order-invoice-upload-panel">' +
          '<div class="order-invoice-upload-head">' +
          '<div class="order-invoice-section-title">附件回执</div>' +
          '<button type="button" class="btn btn--sm order-invoice-add-btn" data-invoice-add-file>' + icon("plus") + "上传附件</button>" +
          "</div>" +
          '<div class="order-invoice-requirement">请按用户提交的发票信息开具，可上传发票及随票票据，附件支持 PDF、XML、OFD 格式。</div>' +
          '<div class="order-invoice-upload-fields">' +
          '<label class="order-invoice-upload-box">' +
          '<input type="file" data-invoice-file accept=".pdf,.xml,.ofd" multiple hidden>' +
          '<span class="order-invoice-upload-plus">' + icon("plus") + "</span>" +
          '<span class="order-invoice-upload-text" data-invoice-file-name>点击添加，或拖拽至此处</span>' +
          '<em>可上传多个文件，支持 PDF、XML、OFD 格式</em>' +
          "</label>" +
          '<div class="order-invoice-file-list" data-invoice-file-list></div>' +
          "</div></section>") +
      "</div>"
    );
  }

  function updateOrderDetailAfterInvoiceUpload(detailMask) {
    if (!detailMask) return;
    var uploadBtn = detailMask.querySelector("[data-upload-invoice]");
    if (uploadBtn && uploadBtn.parentNode) uploadBtn.parentNode.removeChild(uploadBtn);
  }

  function applyInvoiceMergeGroup(orders) {
    var list = uniqueInvoiceOrders(orders);
    if (!list.length) return list;
    var existing = list.find(function (o) {
      return !!o.invoiceGroupId;
    });
    var groupId = existing ? existing.invoiceGroupId : "INV-MERGE-" + String(Date.now()).slice(-8);
    var info = orderInvoiceApplyInfo(list[0]);
    list.forEach(function (o) {
      o.invoiceGroupId = groupId;
      o.invoiceCompany = info.company;
      o.invoiceTaxNo = info.taxNo;
      o.invoiceFormat = info.format;
      if (!o.invoiceRemark || o.invoiceRemark === "--") {
        o.invoiceRemark = "运营端已将多笔订单合并开票。";
      }
    });
    return list;
  }

  function openInvoiceMergeModal(currentOrders, onConfirm) {
    var orders = uniqueInvoiceOrders(currentOrders);
    var candidates = orderInvoiceMergeCandidates(orders);
    var candidateMap = {};
    candidates.forEach(function (o) {
      candidateMap[o.no] = o;
    });
    var rows = candidates.length
      ? candidates
          .map(function (o) {
            return (
              "<tr>" +
              '<td class="order-invoice-merge-check"><input type="checkbox" data-invoice-merge-check="' + esc(o.no) + '"></td>' +
              "<td>" + esc(o.no) + "</td>" +
              "<td>" + esc(o.account) + "</td>" +
              "<td>" + esc(o.type) + "</td>" +
              '<td class="order-invoice-order-amount">￥' + esc(money(orderInvoiceAmount(o))) + "</td>" +
              "<td>" + esc(o.time) + "</td>" +
              "</tr>"
            );
          })
          .join("")
      : '<tr><td colspan="6"><div class="table-empty">暂无可合并订单</div></td></tr>';
    var mask = openModal({
      title: "添加合并订单",
      size: "modal--invoice-merge",
      bodyClass: "order-invoice-merge-body",
      body:
        '<div class="order-invoice-merge-tip">仅展示同一发票抬头、同一纳税人识别号且状态为“申请中”的订单，确认后将与当前订单合并开具一张发票。</div>' +
        '<div class="order-invoice-table-wrap">' +
        '<table class="table table--standard-head order-invoice-merge-table"><thead><tr>' +
        "<th></th><th>订单编号</th><th>账号/手机号</th><th>订单类型</th><th>实付金额</th><th>订单时间</th>" +
        "</tr></thead><tbody>" +
        rows +
        "</tbody></table></div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-invoice-merge-ok>确认合并</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-invoice-merge-ok]").addEventListener("click", function () {
      var selected = Array.prototype.slice
        .call(mask.querySelectorAll("[data-invoice-merge-check]:checked"))
        .map(function (input) {
          return candidateMap[input.getAttribute("data-invoice-merge-check")];
        })
        .filter(Boolean);
      if (!selected.length) {
        toast("请选择需要合并的订单");
        return;
      }
      var merged = applyInvoiceMergeGroup(orders.concat(selected));
      closeModal(mask);
      onConfirm(merged);
    });
  }

  function openInvoiceUpload(o, detailMask, onUploaded) {
    var orders = uniqueInvoiceOrders(o);
    var selectedFiles = [];
    var allowedFileName = function (fileName) {
      return /\.(pdf|xml|ofd)$/i.test(fileName || "");
    };
    var mask = openModal({
      title: "发票开具",
      size: "modal--order-invoice",
      bodyClass: "order-invoice-body",
      body: orderInvoiceApplicationHtml(o, "upload"),
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-upload-invoice-ok>确认开票</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    var mergeBtn = mask.querySelector("[data-invoice-merge-orders]");
    if (mergeBtn) {
      mergeBtn.addEventListener("click", function () {
        openInvoiceMergeModal(orders, function (mergedOrders) {
          closeModal(mask);
          var f = state.filter["order/list"];
          if (f && Array.isArray(f.orderNos)) {
            f.orderNos = mergedOrders.map(function (order) {
              return order.no;
            });
          }
          openInvoiceUpload(mergedOrders, detailMask, onUploaded);
          render();
        });
      });
    }
    var updateSelectedFiles = function (files) {
      var incoming = Array.prototype.slice.call(files || []);
      var valid = incoming.filter(function (file) {
        return allowedFileName(file.name || file);
      });
      if (incoming.length && valid.length !== incoming.length) toast("仅支持 PDF、XML、OFD 格式");
      selectedFiles = selectedFiles.concat(valid);
      var nameEl = mask.querySelector("[data-invoice-file-name]");
      var listEl = mask.querySelector("[data-invoice-file-list]");
      var panel = mask.querySelector(".order-invoice-upload-panel");
      if (nameEl) nameEl.textContent = selectedFiles.length ? "已选择 " + selectedFiles.length + " 个文件" : "点击添加，或拖拽至此处";
      if (panel) panel.classList.toggle("has-files", selectedFiles.length > 0);
      if (listEl) {
        listEl.innerHTML = selectedFiles
          .map(function (file, index) {
            var fileName = file.name || String(file);
            return (
              '<div class="order-invoice-file-row" title="' + esc(fileName) + '">' +
              '<span class="order-invoice-file-row-icon">' + icon("invoice") + "</span>" +
              '<span class="order-invoice-file-row-name">' + esc(fileName) + "</span>" +
              '<button type="button" class="order-invoice-file-remove" data-invoice-file-remove="' + index + '" title="删除附件" aria-label="删除附件">' + icon("trash") + "</button>" +
              "</div>"
            );
          })
          .join("");
      }
      if (fileInput) fileInput.value = "";
    };
    var fileInput = mask.querySelector("[data-invoice-file]");
    var uploadBox = mask.querySelector(".order-invoice-upload-box");
    var addFileBtn = mask.querySelector("[data-invoice-add-file]");
    if (fileInput) {
      fileInput.addEventListener("change", function () {
        updateSelectedFiles(fileInput.files);
      });
    }
    if (addFileBtn) {
      addFileBtn.addEventListener("click", function () {
        if (fileInput) fileInput.click();
      });
    }
    var fileList = mask.querySelector("[data-invoice-file-list]");
    if (fileList) {
      fileList.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-invoice-file-remove]");
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        var index = parseInt(btn.getAttribute("data-invoice-file-remove"), 10);
        if (isNaN(index)) return;
        selectedFiles.splice(index, 1);
        updateSelectedFiles([]);
      });
    }
    if (uploadBox) {
      ["dragenter", "dragover"].forEach(function (type) {
        uploadBox.addEventListener(type, function (e) {
          e.preventDefault();
          uploadBox.classList.add("is-dragover");
        });
      });
      ["dragleave", "drop"].forEach(function (type) {
        uploadBox.addEventListener(type, function (e) {
          e.preventDefault();
          uploadBox.classList.remove("is-dragover");
        });
      });
      uploadBox.addEventListener("drop", function (e) {
        updateSelectedFiles(e.dataTransfer && e.dataTransfer.files);
      });
    }
    mask.querySelector("[data-upload-invoice-ok]").addEventListener("click", function () {
      var file = mask.querySelector("[data-invoice-file]");
      if (!selectedFiles.length && file && file.files && file.files.length) updateSelectedFiles(file.files);
      if (!selectedFiles.length) {
        toast("请选择发票附件");
        return;
      }
      var fileNames = selectedFiles.map(function (item) {
        return item.name || String(item);
      });
      var invoiceOrders = orders.length > 1 ? applyInvoiceMergeGroup(orders) : orders;
      invoiceOrders.forEach(function (order) {
        order.invoice = "已开票";
        order.invoiceFileNames = fileNames;
        order.invoiceFileName = fileNames[0];
        order.invoiceTime = nowStr();
      });
      closeModal(mask);
      updateOrderDetailAfterInvoiceUpload(detailMask);
      if (typeof onUploaded === "function") onUploaded(invoiceOrders.length === 1 ? invoiceOrders[0] : invoiceOrders);
      toast("发票已上传");
    });
  }

  function openInvoiceView(o) {
    var mask = openModal({
      title: "查看发票",
      size: "modal--order-invoice",
      bodyClass: "order-invoice-body",
      body: orderInvoiceApplicationHtml(o, "view"),
      footer: '<button class="btn btn--ghost" data-cancel>关闭</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelectorAll("[data-invoice-preview]").forEach(function (preview) {
      preview.addEventListener("click", function () {
        toast("发票预览已打开");
      });
    });
    mask.querySelectorAll("[data-invoice-download]").forEach(function (download) {
      download.addEventListener("click", function () {
        toast("发票下载任务已创建");
      });
    });
  }

  function openOrderDetail(o) {
    var summaryFields = [
      orderDetailField("订单编号", orderDetailValue(o.no)),
      orderDetailField("用户ID", orderDetailValue(o.userId)),
      orderDetailField("账号/手机号", orderDetailValue(o.account)),
      orderDetailField("订单类型", orderDetailValue(o.type)),
      orderDetailField("订单时间", orderDetailValue(o.time)),
      orderDetailField("支付时间", orderDetailValue(orderDetailPayTime(o))),
      orderDetailField("支付方式", orderDetailValue(o.payMethod)),
      orderDetailField("支付状态", tag(o.status))
    ];
    var payFields = [
      orderDetailField("订单金额", orderDetailAmountText(o.amount)),
      orderDetailField("优惠金额", orderDetailAmountText(orderDetailDiscount(o))),
      orderDetailField("实付金额", orderDetailAmountText(o.paidAmount, true))
    ];
    var mask = openModal({
      title: "订单详情 · " + o.no,
      size: "modal--order-detail",
      bodyClass: "order-detail-body",
      body:
        '<div class="order-detail-layout">' +
        orderDetailSection("订单概要", summaryFields, "order-detail-card--summary") +
        orderDetailSection("支付详情", payFields, "order-detail-card--payment") +
        orderDetailInterfaceSection(o) +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>关闭</button>' +
        (orderInvoice(o) === "申请中" ? '<button class="btn btn--primary" data-upload-invoice>' + icon("upload") + "上传发票</button>" : "")
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    var uploadBtn = mask.querySelector("[data-upload-invoice]");
    if (uploadBtn) {
      uploadBtn.addEventListener("click", function () {
        openInvoiceUpload(o, mask, render);
      });
    }
  }

  function ordersByNos(orderNos) {
    var nos = Array.isArray(orderNos) ? orderNos : [];
    return D.orders.filter(function (o) {
      return nos.indexOf(o.no) >= 0;
    });
  }

  function noticeInvoiceOrderNos(n) {
    if (Array.isArray(n.orderNos) && n.orderNos.length) return n.orderNos.slice();
    var matches = String(n.content || "").match(/\d{10,}/g);
    return matches || [];
  }

  function noticeInvoiceOrders(n) {
    return ordersByNos(noticeInvoiceOrderNos(n));
  }

  function noticeTypeMeta(n) {
    var typeMap = {
      invoice: ["notice-type--invoice", "invoice", "发票申请"],
      expire: ["notice-type--expire", "clock", "到期提醒"],
      count: ["notice-type--count", "warn", "次数不足"],
      balance: ["notice-type--balance", "wallet", "余额不足"]
    };
    return typeMap[n.type] || ["notice-type--expire", "bell", n.title || "消息通知"];
  }

  function noticeInvoiceActionHtml(n, index) {
    if (n.type !== "invoice") return "";
    var orders = noticeInvoiceOrders(n);
    if (!orders.length) return "";
    return (
      '<button type="button" class="btn btn--sm notice-invoice-action" data-notice-invoice="' + index + '">' +
      icon("chevron") +
      "去处理" +
      "</button>"
    );
  }

  function markNoticeRead(n) {
    if (n) n.read = true;
  }

  function openNoticeDetail(n) {
    markNoticeRead(n);
    render();
    var mask = openModal({
      title: n.title,
      body:
        "<p style='line-height:1.8;color:var(--text-2);font-size:14px'>" +
        esc(n.content) +
        "</p>" +
        '<p style="margin-top:12px;font-size:12px;color:var(--text-3)">' +
        esc(n.time) +
        "</p>",
      footer: '<button class="btn btn--primary" data-ok>知道了</button>'
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      closeModal(mask);
    });
  }

  function openNoticeInvoiceFlow(n) {
    var orderNos = noticeInvoiceOrderNos(n);
    if (!orderNos.length) {
      toast("未找到关联订单");
      return;
    }
    markNoticeRead(n);
    state.filter["order/list"] = { orderNos: orderNos };
    state.page["order/list"] = 1;
    state.orderNoticeInvoice = { orderNos: orderNos };
    currentRoute = "order/list";
    syncRouteHash(currentRoute);
    render();
  }

  function accountKey(a) {
    return String(a && a.account != null ? a.account : "");
  }

  function accountSelectedMap() {
    return state.accountSelected || (state.accountSelected = {});
  }

  function accountSelectedKeys() {
    var selected = accountSelectedMap();
    var alive = {};
    D.accounts.forEach(function (a) {
      alive[accountKey(a)] = true;
    });
    return Object.keys(selected).filter(function (key) {
      if (!selected[key] || !alive[key]) {
        delete selected[key];
        return false;
      }
      return true;
    });
  }

  function accountSortValue(row, key) {
    var a = row.item || row;
    return String(a[key] == null || a[key] === "" ? "-" : a[key]);
  }

  function accountListData() {
    var route = "admin/account";
    var f = state.filter[route] || (state.filter[route] = {});
    if (f.role && !D.roles.some(function (r) { return r.name === f.role; })) {
      f.role = "";
    }
    var rows = D.accounts.map(function (a, index) {
      return { item: a, index: index };
    });
    if (f.keyword) {
      var kw = String(f.keyword).toLowerCase();
      rows = rows.filter(function (row) {
        var a = row.item;
        return [a.account, a.name, a.phone].some(function (field) {
          return String(field || "").toLowerCase().indexOf(kw) >= 0;
        });
      });
    }
    if (f.status) {
      rows = rows.filter(function (row) {
        return row.item.status === f.status;
      });
    }
    if (f.role) {
      rows = rows.filter(function (row) {
        return row.item.role === f.role;
      });
    }
    if (f.timeStart || f.timeEnd) {
      rows = rows.filter(function (row) {
        return pushDateInRange(row.item.time, f.timeStart, f.timeEnd);
      });
    }
    var sort = state.orderSort[route] || {};
    if (sort.key && sort.dir) {
      var dir = sort.dir === 1 ? 1 : -1;
      rows = rows.slice().sort(function (a, b) {
        var av = accountSortValue(a, sort.key);
        var bv = accountSortValue(b, sort.key);
        var cmp = av.localeCompare(bv, "zh-CN");
        return cmp * dir;
      });
    }
    return { rows: rows, total: rows.length, f: f };
  }

  function accountBatchSetStatus(status) {
    var keys = accountSelectedKeys();
    if (!keys.length) return;
    var selected = {};
    keys.forEach(function (key) {
      selected[key] = true;
    });
    D.accounts.forEach(function (a) {
      if (selected[accountKey(a)]) a.status = status;
    });
    state.accountSelected = {};
    toast("已" + (status === "正常" ? "启用" : "禁用") + keys.length + " 个账号");
    render();
  }

  function accountBatchDelete() {
    var keys = accountSelectedKeys();
    if (!keys.length) return;
    var mask = openModal({
      title: "批量删除账号",
      size: "modal--sm",
      body: "确定删除已选的 " + keys.length + " 个账号吗？",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--danger" data-ok>删除</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      var selected = {};
      keys.forEach(function (key) {
        selected[key] = true;
      });
      for (var i = D.accounts.length - 1; i >= 0; i--) {
        if (selected[accountKey(D.accounts[i])]) D.accounts.splice(i, 1);
      }
      state.accountSelected = {};
      closeModal(mask);
      toast("账号已删除");
      render();
    });
  }

  /* ---- 账号管理 ---- */
  ROUTES["admin/account"] = {
    render: function () {
      var route = "admin/account";
      var data = accountListData();
      var rows = data.rows;
      var total = data.total;
      var f = data.f;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(195);
      var pages = Math.max(1, Math.ceil(total / pageSize));
      if (cur > pages) {
        cur = pages;
        state.page[route] = cur;
      }
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var selected = accountSelectedMap();
      var visibleKeys = slice.map(function (row) {
        return accountKey(row.item);
      });
      var allVisibleSelected = !!visibleKeys.length && visibleKeys.every(function (key) {
        return !!selected[key];
      });
      var someVisibleSelected = visibleKeys.some(function (key) {
        return !!selected[key];
      });
      var selectedCount = accountSelectedKeys().length;
      var batchDisabled = selectedCount ? "" : " disabled";
      var html =
        pageHead(
          "账号管理",
          "管理后台登录账号与角色分配",
          '<button class="btn btn--primary" id="btn-add-account">' + icon("plus") + "创建账号</button>"
        ) +
        filterBar(
          [
            '<div class="search-input search-input--long">' + icon("search") + '<input class="input" data-account-f="keyword" placeholder="输入管理员账号/手机号或名称" value="' + esc(f.keyword || "") + '"></div>',
            '<div class="filter-item"><label>创建时间</label><span class="date-range"><input class="input" data-account-f="timeStart" placeholder="开始日期" value="' + esc(f.timeStart || "") + '"><span class="dash">-</span><input class="input" data-account-f="timeEnd" placeholder="结束日期" value="' + esc(f.timeEnd || "") + '"></span></div>'
          ],
          '<div class="account-batch-actions">' +
            '<button class="btn btn--sm btn--account-batch" data-account-batch="enable"' + batchDisabled + ">启用</button>" +
            '<button class="btn btn--sm btn--account-batch" data-account-batch="disable"' + batchDisabled + ">禁用</button>" +
            '<button class="btn btn--sm btn--account-batch btn--account-batch-danger" data-account-batch="delete"' + batchDisabled + ">删除</button>" +
          "</div>"
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table table--standard-head account-table"><thead><tr>' +
        '<th class="account-check-col"><input type="checkbox" data-account-check-all data-account-check-some="' + (someVisibleSelected && !allVisibleSelected ? "1" : "") + '"' + (allVisibleSelected ? " checked" : "") + "></th>" +
        "<th>管理员姓名</th><th>账号</th><th>绑定手机号</th>" +
        orderThHtml(route, "role", "角色名称", optionItems(D.roles.map(function (r) { return r.name; })), { sort: false }) +
        orderThHtml(route, "status", "状态", optionItems(["正常", "停用"]), { sort: false }) +
        orderThHtml(route, "time", "创建时间", [], { filter: false }) +
        "<th>操作</th></tr></thead><tbody>";
      if (!slice.length) {
        html += '<tr><td colspan="8"><div class="table-empty">暂无数据</div></td></tr>';
      }
      slice.forEach(function (row) {
        var a = row.item;
        var i = row.index;
        var key = accountKey(a);
        var checked = selected[key] ? " checked" : "";
        html +=
          '<tr' + (checked ? ' class="is-selected"' : "") + '><td class="account-check-col"><input type="checkbox" data-account-check="' + esc(key) + '"' + checked + "></td>" +
          "<td class='cell-main'>" + esc(a.name) + "</td>" +
          "<td>" + esc(a.account) + "</td>" +
          "<td>" + esc(a.phone) + "</td>" +
          "<td>" + esc(a.role) + "</td>" +
          "<td>" + tag(a.status) + "</td>" +
          "<td>" + esc(a.time) + "</td>" +
          '<td><div class="ops ops--icon admin-ops">' +
          '<span class="link link--icon" data-edit-account="' + i + '" title="编辑" aria-label="编辑">' + icon("edit") + "</span>" +
          '<span class="link link--icon" data-reset-account="' + i + '" title="重置密码" aria-label="重置密码">' + icon("key") + "</span>" +
          '<span class="link link--icon' + (a.status === "正常" ? " text-danger" : "") + '" data-toggle-account="' + i + '" title="' + (a.status === "正常" ? "禁用" : "启用") + '" aria-label="' + (a.status === "正常" ? "禁用" : "启用") + '">' + icon(a.status === "正常" ? "ban" : "check") + "</span>" +
          '<span class="link link--icon text-danger" data-del-account="' + i + '" title="删除" aria-label="删除">' + icon("trash") + "</span>" +
          "</div></td></tr>";
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-account">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      var f = state.filter[route] || (state.filter[route] = {});
      bindMainOrderHeader(route);
      app.querySelectorAll("[data-account-f]").forEach(function (el) {
        var field = el.getAttribute("data-account-f");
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
        var commitDate = function () {
          var val = normalizeDateValue(el.value) || String(el.value || "").trim();
          if (val === (f[field] || "")) return;
          f[field] = val;
          state.page[route] = 1;
          render();
        };
        el.addEventListener("input", commitDate);
        el.addEventListener("change", commitDate);
        el.addEventListener("blur", commitDate);
      });
      var all = app.querySelector("[data-account-check-all]");
      if (all) {
        all.indeterminate = all.getAttribute("data-account-check-some") === "1";
        all.addEventListener("change", function () {
          var selected = accountSelectedMap();
          app.querySelectorAll("[data-account-check]").forEach(function (box) {
            var key = box.getAttribute("data-account-check");
            if (all.checked) selected[key] = true;
            else delete selected[key];
          });
          render();
        });
      }
      app.querySelectorAll("[data-account-check]").forEach(function (el) {
        el.addEventListener("change", function () {
          var key = el.getAttribute("data-account-check");
          var selected = accountSelectedMap();
          if (el.checked) selected[key] = true;
          else delete selected[key];
          render();
        });
      });
      app.querySelectorAll("[data-account-batch]").forEach(function (el) {
        el.addEventListener("click", function () {
          var action = el.getAttribute("data-account-batch");
          if (action === "enable") accountBatchSetStatus("正常");
          if (action === "disable") accountBatchSetStatus("停用");
          if (action === "delete") accountBatchDelete();
        });
      });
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
            delete accountSelectedMap()[accountKey(a)];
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
      app.querySelectorAll("[data-reset-account]").forEach(function (el) {
        el.addEventListener("click", function () {
          openAccountPasswordModal(D.accounts[parseInt(el.getAttribute("data-reset-account"), 10)]);
        });
      });
      var add = document.getElementById("btn-add-account");
      if (add) {
        add.addEventListener("click", function () {
          openAccountModal(null);
        });
      }
      bindPagination(app.querySelector("#page-account"), route, accountListData().total, fitRows(195));
    }
  };

  function openAccountModal(account) {
    var rows = account
      ? '<div class="account-form-row account-form-row--static"><label>账号：</label><div class="account-static-value"><b>' + esc(account.account) + '</b><span>当前编辑账号</span></div></div>' +
        '<div class="account-form-row"><label><span class="req">*</span>绑定手机号：</label><input class="input" value="' + esc(account.phone) + '" placeholder="请输入手机号"></div>' +
        '<div class="account-form-row"><label><span class="req">*</span>管理员姓名：</label><input class="input" value="' + esc(account.name) + '" placeholder="请输入姓名"></div>'
      : '<div class="account-form-row"><label><span class="req">*</span>绑定手机号：</label><input class="input" placeholder="请输入手机号"></div>' +
        '<div class="account-form-row"><label><span class="req">*</span>账号：</label><input class="input" placeholder="请输入5~18位字母、数字或符号"></div>' +
        '<div class="account-form-row"><label><span class="req">*</span>管理员姓名：</label><input class="input" placeholder="请输入姓名"></div>' +
        '<div class="account-form-row"><label><span class="req">*</span>初始密码：</label><input class="input" type="password" placeholder="请输入6~18位字母、数字或符号"></div>';
    var mask = openModal({
      title: account ? "编辑账号" : "创建账号",
      size: "modal--account",
      bodyClass: "account-modal-body",
      body:
        '<div class="account-form">' +
        rows +
        '<div class="account-form-row"><label><span class="req">*</span>角色名称：</label><select class="select">' + selectOptions(D.roles.map(function (r) { return r.name; }), account ? account.role : "", "请选择角色") + "</select></div>" +
        '<div class="account-form-row account-form-row--status"><label><span class="req">*</span>状态：</label><div class="radio-group account-status-radios"><label class="radio"><input type="radio" name="acc-status" ' + (!account || account.status === "正常" ? "checked" : "") + ">正常</label><label class=\"radio\"><input type=\"radio\" name=\"acc-status\"" + (account && account.status === "停用" ? " checked" : "") + ">停用</label></div></div>" +
        "</div>",
      footer:
        '<button class="btn btn--modal-muted account-modal-btn" data-cancel>取消</button>' +
        '<button class="btn btn--primary account-modal-btn" data-save>保存</button>'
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

  function openAccountPasswordModal(account) {
    if (!account) return;
    var mask = openModal({
      title: "重置密码",
      size: "modal--account-password",
      bodyClass: "account-password-body",
      body:
        '<div class="account-password-form">' +
        '<label><span class="req">*</span>新密码：</label>' +
        '<input class="input" data-new-password type="password" placeholder="请输入6~18位字母、数字或符号">' +
        "</div>",
      footer:
        '<button class="btn btn--modal-muted account-modal-btn" data-cancel>取消</button>' +
        '<button class="btn btn--primary account-modal-btn" data-save>保存</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      var input = mask.querySelector("[data-new-password]");
      var pwd = input ? input.value.trim() : "";
      if (!/^[\x21-\x7e]{6,18}$/.test(pwd)) {
        toast("请输入6~18位字母、数字或符号");
        if (input) input.focus();
        return;
      }
      account.passwordUpdatedAt = nowStr();
      closeModal(mask);
      toast("账号 " + account.account + " 密码已重置");
    });
  }

  function roleKey(role) {
    return String(role && role.name != null ? role.name : "");
  }

  function roleSelectedMap() {
    return state.roleSelected || (state.roleSelected = {});
  }

  function roleSelectedKeys() {
    var selected = roleSelectedMap();
    var alive = {};
    D.roles.forEach(function (r) {
      alive[roleKey(r)] = true;
    });
    return Object.keys(selected).filter(function (key) {
      if (!selected[key] || !alive[key]) {
        delete selected[key];
        return false;
      }
      return true;
    });
  }

  function roleAccounts(roleName) {
    return D.accounts.filter(function (a) {
      return a.role === roleName;
    });
  }

  function roleListAccountCount(roleName) {
    return roleAccounts(roleName).length;
  }

  function roleSelectedRoles() {
    var keys = roleSelectedKeys();
    var selected = {};
    keys.forEach(function (key) {
      selected[key] = true;
    });
    return D.roles.filter(function (r) {
      return selected[roleKey(r)];
    });
  }

  function roleBlockedAccounts(roles) {
    var roleSet = {};
    roles.forEach(function (r) {
      roleSet[r.name] = true;
    });
    return D.accounts.filter(function (a) {
      return roleSet[a.role];
    });
  }

  function openRoleAssociationBlock(actionLabel, roles, accounts) {
    var roleNames = roles.map(function (r) {
      return r.name;
    });
    var rows = accounts
      .map(function (a) {
        return (
          "<tr>" +
          "<td>" + esc(a.role) + "</td>" +
          "<td>" + esc(a.account) + "</td>" +
          "<td>" + esc(a.name) + "</td>" +
          "<td>" + esc(a.phone) + "</td>" +
          "<td>" + tag(a.status) + "</td>" +
          "</tr>"
        );
      })
      .join("");
    var mask = openModal({
      title: "无法" + actionLabel + "角色",
      size: "modal--role-account-block",
      body:
        '<div class="role-block-tip">角色「' + esc(roleNames.join("、")) + "」已关联账号，不能" + esc(actionLabel) + "。请先删除关联账号，或将关联账号调整至其他角色后再操作。</div>" +
        '<div class="role-block-table-wrap"><table class="table table--standard-head role-block-table"><thead><tr><th>关联角色</th><th>账号</th><th>管理员姓名</th><th>绑定手机号</th><th>状态</th></tr></thead><tbody>' + rows + "</tbody></table></div>",
      footer: '<button class="btn btn--primary" data-ok>知道了</button>'
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      closeModal(mask);
    });
  }

  function ensureRolesCanModify(actionLabel, roles) {
    if (!roles.length) return false;
    var accounts = roleBlockedAccounts(roles);
    if (accounts.length) {
      var relatedRoleNames = {};
      accounts.forEach(function (a) {
        relatedRoleNames[a.role] = true;
      });
      openRoleAssociationBlock(
        actionLabel,
        roles.filter(function (r) {
          return relatedRoleNames[r.name];
        }),
        accounts
      );
      return false;
    }
    var builtin = roles.filter(function (r) {
      return r.builtin;
    });
    if (builtin.length) {
      toast("内置角色不能" + actionLabel);
      return false;
    }
    return true;
  }

  function roleBatchSetStatus(status) {
    var roles = roleSelectedRoles();
    if (!ensureRolesCanModify(status === "正常" ? "启用" : "禁用", roles)) return;
    roles.forEach(function (r) {
      r.status = status;
    });
    state.roleSelected = {};
    toast("已" + (status === "正常" ? "启用" : "禁用") + roles.length + " 个角色");
    render();
  }

  function roleBatchDelete() {
    var roles = roleSelectedRoles();
    if (!ensureRolesCanModify("删除", roles)) return;
    var names = {};
    roles.forEach(function (r) {
      names[r.name] = true;
    });
    var mask = openModal({
      title: "批量删除角色",
      size: "modal--sm",
      body: "确定删除已选的 " + roles.length + " 个角色吗？",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--danger" data-ok>删除</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-ok]").addEventListener("click", function () {
      for (var i = D.roles.length - 1; i >= 0; i--) {
        if (names[D.roles[i].name]) D.roles.splice(i, 1);
      }
      state.roleSelected = {};
      closeModal(mask);
      toast("角色已删除");
      render();
    });
  }

  function jumpToAccountRoleFilter(roleName) {
    var f = state.filter["admin/account"] || (state.filter["admin/account"] = {});
    f.role = roleName;
    state.page["admin/account"] = 1;
    state.accountSelected = {};
    currentRoute = "admin/account";
    syncRouteHash("admin/account");
    render();
  }

  function roleSortValue(row, key) {
    var r = row.item || row;
    return String(r[key] == null || r[key] === "" ? "-" : r[key]);
  }

  function roleListData() {
    var route = "admin/role";
    var f = state.filter[route] || (state.filter[route] = {});
    var rows = D.roles.map(function (r, index) {
      return { item: r, index: index };
    });
    if (f.keyword) {
      var kw = String(f.keyword).toLowerCase();
      rows = rows.filter(function (row) {
        return String(row.item.name || "").toLowerCase().indexOf(kw) >= 0;
      });
    }
    if (f.status) {
      rows = rows.filter(function (row) {
        return row.item.status === f.status;
      });
    }
    if (f.timeStart || f.timeEnd) {
      rows = rows.filter(function (row) {
        return pushDateInRange(row.item.time, f.timeStart, f.timeEnd);
      });
    }
    var sort = state.orderSort[route] || {};
    if (sort.key && sort.dir) {
      var dir = sort.dir === 1 ? 1 : -1;
      rows = rows.slice().sort(function (a, b) {
        var av = roleSortValue(a, sort.key);
        var bv = roleSortValue(b, sort.key);
        var cmp = av.localeCompare(bv, "zh-CN");
        return cmp * dir;
      });
    }
    return { rows: rows, total: rows.length, f: f };
  }

  function rolePermDefaultChecked(role, kind, moduleId, pageId, actionName) {
    if (!role) return false;
    if (role.name === "无权限角色") return false;
    if (role.name === "超级管理员") return true;
    if (role.name === "销售") {
      if (kind === "module") return moduleId === "statistics" || moduleId === "user";
      if (kind === "page") return pageId === "statistics-api" || pageId === "user-list" || pageId === "invoke-list";
      return pageId === "user-list" && (actionName === "客户名称录入" || actionName === "回访记录");
    }
    if (kind === "module" || kind === "page") return true;
    return actionName !== "删除接口" && actionName !== "发布/删除消息" && actionName !== "新建/删除短信";
  }

  function rolePermScopeGroups(page) {
    if (!page) return [];
    var groups = page.permissionScopes || page.dataScopes || [];
    if (!groups.length && page.dataScope) {
      groups = [Object.assign({ id: "salesAssign", badge: "数据权限", defaultValue: "all", superDefault: "manage", salesDefault: "self" }, page.dataScope)];
    }
    return groups;
  }

  function rolePermScopeValue(role, group) {
    if (!group) return "";
    var scopeId = group.id || rolePermKey([group.title || "scope"]);
    if (role && role.permissionScopes && Object.prototype.hasOwnProperty.call(role.permissionScopes, scopeId)) {
      return role.permissionScopes[scopeId];
    }
    if (role && role.name === "超级管理员" && group.superDefault != null) return group.superDefault;
    if (role && role.name === "销售" && group.salesDefault != null) return group.salesDefault;
    if (group.defaultValue != null) return group.defaultValue;
    return group.options && group.options.length ? group.options[0].value : "";
  }

  function collectRolePermissionScopes(mask) {
    var scopes = {};
    if (!mask) return scopes;
    mask.querySelectorAll("[data-perm-scope]:checked").forEach(function (radio) {
      var scopeId = radio.getAttribute("data-perm-scope");
      if (scopeId) scopes[scopeId] = radio.value;
    });
    return scopes;
  }

  function rolePermAttr(role, kind, moduleId, pageId, actionName) {
    return rolePermDefaultChecked(role, kind, moduleId, pageId, actionName) ? " checked" : "";
  }

  function rolePermKey(parts) {
    return parts
      .map(function (part) {
        return encodeURIComponent(String(part == null ? "" : part).trim()).replace(/%/g, "");
      })
      .join("-")
      .replace(/[^\w-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "perm";
  }

  function rolePermissionHtml(role) {
    var tree = D.permTree || [];
    return (
      '<div class="role-permission-box">' +
      '<div class="role-permission-toolbar">' +
      '<span class="role-permission-toolbar-title">权限配置</span>' +
      '<span class="role-permission-toolbar-meta">模块 / 页面 / 功能 / 数据权限</span>' +
      "</div>" +
      '<div class="role-permission-tree" data-role-perm-tree>' +
      tree
        .map(function (module) {
          var moduleId = module.id || rolePermKey([module.name]);
          return (
            '<section class="role-perm-module" data-perm-module="' + esc(moduleId) + '">' +
            '<label class="role-perm-row role-perm-row--module">' +
            '<button class="role-perm-toggle" type="button" data-role-perm-collapse title="展开/收起" aria-label="展开/收起">' + icon("chevronDown") + "</button>" +
            '<input type="checkbox" data-perm-check="module" data-node-id="' + esc(moduleId) + '"' + rolePermAttr(role, "module", moduleId, "", "") + ">" +
            '<span class="role-perm-name">' + esc(module.name) + "</span>" +
            '<span class="role-perm-badge">模块</span>' +
            "</label>" +
            '<div class="role-perm-children">' +
            (module.pages || [])
              .map(function (page) {
                var pageId = page.id || rolePermKey([moduleId, page.name]);
                var actions = page.actions || [];
                var scopeGroups = rolePermScopeGroups(page);
                return (
                  '<div class="role-perm-page" data-perm-page="' + esc(pageId) + '">' +
                  '<label class="role-perm-row role-perm-row--page">' +
                  '<span class="role-perm-indent"></span>' +
                  '<input type="checkbox" data-perm-check="page" data-module-id="' + esc(moduleId) + '" data-node-id="' + esc(pageId) + '"' + rolePermAttr(role, "page", moduleId, pageId, "") + ">" +
                  '<span class="role-perm-name">' + esc(page.name) + "</span>" +
                  '<span class="role-perm-badge role-perm-badge--view">页面查看</span>' +
                  "</label>" +
                  (actions.length || scopeGroups.length
                    ? '<div class="role-perm-actions">' +
                      actions
                        .map(function (action) {
                          var actionId = rolePermKey([moduleId, pageId, action]);
                          return (
                            '<label class="role-perm-action">' +
                            '<input type="checkbox" data-perm-check="action" data-module-id="' + esc(moduleId) + '" data-page-id="' + esc(pageId) + '" data-node-id="' + esc(actionId) + '"' + rolePermAttr(role, "action", moduleId, pageId, action) + ">" +
                            '<span>' + esc(action) + "</span>" +
                            '<span class="role-perm-badge role-perm-badge--action">功能</span>' +
                            "</label>"
                          );
                        })
                        .join("") +
                      scopeGroups
                        .map(function (group) {
                          var scopeId = group.id || rolePermKey([pageId, group.title || "scope"]);
                          var scopeValue = rolePermScopeValue(role, group);
                          return (
                            '<div class="role-perm-scope">' +
                            '<div class="role-perm-scope-title">' +
                            '<span class="role-perm-scope-dot"></span>' +
                            '<span>' + esc(group.title || "权限设置") + "</span>" +
                            '<span class="role-perm-badge role-perm-badge--scope">' + esc(group.badge || "数据权限") + "</span>" +
                            "</div>" +
                            '<div class="role-perm-scope-options">' +
                            (group.options || [])
                              .map(function (opt) {
                                return (
                                  '<label class="radio role-perm-scope-radio">' +
                                  '<input type="radio" name="role-scope-' + esc(pageId) + '-' + esc(scopeId) + '" data-perm-scope="' + esc(scopeId) + '" value="' + esc(opt.value) + '"' + (scopeValue === opt.value ? " checked" : "") + ">" +
                                  esc(opt.label) +
                                  "</label>"
                                );
                              })
                              .join("") +
                            "</div>" +
                            "</div>"
                          );
                        })
                        .join("") +
                      "</div>"
                    : "") +
                  "</div>"
                );
              })
              .join("") +
            "</div>" +
            "</section>"
          );
        })
        .join("") +
      "</div>" +
      "</div>"
    );
  }

  function bindRolePermissionTree(mask) {
    var tree = mask.querySelector("[data-role-perm-tree]");
    if (!tree) return;

    var syncPage = function (pageEl) {
      var pageCb = pageEl.querySelector('[data-perm-check="page"]');
      if (!pageCb) return;
      var actions = Array.prototype.slice.call(pageEl.querySelectorAll('[data-perm-check="action"]'));
      var checkedActions = actions.filter(function (cb) {
        return cb.checked;
      }).length;
      if (checkedActions && !pageCb.checked) pageCb.checked = true;
      pageCb.indeterminate = pageCb.checked && checkedActions > 0 && checkedActions < actions.length;
      if (!pageCb.checked) pageCb.indeterminate = false;
      pageEl.querySelectorAll("[data-perm-scope]").forEach(function (radio) {
        radio.disabled = !pageCb.checked;
      });
    };

    var syncModule = function (moduleEl) {
      var moduleCb = moduleEl.querySelector('[data-perm-check="module"]');
      if (!moduleCb) return;
      var children = Array.prototype.slice.call(moduleEl.querySelectorAll('[data-perm-check="page"], [data-perm-check="action"]'));
      var any = children.some(function (cb) {
        return cb.checked || cb.indeterminate;
      });
      var all = children.length > 0 && children.every(function (cb) {
        return cb.checked && !cb.indeterminate;
      });
      moduleCb.checked = all;
      moduleCb.indeterminate = any && !all;
    };

    var syncAll = function () {
      tree.querySelectorAll(".role-perm-page").forEach(syncPage);
      tree.querySelectorAll(".role-perm-module").forEach(syncModule);
    };

    tree.addEventListener("change", function (e) {
      var target = e.target;
      if (!target) return;
      var pageEl = target.closest(".role-perm-page");
      var moduleEl = target.closest(".role-perm-module");
      if (target.getAttribute("data-perm-check") === "module" && moduleEl) {
        moduleEl.querySelectorAll('[data-perm-check="page"], [data-perm-check="action"]').forEach(function (cb) {
          cb.checked = target.checked;
          cb.indeterminate = false;
        });
      }
      if (target.getAttribute("data-perm-check") === "page" && pageEl) {
        pageEl.querySelectorAll('[data-perm-check="action"]').forEach(function (cb) {
          cb.checked = target.checked ? cb.checked : false;
          cb.indeterminate = false;
        });
      }
      if (target.getAttribute("data-perm-check") === "action" && pageEl && target.checked) {
        var pageCb = pageEl.querySelector('[data-perm-check="page"]');
        if (pageCb) pageCb.checked = true;
      }
      if (target.getAttribute("data-perm-scope") && pageEl) {
        var scopePageCb = pageEl.querySelector('[data-perm-check="page"]');
        if (scopePageCb) scopePageCb.checked = true;
      }
      syncAll();
    });

    tree.querySelectorAll("[data-role-perm-collapse]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var moduleEl = btn.closest(".role-perm-module");
        if (moduleEl) moduleEl.classList.toggle("is-collapsed");
      });
    });

    syncAll();
  }

  /* ---- 角色管理 ---- */
  ROUTES["admin/role"] = {
    render: function () {
      var route = "admin/role";
      var data = roleListData();
      var rows = data.rows;
      var total = data.total;
      var f = data.f;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(155);
      var pages = Math.max(1, Math.ceil(total / pageSize));
      if (cur > pages) {
        cur = pages;
        state.page[route] = cur;
      }
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var selected = roleSelectedMap();
      var visibleKeys = slice.map(function (row) {
        return roleKey(row.item);
      });
      var allVisibleSelected = !!visibleKeys.length && visibleKeys.every(function (key) {
        return !!selected[key];
      });
      var someVisibleSelected = visibleKeys.some(function (key) {
        return !!selected[key];
      });
      var selectedCount = roleSelectedKeys().length;
      var batchDisabled = selectedCount ? "" : " disabled";
      var html =
        pageHead(
          "角色管理",
          "角色与菜单权限配置",
          '<button class="btn btn--primary" id="btn-add-role">' + icon("plus") + "创建角色</button>"
        ) +
        filterBar(
          [
            '<div class="search-input search-input--long">' + icon("search") + '<input class="input" data-role-f="keyword" placeholder="输入角色名称" value="' + esc(f.keyword || "") + '"></div>',
            '<div class="filter-item"><label>创建时间</label><span class="date-range"><input class="input" data-role-f="timeStart" placeholder="开始日期" value="' + esc(f.timeStart || "") + '"><span class="dash">-</span><input class="input" data-role-f="timeEnd" placeholder="结束日期" value="' + esc(f.timeEnd || "") + '"></span></div>'
          ],
          '<div class="account-batch-actions role-batch-actions">' +
            '<button class="btn btn--sm btn--account-batch" data-role-batch="enable"' + batchDisabled + ">启用</button>" +
            '<button class="btn btn--sm btn--account-batch" data-role-batch="disable"' + batchDisabled + ">禁用</button>" +
            '<button class="btn btn--sm btn--account-batch btn--account-batch-danger" data-role-batch="delete"' + batchDisabled + ">删除</button>" +
          "</div>"
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table table--standard-head role-table"><thead><tr>' +
        '<th class="role-check-col"><input type="checkbox" data-role-check-all data-role-check-some="' + (someVisibleSelected && !allVisibleSelected ? "1" : "") + '"' + (allVisibleSelected ? " checked" : "") + "></th>" +
        "<th>角色名称</th>" +
        orderThHtml(route, "status", "状态", optionItems(["正常", "停用"]), { sort: false }) +
        "<th>关联账号</th>" +
        orderThHtml(route, "time", "创建时间", [], { filter: false }) +
        "<th>操作</th></tr></thead><tbody>";
      if (!slice.length) {
        html += '<tr><td colspan="6"><div class="table-empty">暂无数据</div></td></tr>';
      }
      slice.forEach(function (row) {
        var r = row.item;
        var i = row.index;
        var key = roleKey(r);
        var checked = selected[key] ? " checked" : "";
        var accountCount = roleListAccountCount(r.name);
        var accountCountHtml = accountCount
          ? '<span class="link role-account-count" data-role-account-filter="' + esc(r.name) + '" title="查看关联账号">' + accountCount + "</span>"
          : '<span class="text-muted">0</span>';
        html +=
          '<tr' + (checked ? ' class="is-selected"' : "") + '><td class="role-check-col"><input type="checkbox" data-role-check="' + esc(key) + '"' + checked + "></td>" +
          "<td class='cell-main'>" + esc(r.name) + "</td>" +
          "<td>" + tag(r.status) + "</td>" +
          "<td>" + accountCountHtml + "</td>" +
          "<td>" + esc(r.time) + "</td>" +
          '<td><div class="ops ops--icon admin-ops">' +
          '<span class="link link--icon" data-edit-role="' + i + '" title="编辑" aria-label="编辑">' + icon("edit") + "</span>" +
          '<span class="link link--icon' + (r.builtin ? " muted" : r.status === "正常" ? " text-danger" : "") + '" data-toggle-role="' + i + '" title="' + (r.status === "正常" ? "禁用" : "启用") + '" aria-label="' + (r.status === "正常" ? "禁用" : "启用") + '">' + icon(r.status === "正常" ? "ban" : "check") + "</span>" +
          '<span class="link link--icon text-danger' + (r.builtin ? " muted" : "") + '" data-del-role="' + i + '" title="删除" aria-label="删除">' + icon("trash") + "</span>" +
          "</div></td></tr>";
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-role">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      var f = state.filter[route] || (state.filter[route] = {});
      bindMainOrderHeader(route);
      app.querySelectorAll("[data-role-f]").forEach(function (el) {
        var field = el.getAttribute("data-role-f");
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
        var commitDate = function () {
          var val = normalizeDateValue(el.value) || String(el.value || "").trim();
          if (val === (f[field] || "")) return;
          f[field] = val;
          state.page[route] = 1;
          render();
        };
        el.addEventListener("input", commitDate);
        el.addEventListener("change", commitDate);
        el.addEventListener("blur", commitDate);
      });
      var all = app.querySelector("[data-role-check-all]");
      if (all) {
        all.indeterminate = all.getAttribute("data-role-check-some") === "1";
        all.addEventListener("change", function () {
          var selected = roleSelectedMap();
          app.querySelectorAll("[data-role-check]").forEach(function (box) {
            var key = box.getAttribute("data-role-check");
            if (all.checked) selected[key] = true;
            else delete selected[key];
          });
          render();
        });
      }
      app.querySelectorAll("[data-role-check]").forEach(function (el) {
        el.addEventListener("change", function () {
          var key = el.getAttribute("data-role-check");
          var selected = roleSelectedMap();
          if (el.checked) selected[key] = true;
          else delete selected[key];
          render();
        });
      });
      app.querySelectorAll("[data-role-batch]").forEach(function (el) {
        el.addEventListener("click", function () {
          var action = el.getAttribute("data-role-batch");
          if (action === "enable") roleBatchSetStatus("正常");
          if (action === "disable") roleBatchSetStatus("停用");
          if (action === "delete") roleBatchDelete();
        });
      });
      app.querySelectorAll("[data-role-account-filter]").forEach(function (el) {
        el.addEventListener("click", function () {
          jumpToAccountRoleFilter(el.getAttribute("data-role-account-filter"));
        });
      });
      app.querySelectorAll("[data-toggle-role]").forEach(function (el) {
        el.addEventListener("click", function () {
          var r = D.roles[parseInt(el.getAttribute("data-toggle-role"), 10)];
          if (!r) return;
          if (!ensureRolesCanModify(r.status === "正常" ? "禁用" : "启用", [r])) return;
          r.status = r.status === "正常" ? "停用" : "正常";
          toast("角色「" + r.name + "」已" + r.status);
          render();
        });
      });
      app.querySelectorAll("[data-del-role]").forEach(function (el) {
        el.addEventListener("click", function () {
          var i = parseInt(el.getAttribute("data-del-role"), 10);
          var r = D.roles[i];
          if (!r) return;
          if (!ensureRolesCanModify("删除", [r])) return;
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
            delete roleSelectedMap()[roleKey(r)];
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
      bindPagination(app.querySelector("#page-role"), route, roleListData().total, fitRows(155));
    }
  };

  function openRoleModal(role) {
    var mask = openModal({
      title: role ? "编辑角色" : "创建角色",
      size: "modal--role-permission",
      bodyClass: "role-modal-body",
      body:
        '<div class="role-form">' +
        '<div class="role-form-row"><label><span class="req">*</span>角色名称：</label><input class="input" data-role-name-input value="' + (role ? esc(role.name) : "") + '" placeholder="请输入角色名称"></div>' +
        '<div class="role-form-row role-form-row--permission"><label>权限配置：</label>' + rolePermissionHtml(role) + "</div>" +
        '<div class="role-form-row role-form-row--status"><label>状态：</label><div class="radio-group role-status-radios"><label class="radio"><input type="radio" name="role-status" value="正常" ' + (!role || role.status === "正常" ? "checked" : "") + ">正常</label><label class=\"radio\"><input type=\"radio\" name=\"role-status\" value=\"停用\"" + (role && role.status === "停用" ? " checked" : "") + ">停用</label></div></div>" +
        "</div>",
      footer:
        '<button class="btn btn--modal-muted role-modal-btn" data-cancel>取消</button>' +
        '<button class="btn btn--primary role-modal-btn" data-save>保存</button>'
    });
    bindRolePermissionTree(mask);
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      var nameInput = mask.querySelector("[data-role-name-input]");
      var nextName = nameInput ? nameInput.value.trim() : "";
      var statusEl = mask.querySelector('input[name="role-status"]:checked');
      var nextStatus = statusEl ? statusEl.value : "正常";
      var nextPermissionScopes = collectRolePermissionScopes(mask);
      if (!nextName) {
        toast("请输入角色名称");
        return;
      }
      var duplicate = D.roles.some(function (r) {
        return r !== role && r.name === nextName;
      });
      if (duplicate) {
        toast("角色名称已存在");
        return;
      }
      if (role && role.status !== nextStatus && !ensureRolesCanModify(nextStatus === "正常" ? "启用" : "禁用", [role])) {
        return;
      }
      if (role) {
        var oldName = role.name;
        role.name = nextName;
        role.status = nextStatus;
        role.permissionScopes = nextPermissionScopes;
        D.accounts.forEach(function (a) {
          if (a.role === oldName) a.role = nextName;
        });
        if (state.filter["admin/account"] && state.filter["admin/account"].role === oldName) {
          state.filter["admin/account"].role = nextName;
        }
        delete roleSelectedMap()[oldName];
      } else {
        D.roles.push({ name: nextName, status: nextStatus, time: nowStr(), builtin: false, permissionScopes: nextPermissionScopes });
      }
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
            '<div class="search-input search-input--long">' + icon("search") + '<input class="input" placeholder="请输入消息标题和内容查询"></div>',
            '<div class="filter-item"><label>通知时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>',
            '<div class="filter-item"><label>消息类型</label><select class="select">' + selectOptions(["发票申请", "到期提醒", "次数不足提醒", "余额不足提醒"], null) + "</select></div>",
            '<div class="filter-item"><label>状态</label><select class="select">' + selectOptions(["已读", "未读"], null) + "</select></div>"
          ],
          ""
        ) +
        '<div class="card"><div class="notice-list">' +
        D.notices
          .map(function (n, i) {
            var tm = noticeTypeMeta(n);
            var title = n.title || tm[2];
            return (
              '<div class="notice-item' + (n.read ? "" : " unread") + '" data-notice="' + i + '">' +
              '<div class="notice-type ' + tm[0] + '">' + icon(tm[1]) + "</div>" +
              '<div class="notice-main">' +
              '<div class="notice-title-row">' +
              (!n.read ? '<span class="unread-dot"></span>' : "") +
              '<span class="notice-title">' + esc(title) + "</span>" +
              "<span>" + tag(n.read ? "已读" : "未读") + "</span>" +
              "</div>" +
              '<div class="notice-content">' + esc(n.content) + "</div>" +
              '<div class="notice-time">' + esc(n.time) + "</div>" +
              "</div>" +
              '<div class="notice-actions">' + noticeInvoiceActionHtml(n, i) + "</div>" +
              "</div>"
            );
          })
          .join("") +
        "</div></div>";
      return html;
    },
    after: function () {
      app.querySelectorAll("[data-notice-invoice]").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          var i = parseInt(btn.getAttribute("data-notice-invoice"), 10);
          var n = D.notices[i];
          if (n) openNoticeInvoiceFlow(n);
        });
      });
      app.querySelectorAll("[data-notice]").forEach(function (el) {
        el.addEventListener("click", function () {
          var i = parseInt(el.getAttribute("data-notice"), 10);
          var n = D.notices[i];
          if (n) openNoticeDetail(n);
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
      hideOverflowTooltip();
      app.querySelectorAll(".more-menu.show").forEach(function (m) {
        m.classList.remove("show");
      });
      app.querySelectorAll(".user-menu.open").forEach(function (m) {
        m.classList.remove("open");
      });
      closeThfMenus();
      if (state.filter["message/push"]) state.filter["message/push"].methodMenuOpen = false;
    });
    bindOverflowTooltips(app);
    bindOverflowTooltips(modalRoot);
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
      hideOverflowTooltip();
      if (currentRoute === "user/list") syncOrderExpandPanels();
    });
    window.addEventListener("scroll", refreshOverflowTooltip, true);
  }

  boot();
})();
