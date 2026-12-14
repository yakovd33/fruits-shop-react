import { EXOTIC_CATEGORIES } from './exoticCategories';

export const defaultSliderSources = [...EXOTIC_CATEGORIES.map(cat => String(cat.id)), 'weekly'];

export function getSliderOptions(categories) {
    const options = new Map(EXOTIC_CATEGORIES.map(cat => [String(cat.id), cat]));
    for (const { id, name } of categories) {
        if (!Number.isSafeInteger(id) || !name) continue;
        options.set(String(id), {
            ...options.get(String(id)),
            title: name,
            href: `/category/${id}`
        });
    }
    options.set('weekly', { title: 'מומלצי השבוע', eyebrow: 'הבחירות החמות' });
    return options;
}
