// Local-mode data layer: persists trades in localStorage (no cloud needed)

const generateId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

const createLocalEntity = (entityName) => {
  const storageKey = `tj_${entityName.toLowerCase()}`;

  const getAll = () => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch {
      return [];
    }
  };

  const saveAll = (items) =>
    localStorage.setItem(storageKey, JSON.stringify(items));

  return {
    list: async (sortField = '-created_date', limit = 500) => {
      const items = getAll();
      const field = sortField.startsWith('-') ? sortField.slice(1) : sortField;
      const desc = sortField.startsWith('-');
      items.sort((a, b) => {
        const va = a[field] ?? '';
        const vb = b[field] ?? '';
        if (va < vb) return desc ? 1 : -1;
        if (va > vb) return desc ? -1 : 1;
        return 0;
      });
      return items.slice(0, limit);
    },

    create: async (data) => {
      const items = getAll();
      const item = { ...data, id: generateId(), created_date: new Date().toISOString() };
      items.push(item);
      saveAll(items);
      return item;
    },

    update: async (id, data) => {
      const items = getAll();
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error(`Trade ${id} not found`);
      items[idx] = { ...items[idx], ...data, id };
      saveAll(items);
      return items[idx];
    },

    delete: async (id) => {
      saveAll(getAll().filter((i) => i.id !== id));
    },
  };
};

export const localEntities = {
  Trade: createLocalEntity('Trade'),
};

// Stores uploaded screenshots as base64 data-URLs (no server needed)
export const localIntegrations = {
  Core: {
    UploadFile: ({ file }) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve({ file_url: e.target.result });
        reader.onerror = reject;
        reader.readAsDataURL(file);
      }),
  },
};
