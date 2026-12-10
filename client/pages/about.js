import React from 'react';
import Link from 'next/link';
import Faq from "react-faq-component";
import { AiOutlineArrowLeft, AiOutlineHeart } from 'react-icons/ai';
import { BsWhatsapp, BsFillTelephoneFill } from 'react-icons/bs';
import { TbLeaf, TbTruckDelivery } from 'react-icons/tb';

const faqData = {
	title: "",
	rows: [
		{
			title: "האם יש מינימום הזמנה ודמי משלוח?",
			content: "לא, אצלנו אין מינימום הזמנה וניתן להזמין בכל סכום שתרצו!",
		},
		{
			title: "מהם אזורי החלוקה?",
			content: "אזורי החלוקה הם מאזור נס ציונה שבדרום עד אזור חדרה שבצפון, וכמובן שאנו פתוחים להצעות להגיע למקומות חדשים.",
		},
		{
			title: "מהם ימי ההגעה?",
			content: "ימי ההגעה משתנים מעת לעת — כל הפרטים המדויקים לגבי ימי ההגעה יינתנו לכם באופן אישי בוואטסאפ.",
		},
		{
			title: "האם עליי להיות בבית בזמן המשלוח ומהן שעות ההגעה?",
			content: "לא חייבים להיות בבית — ניתן להשאיר את ההזמנה מחוץ לדלת בתיאום מראש. שעות ההגעה מתואמות ישירות בוואטסאפ לאחר סגירת ההזמנה.",
		},
		{
			title: "מה קורה אם יש חוסר או ליקוי במשלוח?",
			content: "במידה ויש חוסר או ליקוי במשלוח, פונים אלינו ישירות בוואטסאפ עם תמונה ואנו מטפלים ומזכים בהתאם ובמהירות.",
		},
		{
			title: "האם המוצרים כשרים ומה לגבי שנת שמיטה?",
			content: "כל המוצרים עוברים תרומות ומעשרות בהקפדה מלאה.",
		},
	],
};

const faqStyles = {
	bgColor: 'transparent',
	titleTextColor: "#142214",
	rowTitleColor: "#142214",
	rowContentColor: "#4f5b4f",
	arrowColor: "#1b6e28",
};

const faqConfig = {
	animate: true,
	tabFocus: true,
};

const aboutStats = [
	{ label: 'משלוחים ביום', value: '450+' },
	{ label: 'משקים שיתופיים', value: '32' },
	{ label: 'לקוחות חוזרים', value: '12K+' }
];

const valuePillars = [
	{
		icon: TbLeaf,
		accent: 'green',
		title: 'חקלאות הוגנת וזנים נדירים',
		description: 'תשלום הוגן לחקלאים, עבודה צמודה עם מגדלי בוטיק והתחייבות לבחור רק את הפירות והירקות המיוחדים והטריים ביותר.'
	},
	{
		icon: TbTruckDelivery,
		accent: 'amber',
		title: 'טריות שקופה עד הדלת',
		description: 'קטיף בוקר, אריזה ידנית מוקפדת ושינוע בקירור מלא כדי שכל פרי יגיע אליכם בשיא הטעם, הצבע והרעננות.'
	},
	{
		icon: AiOutlineHeart,
		accent: 'rose',
		title: 'קהילה ושירות אישי',
		description: 'שיתופי פעולה עם הקהילה המקומית לצד שירות אנושי וזמין בוואטסאפ שמכיר כל הזמנה וכל בקשה.'
	}
];

const About = () => {
	return (
		<main className="about-page">
			{/* Sunlit Hero */}
			<section className="about-hero">
				<div className="store-container">
					<div className="about-hero-grid">
						<div className="about-hero-copy">
							<span className="about-eyebrow">סיפור המטע</span>
							<h1>פירות אקזוטיים וחקלאות טרייה — ישר עד הדלת</h1>
							<p>
								אנחנו עובדים יד ביד עם משפחות חקלאים ומגדלי בוטיק, בוחרים אחד-אחד את הפירות האקזוטיים והירקות המיוחדים בשעות הבוקר ויוצאים להפצה בקירור מיד כשהארגז מוכן.
							</p>
							<div className="about-pill-list">
								<span>ללא מינימום הזמנה</span>
								<span>תרומות ומעשרות</span>
								<span>עדכון וואטסאפ אישי</span>
							</div>
							<div className="about-hero-actions">
								<Link href="/" className="store-btn-primary">
									<span>לקולקציה האקזוטית</span>
									<AiOutlineArrowLeft />
								</Link>
								<a href="#about-faq" className="store-btn-secondary">שאלות נפוצות</a>
							</div>
						</div>

						<div className="about-hero-visual-card">
							<div className="about-hero-photo">
								<img src="/images/orchard/orchard-banners/1.webp" alt="פירות וירקות טריים מפרי וירק ארצנו" />
							</div>
							<div className="about-hero-stats">
								{ aboutStats.map((stat) => (
									<div className="about-hero-stat" key={stat.label}>
										<strong>{ stat.value }</strong>
										<span>{ stat.label }</span>
									</div>
								)) }
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Story Split Section */}
			<section className="about-band">
				<div className="store-container">
					<div className="about-story-card">
						<div className="about-story-copy">
							<span className="about-eyebrow">מההווה לעתיד</span>
							<h2>החיבור הישיר בין החקלאי לשולחן שלכם</h2>
							<p>
								בפרי וירק ארצנו החלטנו להפוך את שרשרת האספקה לשקופה ופשוטה: אתם יודעים מאיזה משק הגיעה כל קופסה, ואנחנו דואגים שכל פרי וירק יעברו מיון ידני קפדני לפני שהם יוצאים לדרך.
							</p>
							<p>
								אנחנו עובדים לאורך כל הארץ – מהגולן ועד הנגב – ומשלבים בין תוצרת ישראלית מובחרת לבין זנים אקזוטיים נדירים ומפתיעים, שנארזים בקירור ומגיעים אליכם בשיא הטריות.
							</p>
						</div>
						<div className="about-story-media">
							<img src="/images/logo-exotic.webp" alt="פרי וירק ארצנו - פירות אקזוטיים" />
							<span className="about-story-caption">משלוחים בכל יום א׳–ה׳ · איסוף עצמי בתיאום מראש</span>
						</div>
					</div>
				</div>
			</section>

			{/* 3 Value Pillars */}
			<section className="about-band">
				<div className="store-container">
					<div className="about-section-head">
						<span className="about-eyebrow">הסטנדרט שלנו</span>
						<h2>הערכים שמנחים כל משלוח</h2>
					</div>
					<div className="about-values-grid">
						{ valuePillars.map((pillar) => {
							const Icon = pillar.icon;
							return (
								<article className={`about-value-card about-value-card--${pillar.accent}`} key={pillar.title}>
									<span className="about-value-icon" aria-hidden="true">
										<Icon />
									</span>
									<h3>{ pillar.title }</h3>
									<p>{ pillar.description }</p>
								</article>
							);
						}) }
					</div>
				</div>
			</section>

			{/* FAQ Section */}
			<section className="about-band" id="about-faq">
				<div className="store-container">
					<div className="about-faq-shell">
						<div className="about-section-head">
							<span className="about-eyebrow">איך זה עובד?</span>
							<h2>שאלות נפוצות</h2>
						</div>
						<Faq data={faqData} styles={faqStyles} config={faqConfig} />
					</div>
				</div>
			</section>

			{/* Contact CTA */}
			<section className="about-band">
				<div className="store-container">
					<div className="about-cta-banner">
						<div className="about-cta-copy">
							<span className="about-eyebrow">מחכים לשמוע מכם</span>
							<h3>צריכים עזרה בהרכבת מארז או הזמנה מיוחדת?</h3>
							<p>נשמח לייעץ על כמויות לאירוח, פירות אקזוטיים בעונה או מארזי מתנה למשרד ולמשפחה.</p>
						</div>
						<div className="about-cta-buttons">
							<a
								href="https://api.whatsapp.com/send?phone=972528629030&amp;text=שלום פרי וירק ארצנו."
								target="_blank"
								rel="noreferrer"
								className="about-cta-btn is-whatsapp"
							>
								<BsWhatsapp />
								<span>שלחו וואטסאפ</span>
							</a>
							<a href="tel:0528629030" className="about-cta-btn is-phone">
								<BsFillTelephoneFill />
								<span>052-862-9030</span>
							</a>
						</div>
					</div>
				</div>
			</section>
		</main>
	);
};

export default About;
