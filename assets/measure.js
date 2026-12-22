(() => {
  'use strict';

  const lab = window.DesignLab ??= {};
  const measure = lab.measure ??= {};

  class MeasurementError extends Error {
    constructor(code, message) {
      super(message);
      this.name = 'MeasurementError';
      this.code = code;
    }
  }

  const DEFAULT_ROLES = Object.freeze({
    type: Object.freeze([
      'font-family', 'font-size', 'font-weight', 'line-height',
      'letter-spacing', 'text-transform'
    ]),
    color: Object.freeze([
      'color', 'caret-color', 'accent-color'
    ]),
    spacing: Object.freeze([
      'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
      'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
      'gap', 'row-gap', 'column-gap'
    ]),
    surface: Object.freeze([
      'background-color', 'border-top-color', 'border-right-color',
      'border-bottom-color', 'border-left-color', 'border-top-width',
      'border-right-width', 'border-bottom-width', 'border-left-width',
      'border-radius', 'box-shadow', 'opacity'
    ]),
    motion: Object.freeze([
      'transition-duration', 'transition-timing-function',
      'animation-duration', 'animation-timing-function'
    ])
  });

  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const tagName = value => typeof value?.tagName === 'string' ? value.tagName.toLowerCase() : '';
  const number = (value, name) => {
    if (!Number.isFinite(value)) throw new MeasurementError('INVALID_NUMBER', `${name} must be a finite number.`);
    return value;
  };
  const positive = (value, name) => {
    number(value, name);
    if (value <= 0) throw new MeasurementError('INVALID_SIZE', `${name} must be greater than zero.`);
    return value;
  };

  function resolveElement(target, name = 'target') {
    if (typeof target === 'string') {
      const element = document.querySelector(target);
      if (!element) throw new MeasurementError('ELEMENT_NOT_FOUND', `Could not find ${name}.`);
      return element;
    }
    if (target && target.nodeType === 1 && typeof target.getBoundingClientRect === 'function') return target;
    throw new MeasurementError('INVALID_ELEMENT', `${name} must be an element or selector.`);
  }

  function describe(element) {
    return {
      tag: tagName(element),
      id: element.id || null,
      name: element.getAttribute('name') || null,
      role: element.getAttribute('role') || null
    };
  }

  function cssName(property) {
    if (property.startsWith('--')) return property;
    return property.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
  }

  function rolesFrom(input) {
    const source = input == null ? DEFAULT_ROLES : input;
    if (!source || typeof source !== 'object' || Array.isArray(source)) {
      throw new MeasurementError('INVALID_ROLES', 'Roles must be an object of named property lists.');
    }
    const roles = {};
    for (const [role, properties] of Object.entries(source)) {
      if (!role.trim() || !Array.isArray(properties) || !properties.length ||
          properties.some(property => typeof property !== 'string' || !property.trim())) {
        throw new MeasurementError('INVALID_ROLES', `Role ${role || 'unnamed'} must contain CSS property names.`);
      }
      roles[role] = [...new Set(properties.map(property => property.trim()))];
    }
    return roles;
  }

  function styles(target, {roles = DEFAULT_ROLES} = {}) {
    const element = resolveElement(target);
    const view = element.ownerDocument?.defaultView || window;
    if (!view.getComputedStyle) throw new MeasurementError('NO_STYLE_VIEW', 'Rendered styles are unavailable for this element.');
    const computed = view.getComputedStyle(element);
    const result = {};
    for (const [role, properties] of Object.entries(rolesFrom(roles))) {
      result[role] = {};
      for (const property of properties) {
        const value = computed.getPropertyValue(cssName(property)).trim();
        result[role][property] = value || String(computed[property] ?? '').trim();
      }
    }
    return {target: describe(element), roles: result};
  }

  function matches(element, selector) {
    try {
      return element.matches(selector);
    } catch {
      return false;
    }
  }

  function ariaBoolean(element, name) {
    const value = element.getAttribute(`aria-${name}`);
    if (value == null) return null;
    return value === 'true';
  }

  function state(target) {
    const element = resolveElement(target);
    const active = element.ownerDocument?.activeElement;
    const computed = element.ownerDocument?.defaultView?.getComputedStyle(element);
    const disabled = element.disabled === true || ariaBoolean(element, 'disabled') === true;
    return {
      target: describe(element),
      hidden: element.hidden === true || computed?.display === 'none' || computed?.visibility === 'hidden',
      disabled,
      focused: active === element || Boolean(active && element.contains(active)),
      focusVisible: matches(element, ':focus-visible'),
      hovered: matches(element, ':hover'),
      pressed: ariaBoolean(element, 'pressed'),
      expanded: ariaBoolean(element, 'expanded'),
      selected: ariaBoolean(element, 'selected'),
      checked: typeof element.checked === 'boolean' ? element.checked : ariaBoolean(element, 'checked'),
      busy: ariaBoolean(element, 'busy'),
      current: element.getAttribute('aria-current') || null,
      value: element.value ?? element.getAttribute('aria-valuenow') ?? null
    };
  }

  function rectOf(value, name) {
    if (typeof value === 'string') value = resolveElement(value, name);
    if (value && value.nodeType === 1 && typeof value.getBoundingClientRect === 'function') {
      const rect = value.getBoundingClientRect();
      return {left: rect.left, top: rect.top, width: rect.width, height: rect.height};
    }
    const source = value?.rect && typeof value.rect === 'object' ? value.rect : value;
    if (source && ['left', 'top', 'width', 'height'].every(key => Number.isFinite(source[key]))) {
      return {left: source.left, top: source.top, width: source.width, height: source.height};
    }
    throw new MeasurementError('INVALID_RECT', `${name} must be an element or rectangle.`);
  }

  function relativeValues(rect, reference, clamp = false) {
    const ratio = (value, base) => base ? value / base : null;
    const values = {
      left: ratio(rect.left - reference.left, reference.width),
      top: ratio(rect.top - reference.top, reference.height),
      right: ratio(rect.left - reference.left + rect.width, reference.width),
      bottom: ratio(rect.top - reference.top + rect.height, reference.height),
      width: ratio(rect.width, reference.width),
      height: ratio(rect.height, reference.height)
    };
    if (!clamp) return values;
    return Object.fromEntries(Object.entries(values).map(([key, value]) => [
      key, value == null ? null : Math.min(1, Math.max(0, value))
    ]));
  }

  function proportions(target, relativeTo = null, {clamp = false} = {}) {
    const rect = rectOf(target, 'target');
    const reference = relativeTo == null
      ? {left: 0, top: 0, width: window.innerWidth, height: window.innerHeight}
      : rectOf(relativeTo, 'relativeTo');
    return relativeValues(rect, reference, clamp);
  }

  function geometry(target, {relativeTo = null, clamp = false} = {}) {
    const element = resolveElement(target);
    const view = element.ownerDocument?.defaultView || window;
    const raw = element.getBoundingClientRect();
    const rect = {left: raw.left, top: raw.top, width: raw.width, height: raw.height};
    const reference = relativeTo == null
      ? {left: 0, top: 0, width: view.innerWidth, height: view.innerHeight}
      : rectOf(relativeTo, 'relativeTo');
    return {
      target: describe(element),
      rect: {
        left: rect.left,
        top: rect.top,
        right: rect.left + rect.width,
        bottom: rect.top + rect.height,
        width: rect.width,
        height: rect.height,
        x: rect.left,
        y: rect.top
      },
      center: {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2},
      page: {x: rect.left + (view.scrollX || 0), y: rect.top + (view.scrollY || 0)},
      proportions: relativeValues(rect, reference, clamp)
    };
  }

  function snapshot(target, options = {}) {
    const result = styles(target, options);
    if (options.includeState !== false) result.state = state(target);
    if (options.includeGeometry !== false) {
      result.geometry = geometry(target, {
        relativeTo: options.relativeTo,
        clamp: options.clamp === true
      });
    }
    return result;
  }

  function localUrl(url, ownerDocument) {
    try {
      const base = ownerDocument?.location?.href || window.location.href;
      const parsed = new URL(url, base);
      if (/^https?:$/i.test(parsed.protocol)) {
        const origin = ownerDocument?.location?.origin || window.location.origin;
        if (origin === 'null' || parsed.origin !== origin) {
          throw new MeasurementError('REMOTE_SOURCE', 'Image sampling accepts local or same-origin sources only.');
        }
      }
      if (!['data:', 'blob:', 'file:', 'http:', 'https:'].includes(parsed.protocol)) {
        throw new MeasurementError('UNSUPPORTED_SOURCE', `Unsupported image source protocol ${parsed.protocol}.`);
      }
      return parsed.href;
    } catch (error) {
      if (error instanceof MeasurementError) throw error;
      throw new MeasurementError('INVALID_SOURCE', 'Image source must be a valid local URL.');
    }
  }

  function imageElement(image, ownerDocument = document) {
    return new Promise((resolve, reject) => {
      const finish = () => {
        if (!image.naturalWidth || !image.naturalHeight) {
          reject(new MeasurementError('IMAGE_NOT_READY', 'The image has no readable pixels.'));
          return;
        }
        resolve(image);
      };
      if (image.complete && image.naturalWidth) {
        if (image.decode) image.decode().catch(() => {}).finally(finish);
        else finish();
        return;
      }
      image.addEventListener('load', finish, {once: true});
      image.addEventListener('error', () => reject(new MeasurementError('IMAGE_READ_FAILED', 'The local image could not be decoded.')), {once: true});
      if (!image.src) reject(new MeasurementError('IMAGE_NOT_READY', 'The image has no source.'));
      if (image.ownerDocument !== ownerDocument) ownerDocument.body?.append(image);
    });
  }

  async function sourceFrom(source) {
    let image = source;
    let revoke = null;
    if (typeof source === 'string') {
      const url = localUrl(source, document);
      image = document.createElement('img');
      image.decoding = 'async';
      image.src = url;
      await imageElement(image);
    } else if (typeof Blob !== 'undefined' && source instanceof Blob) {
      const url = URL.createObjectURL(source);
      revoke = () => URL.revokeObjectURL(url);
      image = document.createElement('img');
      image.decoding = 'async';
      image.src = url;
      try {
        await imageElement(image);
      } catch (error) {
        revoke();
        throw error;
      }
    }

    const tag = tagName(image);
    if (tag === 'img') {
      if (image.src) localUrl(image.currentSrc || image.src, image.ownerDocument);
      if (!image.complete || !image.naturalWidth) await imageElement(image);
      const width = positive(image.naturalWidth, 'image width');
      const height = positive(image.naturalHeight, 'image height');
      const bounds = image.getBoundingClientRect?.();
      const displayWidth = bounds?.width || image.clientWidth || width;
      const displayHeight = bounds?.height || image.clientHeight || height;
      return {source: image, width, height, displayWidth, displayHeight, revoke};
    }

    if (tag === 'canvas' || tag === 'video') {
      if (tag === 'video' && image.currentSrc) localUrl(image.currentSrc, image.ownerDocument);
      const width = positive(tag === 'video' ? image.videoWidth : image.width, 'image width');
      const height = positive(tag === 'video' ? image.videoHeight : image.height, 'image height');
      const bounds = image.getBoundingClientRect?.();
      return {
        source: image,
        width,
        height,
        displayWidth: bounds?.width || image.clientWidth || width,
        displayHeight: bounds?.height || image.clientHeight || height,
        revoke
      };
    }

    if (source && Number.isInteger(source.width) && Number.isInteger(source.height) && source.data instanceof Uint8ClampedArray) {
      const width = positive(source.width, 'image width');
      const height = positive(source.height, 'image height');
      if (source.data.length !== width * height * 4) {
        throw new MeasurementError('INVALID_IMAGE_DATA', 'ImageData must contain four channels per pixel.');
      }
      return {source, width, height, displayWidth: width, displayHeight: height, data: source.data, revoke};
    }

    if (source && Number.isInteger(source.width) && Number.isInteger(source.height) && typeof source.close === 'function') {
      return {source, width: positive(source.width, 'image width'), height: positive(source.height, 'image height'), displayWidth: source.width, displayHeight: source.height, revoke};
    }

    if (revoke) revoke();
    throw new MeasurementError('UNSUPPORTED_SOURCE', 'Use a local image, canvas, bitmap or ImageData source.');
  }

  function pixelsFrom(info, {x, y, width, height}) {
    if (info.data) return info.data;
    if (tagName(info.source) === 'canvas') {
      const context = info.source.getContext('2d', {willReadFrequently: true});
      if (!context) throw new MeasurementError('IMAGE_READ_FAILED', 'The canvas has no readable 2D context.');
      try {
        return context.getImageData(x, y, width, height).data;
      } catch {
        throw new MeasurementError('IMAGE_READ_FAILED', 'The image pixels could not be read.');
      }
    }
    const canvas = (info.source.ownerDocument || document).createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', {willReadFrequently: true});
    if (!context) throw new MeasurementError('IMAGE_READ_FAILED', 'A temporary canvas could not be created.');
    try {
      context.drawImage(info.source, x, y, width, height, 0, 0, width, height);
      return context.getImageData(0, 0, width, height).data;
    } catch {
      throw new MeasurementError('IMAGE_READ_FAILED', 'The image is unavailable or blocks pixel access.');
    }
  }

  function coordinates(info, options, width, height, single) {
    const space = options.space || 'display';
    if (!['display', 'intrinsic'].includes(space)) {
      throw new MeasurementError('INVALID_SPACE', 'Image coordinates must use display or intrinsic space.');
    }
    const x = number(options.x, 'x');
    const y = number(options.y, 'y');
    const sourceScaleX = info.width / info.displayWidth;
    const sourceScaleY = info.height / info.displayHeight;
    const scaleX = space === 'display' ? sourceScaleX : 1;
    const scaleY = space === 'display' ? sourceScaleY : 1;
    const sx = x * scaleX;
    const sy = y * scaleY;
    const sw = width * scaleX;
    const sh = height * scaleY;
    const limitX = space === 'display' ? info.displayWidth : info.width;
    const limitY = space === 'display' ? info.displayHeight : info.height;
    if (x < 0 || y < 0 || x >= limitX || y >= limitY ||
        (!single && (x + width > limitX || y + height > limitY))) {
      throw new MeasurementError('OUT_OF_BOUNDS', 'The requested image area is outside the source bounds.');
    }
    const left = Math.floor(sx);
    const top = Math.floor(sy);
    const right = single ? left + 1 : Math.min(info.width, Math.ceil(sx + sw));
    const bottom = single ? top + 1 : Math.min(info.height, Math.ceil(sy + sh));
    if (left >= info.width || top >= info.height || right <= left || bottom <= top) {
      throw new MeasurementError('OUT_OF_BOUNDS', 'The requested image area has no source pixels.');
    }
    return {
      space,
      requested: {x, y, width, height},
      source: {x: left, y: top, width: right - left, height: bottom - top},
      scale: {x: sourceScaleX, y: sourceScaleY},
      intrinsic: {width: info.width, height: info.height},
      display: {width: info.displayWidth, height: info.displayHeight}
    };
  }

  function color(r, g, b, a) {
    const channel = value => Math.max(0, Math.min(255, Math.round(value)));
    const rgba = [channel(r), channel(g), channel(b), channel(a)];
    const hex = '#' + rgba.slice(0, 3).map(value => value.toString(16).padStart(2, '0')).join('');
    const hex8 = hex + rgba[3].toString(16).padStart(2, '0');
    const alpha = rgba[3] / 255;
    const cssAlpha = Number(alpha.toFixed(3));
    return {
      rgba,
      channels: {r: rgba[0], g: rgba[1], b: rgba[2], a: rgba[3]},
      r: rgba[0],
      g: rgba[1],
      b: rgba[2],
      a: rgba[3],
      alpha,
      hex,
      hex8,
      css: `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${cssAlpha})`
    };
  }

  async function sampleRegion(source, options = {}, single = false) {
    const info = await sourceFrom(source);
    try {
      const width = options.width == null ? 1 : positive(options.width, 'width');
      const height = options.height == null ? 1 : positive(options.height, 'height');
      const coordinatesValue = coordinates(info, options, width, height, single);
      const area = coordinatesValue.source.width * coordinatesValue.source.height;
      const maxPixels = options.maxPixels == null ? 1000000 : positive(options.maxPixels, 'maxPixels');
      if (area > maxPixels) throw new MeasurementError('IMAGE_REGION_TOO_LARGE', 'Reduce the sampled image area or raise maxPixels.');
      // Read only the bounded region. ImageData already supplies the full array.
      const region = coordinatesValue.source;
      const pixels = pixelsFrom(info, region);
      const stride = info.data ? info.width : region.width;
      const start = info.data ? region.y * stride + region.x : 0;
      let red = 0;
      let green = 0;
      let blue = 0;
      let alpha = 0;
      for (let y = 0; y < region.height; y++) {
        for (let x = 0; x < region.width; x++) {
          const offset = (start + y * stride + x) * 4;
          red += pixels[offset];
          green += pixels[offset + 1];
          blue += pixels[offset + 2];
          alpha += pixels[offset + 3];
        }
      }
      const result = color(red / area, green / area, blue / area, alpha / area);
      return {
        ...result,
        sample: single ? 'pixel' : 'color',
        area,
        coordinates: coordinatesValue,
        average: {r: red / area, g: green / area, b: blue / area, a: alpha / area}
      };
    } finally {
      if (info.revoke) info.revoke();
    }
  }

  async function samplePixel(source, options = {}) {
    return sampleRegion(source, {...options, width: 1, height: 1}, true);
  }

  async function sampleColor(source, options = {}) {
    return sampleRegion(source, options, false);
  }

  measure.MeasurementError = MeasurementError;
  measure.defaultRoles = DEFAULT_ROLES;
  measure.styles = styles;
  measure.styleSnapshot = styles;
  measure.state = state;
  measure.geometry = geometry;
  measure.proportions = proportions;
  measure.snapshot = snapshot;
  measure.samplePixel = samplePixel;
  measure.sampleColor = sampleColor;
  measure.sampleImage = samplePixel;
})();
