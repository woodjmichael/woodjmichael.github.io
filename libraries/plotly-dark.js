// Dark mode for a page holding a Plotly chart (data.html). Like the rest of the
// site it follows the system setting, and switches without a reload.
(function () {
  var dark = matchMedia('(prefers-color-scheme: dark)');

  var style = document.createElement('style');
  style.textContent =
    ':root{color-scheme:light dark}' +
    'html,body{background:#fcfcfb;color:#1f1d1a}' +
    '@media (prefers-color-scheme:dark){' +
      'html,body{background:#14130f;color:#ece8df}' +
      '.site-bar a.on{border-bottom-color:#e6a100}' +
      // Plotly gives its buttons a fixed light fill when active or hovered.
      '.updatemenu-item-rect,.selector-rect{fill:#14130f!important}' +
      '.updatemenu-item-rect[style*="244, 250, 255"],.selector-rect[style*="58, 52, 38"],.updatemenu-button:hover rect,.button:hover rect{fill:#3a3426!important}' +
      '.rangeslider-mask-min,.rangeslider-mask-max{fill:rgba(0,0,0,.55)!important}' +
      '.rangeslider-grabber-min,.rangeslider-grabber-max{fill:#b5afa2!important}' +
    '}';
  document.head.appendChild(style);

  // Light colour in the chart -> its dark counterpart. Each dark colour is used
  // once, so the change can be undone.
  var toDark = {
    '#fcfcfb': '#14130f',   // background, marker outlines
    '#0b0b0b': '#ece8df',   // titles, peak labels, monthly-peak diamonds
    '#52514e': '#b5afa2',   // axis text, "load - solar" line
    '#e1e0d9': '#2a2822',   // grid
    '#c3c2b7': '#4a463d'    // borders, zero line
  };
  var toLight = {};
  for (var k in toDark) toLight[toDark[k]] = k;

  function swap(node, map) {
    for (var key in node) {
      if (key === 'x' || key === 'y' || key === 'customdata' || key === 'template' || key.charAt(0) === '_') continue;
      var v = node[key];
      if (typeof v === 'string') { if (Object.prototype.hasOwnProperty.call(map, v)) node[key] = map[v]; }
      else if (v && typeof v === 'object' && !ArrayBuffer.isView(v)) swap(v, map);
    }
  }

  function paint(chart) {
    var on = dark.matches, map = on ? toDark : toLight, layout = chart.layout;
    swap(layout, map);
    swap(chart.data, map);
    layout.hoverlabel = on ? { bgcolor: '#1a1915', bordercolor: '#4a463d', font: { color: '#ece8df' } } : {};
    layout.modebar = on ? { bgcolor: 'rgba(0,0,0,0)', color: '#8f897d', activecolor: '#e6a100' } : {};
    var ranges = layout.xaxis && layout.xaxis.rangeselector;
    if (ranges) {
      ranges.bgcolor = on ? '#14130f' : '#eeeeee';
      ranges.activecolor = on ? '#3a3426' : '#d4d4d4';
    }
    return Plotly.react(chart, chart.data, layout);
  }

  addEventListener('DOMContentLoaded', function () {
    var charts = [].slice.call(document.querySelectorAll('.js-plotly-plot'));
    if (dark.matches) charts.forEach(paint);
    dark.addEventListener('change', function () { charts.forEach(paint); });
  });
})();
