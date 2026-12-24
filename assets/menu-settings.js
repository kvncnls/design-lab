(() => {
  'use strict';

  const defaults = {
    enter: {duration: 270, start: 0, stagger: 50, blur: 4, easing: 'ease-out'},
    exit: {duration: 180, start: 0, stagger: 33, blur: 4, easing: 'ease-in'}
  };
  const easing = new Set(['ease-out', 'ease-in', 'ease-in-out', 'ease', 'linear']);
  const directionKeys = ['duration', 'start', 'stagger', 'blur', 'easing'];
  const rootKeys = ['enter', 'exit'];

  const plain = value => {
    if (value === null || typeof value !== 'object') return false;
    const prototype = Object.getPrototypeOf(value);
    // Accept ordinary objects from another browser realm as well as the local realm.
    return prototype === null || (Object.getPrototypeOf(prototype) === null &&
      Object.hasOwn(prototype, 'constructor') && prototype.constructor?.name === 'Object');
  };
  const exactKeys = (value, keys) => {
    if (!plain(value)) return false;
    const ownKeys = Reflect.ownKeys(value);
    return ownKeys.length === keys.length && ownKeys.every(key => typeof key === 'string' && keys.includes(key)) &&
      keys.every(key => Object.hasOwn(value, key));
  };
  const step = (value, size) => {
    const quotient = value / size;
    return Math.abs(quotient - Math.round(quotient)) <= 1e-7;
  };
  const range = (value, min, max, size) => typeof value === 'number' && Number.isFinite(value) &&
    value >= min && value <= max && step(value - min, size);

  function valid(values) {
    if (!exactKeys(values, rootKeys)) return false;
    for (const direction of rootKeys) {
      const settings = values[direction];
      if (!exactKeys(settings, directionKeys) ||
          !range(settings.duration, 0, 1500, 1) ||
          !range(settings.start, 0, 2000, 1) ||
          !range(settings.stagger, 0, 250, 1) ||
          !range(settings.blur, 0, 24, .1) ||
          typeof settings.easing !== 'string' || !easing.has(settings.easing)) return false;
    }
    return true;
  }

  const api = {defaults, valid};
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  else (window.DesignLab ??= {}).menuSettings = api;
})();
