(() => {
  'use strict';
  const lab = window.DesignLab ??= {};

  // Map only deliberately shared properties. Keep the copy in this study.
  lab.propertyTransfer = function propertyTransfer({fields, read, validate, apply}) {
    let copied;
    return {
      copy(sourceId) {
        const draft = read();
        const next = new Map();
        for (const [key, field] of Object.entries(fields)) {
          const value = field.get(draft, sourceId);
          if (value !== undefined) next.set(key, structuredClone(value));
        }
        copied = next;
      },
      paste(targetId, keys) {
        if (!copied || !Array.isArray(keys) || !keys.length || keys.some(key => !copied.has(key))) return false;
        // Validate the complete result, including dependent values, before one undoable edit.
        const candidate = structuredClone(read());
        try {
          for (const key of new Set(keys)) {
            const value = structuredClone(copied.get(key));
            if (fields[key].set(candidate, targetId, value) === false) return false;
          }
          if (validate(candidate) !== true) return false;
        } catch {
          return false;
        }
        apply(candidate);
        return true;
      }
    };
  };
})();
