import React from "react";
import { FaAngleLeft, FaAngleRight } from 'react-icons/fa';
import Link from "next/link";
import ProductShowcase from "./ProductShowcase";
import { useDragScroll } from "../hooks/useDragScroll";

const ProductStrip = ({ cartItems, setCartItems, title, eyebrow = '', variant = '', products, seeAllLink = false }) => {
	const { trackRef, isDragging, dragHandlers } = useDragScroll();

	const scrollTrack = (direction) => {
		const el = trackRef.current;
		if (!el) return;
		const step = Math.max(el.clientWidth * 0.85, 280);
		// In RTL, scrolling "next" (left arrow) moves negatively along scrollLeft
		el.scrollBy({
			left: direction === 'next' ? -step : step,
			behavior: 'smooth'
		});
	};

	if (!products || !products.length) {
		return null;
	}

	return (
		<div className={`products-strip ${variant ? `products-strip--${variant}` : ''}`.trim()}>
			{ (title || eyebrow || seeAllLink) && (
				<div className="products-strip-header">
					<div className="products-strip-heading">
						{ eyebrow && <span className="products-strip-eyebrow">{ eyebrow }</span> }
						{ title && <h2 className="products-strip-title">{ title }</h2> }
					</div>

					<div className="products-strip-header-actions">
						<div className="native-strip-arrows" aria-hidden="true">
							<button
								type="button"
								className="native-strip-arrow"
								onClick={() => scrollTrack('prev')}
								aria-label="הקודם"
							>
								<FaAngleRight />
							</button>
							<button
								type="button"
								className="native-strip-arrow"
								onClick={() => scrollTrack('next')}
								aria-label="הבא"
							>
								<FaAngleLeft />
							</button>
						</div>

						{ seeAllLink && (
							<Link href={seeAllLink} className="products-strip-see-all-link">
								<span>כל המוצרים</span>
								<FaAngleLeft />
							</Link>
						) }
					</div>
				</div>
			) }

			<div
				className={`native-strip-track ${isDragging ? 'is-dragging' : ''}`}
				ref={trackRef}
				{...dragHandlers}
			>
				{ products.map((product, i) => (
					<div key={ product._id || product.id || i } className="native-strip-slide">
						<ProductShowcase
							product={product}
							id={ product._id }
							cartItems={cartItems}
							minAmount={ product.minAmount }
							setCartItems={setCartItems}
							description={ product.description }
							name={product.name}
							price={product.price}
							salePrice={product.salePrice}
							priceKg={product.priceKg}
							salePriceKg={product.salePriceKg}
							unit={product.unitType}
							badge={ product.badge }
							numberId={ product.id }
							relatedProductsPool={ products }
						/>
					</div>
				)) }
			</div>
		</div>
	);
};

export default ProductStrip;
