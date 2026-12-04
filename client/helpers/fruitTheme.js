const FRUIT_PALETTES = {
	blackberry: {
		label: 'פטל שחור',
		accent: '#3b1f5e',
		hover: '#2c1548',
		text: '#ffffff',
		title: '#331954',
		soft: '#f4f0fa',
		shadow: 'rgba(59, 31, 94, 0.32)',
	},
	yellow: {
		label: 'צהוב מנגו',
		accent: '#f0a800',
		hover: '#d99600',
		text: '#ffffff',
		title: '#b87d00',
		soft: '#fff8e1',
		shadow: 'rgba(240, 168, 0, 0.36)',
	},
	red: {
		label: 'אדום תות',
		accent: '#e52b3b',
		hover: '#c91f2e',
		text: '#ffffff',
		title: '#cc1f2f',
		soft: '#fff0f2',
		shadow: 'rgba(229, 43, 59, 0.34)',
	},
	magenta: {
		label: 'מג׳נטה פיטאיה',
		accent: '#d62468',
		hover: '#b91b57',
		text: '#ffffff',
		title: '#bd1b59',
		soft: '#fdf0f6',
		shadow: 'rgba(214, 36, 104, 0.34)',
	},
	purple: {
		label: 'סגול פסיפלורה',
		accent: '#7c3aed',
		hover: '#6628d1',
		text: '#ffffff',
		title: '#6b2fd6',
		soft: '#f5f0ff',
		shadow: 'rgba(124, 58, 237, 0.32)',
	},
	blue: {
		label: 'כחול אוכמניות',
		accent: '#3b5bdb',
		hover: '#2f4bc4',
		text: '#ffffff',
		title: '#2f4bc4',
		soft: '#eef2ff',
		shadow: 'rgba(59, 91, 219, 0.32)',
	},
	orange: {
		label: 'כתום תפוז',
		accent: '#ee6c1e',
		hover: '#d65b12',
		text: '#ffffff',
		title: '#d45a12',
		soft: '#fff4ec',
		shadow: 'rgba(238, 108, 30, 0.34)',
	},
	green: {
		label: 'ירוק טרי',
		accent: '#1f8a3c',
		hover: '#17702f',
		text: '#ffffff',
		title: '#187030',
		soft: '#eff9f1',
		shadow: 'rgba(31, 138, 60, 0.32)',
	},
	earth: {
		label: 'חום קוקוס',
		accent: '#9c6639',
		hover: '#82522b',
		text: '#ffffff',
		title: '#82522b',
		soft: '#faf4ee',
		shadow: 'rgba(156, 102, 57, 0.3)',
	},
};

export const FRUIT_COLOR_PRESETS = Object.entries(FRUIT_PALETTES).map(([key, palette]) => ({
	key,
	label: palette.label,
	color: palette.accent,
}));

const COLOR_RULES = [
	{
		palette: 'blackberry',
		keywords: ['פטל שחור', 'אסנה', 'ענבים שחור', 'תות עץ שחור', 'שחור', 'blackberry'],
	},
	{
		palette: 'yellow',
		keywords: ['בננה', 'אננס', 'לימון', 'מנגו', 'קרמבולה', 'מלון', 'תירס', 'צהוב', 'צהובה', 'פומלית', 'אשכולית', 'חבוש', 'פסיפלורה צהובה', 'פלפל צהוב', 'banana', 'pineapple', 'lemon', 'mango'],
	},
	{
		palette: 'red',
		keywords: ['תות', 'פטל אדום', 'פטל', 'אבטיח', 'דובדבן', 'עגבני', 'רימון', 'אדום', 'אדומה', 'צנון', 'צנונית', 'חמוציות', 'פלפל אדום', 'תפוח אדום', 'strawberry', 'cherry', 'tomato', 'raspberry'],
	},
	{
		palette: 'magenta',
		keywords: ['פיטאיה', 'דרגון', 'ליצ', 'ליצי', 'סלק', 'ורוד', 'ורודה', 'ראמבוטן', 'גואבה', 'גויאבה', 'dragon', 'pitaya', 'lychee'],
	},
	{
		palette: 'purple',
		keywords: ['פסיפלורה', 'תאנה', 'תאנים', 'שזיף', 'שזיפים', 'חציל', 'סגול', 'סגולה', 'מנגוסטין', 'אסאי', 'בצל סגול', 'כרוב סגול', 'passion', 'fig', 'plum'],
	},
	{
		palette: 'blue',
		keywords: ['אוכמני', 'בלוברי', 'blueberry'],
	},
	{
		palette: 'orange',
		keywords: ['תפוז', 'קלמנטינ', 'מנדרינ', 'אפרסמון', 'פפאיה', 'גזר', 'בטטה', 'דלעת', 'משמש', 'אפרסק', 'נקטרינה', 'כתום', 'כתומה', 'קומקוואט', 'תפוזון', 'לונגן', 'orange', 'papaya', 'peach'],
	},
	{
		palette: 'green',
		keywords: ['אבוקדו', 'קיווי', 'ליים', 'מלפפון', 'חסה', 'עלי', 'עלים', 'בזיליקום', 'נענע', 'תרד', 'ברוקולי', 'קישוא', 'זוקיני', 'אפונה', 'שעועית', 'כוסברה', 'פטרוזיליה', 'ירוק', 'ירוקה', 'סלרי', 'אספרגוס', 'ארטישוק', 'כרוב', 'אנונה', 'פיג׳ואה', 'פיגואה', 'תפוח ירוק', 'ענבים ירוק', 'kiwi', 'lime', 'avocado'],
	},
	{
		palette: 'earth',
		keywords: ['קוקוס', 'פטרי', 'שום', 'ג׳ינג׳ר', 'ג\'ינג\'ר', 'תמר', 'אגוז', 'שקד', 'ערמון', 'תפוח אדמה', 'בצל', 'שמן זית', 'ממרח', 'קקאו', 'coconut', 'mushroom'],
	},
];

const FALLBACK_KEYS = ['green', 'orange', 'magenta', 'yellow', 'red', 'purple'];

const parseHexRgb = (hex = '') => {
	const cleaned = hex.toString().trim().replace('#', '');
	if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
		return null;
	}
	return {
		r: parseInt(cleaned.slice(0, 2), 16),
		g: parseInt(cleaned.slice(2, 4), 16),
		b: parseInt(cleaned.slice(4, 6), 16),
	};
};

const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');

const buildThemeFromHex = (hexColor) => {
	const normalizedHex = hexColor.trim().toLowerCase();

	// If it matches a curated preset exactly, return that curated palette
	for (const palette of Object.values(FRUIT_PALETTES)) {
		if (palette.accent.toLowerCase() === normalizedHex) {
			return palette;
		}
	}

	const rgb = parseHexRgb(normalizedHex);
	if (!rgb) return null;

	const hoverHex = `#${toHex(rgb.r * 0.86)}${toHex(rgb.g * 0.86)}${toHex(rgb.b * 0.86)}`;
	const titleHex = `#${toHex(rgb.r * 0.82)}${toHex(rgb.g * 0.82)}${toHex(rgb.b * 0.82)}`;
	const softHex = `#${toHex(rgb.r + (255 - rgb.r) * 0.9)}${toHex(rgb.g + (255 - rgb.g) * 0.9)}${toHex(rgb.b + (255 - rgb.b) * 0.9)}`;
	const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;

	return {
		accent: `#${normalizedHex.replace('#', '')}`,
		hover: hoverHex,
		text: luminance > 0.72 ? '#1a221a' : '#ffffff',
		title: luminance > 0.72 ? titleHex : `#${normalizedHex.replace('#', '')}`,
		soft: softHex,
		shadow: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.32)`,
	};
};

export const getFruitTheme = (name = '', id = '', customColor = '') => {
	if (customColor && typeof customColor === 'string' && customColor.trim()) {
		const customTheme = buildThemeFromHex(customColor);
		if (customTheme) {
			return customTheme;
		}
	}

	const normalized = (name || '').toString().toLowerCase();

	let bestMatch = null;
	let bestLength = 0;

	for (const rule of COLOR_RULES) {
		for (const kw of rule.keywords) {
			if (normalized.includes(kw) && kw.length > bestLength) {
				bestLength = kw.length;
				bestMatch = FRUIT_PALETTES[rule.palette];
			}
		}
	}

	if (bestMatch) {
		return bestMatch;
	}

	const seedStr = `${name}${id}`;
	let hash = 0;
	for (let i = 0; i < seedStr.length; i += 1) {
		hash = (hash * 31 + seedStr.charCodeAt(i)) % 997;
	}
	const fallbackKey = FALLBACK_KEYS[Math.abs(hash) % FALLBACK_KEYS.length];
	return FRUIT_PALETTES[fallbackKey];
};
