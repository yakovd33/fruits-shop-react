import React from 'react';
import { FiX } from 'react-icons/fi';
import QuickSearchItem from './QuickSearchItem';

const HeaderSearchResults = ({
	products = [],
	keywords = '',
	onClose,
	cartItems,
	setCartItems,
	rootId = 'header-search-results',
	wrapId = 'header-search-results-wrap'
}) => {
	const hasQuery = Boolean(keywords && keywords.trim().length > 0);

	return (
		<div id={rootId} className="search-dropdown-card">
			<div className="search-dropdown-header">
				<span className="search-dropdown-status">
					{ !hasQuery
						? 'חיפוש מהיר בקולקציה'
						: products.length > 0
							? `נמצאו ${products.length} מוצרים`
							: 'אין תוצאות' }
				</span>
				{ typeof onClose === 'function' && (
					<button
						type="button"
						className="search-dropdown-close"
						onClick={onClose}
						aria-label="סגירת תוצאות חיפוש"
					>
						<FiX />
					</button>
				) }
			</div>

			<div id={wrapId}>
				{ !hasQuery ? (
					<div className="search-results-empty">
						<strong>מה בא לכם להזמין?</strong>
						<span>הקלידו שם של פרי אקזוטי, ירק מיוחד או מארז...</span>
					</div>
				) : products.length > 0 ? (
					products.map((product) => (
						<QuickSearchItem
							key={product._id}
							product={product}
							cartItems={cartItems}
							setCartItems={setCartItems}
							onSelectProduct={onClose}
						/>
					))
				) : (
					<div className="search-results-empty">
						<strong>לא נמצאו מוצרים עבור &quot;{keywords}&quot;</strong>
						<span>נסו לחפש מילה קצרה יותר או לעבור לקטגוריות.</span>
					</div>
				) }
			</div>
		</div>
	);
};

export default HeaderSearchResults;
