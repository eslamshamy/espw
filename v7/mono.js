/* The ES monogram: two chunky, hand-lettered initials that overlap, drawn as marker strokes so the opening and the hero can both
   turn it into a cloud of dots (they sample the pixels this draws). Drawn in a box 1.34 wide and 1 high, then scaled. */
window.KMono = (() => {
  const AS = 1.34;   /* width over height */
  const draw = (g, x, y, w, h) => {
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-.05); g.scale(h * .96, h * .96); g.translate(-AS / 2, -.5);
    g.lineWidth = .165; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.beginPath();
    /* E: a leaning spine and three arms of different lengths */
    g.moveTo(.16, .1); g.bezierCurveTo(.12, .34, .18, .66, .14, .9);
    g.moveTo(.17, .13); g.bezierCurveTo(.31, .07, .48, .11, .65, .06);
    g.moveTo(.17, .52); g.bezierCurveTo(.3, .48, .42, .53, .56, .47);
    g.moveTo(.14, .9); g.bezierCurveTo(.3, .95, .5, .9, .69, .94);
    /* S: one loose stroke that leans into the E's last arm */
    g.moveTo(1.22, .21); g.bezierCurveTo(1.16, -.02, .71, -.02, .73, .27); g.bezierCurveTo(.75, .53, 1.27, .42, 1.26, .72); g.bezierCurveTo(1.25, 1.02, .75, 1.05, .69, .8);
    g.stroke(); g.restore(); };
  /* the size the monogram takes on a screen (the hero and the opening use the same, so the hand-over has no jump) */
  const box = () => { const h = Math.min(innerHeight * .34, innerWidth * .74 / AS, 380); return { w: h * AS, h }; };
  return { AS, draw, box };
})();
