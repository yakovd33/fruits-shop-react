import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import ProductShowcase from "../components/ProductShowcase";
import ProductStrip from "../components/ProductStrip";
import ScrollReveal from "../components/Home/ScrollReveal";
import { EXOTIC_CATEGORIES } from "../helpers/exoticCategories";
import { useDragScroll } from "../hooks/useDragScroll";
import { AiOutlineArrowLeft, AiOutlineSearch, AiOutlineClose, AiOutlineRight, AiOutlineLeft } from 'react-icons/ai';
import "react-multi-carousel/lib/styles.css";

const heroSlides = [
	{
		id: 'exotic-main',
		theme: 'theme-brand',
		eyebrow: 'בוטיק פירות אקזוטיים',
		headline: 'פירות אקזוטיים וירקות מיוחדים — ישר הביתה',
		description: 'מבחר בוטיק ממוקד של כ-20 זנים נדירים ומובחרים: פיטאיה, פסיפלורה, ליצ׳י, קרמבולה, פירות יער וירקות שף — נבחרים ידנית ומגיעים מצוננים עד הדלת.',
		ctaLabel: 'לכל המוצרים',
		ctaHref: null,
		secondaryLabel: 'מארזי מתנה',
		secondaryHref: '/category/28',
		image: '/images/logo-exotic.webp',
		imageAlt: 'פרי וירק ארצנו - פירות אקזוטיים',
		isLogoArt: true
	},
	{
		id: 'fresh-harvest',
		theme: 'theme-tropical',
		eyebrow: 'קטיף טרי ומובחר',
		headline: 'טעמים נדירים שלא תמצאו בסופר',
		description: 'פפאיה, מנגו, קרמבולה, רמבוטן, לונגן, פיטאיה ופסיפלורה — זנים מיוחדים מהארץ ומהעולם שנבחרים בשיא הבשלות ומגיעים מוכנים להגשה.',
		ctaLabel: 'לפירות האקזוטיים',
		ctaHref: '/category/2',
		secondaryLabel: 'לכל המבחר',
		secondaryHref: null,
		image: '/images/menu-images/exotic-fruits.webp?v=2',
		imageAlt: 'מבחר פירות אקזוטיים טריים',
		isLogoArt: false
	},
	{
		id: 'gift-boxes',
		theme: 'theme-boxes',
		eyebrow: 'לאירוח ולמתנה',
		headline: 'מארזי פרי אקזוטיים שמרשימים מהרגע הראשון',
		description: 'שילובים צבעוניים של פירות טרופיים ופירות יער טריים באריזת בוטיק מוקפדת — מתנה בלתי נשכחת או מרכז שולחן מרשים.',
		ctaLabel: 'למארזי הבוטיק',
		ctaHref: '/category/28',
		secondaryLabel: 'למבצעי השבוע',
		secondaryHref: '/category/7',
		image: '/images/menu-images/fruit-boxes.webp',
		imageAlt: 'מארזי מתנה עם פירות אקזוטיים ופירות יער',
		isLogoArt: false
	},
	{
		id: 'chef-vegetables',
		theme: 'theme-veggies',
		eyebrow: 'ירקות שף נדירים',
		headline: 'צבע, פריכות וטעם של מסעדת שף בבית',
		description: 'כרובית סגולה וצהובה, רומנסקו, סלק פסים, גזרים צבעוניים, ארטישוק ובמיה טרייה — גידולים מיוחדים לשדרוג כל ארוחה.',
		ctaLabel: 'לירקות המיוחדים',
		ctaHref: '/category/1',
		secondaryLabel: 'עלים ופטריות',
		secondaryHref: '/category/4',
		image: '/images/menu-images/exotic-vegetables.webp',
		imageAlt: 'ירקות מיוחדים וירקות שף טריים',
		isLogoArt: false
	}
];

const categoryFilters = [
	{ label: 'הכל', value: 'all' },
	...EXOTIC_CATEGORIES.map((cat) => ({ label: cat.title, value: cat.id }))
];

export default function Home({ cartItems, setCartItems, weeklyProducts, hotProducts, allProducts, categoryRows = [] }) {
	const [products, setProducts] = useState(allProducts || []);
	const [hasMore, setHasMore] = useState((allProducts || []).length > 15);
	const [isLoadingMore, setIsLoadingMore] = useState(false);
	const [visibleCount, setVisibleCount] = useState(4);
	const [pageLoaded, setPageLoaded] = useState(false);
	const [totalLength, setTotalLength] = useState(allProducts?.length || 0);
	const [curPage, setCurPage] = useState(1);
	const [category, setCategory] = useState("all");
	const [searchKeywords, setSearchKeywords] = useState('');
	const [activeHeroIndex, setActiveHeroIndex] = useState(0);
	const [isHeroPaused, setIsHeroPaused] = useState(false);
	const [heroTouchStartX, setHeroTouchStartX] = useState(null);
	const [isMobile, setIsMobile] = useState(false);
	const { trackRef: catalogTrackRef, isDragging: isCatalogDragging, dragHandlers: catalogDragHandlers } = useDragScroll();

	useEffect(() => {
		const updateMobile = () => {
			const mobileView = window.innerWidth <= 768;
			setIsMobile((prev) => (prev === mobileView ? prev : mobileView));
		};
		updateMobile();
		window.addEventListener('resize', updateMobile);
		return () => window.removeEventListener('resize', updateMobile);
	}, []);

	const loadProducts = (pageToLoad = curPage) => {
		if (pageLoaded) {
			let query = "";
			if (category != "all") {
				query = "&category_id=" + category;
			}

			if (searchKeywords.length) {
				query += `&search=${searchKeywords}`;
			}

			setIsLoadingMore(true);
			axios.get(process.env.NEXT_PUBLIC_API_URL + "/products/?page=" + pageToLoad + query).then((res) => {
				const fetched = res.data?.products || [];
				if (pageToLoad == 1) {
					setProducts(fetched);
				} else {
					setProducts((prev) => prev.concat(fetched));
				}

				setTotalLength(res.data?.length || fetched.length);

				if (fetched.length < 16) {
					setHasMore(false);
				}
			}).finally(() => {
				setIsLoadingMore(false);
			});
		}
	};

	useEffect(() => {
		if (pageLoaded && curPage > 1) {
			loadProducts(curPage);
		}
	}, [curPage]);

	useEffect(() => {
		if (pageLoaded) {
			setProducts([]);
			setCurPage(1);
			setVisibleCount(4);
			setHasMore(true);
			loadProducts(1);
		}
	}, [category, searchKeywords]);

	useEffect(() => {
		setPageLoaded(true);
	}, []);

	useEffect(() => {
		if (heroSlides.length <= 1 || isHeroPaused) {
			return;
		}

		const timer = setInterval(() => {
			setActiveHeroIndex((prev) => (prev + 1) % heroSlides.length);
		}, 6500);

		return () => clearInterval(timer);
	}, [isHeroPaused, activeHeroIndex]);

	const handleLoadMore = () => {
		const nextVisible = visibleCount + 4;
		setVisibleCount(nextVisible);
		if (nextVisible > products.length && hasMore && !isLoadingMore) {
			setCurPage((prev) => prev + 1);
		}
	};

	const displayedProducts = isMobile ? (products || []) : (products || []).slice(0, visibleCount);
	const canLoadMore = isMobile ? (hasMore && products.length >= 16) : (visibleCount < products.length || hasMore);

	const scrollToCatalog = () => {
		document.getElementById('store-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	const goToNextHero = () => {
		setActiveHeroIndex((prev) => (prev + 1) % heroSlides.length);
	};

	const goToPrevHero = () => {
		setActiveHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
	};

	const handleHeroTouchStart = (e) => {
		setHeroTouchStartX(e.touches?.[0]?.clientX ?? null);
	};

	const handleHeroTouchEnd = (e) => {
		if (heroTouchStartX === null) return;
		const endX = e.changedTouches?.[0]?.clientX ?? heroTouchStartX;
		const diff = heroTouchStartX - endX;
		if (Math.abs(diff) > 45) {
			if (diff > 0) {
				goToPrevHero();
			} else {
				goToNextHero();
			}
		}
		setHeroTouchStartX(null);
	};

	const activeHero = heroSlides[activeHeroIndex] || heroSlides[0];
	const spotlightProducts = (weeklyProducts && weeklyProducts.length)
		? weeklyProducts
		: (hotProducts && hotProducts.length ? hotProducts : []);

	return (
		<div className="boutique-store">
			{/* Clean, Sunlit Hero Section */}
			<section
				className={`store-hero ${activeHero.theme || 'theme-brand'}`}
				onMouseEnter={() => setIsHeroPaused(true)}
				onMouseLeave={() => setIsHeroPaused(false)}
				onTouchStart={handleHeroTouchStart}
				onTouchEnd={handleHeroTouchEnd}
			>
				<div className="store-container store-hero-grid">
					<div className="store-hero-copy">
						<div key={activeHero.id} className="store-hero-fade">
							{activeHero.eyebrow && (
								<span className="store-hero-eyebrow">{activeHero.eyebrow}</span>
							)}
							<h1>{activeHero.headline}</h1>
							<p>{activeHero.description}</p>
						</div>

						<div className="store-hero-actions">
							{activeHero.ctaHref ? (
								<Link href={activeHero.ctaHref} className="store-btn-primary">
									<span>{activeHero.ctaLabel}</span>
									<AiOutlineArrowLeft />
								</Link>
							) : (
								<button type="button" className="store-btn-primary" onClick={scrollToCatalog}>
									<span>{activeHero.ctaLabel}</span>
									<AiOutlineArrowLeft />
								</button>
							)}
							{activeHero.secondaryHref ? (
								<Link href={activeHero.secondaryHref} className="store-btn-secondary">
									{activeHero.secondaryLabel}
								</Link>
							) : (
								<button type="button" className="store-btn-secondary" onClick={scrollToCatalog}>
									{activeHero.secondaryLabel}
								</button>
							)}
						</div>

						<div className="store-hero-meta">
							<span>קטיף יומי</span>
							<span className="dot" aria-hidden="true"></span>
							<span>בחירה ידנית של כ-20 זנים</span>
							<span className="dot" aria-hidden="true"></span>
							<span>משלוח מקורר עד הבית</span>
						</div>
					</div>

					<div className="store-hero-visual">
						<div
							key={`${activeHero.id}-img`}
							className={`store-hero-image-frame ${activeHero.isLogoArt ? 'is-logo-art' : 'is-cutout-art'}`}
						>
							<img src={activeHero.image} alt={activeHero.imageAlt} />
						</div>

						<div className="store-hero-controls">
							<button
								type="button"
								className="store-hero-arrow"
								onClick={goToPrevHero}
								aria-label="השקופית הקודמת"
							>
								<AiOutlineRight />
							</button>

							<div className="store-hero-dots" role="tablist" aria-label="שקופיות">
								{heroSlides.map((slide, idx) => (
									<button
										key={slide.id}
										type="button"
										role="tab"
										aria-selected={idx === activeHeroIndex}
										aria-label={`שקופית ${idx + 1}: ${slide.eyebrow || slide.headline}`}
										className={`store-hero-dot ${idx === activeHeroIndex ? 'is-active' : ''}`}
										onClick={() => setActiveHeroIndex(idx)}
									/>
								))}
							</div>

							<button
								type="button"
								className="store-hero-arrow"
								onClick={goToNextHero}
								aria-label="השקופית הבאה"
							>
								<AiOutlineLeft />
							</button>
						</div>
					</div>
				</div>
			</section>

			{/* Main Curated Catalog (~20 Exotic Products) */}
			<section className="store-catalog-section" id="store-catalog">
				<div className="store-container">
					<div className="store-catalog-header">
						<div className="store-catalog-titles">
							<h2 id="our-products-title">המבחר האקזוטי שלנו</h2>
							{ (totalLength || products.length) > 0 && (
								<span className="store-catalog-count">{totalLength || products.length} מוצרים</span>
							) }
						</div>

						<form
							action=""
							id="products-search-form"
							className="store-search-form"
							onSubmit={(e) => e.preventDefault()}
						>
							<div className="store-search-box">
								<AiOutlineSearch className="store-search-icon" aria-hidden="true" />
								<input
									type="text"
									placeholder="חיפוש מוצר..."
									value={searchKeywords}
									onChange={(e) => setSearchKeywords(e.target.value)}
									id="product-search-input"
								/>
								{ searchKeywords ? (
									<button
										type="button"
										className="store-search-clear"
										onClick={() => setSearchKeywords('')}
										aria-label="נקה חיפוש"
									>
										<AiOutlineClose />
									</button>
								) : null }
							</div>
						</form>
					</div>

					<div className="store-filter-bar" role="tablist" aria-label="סינון קטגוריות">
						{categoryFilters.map((option) => (
						<button
								key={option.value}
								type="button"
								role="tab"
								aria-selected={category === option.value}
								className={`store-filter-chip ${category === option.value ? 'is-active' : ''} ${option.value === 7 ? 'is-sale-chip' : ''} ${option.value === 25 ? 'is-special-chip' : ''}`.trim()}
								onClick={() => setCategory(option.value)}
							>
								{option.label}
							</button>
						))}
					</div>

					<div className="store-products-wrap">
						{ isMobile ? (
							<div
								className={`native-strip-track ${isCatalogDragging ? 'is-dragging' : ''}`}
								ref={catalogTrackRef}
								{...catalogDragHandlers}
							>
								{displayedProducts.map((product) => (
									<div key={product._id || product.id} className="native-strip-slide">
										<ProductShowcase
											product={product}
											id={product._id}
											cartItems={cartItems}
											minAmount={product.minAmount}
											setCartItems={setCartItems}
											description={product.description}
											name={product.name}
											price={product.price}
											salePrice={product.salePrice}
											priceKg={product.priceKg}
											salePriceKg={product.salePriceKg}
											unit={product.unitType}
											badge={product.badge}
											numberId={product.id}
											relatedProductsPool={products}
										/>
									</div>
								))}
							</div>
						) : (
							<div className="store-products-grid">
								{displayedProducts.map((product) => (
									<ProductShowcase
										key={product._id || product.id}
										product={product}
										id={product._id}
										cartItems={cartItems}
										minAmount={product.minAmount}
										setCartItems={setCartItems}
										description={product.description}
										name={product.name}
										price={product.price}
										salePrice={product.salePrice}
										priceKg={product.priceKg}
										salePriceKg={product.salePriceKg}
										unit={product.unitType}
										badge={product.badge}
										numberId={product.id}
										relatedProductsPool={products}
									/>
								))}
							</div>
						) }

						{ canLoadMore && (
							<div className="store-load-more-wrap">
								<button
									type="button"
									className="store-load-more-btn"
									onClick={handleLoadMore}
									disabled={isLoadingMore}
								>
									{ isLoadingMore ? 'טוען מוצרים...' : 'טען עוד מוצרים' }
								</button>
							</div>
						) }
					</div>
				</div>
			</section>

			{/* Category Rows — One Row Per Exotic Category */}
			{ categoryRows.length > 0 && (
				<div className="store-category-rows">
					{ categoryRows.map((row) => (
						<section
							key={ row.id }
							className={`store-category-row store-category-row--${row.accent || 'green'}`}
							id={`home-cat-${row.id}`}
						>
							<div className="store-container">
								<ProductStrip
									cartItems={ cartItems }
									setCartItems={ setCartItems }
									eyebrow={ row.eyebrow }
									title={ row.title }
									seeAllLink={ row.href }
									variant={`category-row category-row--${row.accent || 'green'}`}
									products={ row.products }
								/>
							</div>
						</section>
					)) }
				</div>
			) }

			{/* Weekly Spotlight Strip */}
			{ spotlightProducts.length > 0 && (
				<section className="store-spotlight-section" id="weekly-deals">
					<div className="store-container">
						<ProductStrip
							cartItems={cartItems}
							setCartItems={setCartItems}
							eyebrow="הבחירות החמות"
							title="מומלצי השבוע"
							variant="clean-strip"
							products={spotlightProducts}
						/>
					</div>
				</section>
			) }

			{/* 2-Card Clean Feature Strip */}
			<ScrollReveal>
				<section className="store-features-section">
					<div className="store-container store-features-grid">
						<Link href="/category/28" className="store-feature-tile">
							<img src="/images/orchard/orchard-banners/1.webp" alt="מארזי פרי אקזוטיים" loading="lazy" />
							<div className="store-feature-scrim"></div>
							<div className="store-feature-content">
								<h3>מארזי פרי אקזוטיים</h3>
								<p>מארזים מעוצבים ומקוררים לאירוח, חגים ומתנות.</p>
								<span className="store-feature-link">
									לכל המארזים <AiOutlineArrowLeft />
								</span>
							</div>
						</Link>

						<Link href="/category/25" className="store-feature-tile store-feature-tile--soft">
							<img src="/images/hero-banners/2.webp" alt="המיוחדים של העונה" loading="lazy" />
							<div className="store-feature-scrim"></div>
							<div className="store-feature-content">
								<h3>המיוחדים של העונה</h3>
								<p>זנים נדירים ומפתיעים בכמויות מוגבלות ממגדלי בוטיק.</p>
								<span className="store-feature-link">
									לגלות את המיוחדים <AiOutlineArrowLeft />
								</span>
							</div>
						</Link>
					</div>
				</section>
			</ScrollReveal>
		</div>
	);
}

export async function getStaticProps(context) {
	const apiBase = process.env.NEXT_PUBLIC_API_URL;
	const [ weeklyRes, hotRes, allRes, slidesRes, ...categoryResponses ] = await Promise.all([
		axios.get(apiBase + "/products/?isRecommended=true").catch(() => ({ data: { products: [] } })),
		axios.get(apiBase + "/products/?isHomepage=true").catch(() => ({ data: { products: [] } })),
		axios.get(apiBase + "/products/?page=1").catch(() => ({ data: { products: [] } })),
		axios.get(apiBase + "/slides").catch(() => ({ data: [] })),
		...EXOTIC_CATEGORIES.map((cat) =>
			axios
				.get(`${apiBase}/products/?page=1&category_id=${cat.id}`)
				.then((res) => ({
					id: cat.id,
					title: cat.title,
					eyebrow: cat.eyebrow,
					href: cat.href,
					accent: cat.accent,
					products: res.data?.products || []
				}))
				.catch(() => ({
					id: cat.id,
					title: cat.title,
					eyebrow: cat.eyebrow,
					href: cat.href,
					accent: cat.accent,
					products: []
				}))
		)
	]);

	const categoryRows = categoryResponses.filter((row) => Array.isArray(row.products) && row.products.length > 0);

	return {
		props: {
			weeklyProducts: weeklyRes.data?.products || [],
			hotProducts: hotRes.data?.products || [],
			allProducts: allRes.data?.products || [],
			slides: slidesRes.data || [],
			categoryRows,
		},
		revalidate: 5
	};
}
