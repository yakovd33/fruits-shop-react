import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import axios from 'axios';
import ProductShowcase from "../../components/ProductShowcase";
import InfiniteScroll from 'react-infinite-scroll-component';
import { AiOutlineSearch, AiOutlineClose } from 'react-icons/ai';

import { EXOTIC_CATEGORY_MAP } from '../../helpers/exoticCategories';

const categoriesTitles = {
    1: EXOTIC_CATEGORY_MAP[1]?.title || 'ירקות מיוחדים',
    2: EXOTIC_CATEGORY_MAP[2]?.title || 'פירות אקזוטיים',
    3: 'מעדנייה',
    4: EXOTIC_CATEGORY_MAP[4]?.title || 'עלים ופטריות',
    5: 'מזווה',
    6: 'יבשים',
    7: EXOTIC_CATEGORY_MAP[7]?.title || 'מבצעים',
    25: EXOTIC_CATEGORY_MAP[25]?.title || 'המיוחדים',
    28: EXOTIC_CATEGORY_MAP[28]?.title || 'מארזים'
}

const categoryMeta = {
    1: {
        eyebrow: EXOTIC_CATEGORY_MAP[1]?.eyebrow || 'ירקות שף ובוטיק',
        description: EXOTIC_CATEGORY_MAP[1]?.description,
        highlights: EXOTIC_CATEGORY_MAP[1]?.highlights || [ 'קטיף יומי', 'זנים מיוחדים' ]
    },
    2: {
        eyebrow: EXOTIC_CATEGORY_MAP[2]?.eyebrow || 'טרופיים ונדירים',
        description: EXOTIC_CATEGORY_MAP[2]?.description,
        highlights: EXOTIC_CATEGORY_MAP[2]?.highlights || [ 'בחירה ידנית', 'קירור עד הדלת' ]
    },
    4: {
        eyebrow: EXOTIC_CATEGORY_MAP[4]?.eyebrow || 'ירוקים ופטריות שף',
        description: EXOTIC_CATEGORY_MAP[4]?.description,
        highlights: EXOTIC_CATEGORY_MAP[4]?.highlights || [ 'נקי וטרי', 'איכות מסעדות' ]
    },
    7: {
        eyebrow: EXOTIC_CATEGORY_MAP[7]?.eyebrow || 'הזדמנות השבוע',
        description: EXOTIC_CATEGORY_MAP[7]?.description,
        highlights: EXOTIC_CATEGORY_MAP[7]?.highlights || [ 'מחיר מיוחד', 'מתעדכן מדי שבוע' ]
    },
    25: {
        eyebrow: EXOTIC_CATEGORY_MAP[25]?.eyebrow || 'מהדורה מוגבלת',
        description: EXOTIC_CATEGORY_MAP[25]?.description,
        highlights: EXOTIC_CATEGORY_MAP[25]?.highlights || [ 'כמות מוגבלת', 'נדיר בעונה' ]
    },
    28: {
        eyebrow: EXOTIC_CATEGORY_MAP[28]?.eyebrow || 'מתנה ואירוח',
        description: EXOTIC_CATEGORY_MAP[28]?.description,
        highlights: EXOTIC_CATEGORY_MAP[28]?.highlights || [ 'אריזת מתנה', 'משלוח מהיר' ]
    }
};

const defaultCategoryMeta = {
    eyebrow: 'כל הטוב במקום אחד',
    description: 'תבחרו את הקטגוריה שמתאימה לכם ותנו לנו לדאוג לשאר – משלוח מהיר, שירות אישי וטריות שאפשר לראות.',
    highlights: [ 'משלוח עד הבית', 'תמיכה מלאה בוואטסאפ' ]
};

const CategoryLoader = () => (
    <div className="category-loader" role="status" aria-live="polite">
        <div className="category-loader-pill">
            <span className="category-loader-spinner" aria-hidden="true" />
            <span className="category-loader-label">טוען מוצרים טריים...</span>
        </div>
    </div>
);

const Category = ({ cartItems, setCartItems }) => {
    const router = useRouter();
    const { cid, subcategory } = router.query;

    const [ products, setProducts ] = useState([]);
	const [ curPage, setCurPage ] = useState(1);
	const [searchKeywords, setSearchKeywords] = useState("");
    const [ hasMore, setHasMore ] = useState(true);
    const [pageLoaded, setPageLoaded] = useState(false);
    const [categorySubcategories, setCategorySubcategories] = useState([]);
    const [subcategoriesLoading, setSubcategoriesLoading] = useState(false);
    const [heroImgFailed, setHeroImgFailed] = useState(false);

    useEffect(() => {
        setHeroImgFailed(false);
    }, [cid]);

    const loadProducts = () => {
        if (!router.isReady || !cid) {
            return;
        }

        let query = '&category_id=' + cid;

        if (searchKeywords.length) {
            query += `&search=${searchKeywords}`;
        }

        if (subcategory) {
            query += `&subcategory=${subcategory}`
        }

        axios.get(process.env.NEXT_PUBLIC_API_URL + "/products/?page=" + curPage + query).then((res) => {
            if (curPage == 1) {
                setProducts(res.data.products);
            } else {
                setProducts((prevProducts) => prevProducts.concat(res.data.products));
            }

            if (!res.data.products.length || res.data.products.length < 16) {
                setHasMore(false);
            }
        });
    };

    useEffect(() => {
        if (pageLoaded) {
            loadProducts();
        }
    }, [curPage]);

    useEffect(() => {
        if (pageLoaded) {
            setProducts([]);
            setCurPage(1);
            setHasMore(true);
            loadProducts();
        }
    }, [searchKeywords, router.query]);

    useEffect(() => {
        if (!router.isReady) {
            return;
        }

        loadProducts();
        setPageLoaded(true)
    }, [router.isReady])

    useEffect(() => {
        if (!cid) {
            return;
        }

        setSubcategoriesLoading(true);
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/subcategories/${cid}`)
            .then((res) => setCategorySubcategories(res.data || []))
            .catch(() => setCategorySubcategories([]))
            .finally(() => setSubcategoriesLoading(false));
    }, [cid]);

	const nextPage = () => {
		if (products.length > 15) {
			setCurPage(curPage + 1)
		}
	}

    const handleSubcategoryFilter = (nextSubcategory) => {
        if (!cid) {
            return;
        }

        const href = nextSubcategory
            ? `/category/${cid}/?subcategory=${encodeURIComponent(nextSubcategory)}`
            : `/category/${cid}`;

        if (nextSubcategory === subcategory || (!nextSubcategory && !subcategory)) {
            return;
        }

        router.push(href);
    };

    const baseCategoryTitle = categoriesTitles[cid] || 'קטגוריה';
    const resolvedTitle = subcategory || baseCategoryTitle;
    const meta = categoryMeta[cid] || defaultCategoryMeta;
    const heroImageSrc = EXOTIC_CATEGORY_MAP[cid]?.menuImage || `/images/categories/${ cid }.${String(cid) === '5' ? 'webp' : 'jpeg'}`;
    const isCutoutHero = Boolean(EXOTIC_CATEGORY_MAP[cid]?.menuImage);
    const resultsLabel = products.length ? `${products.length} מוצרים` : 'אין מוצרים להצגה';
    const hasSubcategoryFilters = categorySubcategories.length > 0;

    return (
        <main className="category-page">
            <section className="category-hero-boutique">
                <div className="store-container category-hero-grid">
                    <div className="category-hero-copy">
                        <nav className="category-breadcrumbs" aria-label="פירורי לחם">
                            <Link href="/">דף הבית</Link>
                            <span>/</span>
                            { subcategory ? (
                                <>
                                    <button type="button" onClick={() => handleSubcategoryFilter(null)}>{ baseCategoryTitle }</button>
                                    <span>/</span>
                                    <strong>{ subcategory }</strong>
                                </>
                            ) : (
                                <strong>{ baseCategoryTitle }</strong>
                            ) }
                        </nav>

                        <h1>{ resolvedTitle }</h1>
                        { meta.description && <p>{ meta.description }</p> }
                    </div>

                    { !heroImgFailed && cid && (
                        <div className={`category-hero-thumb ${isCutoutHero ? 'is-cutout' : ''}`}>
                            <img
                                src={ heroImageSrc }
                                alt={ resolvedTitle }
                                onError={ () => setHeroImgFailed(true) }
                            />
                        </div>
                    ) }
                </div>
            </section>

            <section className="store-container category-content-boutique">
                <div className="category-toolbar">
                    <div className="category-toolbar-top">
                        <div className="category-toolbar-meta">
                            <h2>מוצרים בקטגוריה</h2>
                            <span className="category-count-pill">{ resultsLabel }</span>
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
                                    placeholder={`חיפוש ב${resolvedTitle}...`}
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

                    { hasSubcategoryFilters && (
                        <div className="category-subfilter-row">
                            { subcategoriesLoading ? (
                                <p className="subcategory-filter-loading">טוען תתי קטגוריות...</p>
                            ) : (
                                <div className="store-filter-bar" role="tablist" aria-label="תתי קטגוריות">
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={!subcategory}
                                        className={`store-filter-chip ${!subcategory ? 'is-active' : ''}`}
                                        onClick={ () => handleSubcategoryFilter(null) }
                                    >
                                        הכל
                                    </button>
                                    { categorySubcategories.map((item) => (
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={subcategory === item.name}
                                            key={ item._id || item.name }
                                            className={`store-filter-chip ${subcategory === item.name ? 'is-active' : ''}`}
                                            onClick={ () => handleSubcategoryFilter(item.name) }
                                        >
                                            { item.name }
                                        </button>
                                    )) }
                                </div>
                            ) }
                        </div>
                    ) }
                </div>

                { !products.length && (
                    <div className="category-empty-state">
                        <h3>לא נמצאו מוצרים תואמים</h3>
                        <p>נסו לשנות את מילות החיפוש או לחזור לכל הקטגוריה.</p>
                        { (searchKeywords || subcategory) && (
                            <button
                                type="button"
                                className="store-btn-primary"
                                onClick={() => {
                                    setSearchKeywords('');
                                    handleSubcategoryFilter(null);
                                }}
                            >
                                הצג את כל המוצרים
                            </button>
                        ) }
                    </div>
                ) }

                { products.length > 0 && (
                    <div className="category-products-wrap" id="main-products-list">
                        <InfiniteScroll
                            dataLength={products.length}
                            next={nextPage}
                            hasMore={hasMore}
                            style={{ overflow: 'visible' }}
                            loader={<CategoryLoader />}
                            endMessage={
                                <p className="store-end-message">הצגנו את כל המוצרים בקטגוריה זו</p>
                            }
                        >
                            <div className="store-products-grid">
                                { products.map((product) => (
                                    <ProductShowcase
                                        key={product._id}
                                        product={product}
                                        id={ product._id }
                                        description={ product.description }
                                        badge={ product.badge }
                                        cartItems={ cartItems }
                                        minAmount={ product.minAmount }
                                        setCartItems={ setCartItems }
                                        name={ product.name }
                                        salePrice={ product.salePrice }
                                        price={ product.price }
                                        priceKg={product.priceKg}
                                        salePriceKg={product.salePriceKg}
                                        unit={ product.unitType }
                                        numberId={ product.id }
                                        relatedProductsPool={ products }
                                    />
                                )) }
                            </div>
                        </InfiniteScroll>
                    </div>
                ) }
            </section>
        </main>
    );
};

export async function getServerSideProps() {
    return {
        props: {}
    };
}

export default Category;