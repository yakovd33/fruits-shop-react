import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { AiOutlineHome, AiOutlineShoppingCart } from 'react-icons/ai';
import { TbFlame } from 'react-icons/tb';
import { BsGrid, BsWhatsapp } from 'react-icons/bs';

const MobileBottomNav = ({
	cartItems = [],
	cartTog = false,
	setCartTog,
	mobileNavTog = false,
	setMobileNavTog
}) => {
	const router = useRouter();
	const isHome = router.pathname === '/';
	const isSales = router.asPath?.startsWith('/category/7');
	const cartCount = cartItems.length;

	const handleToggleCategories = () => {
		if (typeof setCartTog === 'function') setCartTog(false);
		if (typeof setMobileNavTog === 'function') setMobileNavTog(!mobileNavTog);
	};

	const handleToggleCart = () => {
		if (typeof setMobileNavTog === 'function') setMobileNavTog(false);
		if (typeof setCartTog === 'function') setCartTog(!cartTog);
	};

	return (
		<nav className="mobile-bottom-nav" aria-label="ניווט תחתון">
			<Link
				href="/"
				className={`mobile-bottom-nav-item ${isHome && !mobileNavTog && !cartTog ? 'is-active' : ''}`}
				onClick={() => {
					setMobileNavTog?.(false);
					setCartTog?.(false);
				}}
			>
				<span className="mobile-bottom-nav-icon"><AiOutlineHome /></span>
				<span className="mobile-bottom-nav-label">בית</span>
			</Link>

			<Link
				href="/category/7"
				className={`mobile-bottom-nav-item is-sales ${isSales ? 'is-active' : ''}`}
				onClick={() => {
					setMobileNavTog?.(false);
					setCartTog?.(false);
				}}
			>
				<span className="mobile-bottom-nav-icon"><TbFlame /></span>
				<span className="mobile-bottom-nav-label">מבצעים</span>
			</Link>

			<button
				type="button"
				className={`mobile-bottom-nav-item mobile-bottom-nav-center ${mobileNavTog ? 'is-active' : ''}`}
				onClick={handleToggleCategories}
				aria-label="קטגוריות"
			>
				<span className="mobile-bottom-nav-center-circle">
					<BsGrid />
				</span>
				<span className="mobile-bottom-nav-label">קטגוריות</span>
			</button>

			<a
				href="https://api.whatsapp.com/send?phone=972528629030&amp;text=שלום פרי וירק ארצנו."
				target="_blank"
				rel="noreferrer"
				className="mobile-bottom-nav-item is-whatsapp"
			>
				<span className="mobile-bottom-nav-icon"><BsWhatsapp /></span>
				<span className="mobile-bottom-nav-label">וואטסאפ</span>
			</a>

			<button
				type="button"
				className={`mobile-bottom-nav-item is-cart ${cartTog ? 'is-active' : ''}`}
				onClick={handleToggleCart}
				aria-label="לעגלה"
			>
				<span className="mobile-bottom-nav-icon">
					<AiOutlineShoppingCart />
					{ cartCount > 0 && <span className="mobile-bottom-nav-badge">{ cartCount }</span> }
				</span>
				<span className="mobile-bottom-nav-label">לעגלה</span>
			</button>
		</nav>
	);
};

export default MobileBottomNav;
