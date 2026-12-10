export const EXOTIC_CATEGORIES = [
	{
		id: 2,
		href: '/category/2',
		title: 'פירות אקזוטיים',
		eyebrow: 'טרופיים ונדירים',
		description: 'פירות טרופיים ומיוחדים שנבחרים ידנית בשיא הבשלות — פיטאיה, פסיפלורה, ליצ׳י, קרמבולה ופירות יער.',
		highlights: ['בחירה ידנית', 'קירור עד הדלת'],
		accent: 'green',
		menuImage: '/images/menu-images/exotic-fruits.webp?v=2',
		fallbackSubCategories: ['טרופיים', 'פירות יער', 'הדרים מיוחדים', 'פירות העונה']
	},
	{
		id: 1,
		href: '/category/1',
		title: 'ירקות מיוחדים',
		eyebrow: 'ירקות שף ובוטיק',
		description: 'ירקות מיוחדים וזני שף צבעוניים שנקטפים טריים ממשקים נבחרים ומביאים צבע וטעם לכל מנה.',
		highlights: ['קטיף יומי', 'זנים מיוחדים'],
		accent: 'lime',
		menuImage: '/images/menu-images/exotic-vegetables.webp',
		fallbackSubCategories: ['ירקות שורש מיוחדים', 'עגבניות צבעוניות', 'ירקות שף', 'ירקות טריים']
	},
	{
		id: 25,
		href: '/category/25',
		title: 'המיוחדים',
		eyebrow: 'מהדורה מוגבלת',
		description: 'זנים נדירים ומפתיעים בכמויות מוגבלות שמגיעים ישירות ממגדלי בוטיק מהארץ ומהעולם.',
		highlights: ['כמות מוגבלת', 'נדיר בעונה'],
		accent: 'amber',
		fallbackSubCategories: ['זנים נדירים', 'יבוא מיוחד', 'נחתו השבוע']
	},
	{
		id: 28,
		href: '/category/28',
		title: 'מארזים',
		eyebrow: 'מתנה ואירוח',
		description: 'מארזי פרי אקזוטיים מעוצבים ומקוררים — מושלמים לאירוח, חגים או מתנה שמשאירה רושם.',
		highlights: ['אריזת מתנה', 'משלוח מהיר'],
		accent: 'rose',
		menuImage: '/images/menu-images/fruit-boxes.webp',
		fallbackSubCategories: ['מארזי פירות אקזוטיים', 'מארזי אירוח', 'מארזי מתנה']
	},
	{
		id: 4,
		href: '/category/4',
		title: 'עלים ופטריות',
		eyebrow: 'ירוקים ופטריות שף',
		description: 'מבחר פטריות גורמה, עלי בייבי טריים ועשבי תיבול ריחניים לבישול ולסלטים.',
		highlights: ['נקי וטרי', 'איכות מסעדות'],
		accent: 'mint',
		menuImage: '/images/menu-images/greens-mushrooms.webp',
		fallbackSubCategories: ['פטריות', 'עלים', 'עשבי תיבול']
	},
	{
		id: 7,
		href: '/category/7',
		title: 'מבצעים',
		eyebrow: 'הזדמנות השבוע',
		description: 'הטבות מיוחדות ומחירים מפנקים על פירות אקזוטיים וירקות מיוחדים שנבחרו השבוע.',
		highlights: ['מחיר מיוחד', 'מתעדכן מדי שבוע'],
		accent: 'magenta',
		menuImage: '/images/menu-images/sales.webp',
		fallbackSubCategories: ['מבצעי פירות', 'מבצעי ירקות', 'הטבות השבוע']
	}
];

export const EXOTIC_CATEGORY_MAP = EXOTIC_CATEGORIES.reduce((acc, cat) => {
	acc[cat.id] = cat;
	return acc;
}, {});

export const getOptimizedMenuImage = (image) => {
	if (typeof image !== 'string') return image;
	return image.replace(
		/^(\/images\/menu-images\/(?:exotic-fruits|exotic-vegetables|fruit-boxes|greens-mushrooms|sales))\.png(?=[?#]|$)/,
		'$1.webp'
	);
};
