import React, { useState, useEffect, useMemo, useRef } from 'react';
import { TbTrash } from 'react-icons/tb';
import ReactTooltip from 'react-tooltip';
import axios from 'axios';
import { BsInfoCircleFill } from 'react-icons/bs';
import { addToCartAnimation, productHandleMinus, productHandlePlus } from '../helpers/CartHelper';
import globalStore from '../stores/GlobalStore';
import { getRelatedProducts } from '../helpers/relatedProducts';
import { getFruitTheme } from '../helpers/fruitTheme';

const unitTranslations = {
    'kg': 'ק"ג',
    'ק״ג': 'ק"ג',
    'יחידה': 'יחידה',
    'unit': 'יחידה',
};

const ProductShowcase = ({
    id,
    name,
    price,
    salePrice,
    priceKg,
    salePriceKg,
    description,
    minAmount,
    badge,
    unit,
    cartItems,
    setCartItems,
    product,
    type = "product",
    numberId,
    instantCartControls = false,
    relatedProductsPool = []
}) => {
    const minQty = Math.max(Number(minAmount) || 1, 1);
    const [ amount, setAmount ] = useState(minQty);
    const [ discount, setDiscount ] = useState(0);
    const [ cartAmount, setCartAmount ] = useState(0);
    const [ selectedUnit, setSelectedUnit ] = useState(`${unit == 'both' ? 'ק״ג' : unit}`);
    const [ isImgRevealed, setIsImgRevealed ] = useState(false);
    const [ revealDelayMs, setRevealDelayMs ] = useState(0);
    const imgContainerRef = useRef(null);
    const actualPrice = selectedUnit == 'ק״ג' ? priceKg : price;
    const actualSalePrice = selectedUnit == 'ק״ג' ? salePriceKg : salePrice;

    const fruitTheme = useMemo(
        () => getFruitTheme(name, numberId || id, product?.accentColor),
        [ name, numberId, id, product?.accentColor ]
    );
    const animVariant = useMemo(() => {
        const variants = ['anim-rise', 'anim-pop', 'anim-tilt', 'anim-zoom'];
        const seed = `${numberId || id || name || ''}`;
        let hash = 0;
        for (let i = 0; i < seed.length; i += 1) {
            hash = (hash * 31 + seed.charCodeAt(i)) % 997;
        }
        return variants[Math.abs(hash) % variants.length];
    }, [ numberId, id, name ]);

    useEffect(() => {
        const node = imgContainerRef.current;
        if (!node || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
            setIsImgRevealed(true);
            return;
        }

        if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
            setIsImgRevealed(true);
            return;
        }

        // Compute horizontal slot within the parent row/slider for a smooth 1-by-1 stagger
        const cardEl = node.closest('.native-strip-slide') || node.closest('.product-showcase');
        const siblings = cardEl?.parentElement ? Array.from(cardEl.parentElement.children) : [];
        const siblingIndex = cardEl ? Math.max(siblings.indexOf(cardEl), 0) : 0;
        setRevealDelayMs((siblingIndex % 4) * 95);

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsImgRevealed(true);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -20px 0px' }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        let found = false;

        cartItems.forEach((cartItem) => {
            if (cartItem.id == id) {
                setCartAmount(cartItem.amount);
                found = true;
            }
        });

        if (!found) setCartAmount(0);
    }, [ cartItems, id ]);

    useEffect(() => {
        setAmount(minQty);
    }, [ minQty ]);

    const image = `https://${process.env.NEXT_PUBLIC_PRODUCT_THUMBS_PUBLIC_BUCKET}/${numberId}.jpg` || '';

    const handleAddToCart = (e, justAnimation = false) => {
        if (e?.clientX) {
            let left = e.clientX - 80;
            let top = e.clientY - 170;
            if (type == 'search') {
                left = e.clientX + 100;
                top = e.clientY - 5;
            }
            const imageTag = `<img src="${image}" alt="">`;
            addToCartAnimation(imageTag, top, left);
        }

        setTimeout(() => {
            const cartIcon = document.getElementById("header-cart-icon");
            if (cartIcon) {
                cartIcon.setAttribute('class', 'grow');
                setTimeout(() => {
                    cartIcon.setAttribute('class', '');
                }, 500);
            }
        }, 1000);

        if (!justAnimation) {
            let found = false;
            cartItems.forEach((item) => {
                if (item.id == id || item.name == name) {
                    found = true;
                }
            });

            if (!found) {
                const finalPrice = actualSalePrice ? actualSalePrice : actualPrice;
                setCartItems((prev) => [
                    ...prev,
                    { id, name, amount, minAmount: minQty, originalPrice: actualPrice, price: finalPrice, image, unit: selectedUnit }
                ]);
            } else {
                const newCart = cartItems.map((item) => {
                    if (item.id == id || item.name == name) {
                        return { ...item, amount: item.amount + 1 };
                    }
                    return item;
                });
                setCartItems(newCart);
            }

            setDiscount(0);
            cartItems.forEach((item) => {
                axios.get(`${process.env.NEXT_PUBLIC_API_URL}/discounts/product_discount/${ item.id }/${ item.amount }`).then((res) => {
                    setDiscount((prevDis) => prevDis + parseInt(res.data));
                }).catch(() => {});
            });
        }
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('discount', discount);
        }
    }, [ discount ]);

    const relatedSource = useMemo(() => (Array.isArray(relatedProductsPool) ? relatedProductsPool : []), [ relatedProductsPool ]);
    const relatedSeed = useMemo(() => {
        if (!product) return [];
        return getRelatedProducts(relatedSource, product, 12);
    }, [ relatedSource, product ]);

    const openProductPopup = () => {
        if (!product) return;
        globalStore.popupProduct = {
            ...product,
            popupRelatedSource: relatedSeed,
        };
    };

    const isInCart = cartAmount > 0;
    const displayedQuantity = isInCart ? cartAmount : amount;

    const handleStepperPlus = (event) => {
        if (isInCart) {
            productHandlePlus(id, cartItems, setCartItems, cartAmount, setCartAmount);
            handleAddToCart(event, true);
            return;
        }

        if (instantCartControls) {
            handleAddToCart(event);
            setCartAmount((prev) => (prev > 0 ? prev : minQty));
            return;
        }

        setAmount((prev) => prev + 1);
    };

    const handleStepperMinus = () => {
        if (isInCart) {
            productHandleMinus(id, cartItems, setCartItems, cartAmount, setCartAmount);
            return;
        }

        setAmount((prev) => Math.max(minQty, prev - 1));
    };

    const isMinusDisabled = isInCart ? false : amount <= minQty;

    const cardThemeStyle = {
        '--fruit-accent': fruitTheme.accent,
        '--fruit-hover': fruitTheme.hover,
        '--fruit-text': fruitTheme.text,
        '--fruit-title': fruitTheme.title,
        '--fruit-soft': fruitTheme.soft,
        '--fruit-shadow': fruitTheme.shadow,
    };

    return (
        <div
            className={`product-showcase fruit-card ${isInCart ? 'is-in-cart' : ''}`}
            style={cardThemeStyle}
        >
            <ReactTooltip effect="solid" />
            { description && (
                <div className="product-description-badge" data-tip={description}>
                    <BsInfoCircleFill />
                </div>
            ) }
            <span className={`sale-badge ${actualSalePrice && actualSalePrice != 0 ? 'vis' : ''}`}>במבצע</span>

            <div
                ref={imgContainerRef}
                className={`product-showcase-image ${animVariant} ${isImgRevealed ? 'is-revealed' : ''}`}
                style={{ '--reveal-delay': `${revealDelayMs}ms` }}
                onClick={openProductPopup}
            >
                { badge && <span className="discount-badge">{ badge }</span> }
                <img
                    src={image}
                    alt={name || "פרי וירק ארצנו"}
                    height="200"
                    width="200"
                    loading="lazy"
                    style={{
                        width: 'auto',
                        height: 'auto',
                        cursor: 'pointer',
                    }}
                />
            </div>

            <div className="product-showcase-textuals">
                <div className="product-showcase-name" onClick={openProductPopup}>{ name }</div>
                <span className="fruit-card-divider" aria-hidden="true"></span>

                { description && (
                    <p className="fruit-card-desc">{ description }</p>
                ) }

                <div className="product-showcase-price">
                    <span className={`showcase-price ${!actualSalePrice ? 'db' : 'dn'}`}>
                        {`${!actualSalePrice ? `${actualPrice}₪` : ''}`}
                    </span>

                    <span className={`showcase-price ${actualSalePrice ? 'db' : 'dn'}`}>
                        <span className="new-price">{actualSalePrice}₪</span>
                        <span className="old-price">{actualPrice}₪</span>
                    </span>

                    <span className="fruit-card-unit-label">/ { unitTranslations[selectedUnit] || unit }</span>
                </div>

                <span className="discount-badge-mobile">{ badge }</span>
            </div>

            {/* Central Variations / Quantity Block */}
            <div className={`fruit-card-variations ${unit == 'both' ? 'has-unit-toggle' : ''}`}>
                <div className="fruit-variation-block">
                    <span className="fruit-variation-label">כמות</span>
                    <div className="fruit-qty-stepper">
                        <button
                            type="button"
                            className={`fruit-qty-btn minus ${isMinusDisabled ? 'disabled' : ''}`}
                            onClick={handleStepperMinus}
                            disabled={isMinusDisabled}
                            aria-label="הפחת כמות"
                        >
                            { isInCart && cartAmount == 1 ? <TbTrash /> : '−' }
                        </button>
                        <span className="fruit-qty-value">{ displayedQuantity }</span>
                        <button
                            type="button"
                            className="fruit-qty-btn plus"
                            onClick={handleStepperPlus}
                            aria-label="הוסף כמות"
                        >
                            +
                        </button>
                    </div>
                </div>

                { unit == 'both' && (
                    <div className="fruit-variation-block">
                        <span className="fruit-variation-label">יחידה</span>
                        <div className="fruit-unit-pills">
                            <button
                                type="button"
                                className={`fruit-unit-pill ${selectedUnit == 'יחידה' ? 'active' : ''}`}
                                onClick={() => setSelectedUnit('יחידה')}
                            >
                                יחידה
                            </button>
                            <button
                                type="button"
                                className={`fruit-unit-pill ${selectedUnit == 'ק״ג' ? 'active' : ''}`}
                                onClick={() => setSelectedUnit('ק״ג')}
                            >
                                ק״ג
                            </button>
                        </div>
                    </div>
                ) }
            </div>

            {/* Bottom Floating Fruit-Colored Pill CTA */}
            { type != 'search' && (
                <div className="fruit-card-cta-wrap">
                    <button
                        type="button"
                        className="fruit-card-cta"
                        onClick={(e) => handleAddToCart(e)}
                    >
                        { isInCart ? `בעגלה (${cartAmount}) • הוסף` : 'הוספה לעגלה' }
                    </button>
                </div>
            ) }
        </div>
    );
};

export default ProductShowcase;
