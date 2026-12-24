(function (global) {
  "use strict";

  var designLab = global.DesignLab || (global.DesignLab = {});
  var SVG_NS = "http://www.w3.org/2000/svg";
  var VIEWBOX_WIDTH = 640;
  var VIEWBOX_HEIGHT = 320;
  var PLOT = { left: 42, top: 18, width: 576, height: 254 };
  var BEZIER_LIMITS = { x: [0, 1], y: [-3, 3] };
  var SPRING_LIMITS = {
    stiffness: [1, 2000],
    damping: [0, 400],
    mass: [0.1, 20]
  };
  var nextId = 0;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function numberOr(value, fallback) {
    var number = typeof value === "number" ? value : Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function bounded(value, fallback, range) {
    return clamp(numberOr(value, fallback), range[0], range[1]);
  }

  function copyValue(value) {
    if (value.type === "spring") {
      return {
        type: "spring",
        stiffness: value.stiffness,
        damping: value.damping,
        mass: value.mass
      };
    }
    return {
      type: "bezier",
      x1: value.x1,
      y1: value.y1,
      x2: value.x2,
      y2: value.y2
    };
  }

  function normalize(value) {
    var source = value && typeof value === "object" ? value : {};
    if (source.type === "spring") {
      return {
        type: "spring",
        stiffness: bounded(source.stiffness, 150, SPRING_LIMITS.stiffness),
        damping: bounded(source.damping, 14, SPRING_LIMITS.damping),
        mass: bounded(source.mass, 1, SPRING_LIMITS.mass)
      };
    }
    return {
      type: "bezier",
      x1: bounded(source.x1, 0.2, BEZIER_LIMITS.x),
      y1: bounded(source.y1, 0, BEZIER_LIMITS.y),
      x2: bounded(source.x2, 0.2, BEZIER_LIMITS.x),
      y2: bounded(source.y2, 1, BEZIER_LIMITS.y)
    };
  }

  function cubic(a, b, c, d, t) {
    var inverse = 1 - t;
    return (
      inverse * inverse * inverse * a +
      3 * inverse * inverse * t * b +
      3 * inverse * t * t * c +
      t * t * t * d
    );
  }

  function cubicDerivative(a, b, c, d, t) {
    var inverse = 1 - t;
    return (
      3 * inverse * inverse * (b - a) +
      6 * inverse * t * (c - b) +
      3 * t * t * (d - c)
    );
  }

  function solveBezierProgress(progress, x1, x2) {
    var parameter = progress;
    var i;
    var value;
    var derivative;
    var low;
    var high;
    var middle;

    for (i = 0; i < 8; i += 1) {
      value = cubic(0, x1, x2, 1, parameter) - progress;
      derivative = cubicDerivative(0, x1, x2, 1, parameter);
      if (Math.abs(value) < 0.000001) {
        return clamp(parameter, 0, 1);
      }
      if (Math.abs(derivative) < 0.000001) {
        break;
      }
      parameter -= value / derivative;
      if (parameter < 0 || parameter > 1) {
        break;
      }
    }

    low = 0;
    high = 1;
    for (i = 0; i < 18; i += 1) {
      middle = (low + high) / 2;
      if (cubic(0, x1, x2, 1, middle) < progress) {
        low = middle;
      } else {
        high = middle;
      }
    }
    return (low + high) / 2;
  }

  /*
   * A curve is evaluated over one second. Cubic-bezier x is time, so the
   * normalized progress first solves for its parameter before reading y.
   * Spring values use stiffness, damping, and mass in seconds against a unit
   * step. The physical response is intentionally not endpoint-normalized;
   * settling and overshoot remain visible in the sampled result.
   */
  function springSample(value, seconds) {
    var stiffness = value.stiffness;
    var damping = value.damping;
    var mass = value.mass;
    var natural = Math.sqrt(stiffness / mass);
    var critical = 2 * Math.sqrt(stiffness * mass);
    var ratio = damping / critical;
    var response;
    var decay;
    var damped;
    var roots;
    var first;
    var second;
    var coefficientA;
    var coefficientB;

    if (ratio < 1 - 0.000001) {
      decay = ratio * natural;
      damped = natural * Math.sqrt(1 - ratio * ratio);
      response =
        1 -
        Math.exp(-decay * seconds) *
          (Math.cos(damped * seconds) +
            (decay / damped) * Math.sin(damped * seconds));
    } else if (ratio <= 1 + 0.000001) {
      response = 1 - Math.exp(-natural * seconds) * (1 + natural * seconds);
    } else {
      roots = Math.sqrt(ratio * ratio - 1);
      first = -natural * (ratio - roots);
      second = -natural * (ratio + roots);
      coefficientA = second / (first - second);
      coefficientB = -first / (first - second);
      response =
        1 +
        coefficientA * Math.exp(first * seconds) +
        coefficientB * Math.exp(second * seconds);
    }

    return Number.isFinite(response) ? response : 0;
  }

  function sampleCurve(value, progress) {
    var normalized = normalize(value);
    var time = clamp(numberOr(progress, 0), 0, 1);
    var parameter;

    if (normalized.type === "spring") {
      return springSample(normalized, time);
    }

    parameter = solveBezierProgress(time, normalized.x1, normalized.x2);
    return cubic(0, normalized.y1, normalized.y2, 1, parameter);
  }

  function createElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  }

  function createSvgElement(tag, className) {
    var element = document.createElementNS(SVG_NS, tag);
    if (className) {
      element.setAttribute("class", className);
    }
    return element;
  }

  function setAttributes(element, attributes) {
    Object.keys(attributes).forEach(function (key) {
      element.setAttribute(key, String(attributes[key]));
    });
    return element;
  }

  function formatNumber(value) {
    var rounded = Math.round(value * 1000) / 1000;
    return String(rounded).replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1");
  }

  function curveBounds(value) {
    var minimum = 0;
    var maximum = 1;
    var i;
    var sample;
    var candidate;

    if (value.type === "bezier") {
      candidate = [value.y1, value.y2];
      for (i = 0; i < candidate.length; i += 1) {
        minimum = Math.min(minimum, candidate[i]);
        maximum = Math.max(maximum, candidate[i]);
      }
      for (i = 0; i <= 32; i += 1) {
        sample = sampleCurve(value, i / 32);
        minimum = Math.min(minimum, sample);
        maximum = Math.max(maximum, sample);
      }
    } else {
      for (i = 0; i <= 80; i += 1) {
        sample = sampleCurve(value, i / 80);
        minimum = Math.min(minimum, sample);
        maximum = Math.max(maximum, sample);
      }
    }

    minimum = Math.min(-0.15, minimum - 0.08);
    maximum = Math.max(1.15, maximum + 0.08);
    if (maximum - minimum < 0.8) {
      maximum = minimum + 0.8;
    }
    return { min: minimum, max: maximum };
  }

  function curveEditor(host, options) {
    if (!host || typeof host.appendChild !== "function") {
      throw new TypeError("DesignLab.curve requires a host element");
    }

    var settings = options && typeof options === "object" ? options : {};
    var state = normalize(settings.value);
    const previousMode = new Map();
    var onChange = typeof settings.onChange === "function" ? settings.onChange : null;
    var listeners = [];
    var drag = null;
    var markerProgress = 0;
    var destroyed = false;
    var uid = "dl-curve-" + (nextId += 1);
    var root = createElement("section", "dl-curve");
    var titleId = uid + "-title";
    var modeName = uid + "-mode";
    var title = createElement("h2", "dl-curve__title", "Curve");
    var toolbar = createElement("div", "dl-curve__toolbar");
    var modeGroup = createElement("fieldset", "dl-curve__modes");
    var modeLegend = createElement("legend", "dl-curve__legend", "Mode");
    var plot = createSvgElement("svg", "dl-curve__plot");
    var plotTitle = createSvgElement("title");
    var plotDescription = createSvgElement("desc");
    var grid = createSvgElement("g", "dl-curve__grid");
    var axis = createSvgElement("g", "dl-curve__axis");
    var curvePath = createSvgElement("path", "dl-curve__line");
    var handleLines = createSvgElement("g", "dl-curve__handle-lines");
    var handles = createSvgElement("g", "dl-curve__handles");
    var markerLine = createSvgElement("line", "dl-curve__marker-line");
    var marker = createSvgElement("circle", "dl-curve__marker");
    var fields = createElement("div", "dl-curve__fields");
    var bezierFields = createElement("div", "dl-curve__field-group");
    var springFields = createElement("div", "dl-curve__field-group");
    var status = createElement("p", "dl-curve__status");
    var fieldInputs = {};
    var handleElements = {};
    var hitAreas = {};
    var renderState = { bounds: { min: -0.15, max: 1.15 } };

    function listen(target, eventName, handler, optionsForListener) {
      target.addEventListener(eventName, handler, optionsForListener);
      listeners.push(function () {
        target.removeEventListener(eventName, handler, optionsForListener);
      });
    }

    function makeNumberField(group, key, labelText, min, max, step) {
      var label = createElement("label", "dl-curve__field");
      var labelTextNode = createElement("span", "dl-curve__field-label", labelText);
      var input = createElement("input", "dl-curve__input dl-input");
      input.type = "number";
      input.name = uid + "-" + key;
      input.id = uid + "-" + key;
      input.min = String(min);
      input.max = String(max);
      input.step = "any";
      listen(input, "keydown", function (event) {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        const delta = event.altKey ? step / 10 : event.shiftKey ? step * 10 : step;
        updateField(key, Number((state[key] + (event.key === "ArrowUp" ? delta : -delta)).toFixed(6)));
        render();
        emit();
      });
      input.setAttribute("inputmode", "decimal");
      input.setAttribute("aria-label", labelText);
      label.setAttribute("for", input.id);
      label.appendChild(labelTextNode);
      label.appendChild(input);
      group.appendChild(label);
      fieldInputs[key] = input;

      listen(input, "input", function () {
        var raw = input.value.trim();
        var number;
        if (!raw || raw === "-" || raw === "+" || raw === "." || raw === "-." || raw === "+.") {
          return;
        }
        number = Number(raw);
        if (!Number.isFinite(number)) {
          return;
        }
        updateField(key, number);
        render(key);
        emit();
      });
      listen(input, "change", function () {
        var raw = input.value.trim();
        var number;
        if (!raw || raw === "-" || raw === "+" || raw === "." || raw === "-." || raw === "+.") {
          render();
          return;
        }
        number = Number(raw);
        if (Number.isFinite(number)) {
          updateField(key, number);
          render();
          emit();
          return;
        }
        render();
      });
    }

    function makeModeInput(type, labelText) {
      var label = createElement("label", "dl-curve__mode");
      var input = createElement("input", "dl-curve__mode-input");
      var text = createElement("span", "dl-curve__mode-label", labelText);
      input.type = "radio";
      input.name = modeName;
      input.value = type;
      input.id = uid + "-mode-" + type;
      label.setAttribute("for", input.id);
      label.appendChild(input);
      label.appendChild(text);
      modeGroup.appendChild(label);
      listen(input, "change", function () {
        if (input.checked) {
          previousMode.set(state.type, state);
          state = previousMode.get(type) || normalize({ type: type });
          render();
          emit();
        }
      });
      return input;
    }

    function updateField(key, number) {
      if (state.type === "bezier" && key in state) {
        state[key] = bounded(number, state[key], BEZIER_LIMITS[key === "x1" || key === "x2" ? "x" : "y"]);
      } else if (state.type === "spring" && key in state) {
        state[key] = bounded(number, state[key], SPRING_LIMITS[key]);
      }
    }

    function emit() {
      if (!destroyed && onChange) {
        onChange(copyValue(state));
      }
    }

    function valueToPoint(progress, value, bounds) {
      return {
        x: PLOT.left + progress * PLOT.width,
        y: PLOT.top + ((bounds.max - value) / (bounds.max - bounds.min)) * PLOT.height
      };
    }

    function pointToValue(point) {
      var bounds = renderState.bounds;
      return {
        progress: clamp((point.x - PLOT.left) / PLOT.width, 0, 1),
        value: bounds.max -
          ((point.y - PLOT.top) / PLOT.height) * (bounds.max - bounds.min)
      };
    }

    function eventToPoint(event) {
      var rectangle = plot.getBoundingClientRect();
      var scale = Math.min(
        rectangle.width / VIEWBOX_WIDTH,
        rectangle.height / VIEWBOX_HEIGHT
      );
      var offsetX = (rectangle.width - VIEWBOX_WIDTH * scale) / 2;
      var offsetY = (rectangle.height - VIEWBOX_HEIGHT * scale) / 2;
      return {
        x: (event.clientX - rectangle.left - offsetX) / scale,
        y: (event.clientY - rectangle.top - offsetY) / scale
      };
    }

    function makeHandle(key, labelText) {
      var circle = createSvgElement("circle", "dl-curve__handle");
      circle.setAttribute("r", "11");
      circle.setAttribute("tabindex", "0");
      circle.setAttribute("role", "slider");
      circle.setAttribute("aria-label", labelText);
      circle.setAttribute("data-key", key);
      // Keep the visible dot small and make the hit target usable on a phone.
      var hit = createSvgElement("circle", "dl-curve__hit");
      hit.setAttribute("r", "11");
      hit.setAttribute("aria-hidden", "true");
      handles.append(hit, circle);
      hitAreas[key] = hit;
      handleElements[key] = circle;

      function startDrag(event) {
        if (state.type !== "bezier") {
          return;
        }
        if (event.button !== 0 || !event.isPrimary) return;
        const point = eventToPoint(event);
        drag = {
          key, pointerId: event.pointerId, bounds: renderState.bounds,
          dx: point.x - circle.cx.baseVal.value, dy: point.y - circle.cy.baseVal.value
        };
        circle.focus({preventScroll: true});
        if (circle.setPointerCapture) {
          circle.setPointerCapture(event.pointerId);
        }
        event.preventDefault();
      }
      listen(circle, "pointerdown", startDrag);
      listen(hit, "pointerdown", startDrag);
      listen(circle, "lostpointercapture", endPointer);
      listen(circle, "keydown", function (event) {
        var amount = event.shiftKey ? 0.1 : event.altKey ? 0.001 : 0.01;
        var xKey = key === "p1" ? "x1" : "x2";
        var yKey = key === "p1" ? "y1" : "y2";
        var nextX = state[xKey];
        var nextY = state[yKey];
        if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
          if (event.key === "ArrowLeft") {
            nextX -= amount;
          } else {
            nextY -= amount;
          }
        } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
          if (event.key === "ArrowRight") {
            nextX += amount;
          } else {
            nextY += amount;
          }
        } else if (event.key === "Home") {
          nextX = 0;
        } else if (event.key === "End") {
          nextX = 1;
        } else {
          return;
        }
        event.preventDefault();
        updateField(xKey, Number(nextX.toFixed(6)));
        updateField(yKey, Number(nextY.toFixed(6)));
        render();
        emit();
      });
    }

    function drawGrid(bounds) {
      while (grid.firstChild) {
        grid.removeChild(grid.firstChild);
      }
      while (axis.firstChild) {
        axis.removeChild(axis.firstChild);
      }

      [0, 0.25, 0.5, 0.75, 1].forEach(function (progress) {
        var x = PLOT.left + progress * PLOT.width;
        grid.appendChild(setAttributes(createSvgElement("line"), {
          x1: x,
          y1: PLOT.top,
          x2: x,
          y2: PLOT.top + PLOT.height
        }));
        axis.appendChild(setAttributes(createSvgElement("text"), {
          x: x,
          y: PLOT.top + PLOT.height + 19,
          "text-anchor": progress === 0 ? "start" : progress === 1 ? "end" : "middle"
        }));
        axis.lastChild.textContent = progress === 0 || progress === 1 ? String(progress) : formatNumber(progress);
      });

      [0, 0.5, 1].forEach(function (value) {
        var point = valueToPoint(0, value, bounds);
        grid.appendChild(setAttributes(createSvgElement("line"), {
          x1: PLOT.left,
          y1: point.y,
          x2: PLOT.left + PLOT.width,
          y2: point.y
        }));
        axis.appendChild(setAttributes(createSvgElement("text"), {
          x: PLOT.left - 9,
          y: point.y + 4,
          "text-anchor": "end"
        }));
        axis.lastChild.textContent = String(value);
      });
    }

    function drawCurve(bounds) {
      var path = "";
      var i;
      var progress;
      var point;
      var sample;

      for (i = 0; i <= 100; i += 1) {
        progress = i / 100;
        sample = sampleCurve(state, progress);
        point = valueToPoint(progress, sample, bounds);
        path += (i === 0 ? "M" : "L") + point.x.toFixed(2) + " " + point.y.toFixed(2) + " ";
      }
      curvePath.setAttribute("d", path);

      handles.setAttribute("visibility", state.type === "bezier" ? "visible" : "hidden");
      if (state.type === "bezier") {
        var start = valueToPoint(0, 0, bounds);
        var end = valueToPoint(1, 1, bounds);
        var first = valueToPoint(state.x1, state.y1, bounds);
        var second = valueToPoint(state.x2, state.y2, bounds);
        setAttributes(handleLines, {
          "data-visible": "true"
        });
        while (handleLines.firstChild) {
          handleLines.removeChild(handleLines.firstChild);
        }
        handleLines.appendChild(setAttributes(createSvgElement("line"), {
          x1: start.x,
          y1: start.y,
          x2: first.x,
          y2: first.y
        }));
        handleLines.appendChild(setAttributes(createSvgElement("line"), {
          x1: end.x,
          y1: end.y,
          x2: second.x,
          y2: second.y
        }));
        setAttributes(hitAreas.p1, {cx: first.x, cy: first.y});
        setAttributes(hitAreas.p2, {cx: second.x, cy: second.y});
        setAttributes(handleElements.p1, {
          cx: first.x,
          cy: first.y,
          "aria-valuenow": formatNumber(state.x1),
          "aria-valuetext": "x " + formatNumber(state.x1) + ", y " + formatNumber(state.y1),
          "aria-valuemin": 0,
          "aria-valuemax": 1
        });
        setAttributes(handleElements.p2, {
          cx: second.x,
          cy: second.y,
          "aria-valuenow": formatNumber(state.x2),
          "aria-valuetext": "x " + formatNumber(state.x2) + ", y " + formatNumber(state.y2),
          "aria-valuemin": 0,
          "aria-valuemax": 1
        });
      } else {
        setAttributes(handleLines, { "data-visible": "false" });
        Object.keys(handleElements).forEach(function (key) {
          handleElements[key].setAttribute("visibility", "hidden");
        });
      }

      Object.keys(handleElements).forEach(function (key) {
        if (state.type === "bezier") {
          handleElements[key].removeAttribute("visibility");
        }
      });
    }

    function drawMarker(bounds) {
      var markerPoint = valueToPoint(markerProgress, sampleCurve(state, markerProgress), bounds);
      setAttributes(marker, { cx: markerPoint.x, cy: markerPoint.y });
      setAttributes(markerLine, {
        x1: markerPoint.x,
        y1: PLOT.top,
        x2: markerPoint.x,
        y2: PLOT.top + PLOT.height
      });
      status.textContent =
        "Progress " + formatNumber(markerProgress) + " · value " +
        formatNumber(sampleCurve(state, markerProgress));
    }

    function render(skipField) {
      var bounds;
      if (destroyed) {
        return;
      }
      bounds = drag ? drag.bounds : curveBounds(state);
      renderState.bounds = bounds;
      title.id = titleId;
      root.setAttribute("aria-labelledby", titleId);
      plot.setAttribute("aria-labelledby", titleId);
      plot.setAttribute("viewBox", "0 0 " + VIEWBOX_WIDTH + " " + VIEWBOX_HEIGHT);
      drawGrid(bounds);
      drawCurve(bounds);
      drawMarker(bounds);
      bezierFields.hidden = state.type !== "bezier";
      springFields.hidden = state.type !== "spring";
      modeBezier.checked = state.type === "bezier";
      modeSpring.checked = state.type === "spring";
      if (state.type === "bezier") {
        ["x1", "y1", "x2", "y2"].forEach(function (key) {
          if (key !== skipField) {
            fieldInputs[key].value = String(state[key]);
          }
        });
      } else {
        ["stiffness", "damping", "mass"].forEach(function (key) {
          if (key !== skipField) {
            fieldInputs[key].value = String(state[key]);
          }
        });
      }
      plotTitle.textContent = state.type === "bezier" ? "Cubic bezier curve" : "Spring curve";
      plotDescription.textContent =
        "Value plotted from progress zero to one. The curve may pass above one or below zero.";
    }

    function handlePointerMove(event) {
      var point;
      var values;
      if (!drag || event.pointerId !== drag.pointerId || state.type !== "bezier") {
        return;
      }
      point = eventToPoint(event);
      values = pointToValue({x: point.x - drag.dx, y: point.y - drag.dy});
      if (drag.key === "p1" || drag.key === "p2") {
        updateField(drag.key === "p1" ? "x1" : "x2", Number(values.progress.toFixed(3)));
        updateField(drag.key === "p1" ? "y1" : "y2", Number(values.value.toFixed(3)));
      }
      render();
      emit();
    }

    function endPointer(event) {
      if (drag && (!event || event.pointerId === drag.pointerId)) {
        drag = null;
        render();
      }
    }

    modeGroup.appendChild(modeLegend);
    var modeBezier = makeModeInput("bezier", "Bezier");
    var modeSpring = makeModeInput("spring", "Spring");
    makeNumberField(bezierFields, "x1", "P1 x", 0, 1, 0.01);
    makeNumberField(bezierFields, "y1", "P1 y", -3, 3, 0.01);
    makeNumberField(bezierFields, "x2", "P2 x", 0, 1, 0.01);
    makeNumberField(bezierFields, "y2", "P2 y", -3, 3, 0.01);
    makeNumberField(springFields, "stiffness", "Stiffness", 1, 2000, 1);
    makeNumberField(springFields, "damping", "Damping", 0, 400, 0.1);
    makeNumberField(springFields, "mass", "Mass", 0.1, 20, 0.1);
    makeHandle("p1", "First control point");
    makeHandle("p2", "Second control point");
    marker.setAttribute("r", "5");

    title.id = titleId;
    plot.setAttribute("role", "group");
    plot.setAttribute("focusable", "false");
    plot.setAttribute("aria-labelledby", titleId);
    plot.appendChild(plotTitle);
    plot.appendChild(plotDescription);
    plot.appendChild(grid);
    plot.appendChild(axis);
    plot.appendChild(curvePath);
    plot.appendChild(handleLines);
    plot.appendChild(handles);
    plot.appendChild(markerLine);
    plot.appendChild(marker);

    toolbar.appendChild(modeGroup);
    root.appendChild(title);
    root.appendChild(toolbar);
    fields.appendChild(bezierFields);
    fields.appendChild(springFields);
    root.appendChild(plot);
    root.appendChild(fields);
    root.appendChild(status);
    host.appendChild(root);

    listen(global, "pointermove", handlePointerMove);
    listen(global, "pointerup", endPointer);
    listen(global, "pointercancel", endPointer);
    render();

    return {
      set: function (value) {
        if (destroyed) {
          return;
        }
        drag = null;
        previousMode.clear();
        state = normalize(value);
        render();
      },
      mark: function (progress) {
        if (destroyed) {
          return;
        }
        markerProgress = clamp(numberOr(progress, 0), 0, 1);
        drawMarker(renderState.bounds);
      },
      destroy: function () {
        if (destroyed) {
          return;
        }
        destroyed = true;
        drag = null;
        listeners.forEach(function (remove) {
          remove();
        });
        listeners.length = 0;
        if (root.parentNode) {
          root.parentNode.removeChild(root);
        }
      }
    };
  }

  // "Current" leaves the project's renderer in charge, including motion that
  // can't be expressed as a single Bézier. An override is local to one effect.
  const presets = {
    linear: [.25, .25, .75, .75],
    ease: [.25, .1, .25, 1],
    "ease-in": [.42, 0, 1, 1],
    "ease-out": [0, 0, .58, 1],
    "ease-in-out": [.42, 0, .58, 1]
  };
  function easingCurve(value) {
    if (value?.mode === "custom" && value.custom) return normalize(value.custom);
    if (!Object.hasOwn(presets, value?.mode)) return null;
    const [x1, y1, x2, y2] = presets[value.mode];
    return {type: "bezier", x1, y1, x2, y2};
  }

  function easing(host, {value, baseline, nativeCurve, onChange}) {
    const root = createElement("div", "dl-easing");
    const label = createElement("label", "dl-easing__label", "Easing");
    const select = createElement("select", "dl-easing__select dl-input");
    const plot = createElement("div", "dl-easing__custom");
    for (const [id, name] of Object.entries({
      native: "Current motion", linear: "Linear", ease: "Ease", "ease-in": "Ease in",
      "ease-out": "Ease out", "ease-in-out": "Ease in-out", custom: "Custom"
    })) {
      const option = createElement("option", "", name);
      option.value = id;
      select.append(option);
    }
    label.append(select);
    const reset = baseline !== undefined && createElement("button", "dl-easing__reset dl-button dl-ghost dl-icon", "↺");
    if (reset) {
      reset.type = "button";
      reset.title = "Reset easing to original";
      reset.setAttribute("aria-label", reset.title);
      reset.onclick = () => {
        select.focus({preventScroll: true});
        set(baseline);
        onChange?.(baseline ?? undefined);
      };
      const bar = createElement("div", "dl-easing__bar");
      bar.append(label, reset);
      root.append(bar, plot);
    } else root.append(label, plot);
    host.append(root);

    let state, editor, progress = 0;
    function markChanges() {
      if (!reset) return;
      const manual = value => value?.custom && JSON.stringify(normalize(value.custom));
      reset.disabled = state.mode === (baseline?.mode ?? "native") && manual(state) === manual(baseline);
      if (reset.disabled) select.removeAttribute("aria-description");
      else select.setAttribute("aria-description", "Modified easing");
    }
    function set(next) {
      state = next ?? {mode: "native"};
      select.value = easingCurve(state) ? state.mode : "native";
      plot.hidden = select.value !== "custom";
      markChanges();
      if (plot.hidden) {
        editor?.destroy();
        editor = null;
      } else if (editor) {
        editor.set(state.custom);
      } else {
        editor = curveEditor(plot, {
          value: state.custom,
          onChange(custom) {
            state = {mode: "custom", custom};
            markChanges();
            onChange?.(state);
          }
        });
        editor.mark(progress);
      }
    }
    select.onchange = () => {
      const next = {mode: select.value};
      // Keep the last manual curve when comparing it against a named preset.
      if (state.custom) next.custom = state.custom;
      else if (next.mode === "custom") {
        const seed = typeof nativeCurve === "function" ? nativeCurve() : nativeCurve;
        next.custom = easingCurve(state) ?? (seed && normalize(seed)) ??
          easingCurve({mode: "linear"});
      }
      set(next);
      // Returning to an implicit original leaves no spurious override in the draft.
      onChange?.(baseline === null && next.mode === "native" && !next.custom ? undefined : next);
    };
    set(value);
    return {
      set,
      mark(t) { progress = t; editor?.mark(t); },
      destroy() {
        select.onchange = null;
        editor?.destroy();
        root.remove();
      }
    };
  }

  // A stored curve must round-trip without coercion, clamping or discarded fields.
  function validCurve(curve) {
    if (!curve || typeof curve !== "object") return false;
    const clean = normalize(curve);
    return Object.keys(curve).length === Object.keys(clean).length &&
      Object.keys(clean).every(key => clean[key] === curve[key]);
  }

  designLab.validEasing = value =>
    Boolean(value && typeof value.mode === "string" &&
      (value.mode === "native" || Object.hasOwn(presets, value.mode) ||
        (value.mode === "custom" && value.custom)) &&
      Object.keys(value).every(key => key === "mode" || key === "custom") &&
      (value.custom === undefined || validCurve(value.custom)));
  designLab.easing = easing;
  designLab.easingCurve = easingCurve;
  designLab.sampleCurve = sampleCurve;
  designLab.curve = curveEditor;
})(typeof window !== "undefined" ? window : globalThis);
