/* ================= SVG 图表 ================= */
window.Charts = (function () {
  var SVG_NS = "http://www.w3.org/2000/svg";
  var PALETTE = ["#1677ff", "#22c55e", "#f59e0b", "#94a3b8", "#8b5cf6", "#06b6d4"];

  function el(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) {
      node.setAttribute(k, attrs[k]);
    }
    return node;
  }

  function niceMax(v) {
    if (v <= 0) return 1;
    var pow = Math.pow(10, Math.floor(Math.log10(v)));
    var n = v / pow;
    var nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return nice * pow;
  }

  function fmtNum(n) {
    if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, "") + "万";
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    return String(Math.round(n));
  }

  function smoothPath(pts) {
    if (pts.length < 2) return "";
    var d = "M " + pts[0][0] + " " + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[Math.min(pts.length - 1, i + 2)];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6;
      var c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6;
      var c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + ", " + c2x.toFixed(1) + " " + c2y.toFixed(1) + ", " + p2[0] + " " + p2[1];
    }
    return d;
  }

  /* 折线图 */
  function line(container, cfg) {
    cfg = cfg || {};
    var labels = cfg.labels || [];
    var series = cfg.series || [];
    var height = cfg.height || 185;
    var W = container.clientWidth || 680;
    var H = height;
    var padL = cfg.padL != null ? cfg.padL : 46;
    var padR = 14;
    var padT = 14;
    var padB = 28;
    var iw = W - padL - padR;
    var ih = H - padT - padB;

    var maxV = 0;
    series.forEach(function (s) {
      (s.values || []).forEach(function (v) {
        if (v > maxV) maxV = v;
      });
    });
    var top = niceMax(maxV * 1.15);
    var ticks = 4;

    var svg = el("svg", {
      viewBox: "0 0 " + W + " " + H,
      width: "100%"
    });

    // 网格与 Y 轴
    for (var t = 0; t <= ticks; t++) {
      var y = padT + (ih * t) / ticks;
      var val = top - (top * t) / ticks;
      svg.appendChild(
        el("line", {
          x1: padL,
          y1: y,
          x2: W - padR,
          y2: y,
          stroke: "#eef0f3",
          "stroke-width": 1
        })
      );
      var txt = el("text", {
        x: padL - 8,
        y: y + 4,
        "text-anchor": "end",
        "font-size": 12,
        fill: "#86909c"
      });
      txt.textContent = fmtNum(val);
      svg.appendChild(txt);
    }

    // X 轴标签
    var n = labels.length;
    labels.forEach(function (lb, i) {
      var x = padL + (iw * i) / Math.max(1, n - 1);
      var txt = el("text", {
        x: x,
        y: H - 8,
        "text-anchor": "middle",
        "font-size": 12,
        fill: "#86909c"
      });
      txt.textContent = lb;
      svg.appendChild(txt);
    });

    series.forEach(function (s, si) {
      var color = s.color || PALETTE[si % PALETTE.length];
      var vals = s.values || [];
      var pts = vals.map(function (v, i) {
        var x = padL + (iw * i) / Math.max(1, n - 1);
        var y = padT + ih - (v / top) * ih;
        return [x, y];
      });

      // 面积渐变
      if (cfg.area !== false && vals.length > 1) {
        var gid = "g" + Math.random().toString(36).slice(2, 8);
        var grad = el("linearGradient", { id: gid, x1: "0", y1: "0", x2: "0", y2: "1" });
        var st1 = el("stop", { offset: "0%", "stop-color": color, "stop-opacity": "0.14" });
        var st2 = el("stop", { offset: "100%", "stop-color": color, "stop-opacity": "0.01" });
        grad.appendChild(st1);
        grad.appendChild(st2);
        svg.appendChild(grad);
        var area = "M " + pts[0][0] + " " + (padT + ih);
        pts.forEach(function (p) {
          area += " L " + p[0] + " " + p[1];
        });
        area += " L " + pts[pts.length - 1][0] + " " + (padT + ih) + " Z";
        svg.appendChild(
          el("path", { d: area, fill: "url(#" + gid + ")", stroke: "none" })
        );
      }

      svg.appendChild(
        el("path", {
          d: smoothPath(pts),
          fill: "none",
          stroke: color,
          "stroke-width": 2,
          "stroke-linejoin": "round",
          "stroke-linecap": "round"
        })
      );

      // 数据点
      pts.forEach(function (p) {
        svg.appendChild(
          el("circle", {
            cx: p[0],
            cy: p[1],
            r: 2.6,
            fill: "#fff",
            stroke: color,
            "stroke-width": 2
          })
        );
      });
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  /* 环形图 */
  function donut(container, cfg) {
    cfg = cfg || {};
    var data = cfg.data || [];
    var W = 220;
    var H = 220;
    var cx = W / 2;
    var cy = H / 2;
    var R = 78;
    var r = 52;
    var total = 0;
    data.forEach(function (d) {
      total += d.value;
    });

    var svg = el("svg", {
      viewBox: "0 0 " + W + " " + H,
      width: W,
      height: H
    });

    var start = -Math.PI / 2;
    data.forEach(function (d, i) {
      var color = d.color || PALETTE[i % PALETTE.length];
      var frac = total ? d.value / total : 0;
      var end = start + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x1 = cx + R * Math.cos(start);
      var y1 = cy + R * Math.sin(start);
      var x2 = cx + R * Math.cos(end);
      var y2 = cy + R * Math.sin(end);
      var path =
        "M " + x1.toFixed(2) + " " + y1.toFixed(2) +
        " A " + R + " " + R + " 0 " + large + " 1 " + x2.toFixed(2) + " " + y2.toFixed(2) +
        " L " + (cx + r * Math.cos(end)).toFixed(2) + " " + (cy + r * Math.sin(end)).toFixed(2) +
        " A " + r + " " + r + " 0 " + large + " 0 " + (cx + r * Math.cos(start)).toFixed(2) + " " + (cy + r * Math.sin(start)).toFixed(2) +
        " Z";
      svg.appendChild(el("path", { d: path, fill: color }));
      start = end;
    });

    // 中心文字
    var center = el("text", {
      x: cx,
      y: cy - 4,
      "text-anchor": "middle",
      "font-size": "20",
      "font-weight": "600",
      fill: "#1f2329"
    });
    center.textContent = (cfg.centerValue || "").toString();
    var centerLb = el("text", {
      x: cx,
      y: cy + 16,
      "text-anchor": "middle",
      "font-size": "11",
      fill: "#86909c"
    });
    centerLb.textContent = cfg.centerLabel || "";
    svg.appendChild(center);
    svg.appendChild(centerLb);

    container.innerHTML = "";
    container.appendChild(svg);

    // 图例
    var legend = document.createElement("div");
    legend.className = "legend";
    legend.style.marginTop = "8px";
    legend.style.justifyContent = "center";
    data.forEach(function (d, i) {
      var item = document.createElement("span");
      var dot = document.createElement("i");
      dot.style.background = d.color || PALETTE[i % PALETTE.length];
      item.appendChild(dot);
      item.appendChild(
        document.createTextNode(
          d.name + " " + (total ? ((d.value / total) * 100).toFixed(1) : 0) + "%"
        )
      );
      legend.appendChild(item);
    });
    container.appendChild(legend);
  }

  /* 竖向柱状图 */
  function bars(container, cfg) {
    cfg = cfg || {};
    var data = cfg.data || [];
    var height = cfg.height || 180;
    var W = container.clientWidth || 680;
    var H = height;
    var padL = 44;
    var padR = 12;
    var padT = 12;
    var padB = 26;
    var iw = W - padL - padR;
    var ih = H - padT - padB;
    var maxV = 0;
    data.forEach(function (d) {
      if (d.value > maxV) maxV = d.value;
    });
    var top = niceMax(maxV * 1.15);
    var n = data.length;
    var bw = Math.min(34, Math.max(18, (iw / n) * 0.5));

    var svg = el("svg", {
      viewBox: "0 0 " + W + " " + H,
      width: "100%"
    });

    var ticks = 4;
    for (var t = 0; t <= ticks; t++) {
      var y = padT + (ih * t) / ticks;
      var val = top - (top * t) / ticks;
      svg.appendChild(
        el("line", {
          x1: padL,
          y1: y,
          x2: W - padR,
          y2: y,
          stroke: "#eef0f3",
          "stroke-width": 1
        })
      );
      var txt = el("text", {
        x: padL - 8,
        y: y + 4,
        "text-anchor": "end",
        "font-size": 12,
        fill: "#86909c"
      });
      txt.textContent = fmtNum(val);
      svg.appendChild(txt);
    }

    data.forEach(function (d, i) {
      var x = padL + (iw * (i + 0.5)) / n;
      var h = (d.value / top) * ih;
      var y = padT + ih - h;
      var color = d.color || PALETTE[0];
      svg.appendChild(
        el("rect", {
          x: x - bw / 2,
          y: y,
          width: bw,
          height: h,
          rx: 3,
          fill: color,
          opacity: 0.88
        })
      );
      var lb = el("text", {
        x: x,
        y: H - 8,
        "text-anchor": "middle",
        "font-size": 12,
        fill: "#86909c"
      });
      lb.textContent = d.label;
      svg.appendChild(lb);
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  return { line: line, donut: donut, bars: bars };
})();
