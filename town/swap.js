(function (root) { 'use strict'; const A = root.Art, B = root.Build, SF = root.Soft, big = A.big, mark = A.mark;
  A.building = B.small; A.big = (g, b, z, on, up, w) => B.has(b, z) ? B.big(g, b, z, on, up, w) : big(g, b, z, on, up, w); if (mark) A.mark = (g, id, on) => B.has(id, 2) ? B.big(g, id, 2, on) : mark(g, id, on);
  if (B.prop) A.prop = B.prop;
  if (SF) { Object.assign(SF.WIN, B.WIN); Object.assign(SF.CUT, B.CUT); }
})(typeof window === 'undefined' ? globalThis : window);
