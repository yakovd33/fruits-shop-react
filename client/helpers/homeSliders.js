import { EXOTIC_CATEGORIES } from './exoticCategories';

export const defaultSliderSources = [...EXOTIC_CATEGORIES.map(cat => String(cat.id)), 'weekly'];

export function getSliderOptions(categories) {
    const options = new Map();
    for (const { id, name } of categories) {
        if (!Number.isSafeInteger(id) || !name) continue;
        const legacy = EXOTIC_CATEGORIES.find(cat => cat.id === id) ?? {};
        options.set(String(id), {
            ...legacy,
            title: name,
            href: `/category/${id}`
        });
    }
    options.set('weekly', { title: 'מומלצי השבוע', eyebrow: 'הבחירות החמות' });
    return options;
}
