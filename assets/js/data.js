/* ================= 全局数据（Mock） ================= */
window.APP_DATA = (function () {
  var $r = Math.random;
  var $pick = function (arr) {
    return arr[Math.floor($r() * arr.length)];
  };
  var $int = function (min, max) {
    return Math.floor($r() * (max - min + 1)) + min;
  };
  var $money = function (min, max, digits) {
    var d = digits == null ? 2 : digits;
    return (min + $r() * (max - min)).toFixed(d);
  };
  var $pad = function (n) {
    return n < 10 ? "0" + n : "" + n;
  };
  var $date = function (offsetDays, withTime) {
    var now = new Date(2026, 7, 6, 14, 30, 0);
    var t = now.getTime() - offsetDays * 86400000 - $int(0, 86399000);
    var d = new Date(t);
    var s =
      d.getFullYear() +
      "-" +
      $pad(d.getMonth() + 1) +
      "-" +
      $pad(d.getDate());
    if (withTime) {
      s += " " + $pad(d.getHours()) + ":" + $pad(d.getMinutes()) + ":" + $pad(d.getSeconds());
    }
    return s;
  };

  var $futureDate = function (minDays, maxDays) {
    return $date(-$int(minDays, maxDays), true);
  };

  var SALE_NAMES = ["贺桂良", "蒋利", "刘浩"];
  var MARK_NAMES = ["线索客户", "长尾客户", "需求不匹配", "付费客户", "未联系上"];
  var USER_NAMES = [
    "刘丹丹", "张伟", "李娜", "王强", "陈静", "赵磊", "孙丽", "周杰",
    "吴敏", "郑浩", "冯雪", "褚斌", "卫东", "蒋欣", "沈飞", "韩梅"
  ];
  var COMPANY_NAMES = [
    "北京笃威尔数字技术有限公司", "深圳二维度科技有限公司", "杭州云图数据服务有限公司",
    "上海明略信息技术有限公司", "广州天机智能科技有限公司", "成都数联铭品科技有限公司",
    "武汉光谷数据科技有限公司", "南京金陵数科有限公司", "西安长安数据服务有限公司"
  ];
  var PHONES = [
    "13811282074", "13510825909", "18059062771", "17736515505", "18507330095",
    "15730269861", "13401127801", "13401127802", "18682148251", "19042631647",
    "13911111118", "15835683479", "13922242527", "13104676445", "15010678332",
    "13822895220", "19033620109", "14111111122", "15484615121", "13870260218"
  ];
  var SAMPLE_ORDER_USER_ID = 271;
  var SAMPLE_ORDER_ACCOUNT = "order_demo_15";
  var API_POOL = [
    ["企业基本信息", "工商信息", "0.10"], ["企业模糊搜索", "搜索查询", "0.01"],
    ["企业模糊搜索-v2", "搜索查询", "0.01"], ["股权穿透", "工商信息", "0.20"],
    ["十大受益人", "工商信息", "0.20"], ["最终受益人", "测试分类", "0.10"],
    ["空壳扫描", "增值服务", "0.02"], ["实际控制人", "测试分类", "0.20"],
    ["纳税人类型", "测试分类", "0.01"], ["合作风险排查", "工商信息", "0.10"],
    ["专利模糊查询", "检索查询", "1.00"], ["专利高级筛选查询", "检索查询", "2.00"],
    ["董监高被执行", "司法诉讼", "0.00"], ["董监高失信被执行", "司法诉讼", "0.00"],
    ["主要人员对外投资任职", "工商信息", "0.10"], ["股权变更（工商公示）", "工商信息", "0.20"],
    ["分支机构", "工商信息", "0.12"], ["企业公开联系方式", "工商信息", "0.01"],
    ["企业招投标详情查询", "经营信息", "0.10"], ["工程资质资格", "增值服务", "0.20"]
  ];
  var MSG_CATEGORY = ["系统通知", "接口变更", "版本更新"];
  var MSG_TITLES = [
    ["系统维护通知", "平台将于 8 月 12 日 02:00-04:00 进行系统维护升级，期间查询服务可能出现短暂中断。"],
    ["接口上线通知", "「企业模糊搜索-v2」接口已正式上线，欢迎体验，单价 0.01 元/次。"],
    ["接口下线通知", "「关联企业查询-临时测试」接口已完成测试，将于 8 月 15 日下线，请及时切换。"],
    ["版本更新通知", "平台已升级至 v0.18.1，优化了调用统计展示与数据导出性能。"],
    ["价格调整通知", "「专利高级筛选查询」接口单价由 1.00 元调整为 2.00 元，自 8 月 20 日起生效。"]
  ];
  var SMS_POOL = [
    "【五度易链API开放平台】您的接口套餐将于 3 天后到期，请及时续费，避免影响正常调用。",
    "【五度易链API开放平台】您账户余额已不足 500 元，请及时充值。",
    "【五度易链API开放平台】新接口「企业模糊搜索-v2」已上线，欢迎体验。",
    "【五度易链API开放平台】您的包年套餐将于 2026-09-01 到期，请尽快处理。",
    "【五度易链API开放平台】平台将于 8 月 12 日凌晨进行系统升级，期间服务将短暂中断。"
  ];
  var SMS_TEMPLATES = [
    {
      name: "接口上线",
      content: "【五度易链API开放平台】${name}接口将在${time}准时上线，期待为您带来更多功能和更好的体验。",
      fields: { name: "接口名称", time: "上线时间" }
    },
    {
      name: "接口下线",
      content: "【五度易链API开放平台】${name}接口将在${time}准时下线，为您带来的不便深表歉意。",
      fields: { name: "接口名称", time: "下线时间" }
    },
    {
      name: "接口更新",
      content: "【五度易链API开放平台】${name}接口将在${time}进行版本升级，为您带来的不便深表歉意。",
      fields: { name: "接口名称", time: "更新时间" }
    }
  ];

  function pickUserIds(minCount, maxCount) {
    var pool = users.map(function (u) {
      return u.id;
    });
    for (var i = pool.length - 1; i > 0; i--) {
      var j = $int(0, i);
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    var count = Math.max(1, Math.min(pool.length, $int(minCount, maxCount)));
    return pool.slice(0, count);
  }

  function shuffleIds(ids) {
    var pool = ids.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = $int(0, i);
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool;
  }

  function buildMessageDelivery(targetUserIds, status, method) {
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
    ids = shuffleIds(ids);
    var readCount = targetCount ? $int(0, targetCount) : 0;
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

  function buildSeedTiming(pushType) {
    if (pushType === "即时推送") {
      return {
        status: "已发送",
        sendTime: $date($int(0, 30), true),
        scheduleAt: ""
      };
    }
    var sent = $r() < 0.5;
    var sendTime = sent ? $date($int(0, 30), true) : $futureDate(16, 30);
    return {
      status: sent ? "已发送" : "未发送",
      sendTime: sendTime,
      scheduleAt: sendTime
    };
  }

  function smsFillTemplate(template, values) {
    return String(template.content || "").replace(/\$\{(\w+)\}/g, function (_, key) {
      return values[key] || "";
    });
  }

  /* ---------- 用户列表 ---------- */
  var users = [];
  var uCount = 110;
  for (var i = 1; i <= uCount; i++) {
    var typeRoll = $r();
    var type = typeRoll < 0.18 ? "付费用户" : typeRoll < 0.48 ? "试用用户" : typeRoll < 0.92 ? "普通用户" : "内部用户";
    var paid = type === "付费用户";
    var trial = type === "试用用户";
    users.push({
      id: 272 - i,
      account: $r() < 0.55 ? $pick(PHONES) : "user_" + (1000 + i),
      type: type,
      trial: trial,
      applyCount: $int(0, 40),
      recharge: paid ? $money(500, 120000) : trial ? $money(0, 3000) : "0.00",
      calls: paid ? $int(20, 42000) : trial ? $int(0, 3500) : $int(0, 260),
      remain: paid ? $int(300, 90000) : trial ? $int(0, 5000) : "-",
      balance: paid ? $money(50, 9000) : trial ? $money(0, 1200) : "0.00",
      customer: $r() < 0.6 ? $pick(COMPANY_NAMES) : "",
      followup: $r() < 0.35 ? "已电话回访，有意向" : "",
      mark: $r() < 0.4 ? $pick(MARK_NAMES) : "-",
      sales: $r() < 0.45 ? $pick(SALE_NAMES) : "-",
      trialTime: trial || paid ? $date($int(5, 220), true) : "-",
      regTime: $date($int(5, 400), true),
      status: $r() < 0.92 ? "正常" : "停用",
      name: $pick(USER_NAMES)
    });
  }
  users.sort(function (a, b) {
    // 默认按注册时间由近到远，新注册用户在最上面
    if (a.regTime !== b.regTime) return a.regTime < b.regTime ? 1 : -1;
    return a.id - b.id;
  });
  var sampleOrderUser = users.find(function (u) {
    return u.id === SAMPLE_ORDER_USER_ID;
  });
  if (sampleOrderUser) {
    sampleOrderUser.account = SAMPLE_ORDER_ACCOUNT;
    sampleOrderUser.type = "付费用户";
    sampleOrderUser.trial = false;
    sampleOrderUser.applyCount = 28;
    sampleOrderUser.recharge = "128600.00";
    sampleOrderUser.calls = 30520;
    sampleOrderUser.remain = 69468;
    sampleOrderUser.balance = "8885.54";
    sampleOrderUser.customer = "杭州云图数据服务有限公司";
    sampleOrderUser.followup = "关联订单分页样例";
    sampleOrderUser.mark = "付费客户";
    sampleOrderUser.sales = "贺桂良";
    sampleOrderUser.trialTime = "2026-07-01 10:00:00";
    sampleOrderUser.regTime = "2026-08-18 09:30:00";
    sampleOrderUser.status = "正常";
    sampleOrderUser.name = "订单样例用户";
  }

  /* ---------- 申请试用 ---------- */
  var applies = [];
  var APPLY_DATA = [
    ["刘丹丹", "13403287135", "笃威尔", "大数据", "测试", "2025-09-08 15:56:28", "123"],
    ["陈村", "13911111191", "陈村信息科技有限公司", "计算机行业", "计算机行业应用场景", "2024-05-16 10:30:52", "hello h"],
    ["张雹", "13911111119", "区域产业智慧平台行业有限公司", "区域产业智慧平台行业", "区域产业链数据查询场景", "2024-05-15 17:14:50", "_"],
    ["Robin", "13922242527", "深圳二维度科技有限公司", "企业服务", "企业信息核验", "2024-06-05 10:17:52", ""],
    ["kimi", "15835683479", "笃威尔", "大数据", "批量企业画像", "2024-06-06 15:47:02", ""],
    ["张无晃", "13911111191", "一七一", "一七一行业", "一七一行业改191", "2024-05-23 17:27:46", ""],
    ["168", "13111117777", "一六八", "168行业/_%", "168行业/_%场景", "2024-05-23 16:09:48", ""],
    ["19977778888", "19911117777", "公司名称", "fff", "vv", "2024-05-23 11:10:40", ""],
    ["heloo", "13111111184", "区域产业智慧平台", "区域产业智慧平台行业", "区域产业智慧平台场景", "2024-05-23 10:51:58", ""]
  ];
  APPLY_DATA.forEach(function (a) {
    applies.push({
      name: a[0],
      account: a[1],
      phone: a[1],
      company: a[2],
      industry: a[3],
      scenario: a[4],
      time: a[5],
      followup: a[6]
    });
  });
  for (var k = 0; k < 20; k++) {
    applies.push({
      name: $pick(USER_NAMES),
      account: $pick(PHONES),
      phone: $pick(PHONES),
      company: $pick(COMPANY_NAMES),
      industry: $pick(["大数据", "传媒", "制造业", "金融", "企业服务", "零售"]),
      scenario: "企业信息查询与风险监控应用场景",
      time: $date($int(10, 700), true),
      followup: $r() < 0.25 ? "已联系，待跟进" : ""
    });
  }

  /* ---------- 开通列表 ---------- */
  var liberals = [];
  var lCount = 75;
  for (var li = 0; li < lCount; li++) {
    var lType = $r() < 0.4 ? "付费" : "试用";
    liberals.push({
      userId: 275 - li,
      account: $pick(PHONES),
      type: lType,
      remain: lType === "付费" ? $money(1, 12000) : $money(0, 5000),
      time: $date($int(3, 200), true),
      followup: $r() < 0.2 ? "客户有意向续费" : ""
    });
  }

  /* ---------- 调用列表 ---------- */
  function makeInvokes(n, source) {
    var arr = [];
    for (var i = 0; i < n; i++) {
      var api = $pick(API_POOL);
      var price = parseFloat(api[2]);
      var count = $int(1, 2000);
      arr.push({
        interfaceId: 100 + $int(60, 90),
        interfaceName: api[0],
        userId: 200 + $int(1, 60),
        account: $pick(PHONES),
        source: source,
        price: price.toFixed(2),
        count: count,
        amount: (price * count).toFixed(2),
        time: $date($int(0, 29), true)
      });
    }
    arr.sort(function (a, b) {
      return a.time < b.time ? 1 : -1;
    });
    return arr;
  }
  var invokeData = {
    balance: makeInvokes(60, "余额"),
    pkg: makeInvokes(80, "接口套餐"),
    year: makeInvokes(50, "包年套餐")
  };
  var invokeSummary = {
    balance: { recharge: "387725438.37", consumed: "50946.28", balance: "589663080.45" },
    pkg: { recharge: "5217544.98", consumed: "331820.65", balance: "9765310.20" },
    year: { recharge: "433275.48", consumed: "98320.14", balance: "334955.34" }
  };

  /* ---------- 接口管理 ---------- */
  var apis = [];
  for (var ai = 0; ai < 20; ai++) {
    var a = API_POOL[ai];
    var online = $r() < 0.82;
    apis.push({
      id: 187 - ai,
      name: a[0],
      category: a[1],
      price: a[2],
      status: online ? "上线" : "下线",
      visibility: ai % 3 === 0 ? "非公开" : "公开",
      userCount: $int(0, 60),
      callCount: $int(0, 3000),
      updateTime: $date($int(0, 30), true),
      addTime: $date($int(30, 300), true)
    });
  }

  /* ---------- 用户申请接口记录 ---------- */
  // 每位用户从接口池中随机申请若干接口（含公开与非公开），申请数量与用户列表"申请接口数量"保持一致
  var userApis = {};
  users.forEach(function (u) {
    var pool = apis.slice();
    for (var s = pool.length - 1; s > 0; s--) {
      var sj = $int(0, s);
      var st = pool[s];
      pool[s] = pool[sj];
      pool[sj] = st;
    }
    var cnt = $int(0, Math.round(pool.length * 0.9));
    var list = pool.slice(0, cnt).map(function (api) {
      return {
        apiId: api.id,
        time: $date($int(0, 180), true)
      };
    });
    list.sort(function (a, b) {
      return a.time < b.time ? 1 : -1;
    });
    userApis[u.id] = list;
    u.applyCount = list.length;
  });

  /* ---------- 推送管理 ---------- */
  var messages = [];
  var mCount = 20;
  for (var mi = 0; mi < mCount; mi++) {
    var mt = MSG_TITLES[$int(0, MSG_TITLES.length - 1)];
    var method = $pick(["站内信", "邮箱", "站内信，邮箱"]);
    var pushType = $r() < 0.5 ? "即时推送" : "定时推送";
    var timing = buildSeedTiming(pushType);
    var status = timing.status;
    var sendTime = timing.sendTime;
    var targetUserIds = pickUserIds(8, 35);
    var delivery = buildMessageDelivery(targetUserIds, status, method);
    messages.push({
      id: mi + 1,
      category: $pick(MSG_CATEGORY),
      title: mt[0],
      content: mt[1],
      pushType: pushType,
      method: method,
      status: status,
      sendCount: delivery.sendCount,
      readCount: delivery.readCount,
      unreadCount: delivery.unreadCount,
      readUserIds: delivery.readUserIds,
      unreadUserIds: delivery.unreadUserIds,
      operator: $pick(["admin", "test01", "liuhao_0578", "liudd_1736"]),
      updateTime: $date($int(0, 30), true),
      sendTime: sendTime,
      scheduleAt: timing.scheduleAt,
      targetUserIds: targetUserIds,
      targetCount: targetUserIds.length
    });
  }

  /* ---------- 短信管理 ---------- */
  var smsList = [];
  for (var si = 0; si < 12; si++) {
    var pushType = $pick(["即时推送", "定时推送"]);
    var timing = buildSeedTiming(pushType);
    var smsTemplate = $pick(SMS_TEMPLATES);
    var smsTemplateValues = {
      name: $pick(API_POOL)[0],
      time: timing.sendTime.slice(0, 16),
      desc: $pick(["可快速获取企业基础信息", "可辅助完成企业风险核验", "可提升批量查询效率", "可覆盖更多经营数据维度"])
    };
    var smsTargetUserIds = pickUserIds(8, 35);
    smsList.push({
      id: si + 1,
      content: smsFillTemplate(smsTemplate, smsTemplateValues),
      templateName: smsTemplate.name,
      templateValues: smsTemplateValues,
      pushType: pushType,
      status: timing.status,
      sendCount: timing.status === "已发送" ? smsTargetUserIds.length : 0,
      operator: $pick(["admin", "test01"]),
      updateTime: $date($int(0, 60), true),
      sendTime: timing.sendTime,
      scheduleAt: timing.scheduleAt,
      targetUserIds: smsTargetUserIds,
      targetCount: smsTargetUserIds.length
    });
  }

  /* ---------- 订单管理 ---------- */
  var orders = [];
  function makeOrder(uid, oType) {
    var amount = $money(0.1, 3000);
    var paid = $r() < 0.8 ? amount : "0.00";
    var status = $r() < 0.72 ? "已支付" : $pick(["待支付", "交易关闭", "退款中", "已退款"]);
    var interfaces = [];
    var isRecharge = oType === "余额充值";
    if (!isRecharge) {
      var ifCount = $int(1, 3);
      for (var ij = 0; ij < ifCount; ij++) {
        var nm = API_POOL[$int(0, API_POOL.length - 1)][0];
        if (interfaces.indexOf(nm) < 0) interfaces.push(nm);
      }
    }
    return {
      no: "2026" + $pad($int(1, 8)) + $int(100000000000, 999999999999),
      userId: uid,
      account: $pick(PHONES),
      handler: $r() < 0.5 ? $pick(["hsn", "1", "111", "测试"]) : $pick(PHONES),
      type: oType,
      amount: amount,
      paidAmount: status === "已支付" ? amount : "0.00",
      time: $date($int(0, 45), true),
      payMethod: status === "待支付" ? "-" : $pick(["微信支付", "微信转账", "对公转账", "支付宝"]),
      status: status,
      openType: $r() < 0.6 ? "付费" : "试用",
      invoice: $pick(["未申请", "申请中", "已开票", "-"]),
      validity: isRecharge ? "-" : "2027-" + $pad($int(1, 12)) + "-" + $pad($int(1, 28)),
      times: $int(100, 50000),
      interfaces: interfaces,
      openCount: isRecharge ? "-" : $int(100, 50000),
      remain: isRecharge ? "-" : $int(0, 40000),
      oStatus: isRecharge ? "-" : $pick(["正常", "正常", "过期"])
    };
  }
  // 每位用户固定三条关联订单：接口套餐、余额充值、包年套餐
  for (var uid = 162; uid <= 271; uid++) {
    orders.push(makeOrder(uid, "接口套餐"));
    orders.push(makeOrder(uid, "余额充值"));
    orders.push(makeOrder(uid, "包年套餐"));
  }
  orders.forEach(function (o) {
    if (o.userId === SAMPLE_ORDER_USER_ID) o.account = SAMPLE_ORDER_ACCOUNT;
  });
  for (var sampleIdx = 0; sampleIdx < 12; sampleIdx++) {
    var sampleType = ["接口套餐", "余额充值", "包年套餐"][sampleIdx % 3];
    var sampleOrder = makeOrder(SAMPLE_ORDER_USER_ID, sampleType);
    sampleOrder.no = "20260818" + ("0000" + (sampleIdx + 1)).slice(-4) + "271";
    sampleOrder.account = SAMPLE_ORDER_ACCOUNT;
    sampleOrder.handler = "分页样例";
    sampleOrder.status = "已支付";
    sampleOrder.paidAmount = sampleOrder.amount;
    sampleOrder.payMethod = ["微信支付", "对公转账", "支付宝"][sampleIdx % 3];
    sampleOrder.invoice = ["未申请", "申请中", "已开票"][sampleIdx % 3];
    sampleOrder.openType = sampleIdx % 2 ? "付费" : "试用";
    sampleOrder.time = "2026-08-" + $pad(18 - sampleIdx) + " " + $pad(10 + (sampleIdx % 8)) + ":00:00";
    if (sampleType !== "余额充值") {
      sampleOrder.interfaces = API_POOL.slice(sampleIdx % 5, (sampleIdx % 5) + 4).map(function (api) {
        return api[0];
      });
    }
    orders.push(sampleOrder);
  }
  orders.sort(function (x, y) {
    return y.time < x.time ? -1 : 1;
  });

  var pendingInvoiceOrders = orders
    .filter(function (o) {
      return o.userId === SAMPLE_ORDER_USER_ID && o.invoice === "申请中";
    })
    .slice(0, 3);
  var issuedInvoiceOrders = orders
    .filter(function (o) {
      return o.userId === SAMPLE_ORDER_USER_ID && o.invoice === "已开票";
    })
    .slice(0, 2);
  function applyInvoiceGroup(list, groupId, company, issued) {
    list.forEach(function (o) {
      o.invoice = issued ? "已开票" : "申请中";
      o.invoiceGroupId = groupId;
      o.invoiceCompany = company;
      o.invoiceTaxNo = "91330106MA2KQCT15H";
      o.invoiceFormat = "PDF格式";
      o.invoiceRemark = list.length > 1 ? "用户提交多笔订单合并开票申请，请统一开具一张发票。" : "--";
      if (issued) {
        o.invoiceTime = "2026-07-08 10:18:36";
        o.invoiceFileNames = ["合并订单电子发票.pdf", "发票明细清单.ofd"];
        o.invoiceFileName = o.invoiceFileNames[0];
      }
    });
  }
  applyInvoiceGroup(pendingInvoiceOrders, "INV-REQ-20260706-001", "杭州云图数据服务有限公司", false);
  applyInvoiceGroup(issuedInvoiceOrders, "INV-REQ-20260704-002", "北京笃威尔数字技术有限公司", true);
  var extraMergeInvoiceOrder = orders.find(function (o) {
    return (
      o.userId === SAMPLE_ORDER_USER_ID &&
      o.invoice === "申请中" &&
      pendingInvoiceOrders.indexOf(o) < 0
    );
  });
  if (extraMergeInvoiceOrder) {
    extraMergeInvoiceOrder.invoice = "申请中";
    extraMergeInvoiceOrder.invoiceCompany = "杭州云图数据服务有限公司";
    extraMergeInvoiceOrder.invoiceTaxNo = "91330106MA2KQCT15H";
    extraMergeInvoiceOrder.invoiceFormat = "PDF格式";
    extraMergeInvoiceOrder.invoiceRemark = "用户后续补充提交的同抬头发票申请，可与前序订单合并开具。";
  }

  /* ---------- 账号 / 角色 ---------- */
  var accounts = [
    { account: "admin", name: "若依", phone: "16533333333", role: "超级管理员", status: "正常", time: "2024-03-01 14:58:40" },
    { account: "test01", name: "test01", phone: "15533333333", role: "普通角色", status: "正常", time: "2024-04-15 14:41:14" },
    { account: "test02", name: "test02", phone: "1553333333", role: "普通角色", status: "正常", time: "2024-04-15 14:41:47" },
    { account: "liuhao_0578", name: "刘浩", phone: "18888888888", role: "销售", status: "正常", time: "2025-05-18 17:17:58" },
    { account: "liudd_1736", name: "刘丹丹", phone: "18888888888", role: "普通管理员", status: "停用", time: "2025-05-18 17:17:58" },
    { account: "13104676445", name: "自主注册", phone: "13104676445", role: "普通角色", status: "正常", time: "2026-02-04 10:16:14" },
    { account: "13510825909", name: "自主注册", phone: "13510825909", role: "超级管理员", status: "正常", time: "2026-03-12 17:24:33" },
    { account: "test-c01", name: "测试账号", phone: "13856569965", role: "超级管理员", status: "正常", time: "2026-08-04 17:40:35" },
    { account: "test-c02", name: "测试账号", phone: "13856569963", role: "超级管理员", status: "停用", time: "2026-08-04 17:47:02" }
  ];
  var roles = [
    { name: "超级管理员", status: "正常", time: "2024-03-01 14:58:40", builtin: true },
    { name: "普通角色", status: "正常", time: "2024-03-01 14:58:40", builtin: false },
    { name: "销售", status: "正常", time: "2025-05-18 17:17:58", builtin: false },
    { name: "普通管理员", status: "停用", time: "2025-05-18 17:17:58", builtin: false },
    { name: "无权限角色", status: "正常", time: "2026-08-04 17:13:59", builtin: false },
    { name: "测试人员", status: "正常", time: "2026-08-04 17:14:06", builtin: false }
  ];
  var PERM_TREE = [
    {
      id: "statistics",
      name: "数据统计",
      pages: [
        { id: "statistics-api", name: "API 服务", actions: [] },
        { id: "statistics-custom", name: "数据定制", actions: [] }
      ]
    },
    {
      id: "user",
      name: "用户管理",
      pages: [
        {
          id: "user-list",
          name: "用户列表",
          actions: ["导出数据", "账号添加/注销/密码重置", "开通套餐/调整套餐余额", "客户名称录入", "回访记录", "用户类型变更", "模拟登录", "客户标记管理"],
          permissionScopes: [
            {
              id: "salesAssign",
              title: "销售分配功能",
              badge: "数据权限",
              defaultValue: "all",
              superDefault: "manage",
              salesDefault: "self",
              options: [
                { value: "self", label: "仅可查看自己账号相关数据" },
                { value: "all", label: "可查看全部数据" },
                { value: "manage", label: "可管理分配" }
              ]
            }
          ]
        },
        { id: "invoke-list", name: "调用列表", actions: [] },
        // 企业认证列表：页面查看权限（可查看认证列表及认证信息详情）；下一级「审核权限」为功能权限，勾选后方可审核
        { id: "user-cert", name: "企业认证列表", actions: ["审核权限"] }
      ]
    },
    {
      id: "api",
      name: "接口管理",
      pages: [
        { id: "api-list", name: "接口管理", actions: ["添加接口", "编辑接口", "上线/下线接口", "删除接口"] }
      ]
    },
    {
      id: "message",
      name: "消息管理",
      pages: [
        { id: "message-push", name: "推送管理", actions: ["发布/删除消息"] },
        { id: "message-sms", name: "短信管理", actions: ["新建/删除短信"] }
      ]
    },
    {
      id: "order",
      name: "订单管理",
      pages: [
        { id: "order-list", name: "订单管理", actions: ["数据导出"] }
      ]
    },
    {
      id: "admin",
      name: "管理员管理",
      pages: [
        { id: "admin-account", name: "账号管理", actions: ["账号创建/删除/启用/停用/密码重置"] },
        { id: "admin-role", name: "角色管理", actions: ["角色创建/删除/启用/停用"] }
      ]
    },
    {
      id: "notice",
      name: "消息通知",
      pages: [
        { id: "notice-list", name: "消息通知", actions: ["删除已读"] }
      ]
    }
  ];

  /* ---------- 消息通知 ---------- */
  var notices = [
    {
      type: "invoice",
      title: "发票申请",
      content:
        "杭州云图数据服务有限公司提交了" +
        pendingInvoiceOrders.length +
        "笔订单合并开具电子发票申请，关联订单：" +
        pendingInvoiceOrders
          .map(function (o) {
            return o.no;
          })
          .join("、") +
        "，请尽快处理。",
      time: "2026-07-06 13:55:31",
      read: false,
      orderNos: pendingInvoiceOrders.map(function (o) {
        return o.no;
      }),
      invoiceGroupId: "INV-REQ-20260706-001"
    },
    {
      type: "invoice",
      title: "发票申请",
      content:
        "北京笃威尔数字技术有限公司的" +
        issuedInvoiceOrders.length +
        "笔合并订单已完成发票回执，关联订单：" +
        issuedInvoiceOrders
          .map(function (o) {
            return o.no;
          })
          .join("、") +
        "。",
      time: "2026-07-04 15:22:10",
      read: true,
      orderNos: issuedInvoiceOrders.map(function (o) {
        return o.no;
      }),
      invoiceGroupId: "INV-REQ-20260704-002"
    },
    {
      type: "expire",
      title: "到期提醒",
      content: "用户 13547545455 的包年套餐将于 2026-08-30 15:00:52 到期，请尽快处理。",
      time: "2026-07-02 09:12:08",
      read: false
    },
    {
      type: "count",
      title: "次数不足提醒",
      content: "用户 13547545455 的包年套餐已不足 500 次，请尽快处理。",
      time: "2026-06-28 16:40:11",
      read: true
    },
    {
      type: "balance",
      title: "余额不足提醒",
      content: "用户 13547545455 的余额已不足 500 元，请尽快处理。",
      time: "2026-06-27 11:05:42",
      read: true
    },
    {
      type: "expire",
      title: "到期提醒",
      content: "用户 13547545455 的企业基本信息接口套餐将于 2026-08-30 15:00:52 到期，请尽快处理。",
      time: "2026-06-20 08:33:19",
      read: true
    }
  ];

  /* ---------- 统计 ---------- */
  var stats = {
    api: {
      cards: [
        { label: "总成功调用次数", value: "58,709", unit: "次", delta: "+12.4%", up: true },
        { label: "付费套餐调用次数", value: "7,370", unit: "次", delta: "+8.1%", up: true },
        { label: "试用订单调用次数", value: "51,339", unit: "次", delta: "+2.3%", up: true },
        { label: "接口调用成功率", value: "99.2", unit: "%", delta: "-0.3%", up: false }
      ],
      top10: [
        { name: "企业基本信息", calls: 12860 },
        { name: "企业模糊搜索", calls: 9862 },
        { name: "企业模糊搜索-v2", calls: 7603 },
        { name: "股权穿透", calls: 5241 },
        { name: "十大受益人", calls: 4128 },
        { name: "空壳扫描", calls: 3872 },
        { name: "实际控制人", calls: 2546 },
        { name: "纳税人类型", calls: 1993 },
        { name: "合作风险排查", calls: 1487 },
        { name: "专利模糊查询", calls: 1204 }
      ],
      callTrend: [
        { label: "08-01", v1: 6860, v2: 920 },
        { label: "08-02", v1: 7930, v2: 1050 },
        { label: "08-03", v1: 7080, v2: 880 },
        { label: "08-04", v1: 9060, v2: 1240 },
        { label: "08-05", v1: 8640, v2: 1100 },
        { label: "08-06", v1: 10040, v2: 1330 },
        { label: "08-07", v1: 9099, v2: 850 }
      ],
      feeTrend: [
        { label: "08-01", v1: 1180, v2: 230 },
        { label: "08-02", v1: 1320, v2: 280 },
        { label: "08-03", v1: 1090, v2: 210 },
        { label: "08-04", v1: 1510, v2: 330 },
        { label: "08-05", v1: 1380, v2: 300 },
        { label: "08-06", v1: 1620, v2: 350 },
        { label: "08-07", v1: 1445, v2: 312 }
      ]
    },
    user: {
      cards: [
        { label: "注册用户", value: "110", unit: "个", delta: "+3.8%", up: true },
        { label: "付费用户", value: "46", unit: "个", delta: "+6.5%", up: true },
        { label: "免费体验用户", value: "32", unit: "个", delta: "-1.2%", up: false },
        { label: "本月新增", value: "9", unit: "个", delta: "+2.1%", up: true }
      ],
      trends: [
        { title: "注册用户数量新增趋势", series: [12, 18, 9, 22, 15, 26, 19] },
        { title: "付费用户数量新增趋势", series: [4, 7, 3, 9, 6, 11, 8] },
        { title: "申请免费体验用户数量新增趋势", series: [8, 11, 5, 14, 9, 12, 10] }
      ]
    },
    income: {
      cards: [
        { label: "接口套餐收入", value: "5,217,544.98", unit: "元", delta: "+5.6%", up: true },
        { label: "包年套餐收入", value: "433,275.48", unit: "元", delta: "+2.1%", up: true },
        { label: "余额充值收入", value: "8,361,125.75", unit: "元", delta: "+9.8%", up: true },
        { label: "本月实收", value: "286,410.21", unit: "元", delta: "+7.4%", up: true }
      ],
      distribution: [
        { name: "余额充值", value: 8361125.75 },
        { name: "接口套餐", value: 5217544.98 },
        { name: "包年套餐", value: 433275.48 }
      ],
      trend: [
        { label: "08-01", v1: 38200, v2: 12600 },
        { label: "08-02", v1: 41500, v2: 14900 },
        { label: "08-03", v1: 35700, v2: 11800 },
        { label: "08-04", v1: 46800, v2: 16500 },
        { label: "08-05", v1: 43100, v2: 15200 },
        { label: "08-06", v1: 39600, v2: 13900 },
        { label: "08-07", v1: 44750, v2: 15450 }
      ]
    },
    custom: {
      cards: [
        { label: "页面浏览量（PV）", value: "128,640", unit: "", delta: "+4.2%", up: true },
        { label: "用户浏览量（UV）", value: "36,215", unit: "", delta: "+1.8%", up: true }
      ],
      trends: [
        { title: "页面浏览量新增趋势", series: [269, 650, 422, 222, 929, 916, 530] },
        { title: "用户浏览量新增趋势", series: [150, 320, 260, 180, 420, 390, 285] }
      ]
    }
  };

  /* ---------- 企业认证（用户端提交，运营端审核） ---------- */
  var certs = [
    {
      no: "WD-ENT-20261120-009112", userId: 259, account: "13812340659", license: "营业执照.jpg",
      company: "小米科技有限责任公司", code: "91110108MA01X8K72R", legal: "雷军",
      capital: "1000万元人民币", foundDate: "2015年06月18日", type: "有限责任公司(自然人投资或控股)",
      term: "2015年06月18日至长期", addr: "北京市海淀区中关村大街27号中关村大厦12层",
      scope: "技术开发、技术咨询、技术服务；数据处理；企业信息咨询；销售自行开发的产品。",
      dept: "数据服务部", contact: "王振宇", scene: "企业认证准入审核 / 合作企业信息核验",
      sceneDesc: "接入企业工商数据用于合作企业资质核验与准入审核。",
      submitTime: "2026-11-20 09:41:22", status: "待审核",
      auditTime: null, auditAdmin: null, certNo: null, reason: null
    },
    {
      no: "WD-ENT-20261119-008436", userId: 254, account: "15920487731", license: "营业执照.png",
      company: "深圳市云链智联科技有限公司", code: "91440300MA5EK2L96X", legal: "周海峰",
      capital: "500万元人民币", foundDate: "2018年03月12日", type: "有限责任公司",
      term: "2018年03月12日至长期", addr: "深圳市南山区科技园南区深南大道9988号",
      scope: "信息技术咨询服务；数据处理和存储服务；软件开发；信息系统集成服务。",
      dept: "产品研发中心", contact: "李思颖", scene: "拓客潜在客户搜索 / 自研系统企业信息搜索",
      sceneDesc: "在自研 CRM 系统中集成企业工商信息检索能力，辅助销售拓客。",
      submitTime: "2026-11-19 15:04:36", status: "待审核",
      auditTime: null, auditAdmin: null, certNo: null, reason: null,
      // 再次认证：该用户此前已通过认证，本次为变更内容的二次提交
      isRecert: true,
      submitCount: 2,
      prevCert: {
        no: "WD-ENT-20250812-004102", certNo: "WD-CERT-20250812-0321",
        company: "深圳市云链智联科技有限公司", code: "91440300MA5EK2L96X",
        legal: "周海峰", capital: "500万元人民币", foundDate: "2018年03月12日",
        type: "有限责任公司", term: "2018年03月12日至长期",
        addr: "深圳市南山区科技园南区深南大道9988号",
        scope: "信息技术咨询服务；数据处理和存储服务。",
        dept: "市场部", contact: "李思颖", scene: "拓客潜在客户搜索",
        sceneDesc: "在自研系统中集成企业工商信息检索能力。",
        license: "营业执照.jpg",
        submitTime: "2025-08-08 14:20:35", auditTime: "2025-08-12 10:20:18", auditAdmin: "若依"
      }
    },
    {
      no: "WD-ENT-20261119-008102", userId: 247, account: "user_1043", license: "营业执照.jpg",
      company: "杭州臻选供应链管理有限公司", code: "91330106MA2GP8Q40F", legal: "陈立群",
      capital: "2000万元人民币", foundDate: "2016年09月26日", type: "有限责任公司(自然人投资或控股)",
      term: "2016年09月26日至2036年09月25日", addr: "杭州市西湖区文一西路1288号绿峰大厦A座9层",
      scope: "供应链管理服务；普通货物仓储服务；国内货运代理；企业管理咨询。",
      dept: "风控合规部", contact: "赵倩", scene: "合作风险排查监控 / 供应链风险管理",
      sceneDesc: "对供应链上下游合作企业进行风险监控与定期排查。",
      submitTime: "2026-11-19 10:27:08", status: "待审核",
      auditTime: null, auditAdmin: null, certNo: null, reason: null
    },
    {
      no: "WD-ENT-20261118-007654", userId: 240, account: "18667041228", license: "营业执照.pdf",
      company: "成都宏景软件开发有限公司", code: "91510100MA6C4N72XB", legal: "刘一鸣",
      capital: "800万元人民币", foundDate: "2017年11月08日", type: "有限责任公司(自然人投资或控股)",
      term: "2017年11月08日至长期", addr: "成都市高新区天府大道北段1480号德商国际B座11层",
      scope: "软件开发；计算机系统集成；网络技术开发；销售计算机软硬件及外围设备。",
      dept: "市场部", contact: "孙浩然", scene: "拓客潜在客户搜索 / 营销拓客与市场推广策略",
      sceneDesc: "基于区域企业数据筛选潜在客户名单，制定市场推广策略。",
      submitTime: "2026-11-18 16:52:41", status: "待审核",
      auditTime: null, auditAdmin: null, certNo: null, reason: null
    },
    {
      no: "WD-ENT-20261118-007421", userId: 233, account: "13761199540", license: "营业执照.jpg",
      company: "北京中恒信达会计师事务所（普通合伙）", code: "91110108700345XJ9H", legal: "郑雅琴",
      capital: "300万元人民币", foundDate: "2013年05月20日", type: "普通合伙企业",
      term: "2013年05月20日至长期", addr: "北京市西城区金融街27号投资广场B座1206室",
      scope: "审查企业会计报表，出具审计报告；验证企业资本，出具验资报告；办理企业合并、分立、清算事宜中的审计业务。",
      dept: "审计一部", contact: "吴天佑", scene: "数据录入清洗补全 / 开票信息税号录入",
      sceneDesc: "批量核验客户企业开票信息与税号，提升审计底稿录入效率。",
      submitTime: "2026-11-18 09:15:33", status: "待审核",
      auditTime: null, auditAdmin: null, certNo: null, reason: null,
      // 再次认证：注册资本、应用场景等信息较原认证发生变更
      isRecert: true,
      submitCount: 3,
      prevCert: {
        no: "WD-ENT-20250915-003218", certNo: "WD-CERT-20250915-0288",
        company: "北京中恒信达会计师事务所（普通合伙）", code: "91110108700345XJ9H",
        legal: "郑雅琴", capital: "200万元人民币", foundDate: "2013年05月20日",
        type: "普通合伙企业", term: "2013年05月20日至长期",
        addr: "北京市西城区金融街27号投资广场B座1206室",
        scope: "审查企业会计报表，出具审计报告；验证企业资本，出具验资报告。",
        dept: "审计一部", contact: "吴天佑", scene: "数据录入清洗补全",
        sceneDesc: "核验客户企业开票信息，提升审计底稿录入效率。",
        license: "营业执照.jpg",
        submitTime: "2025-09-10 09:32:18", auditTime: "2025-09-15 09:30:42", auditAdmin: "若依"
      }
    },
    {
      no: "WD-ENT-20261117-007088", userId: 226, account: "user_1058", license: "营业执照.png",
      company: "武汉江城产业信息咨询有限公司", code: "91420100MA4KT2R89G", legal: "田俊杰",
      capital: "600万元人民币", foundDate: "2019年07月16日", type: "有限责任公司(自然人独资)",
      term: "2019年07月16日至长期", addr: "武汉市东湖新技术开发区光谷大道77号金融港B座12层",
      scope: "产业信息咨询；市场调查；企业营销策划；会议会展服务。",
      dept: "研究部", contact: "何雨薇", scene: "企业认证准入审核 / 项目申报资质核查",
      sceneDesc: "协助客户进行项目申报材料中的企业资质核查。",
      submitTime: "2026-11-17 14:38:57", status: "待审核",
      auditTime: null, auditAdmin: null, certNo: null, reason: null
    },
    {
      no: "WD-ENT-20261115-006532", userId: 218, account: "15873049926", license: "营业执照.jpg",
      company: "上海临港数联科技有限公司", code: "91310000MA1FL5K20D", legal: "沈子昂",
      capital: "5000万元人民币", foundDate: "2014年02月27日", type: "有限责任公司(外商投资企业法人独资)",
      term: "2014年02月27日至2044年02月26日", addr: "上海市浦东新区临港新城环湖西二路588号",
      scope: "计算机科技、数据科技领域内的技术开发、技术转让、技术咨询、技术服务；数据处理；供应链管理。",
      dept: "解决方案部", contact: "孟真", scene: "合作风险排查监控 / 合同审查企业信息核实",
      sceneDesc: "合同签署前核实交易对手工商登记信息与经营风险。",
      submitTime: "2026-11-15 11:23:14", status: "已认证",
      auditTime: "2026-11-16 09:42:05", auditAdmin: "若依", certNo: "WD-CERT-20261116-0011", reason: null,
      // 历史多次提交（已审核通过）：审核完成后不再展示再次认证标识与对比，仅记录提交次数
      isRecert: true, submitCount: 2
    },
    {
      no: "WD-ENT-20261114-006107", userId: 211, account: "user_1064", license: "营业执照.jpg",
      company: "苏州金鸡湖精密制造有限公司", code: "91320594MA1WK8P35A", legal: "顾承宇",
      capital: "1200万美元", foundDate: "2020年04月22日", type: "有限责任公司(外国法人独资)",
      term: "2020年04月22日至2050年04月21日", addr: "苏州工业园区金鸡湖大道99号苏州纳米城3幢",
      scope: "研发、生产精密仪器仪表及零部件，销售本公司产品并提供售后服务。",
      dept: "采购部", contact: "许文博", scene: "数据录入清洗补全 / 工商信息录入",
      sceneDesc: "供应商工商信息批量录入内部 ERP 系统。",
      submitTime: "2026-11-14 17:06:49", status: "已认证",
      auditTime: "2026-11-15 10:31:26", auditAdmin: "若依", certNo: "WD-CERT-20261115-0009", reason: null
    },
    {
      no: "WD-ENT-20261112-005733", userId: 204, account: "13049872216", license: "营业执照.png",
      company: "广州珠江产业研究有限公司", code: "91440101MA9UP3LQ6B", legal: "罗嘉树",
      capital: "1000万元人民币", foundDate: "2015年12月03日", type: "有限责任公司(自然人投资或控股)",
      term: "2015年12月03日至长期", addr: "广州市天河区体育西路103号维多利广场A座18层",
      scope: "产业研究；区域经济咨询；数据处理服务；商务信息咨询。",
      dept: "数据研究部", contact: "黄雅婷", scene: "拓客潜在客户搜索 / 垂直维度数据查询",
      sceneDesc: "产业研究报告撰写中调用垂直维度企业数据。",
      submitTime: "2026-11-12 13:48:02", status: "已认证",
      auditTime: "2026-11-13 14:20:11", auditAdmin: "test01", certNo: "WD-CERT-20261113-0007", reason: null
    },
    {
      no: "WD-ENT-20261110-005214", userId: 196, account: "18933140765", license: "营业执照.jpg",
      company: "南京紫金数据服务有限公司", code: "91320100MA1XQ2M77C", legal: "韩明轩",
      capital: "1500万元人民币", foundDate: "2018年10月11日", type: "有限责任公司(自然人投资或控股)",
      term: "2018年10月11日至长期", addr: "南京市建邺区江东中路369号同程大厦A栋15层",
      scope: "数据服务；征信服务（须审批）；计算机软硬件研发；企业管理咨询。",
      dept: "合规部", contact: "林晚晴", scene: "企业认证准入审核 / 注册入驻信息核验",
      sceneDesc: "平台入驻企业注册信息真实性核验。",
      submitTime: "2026-11-10 09:32:45", status: "已认证",
      auditTime: "2026-11-11 15:08:37", auditAdmin: "若依", certNo: "WD-CERT-20261111-0005", reason: null
    },
    {
      no: "WD-ENT-20261108-004876", userId: 189, account: "user_1071", license: "营业执照.jpg",
      company: "青岛蓝海港务物流有限公司", code: "91370200MA3D9R2K1E", legal: "姜伟豪",
      capital: "3000万元人民币", foundDate: "2012年08月19日", type: "有限责任公司(法人独资)",
      term: "2012年08月19日至2032年08月18日", addr: "青岛市市北区港极路7号青岛港大厦22层",
      scope: "港口货物装卸仓储服务；国际货运代理；物流信息咨询。",
      dept: "商务部", contact: "崔志远", scene: "合作风险排查监控 / 供应链风险管理",
      sceneDesc: "监控物流链条上下游企业经营异常情况。",
      submitTime: "2026-11-08 15:41:20", status: "认证未通过",
      auditTime: "2026-11-09 11:02:53", auditAdmin: "若依", certNo: null,
      reason: "营业执照图像模糊，统一社会信用代码关键信息识别不清晰，无法与工商登记数据准确匹配。请上传清晰、完整、四角无遮挡的营业执照原件照片后重新提交。"
    },
    {
      no: "WD-ENT-20261105-004312", userId: 183, account: "17705968304", license: "营业执照.pdf",
      company: "厦门鹭岛恒信贸易有限公司", code: "91350200MA321X7B4J", legal: "苏婉宁",
      capital: "500万元人民币", foundDate: "2019年01月30日", type: "有限责任公司(自然人投资或控股)",
      term: "2019年01月30日至长期", addr: "厦门市思明区软件园二期望海路12号302室",
      scope: "贸易代理；批发、零售：机械设备及电子产品；供应链管理服务。",
      dept: "财务部", contact: "傅泽楷", scene: "数据录入清洗补全 / 开票信息税号录入",
      sceneDesc: "核验客户开票信息与企业税号，批量录入开票系统。",
      submitTime: "2026-11-05 10:19:58", status: "认证未通过",
      auditTime: "2026-11-06 09:55:42", auditAdmin: "test01", certNo: null,
      reason: "联系人信息填写不完整（缺少部门名称），且应用场景描述过于笼统，无法评估数据使用范围。请补充完整信息后重新提交。"
    }
  ];

  return {
    nav: [
      {
        title: "数据统计",
        icon: "chart",
        children: [
          { title: "API服务", route: "statistics/api" },
          { title: "数据定制", route: "statistics/custom" }
        ]
      },
      {
        title: "用户管理",
        icon: "users",
        children: [
          { title: "用户列表", route: "user/list" },
          { title: "调用列表", route: "user/invoke" },
          { title: "企业认证", route: "user/cert" }
        ]
      },
      { title: "接口管理", route: "api/list", icon: "api" },
      {
        title: "消息管理",
        icon: "msg",
        children: [
          { title: "推送管理", route: "message/push" },
          { title: "短信管理", route: "message/sms" }
        ]
      },
      { title: "订单管理", route: "order/list", icon: "order" },
      {
        title: "管理员管理",
        icon: "shield",
        children: [
          { title: "账号管理", route: "admin/account" },
          { title: "角色管理", route: "admin/role" }
        ]
      },
      { title: "消息通知", route: "notice", icon: "bell" }
    ],
    user: { account: "admin", name: "管理员", initials: "管" },
    users: users,
    applies: applies,
    liberals: liberals,
    invokeData: invokeData,
    invokeSummary: invokeSummary,
    apis: apis,
    userApis: userApis,
    certs: certs,
    apiDrafts: [],
    apiCategories: ["工商信息", "司法诉讼", "检索查询", "搜索查询", "经营信息", "企业发展", "增值服务", "测试分类"],
    messages: messages,
    smsTemplates: SMS_TEMPLATES,
    sms: smsList,
    orders: orders,
    accounts: accounts,
    roles: roles,
    permTree: PERM_TREE,
    notices: notices,
    stats: stats
  };
})();
