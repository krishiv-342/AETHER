'use strict';
// All inputs in volts and ohms. Currents returned in milliamps.
function solve(lab, {v, r, load, parallel = false}) {
  if (![v,r,load].every(Number.isFinite) || r <= 0 || load <= 0 || v < 0)
    throw new RangeError('Use a nonnegative voltage and positive resistances.');
  if (lab === 0) return {current:1000*v/r, resistance:r, power:1000*v*v/r};
  if (lab === 1) {
    const resistance = parallel ? r*load/(r+load) : r+load;
    const current = 1000*v/resistance;
    return {current,resistance,branch:parallel ? 1000*v/load : current};
  }
  if (lab !== 2) throw new RangeError('Unknown circuit');
  // A reverse-biased ideal Zener conducts only beyond the divider threshold.
  const output = Math.min(5.1,v*load/(r+load));
  const current = 1000*(v-output)/r;
  const zener = Math.max(0,current-1000*output/load);
  return {current,output,zener:zener < 1e-9 ? 0 : zener};
}
function goal(lab,x) {
  const y = solve(lab,x);
  return [x.v===6 && Math.abs(y.current-10)<0.001,
    x.parallel && x.r===400 && x.load===400 && x.v===8,
    x.v===12 && y.zener>=5 && y.zener<=10][lab];
}
if (typeof module !== 'undefined') module.exports = {solve,goal};
