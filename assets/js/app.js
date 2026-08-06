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
    apiTab: "overview",
    noticeRead: {}
  };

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
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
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

  function openModal(opt) {
    var mask = document.createElement("div");
    mask.className = "modal-mask";
    mask.innerHTML =
      '<div class="modal ' + (opt.size || "") + '">' +
      '<div class="modal-head"><div class="modal-title">' + esc(opt.title || "") + "</div>" +
      '<button class="modal-close" data-close>×</button></div>' +
      '<div class="modal-body">' + (opt.body || "") + "</div>" +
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
        var w = Math.max(1, it.el.querySelector("svg").getBoundingClientRect().width);
        var h = (it.cfg.height || 185) + Math.ceil((per * 680) / w);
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
        var svg = it.el.querySelector("svg");
        if (!svg) return;
        var w = Math.max(1, svg.getBoundingClientRect().width);
        var dec = Math.max(1, Math.ceil((over * 680) / w));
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
      已读: ["tag--info", "dot--gray"],
      付费: ["tag--primary", "dot--green"],
      未读: ["tag--warning", "dot--orange"],
      待支付: ["tag--warning", "dot--orange"],
      申请中: ["tag--warning", "dot--orange"],
      退款中: ["tag--warning", "dot--orange"],
      未申请: ["tag--info", "dot--gray"],
      停用: ["tag--danger", "dot--red"],
      交易关闭: ["tag--info", "dot--gray"],
      已退款: ["tag--info", "dot--gray"],
      已过期: ["tag--info", "dot--gray"],
      下线: ["tag--info", "dot--gray"],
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
    var html =
      '<div class="layout">' +
      renderSidebar(route) +
      '<div class="main">' +
      renderTopbar(nav) +
      '<div class="content" id="content-slot">' +
      "</div></div></div>";
    app.innerHTML = html;
    document.getElementById("content-slot").innerHTML = r ? r.render() : "";
    bindSidebar();
    bindTopbar();
    if (r && r.after) r.after(route);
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
      '<span class="sep">/</span><b>' + esc(nav.title) + "</b>";
    return (
      '<header class="topbar">' +
      '<div class="breadcrumb">' + bc + "</div>" +
      '<div class="topbar-right">' +
      '<div class="topbar-search">' + icon("search") + '<input placeholder="搜索菜单 / 用户 / 订单编号"></div>' +
      '<div class="user-menu" id="user-menu">' +
      '<span class="avatar">' + esc(state.user.name.slice(0, 1)) + "</span>" +
      '<span class="user-name">' + esc(state.user.name) + "</span>" +
      '<span style="color:var(--text-3);font-size:12px">▼</span></div>' +
      "</div></header>"
    );
  }

  function bindSidebar() {
    app.querySelectorAll("[data-route]").forEach(function (el) {
      el.addEventListener("click", function () {
        currentRoute = el.getAttribute("data-route");
        state.page[currentRoute] = 1;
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
        '<div class="trend"><span class="' + (c.up ? "up" : "down") + '">' + (c.up ? "↑" : "↓") + " " + esc(c.delta) + "</span><span>较上一周期</span></div>" +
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
          '<div class="chart-card"><div class="chart-head"><div class="chart-title">计费次数趋势图</div>' +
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
    return { rows: rows, total: rows.length };
  }

  function userOrders(u) {
    return D.orders.filter(function (o) {
      return o.userId === u.id;
    });
  }

  function userOrderExpandRow(u) {
    var allOrders = userOrders(u);
    var orders = allOrders.slice(0, 6);
    var rowsHtml = orders.length
      ? orders
          .map(function (o) {
            return (
              "<tr>" +
              "<td class='cell-main' style='font-variant-numeric:tabular-nums'>" + o.no + "</td>" +
              "<td>" + tag(o.openType) + "</td>" +
              "<td>" + esc(o.type) + "</td>" +
              "<td>" + o.times.toLocaleString() + "</td>" +
              "<td style='max-width:220px;white-space:normal'>" + o.interfaces.map(esc).join("、") + "</td>" +
              "<td>" + o.openCount.toLocaleString() + "</td>" +
              "<td>" + o.remain.toLocaleString() + "</td>" +
              '<td class="money">' + money(o.amount) + " 元</td>" +
              '<td class="money">' + money(o.paidAmount) + " 元</td>" +
              "<td>" + esc(o.payMethod) + "</td>" +
              "<td>" + tag(o.status) + "</td>" +
              "<td>" + tag(o.invoice) + "</td>" +
              "<td>" + esc(o.time) + "</td>" +
              "<td>" + tag(o.oStatus) + "</td>" +
              "<td>" + esc(o.validity) + "</td>" +
              '<td><div class="nested-ops">' +
              '<span class="link">消费记录</span>' +
              '<span class="link">调整余额</span>' +
              '<span class="link">订单详情</span>' +
              "</div></td>" +
              "</tr>"
            );
          })
          .join("")
      : '<tr><td colspan="16"><div class="table-empty">暂无关联订单</div></td></tr>';
    return (
      '<tr class="order-expand"><td colspan="17"><div class="expand-panel">' +
      '<div class="expand-title">关联订单<span class="expand-count">共 ' + allOrders.length + " 笔</span></div>" +
      '<div class="table-wrap"><table class="table table--nested"><thead><tr>' +
      "<th>订单编号</th><th>开通类型</th><th>订单类型</th><th>调用次数</th><th>选择接口</th><th>开通次数</th><th>套餐剩余</th><th>订单金额</th><th>实付金额</th><th>支付方式</th><th>支付状态</th><th>发票状态</th><th>订单时间</th><th>订单状态</th><th>订单有效期</th><th>操作</th>" +
      "</tr></thead><tbody>" +
      rowsHtml +
      "</tbody></table></div>" +
      "</div></td></tr>"
    );
  }

  function userListPage() {
    var route = "user/list";
    var f = state.filter[route] || (state.filter[route] = {});
    var pageSize = fitRows(155);
    var data = userListData();
    var rows = data.rows;
    var total = data.total;
    var cur = state.page[route] || 1;
    var pages = Math.max(1, Math.ceil(total / pageSize));
    var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);

    var html =
      pageHead(
        "用户列表",
        "用户列表、申请试用、开通权益合并视图",
        '<button class="btn btn--primary" id="btn-add-user">' + icon("plus") + "添加账号</button>"
      ) +
      filterBar(
        [
          '<div class="filter-item"><label>注册时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>',
          '<div class="filter-item"><label>开通时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>'
        ],
        '<div class="search-input">' +
          icon("search") +
          '<input class="input" placeholder="请输入用户ID/账号/回访详情" data-f="keyword" value="' + esc(f.keyword || "") + '"></div>' +
          '<button class="btn btn--primary" id="btn-search">查询</button>' +
          '<button class="btn btn--ghost" id="btn-mark">客户标记</button>' +
          '<button class="btn btn--ghost" id="btn-export">' + icon("download") + "导出</button>"
      ) +
      '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table table--wide"><thead><tr>' +
      "<th>用户ID</th><th>账号/手机号</th><th>申请接口数量</th><th>用户类型</th><th>累计充值金额</th><th>累计调用次数</th><th>剩余次数</th><th>账户余额</th><th>试用用户</th><th>客户名称</th><th>回访记录</th><th>客户标记</th><th>销售分配</th><th>开通试用时间</th><th>账号注册时间</th><th>账号状态</th><th>操作</th>" +
      "</tr></thead><tbody>";
    if (!slice.length) {
      html += '<tr><td colspan="17"><div class="table-empty">暂无数据</div></td></tr>';
    }
    slice.forEach(function (u) {
      html +=
        "<tr>" +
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
        '<td><div class="ops">' +
        '<span class="link" data-expand="' + u.id + '">关联订单</span>' +
        '<span class="link" data-follow="' + u.id + '">回访</span>' +
        '<span class="link" data-package="' + u.id + '">开通套餐</span>' +
        '<span class="more-wrap"><span class="link" data-more="' + u.id + '">更多操作 ▾</span>' +
        '<div class="more-menu" data-menu="' + u.id + '">' +
        '<div data-act="detail" data-uid="' + u.id + '">用户详情</div>' +
        '<div data-act="login" data-uid="' + u.id + '">模拟登录</div>' +
        '<div data-act="pwd" data-uid="' + u.id + '">密码重置</div>' +
        '<div data-act="disable" data-uid="' + u.id + '">停用账号</div>' +
        "</div></span>" +
        "</div></td></tr>";
      if (state.expandUsers && state.expandUsers[u.id]) {
        html += userOrderExpandRow(u);
      }
    });
    html += "</tbody></table></div>";
    html += '<div class="pagination" id="page-user">' + pagination(route, total, pageSize) + "</div></div></div>";
    return html;
  }

  ROUTES["user/list"] = {
    render: userListPage,
    after: function (route) {
      var f = state.filter[route];
      app.querySelectorAll("[data-f]").forEach(function (el) {
        el.addEventListener("change", function () {
          f[el.getAttribute("data-f")] = el.value;
        });
      });
      var btn = document.getElementById("btn-search");
      if (btn) {
        btn.addEventListener("click", function () {
          var kw = app.querySelector('[data-f="keyword"]').value.trim();
          f.keyword = kw;
          state.page[route] = 1;
          render();
        });
      }
      app.querySelectorAll("[data-expand]").forEach(function (el) {
        el.addEventListener("click", function () {
          var id = parseInt(el.getAttribute("data-expand"), 10);
          state.expandUsers = state.expandUsers || {};
          state.expandUsers[id] = !state.expandUsers[id];
          render();
        });
      });
      app.querySelectorAll("[data-follow]").forEach(function (el) {
        el.addEventListener("click", function () {
          toast("已记录回访（用户ID " + el.getAttribute("data-follow") + "）");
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
          if (act === "detail") {
            openUserDetail(u);
          } else if (act === "login") {
            toast("已模拟登录用户 " + u.account);
          } else if (act === "pwd") {
            toast("已为用户 " + u.account + " 重置密码");
          } else if (act === "disable") {
            u.status = u.status === "正常" ? "停用" : "正常";
            toast("账号 " + u.account + " 已" + u.status);
            render();
          }
        });
      });
      var add = document.getElementById("btn-add-user");
      if (add) {
        add.addEventListener("click", openAddUser);
      }
      var mk = document.getElementById("btn-mark");
      if (mk) {
        mk.addEventListener("click", function () {
          var mask = openModal({
            title: "客户标记",
            size: "modal--sm",
            body:
              '<div class="form-grid">' +
              '<div class="form-item"><label>标记类型</label><select class="select">' +
              selectOptions(["线索客户", "长尾客户", "需求不匹配", "付费客户", "未联系上"], null) +
              "</select></div>" +
              '<div class="form-item"><label>适用范围</label><select class="select">' +
              selectOptions(["当前筛选结果", "已选用户", "全部用户"], null) +
              "</select></div>" +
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
            toast("客户标记已更新");
          });
        });
      }
      var ex = document.getElementById("btn-export");
      if (ex) {
        ex.addEventListener("click", function () {
          toast("导出任务已创建，请稍后下载");
        });
      }
      bindPagination(app.querySelector("#page-user"), route, userListData().total, fitRows(155));
    }
  };

  function openPackageModal(u) {
    var mask = openModal({
      title: "开通套餐 · " + u.account,
      body:
        '<div class="form-grid">' +
        '<div class="form-item"><label>用户ID</label><input class="input" value="' + u.id + '" disabled></div>' +
        '<div class="form-item"><label>套餐类型</label><select class="select">' +
        selectOptions(["接口套餐", "包年套餐", "余额充值"], null) +
        "</select></div>" +
        '<div class="form-item"><label>金额/次数</label><input class="input" placeholder="请输入金额或次数"></div>' +
        '<div class="form-item"><label>到期时间</label><input class="input" placeholder="请选择日期"></div>' +
        '<div class="form-item--full"><label>选择接口</label><div class="table-wrap"><table class="price-table"><thead><tr><th>接口名称</th><th>单价（元/次）</th><th>选择</th></tr></thead><tbody>' +
        D.apis
          .slice(0, 5)
          .map(function (a) {
            return (
              "<tr><td>" + esc(a.name) + "</td><td>" + money(a.price) + "</td><td><label class=\"switch\"><input type=\"checkbox\"><span class=\"track\"></span>开通</label></td></tr>"
            );
          })
          .join("") +
        "</tbody></table></div></div>" +
        "</div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>取消</button>' +
        '<button class="btn btn--primary" data-save>开通</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-save]").addEventListener("click", function () {
      closeModal(mask);
      toast("已为用户 " + u.account + " 开通套餐");
    });
  }

  function openUserDetail(u) {
    var relatedOrders = userOrders(u).slice(0, 5);
    var orderRows = relatedOrders.length
      ? relatedOrders
          .map(function (o) {
            return (
              "<tr><td>" + o.no + "</td><td>" + esc(o.type) + "</td><td>" + money(o.amount) + "</td><td>" + money(o.paidAmount) + "</td><td>" + esc(o.time) + "</td><td>" + esc(o.payMethod) + "</td><td>" + tag(o.status) + "</td><td>" + tag(o.openType) + "</td><td><span class='link'>订单详情</span></td></tr>"
            );
          })
          .join("")
      : '<tr><td colspan="9"><div class="table-empty">暂无关联订单</div></td></tr>';
    var mask = openModal({
      title: "用户详情 · " + u.account,
      size: "modal--lg",
      body:
        '<div class="desc-grid" style="padding:0 0 16px">' +
        '<div class="desc-item"><div class="k">用户ID</div><div class="v">' + u.id + "</div></div>" +
        '<div class="desc-item"><div class="k">账号/手机号</div><div class="v">' + esc(u.account) + "</div></div>" +
        '<div class="desc-item"><div class="k">用户类型</div><div class="v">' + tag(u.type) + "</div></div>" +
        '<div class="desc-item"><div class="k">试用用户</div><div class="v">' + (u.trial ? "是" : "否") + "</div></div>" +
        '<div class="desc-item"><div class="k">申请接口数量</div><div class="v">' + u.applyCount + " 个</div></div>" +
        '<div class="desc-item"><div class="k">累计充值金额</div><div class="v">' + money(u.recharge) + " 元</div></div>" +
        '<div class="desc-item"><div class="k">累计调用次数</div><div class="v">' + num(u.calls) + " 次</div></div>" +
        '<div class="desc-item"><div class="k">剩余次数</div><div class="v">' + num(u.remain) + "</div></div>" +
        '<div class="desc-item"><div class="k">账户余额</div><div class="v">' + money(u.balance) + " 元</div></div>" +
        '<div class="desc-item"><div class="k">客户名称</div><div class="v">' + esc(u.customer || "-") + "</div></div>" +
        '<div class="desc-item"><div class="k">客户标记</div><div class="v">' + esc(u.mark) + "</div></div>" +
        '<div class="desc-item"><div class="k">销售分配</div><div class="v">' + esc(u.sales) + "</div></div>" +
        '<div class="desc-item"><div class="k">开通试用时间</div><div class="v">' + esc(u.trialTime) + "</div></div>" +
        '<div class="desc-item"><div class="k">账号注册时间</div><div class="v">' + esc(u.regTime) + "</div></div>" +
        '<div class="desc-item"><div class="k">账号状态</div><div class="v">' + tag(u.status) + "</div></div>" +
        "</div>" +
        '<div class="card"><div class="card-head"><div class="card-title">关联订单</div></div><div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr><th>订单编号</th><th>订单类型</th><th>订单金额</th><th>实付金额</th><th>订单时间</th><th>支付方式</th><th>支付状态</th><th>开通类型</th><th>操作</th></tr></thead><tbody>' +
        orderRows +
        "</tbody></table></div></div></div>",
      footer:
        '<button class="btn btn--ghost" data-cancel>关闭</button>' +
        '<button class="btn btn--primary" data-op="package">开通套餐</button>'
    });
    mask.querySelector("[data-cancel]").addEventListener("click", function () {
      closeModal(mask);
    });
    mask.querySelector("[data-op]").addEventListener("click", function () {
      closeModal(mask);
      toast("已为用户 " + u.account + " 开通套餐");
    });
  }

  function openAddUser() {
    var mask = openModal({
      title: "添加账号",
      body:
        '<div class="form-grid">' +
        '<div class="form-item"><label><span class="req">*</span>账号/手机号</label><input class="input" placeholder="请输入用户账号或手机号"></div>' +
        '<div class="form-item"><label><span class="req">*</span>初始密码</label><input class="input" placeholder="请输入初始密码"></div>' +
        '<div class="form-item"><label><span class="req">*</span>用户类型</label><select class="select">' + selectOptions(["普通用户", "试用用户", "付费用户", "内部用户"], null) + "</select></div>" +
        '<div class="form-item"><label>销售分配</label><select class="select">' + selectOptions(["贺桂良", "蒋利", "刘浩"], null, "请选择") + "</select></div>" +
        '<div class="form-item--full"><div class="hint">添加后用户可通过账号登录开放平台，试用用户将自动获得免费体验次数。</div></div>' +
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
    balance: { label: "余额充值调用", source: "余额" },
    pkg: { label: "接口套餐调用", source: "接口套餐" },
    year: { label: "包年套餐调用", source: "包年套餐" }
  };

  function invokeFiltered() {
    var tab = state.invokeTab || "balance";
    var f = state.invokeFilter || (state.invokeFilter = {});
    var rows = D.invokeData[tab];
    if (f.api) {
      rows = rows.filter(function (v) {
        return v.interfaceName.indexOf(f.api) >= 0;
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
    var consumed = 0;
    rows.forEach(function (v) {
      consumed += parseFloat(v.amount);
    });
    var sm = D.invokeSummary[tab];
    var balance = parseFloat(sm.balance) + (parseFloat(sm.consumed) - consumed);
    return {
      tab: tab,
      rows: rows,
      total: rows.length,
      consumed: consumed,
      recharge: sm.recharge,
      balance: balance
    };
  }

  ROUTES["user/invoke"] = {
    render: function () {
      var route = "user/invoke";
      var data = invokeFiltered();
      var tab = data.tab;
      var f = state.invokeFilter || (state.invokeFilter = {});
      var pageSize = fitRows(260);
      var cur = state.page[route] || 1;
      var slice = data.rows.slice((cur - 1) * pageSize, cur * pageSize);
      var tabsHtml = "";
      for (var k in INVOKE_TABS) {
        tabsHtml +=
          '<button class="seg' + (k === tab ? " active" : "") + '" data-invoke-tab="' + k + '">' +
          INVOKE_TABS[k].label +
          "</button>";
      }
      var html =
        pageHead("调用列表") +
        '<div class="card">' +
        '<div class="seg-tabs" style="margin:12px 16px 0">' + tabsHtml + "</div>" +
        '<div class="filter-bar">' +
        '<div class="filter-item"><label>调用时间</label><span class="date-range">' +
        '<input class="input" data-f="start" placeholder="开始日期" value="' + esc(f.start || "") + '"><span class="dash">-</span>' +
        '<input class="input" data-f="end" placeholder="结束日期" value="' + esc(f.end || "") + '"></span></div>' +
        '<div class="filter-item"><label>接口名称</label><input class="input" data-f="api" placeholder="全部" style="width:180px" value="' + esc(f.api || "") + '"></div>' +
        '<div class="search-input">' + icon("search") + '<input class="input" data-f="keyword" placeholder="请输入用户ID/手机号" value="' + esc(f.keyword || "") + '"></div>' +
        '<div class="filter-actions">' +
        '<button class="btn btn--primary" id="btn-invoke-search">查询</button>' +
        '<button class="btn btn--ghost" id="btn-invoke-reset">重置</button>' +
        '<button class="btn btn--ghost" id="btn-invoke-export">' + icon("download") + "导出</button>" +
        "</div></div>" +
        '<div class="summary-strip">' +
        '<div class="s-item"><div class="k">充值金额</div><div class="v">' + money(data.recharge) + " 元</div></div>" +
        '<div class="s-item"><div class="k">消费金额（筛选合计）</div><div class="v">' + money(data.consumed) + " 元</div></div>" +
        '<div class="s-item"><div class="k">账户余额</div><div class="v">' + money(data.balance) + " 元</div></div>" +
        '<div class="s-item" style="margin-left:auto;align-self:center"><div class="k" style="font-size:12px">金额随页签与筛选条件实时重算</div></div>' +
        "</div></div>" +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>接口ID</th><th>接口名称</th><th>用户ID</th><th>账号/手机号</th><th>扣费来源</th><th>调用次数</th><th>单价（元/次）</th><th>扣除金额（元）</th><th>调用时间</th></tr></thead><tbody>";
      if (!slice.length) {
        html += '<tr><td colspan="9"><div class="table-empty">暂无符合筛选条件的调用记录</div></td></tr>';
      }
      slice.forEach(function (v) {
        html +=
          "<tr><td class='cell-main'>" + v.interfaceId + "</td>" +
          "<td>" + esc(v.interfaceName) + "</td>" +
          "<td>" + v.userId + "</td>" +
          "<td>" + esc(v.account) + "</td>" +
          "<td>" + tag(v.source) + "</td>" +
          "<td>" + v.count.toLocaleString() + "</td>" +
          '<td class="money">' + money(v.price) + "</td>" +
          '<td class="money">' + money(v.amount) + "</td>" +
          "<td>" + esc(v.time) + "</td></tr>";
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
      app.querySelectorAll("[data-f]").forEach(function (el) {
        el.addEventListener("change", function () {
          f[el.getAttribute("data-f")] = el.value.trim();
        });
      });
      var search = document.getElementById("btn-invoke-search");
      if (search) {
        search.addEventListener("click", function () {
          app.querySelectorAll("[data-f]").forEach(function (el) {
            f[el.getAttribute("data-f")] = el.value.trim();
          });
          state.page[route] = 1;
          render();
        });
      }
      var reset = document.getElementById("btn-invoke-reset");
      if (reset) {
        reset.addEventListener("click", function () {
          state.invokeFilter = {};
          state.page[route] = 1;
          render();
        });
      }
      var ex = document.getElementById("btn-invoke-export");
      if (ex) {
        ex.addEventListener("click", function () {
          toast("导出任务已创建，请稍后下载");
        });
      }
      bindPagination(app.querySelector("#page-invoke"), route, invokeFiltered().total, fitRows(260));
    }
  };

  /* ---- 接口管理 ---- */
  ROUTES["api/list"] = {
    render: function () {
      var route = "api/list";
      var rows = D.apis;
      var total = rows.length;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(170);
      var slice = rows.slice((cur - 1) * pageSize, cur * pageSize);
      var html =
        pageHead(
          "接口管理",
          "开放平台接口的定价、上下线与维护",
          '<button class="btn btn--primary" id="btn-add-api">' + icon("plus") + "添加接口</button>"
        ) +
        filterBar(
          [
            '<div class="filter-item"><label>状态</label><select class="select">' + selectOptions(["上线", "下线"], null) + "</select></div>",
            '<div class="filter-item"><label>接口分类</label><select class="select">' + selectOptions(D.apiCategories, null) + "</select></div>",
            '<div class="filter-item"><label>最近修改时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>',
            '<div class="filter-item"><label>添加时间</label><span class="date-range"><input class="input" placeholder="开始日期"><span class="dash">-</span><input class="input" placeholder="结束日期"></span></div>'
          ],
          '<div class="search-input">' + icon("search") + '<input class="input" placeholder="请输入接口ID/接口名称"></div>' +
            '<button class="btn btn--primary">查询</button>' +
            '<button class="btn btn--ghost">草稿箱</button>'
        ) +
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>接口信息</th><th>接口分类</th><th>单价（元/次）</th><th>状态</th><th>接口用户数</th><th>成功调用次数</th><th>最近修改时间</th><th>添加时间</th><th>操作</th></tr></thead><tbody>";
      slice.forEach(function (a) {
        html +=
          "<tr><td><div class='api-cell'><div class='name'>" + esc(a.name) + "</div><div class='id'>接口ID：" + a.id + "</div></div></td>" +
          "<td>" + esc(a.category) + "</td>" +
          '<td class="money">' + money(a.price) + "</td>" +
          "<td>" + tag(a.status) + "</td>" +
          "<td>" + a.userCount + "</td>" +
          "<td>" + a.callCount.toLocaleString() + "</td>" +
          "<td>" + esc(a.updateTime) + "</td>" +
          "<td>" + esc(a.addTime) + "</td>" +
          '<td><div class="ops">' +
          '<span class="link" data-view-api="' + a.id + '">查看详情</span>' +
          '<span class="link" data-edit-api="' + a.id + '">编辑</span>' +
          '<span class="link' + (a.status === "上线" ? "" : "") + '" data-toggle-api="' + a.id + '">' + (a.status === "上线" ? "下线" : "上线") + "</span>" +
          '<span class="link text-danger" data-del-api="' + a.id + '">删除</span>' +
          "</div></td></tr>";
      });
      html += "</tbody></table></div>";
      html += '<div class="pagination" id="page-api">' + pagination(route, total, pageSize) + "</div></div></div>";
      return html;
    },
    after: function (route) {
      app.querySelectorAll("[data-view-api]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = D.apis.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-view-api"), 10);
          });
          if (a) openApiDetail(a);
        });
      });
      app.querySelectorAll("[data-edit-api]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = D.apis.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-edit-api"), 10);
          });
          if (a) {
            currentRoute = "api/create";
            state.editApi = a;
            render();
          }
        });
      });
      app.querySelectorAll("[data-toggle-api]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = D.apis.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-toggle-api"), 10);
          });
          if (a) {
            a.status = a.status === "上线" ? "下线" : "上线";
            toast("接口「" + a.name + "」已" + a.status);
            render();
          }
        });
      });
      app.querySelectorAll("[data-del-api]").forEach(function (el) {
        el.addEventListener("click", function () {
          var a = D.apis.find(function (x) {
            return x.id === parseInt(el.getAttribute("data-del-api"), 10);
          });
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
      var add = document.getElementById("btn-add-api");
      if (add) {
        add.addEventListener("click", function () {
          currentRoute = "api/create";
          state.editApi = null;
          render();
        });
      }
      bindPagination(app.querySelector("#page-api"), route, D.apis.length, fitRows(170));
    }
  };

  function openApiDetail(a) {
    var mask = openModal({
      title: "接口详情 · " + a.name,
      size: "modal--lg",
      body:
        '<div class="desc-grid" style="padding:0 0 16px">' +
        '<div class="desc-item"><div class="k">接口ID</div><div class="v">' + a.id + "</div></div>" +
        '<div class="desc-item"><div class="k">接口名称</div><div class="v">' + esc(a.name) + "</div></div>" +
        '<div class="desc-item"><div class="k">接口分类</div><div class="v">' + esc(a.category) + "</div></div>" +
        '<div class="desc-item"><div class="k">单价</div><div class="v">' + money(a.price) + " 元/次</div></div>" +
        '<div class="desc-item"><div class="k">状态</div><div class="v">' + tag(a.status) + "</div></div>" +
        '<div class="desc-item"><div class="k">接口用户数</div><div class="v">' + a.userCount + "</div></div>" +
        '<div class="desc-item"><div class="k">成功调用次数</div><div class="v">' + a.callCount.toLocaleString() + "</div></div>" +
        '<div class="desc-item"><div class="k">添加时间</div><div class="v">' + esc(a.addTime) + "</div></div>" +
        "</div>" +
        '<div class="card"><div class="card-head"><div class="card-title">接口调用信息</div></div>' +
        '<div class="chart-body" id="chart-api-detail" style="padding:8px 16px 16px"></div></div>',
      footer: '<button class="btn btn--primary" data-close>关闭</button>'
    });
    mask.querySelector("[data-close]").addEventListener("click", function () {
      closeModal(mask);
    });
    Charts.bars(document.getElementById("chart-api-detail"), {
      data: [
        { label: "周一", value: 126 },
        { label: "周二", value: 182 },
        { label: "周三", value: 148 },
        { label: "周四", value: 214 },
        { label: "周五", value: 196 },
        { label: "周六", value: 88 },
        { label: "周日", value: 64 }
      ]
    });
  }

  /* ---- 添加/编辑接口 ---- */
  ROUTES["api/create"] = {
    render: function () {
      var a = state.editApi;
      return (
        pageHead(a ? "编辑接口" : "添加接口", a ? "修改接口「" + a.name + "」的配置" : "创建一个新的开放接口") +
        '<div class="card"><div class="card-body"><div class="form-grid">' +
        '<div class="form-item"><label><span class="req">*</span>接口名称</label><input class="input" value="' + (a ? esc(a.name) : "") + '" placeholder="请输入接口名称"></div>' +
        '<div class="form-item"><label>接口ID</label><input class="input" value="' + (a ? a.id : "自动生成") + '" ' + (a ? "disabled" : "") + "></div>" +
        '<div class="form-item"><label><span class="req">*</span>接口分类</label><select class="select">' +
        selectOptions(D.apiCategories, a ? a.category : null) +
        "</select></div>" +
        '<div class="form-item"><label>计费方式</label><select class="select">' +
        selectOptions(["按次计费", "包年套餐", "价格面议"], null) +
        "</select></div>" +
        '<div class="form-item"><label><span class="req">*</span>单价（元/次）</label><input class="input" value="' + (a ? a.price : "") + '" placeholder="请输入单价"></div>' +
        '<div class="form-item"><label>状态</label><div class="radio-group"><label class="radio"><input type="radio" name="api-status" ' + (!a || a.status === "上线" ? "checked" : "") + ">上线</label><label class=\"radio\"><input type=\"radio\" name=\"api-status\"" + (a && a.status === "下线" ? " checked" : "") + ">下线</label></div></div>" +
        '<div class="form-divider">接口定义</div>' +
        '<div class="form-item"><label>请求方式</label><select class="select">' + selectOptions(["POST", "GET", "PUT"], null) + "</select></div>" +
        '<div class="form-item"><label>接口地址</label><input class="input" placeholder="https://api.qyxqk.com/open/xxx"></div>' +
        '<div class="form-item--full"><label>接口描述</label><textarea class="textarea" placeholder="请输入接口描述与适用场景">' + (a ? "返回企业基本信息，包含工商注册、股东、主要人员等字段。" : "") + "</textarea></div>" +
        '<div class="form-item--full"><label>请求参数</label><div class="table-wrap"><table class="price-table"><thead><tr><th style=\"width:90px\">参数名</th><th style=\"width:110px\">类型</th><th style=\"width:80px\">必填</th><th>说明</th></tr></thead><tbody>' +
        '<tr><td><input class="input" value="keyword"></td><td><select class="select"><option>string</option><option>number</option></select></td><td><select class="select"><option>是</option><option>否</option></select></td><td><input class="input" value="企业名称/统一社会信用代码"></td></tr>' +
        '<tr><td><input class="input" value="pageNum"></td><td><select class="select"><option>number</option></select></td><td><select class="select"><option>否</option></select></td><td><input class="input" value="页码，默认1"></td></tr>' +
        '<tr><td><input class="input" value="pageSize"></td><td><select class="select"><option>number</option></select></td><td><select class="select"><option>否</option></select></td><td><input class="input" value="每页条数，默认20"></td></tr>' +
        "</tbody></table></div></div>" +
        '<div class="form-item--full"><label>返回示例</label><textarea class="textarea" style="font-family:Consolas,monospace;font-size:12.5px">{"code":200,"data":{"companyName":"北京笃威尔数字技术有限公司","creditCode":"91110108MA01XXXXX","regStatus":"存续"}}</textarea></div>' +
        "</div></div>" +
        '<div style="display:flex;gap:10px;justify-content:flex-end">' +
        '<button class="btn btn--ghost" id="btn-back-list">取消</button>' +
        '<button class="btn btn--primary" id="btn-save-api">保存</button>' +
        "</div></div>"
      );
    },
    after: function () {
      document.getElementById("btn-back-list").addEventListener("click", function () {
        currentRoute = "api/list";
        render();
      });
      document.getElementById("btn-save-api").addEventListener("click", function () {
        currentRoute = "api/list";
        toast(state.editApi ? "接口修改成功" : "接口创建成功");
        render();
      });
    }
  };

  /* ---- 推送管理 ---- */
  ROUTES["message/push"] = {
    render: function () {
      var route = "message/push";
      var rows = D.messages;
      var total = rows.length;
      var cur = state.page[route] || 1;
      var pageSize = fitRows(170);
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
        '<div class="card"><div class="card-body--flush"><div class="table-wrap"><table class="table"><thead><tr>' +
        "<th>消息分类</th><th>消息标题</th><th>消息内容</th><th>推送类型</th><th>发送方式</th><th>状态</th><th>发送数量</th><th>已读</th><th>未读</th><th>操作人</th><th>发送时间</th><th>操作</th></tr></thead><tbody>";
      slice.forEach(function (m) {
        html +=
          "<tr><td>" + esc(m.category) + "</td>" +
          '<td class="cell-main">' + esc(m.title) + "</td>" +
          "<td style='max-width:260px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-3)'>" + esc(m.content) + "</td>" +
          "<td>" + tag(m.pushType) + "</td>" +
          "<td>" + esc(m.method) + "</td>" +
          "<td>" + tag(m.status) + "</td>" +
          "<td>" + m.sendCount + "</td>" +
          "<td>" + m.readCount + "</td>" +
          "<td>" + m.unreadCount + "</td>" +
          "<td>" + esc(m.operator) + "</td>" +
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
      bindPagination(app.querySelector("#page-push"), route, D.messages.length, fitRows(170));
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
        '<div class="desc-item"><div class="k">套餐剩余</div><div class="v">' + o.remain.toLocaleString() + " 次</div></div>" +
        '<div class="desc-item"><div class="k">订单状态</div><div class="v">' + tag(o.oStatus) + "</div></div>" +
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
  }

  boot();
})();
