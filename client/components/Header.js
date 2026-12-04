import React, { useState, useEffect } from 'react';
import { AiOutlineShoppingCart } from 'react-icons/ai';
import { BsWhatsapp, BsFillTelephoneFill } from 'react-icons/bs';
import Link from 'next/link';
import HeaderBottom from './HeaderBottom';
import HeaderSearch from './HeaderSearch';
import { FaAngleDown } from 'react-icons/fa'
import { useRouter } from 'next/router'
import MobileNav from './MobileNav';
import MobileBottomNav from './MobileBottomNav';
import axios from 'axios';

const Header = ({ cartTog, setCartTog, cartItems, setCartItems }) => {
    const [ mobileNavTog, setMobileNavTog ] = useState(false);
    const [ catsTog, setCatsTog ] = useState(false);
    const router = useRouter()

    const goToLink = (link) => {
        router.push(link);
        setMobileNavTog(false);
        setCatsTog(false)
    }

    const [ subCategories, setSubCategories ] = useState([]);

    useEffect(() => {
        // Get subcategories
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/subcategories`).then((res) => {
            setSubCategories(res.data)
        }).catch((e) => {
            console.log(e);
        });
    }, []);

    return (
        <>
            <div id="header">
                <div className="header-mobile-bar">
                    <div id="mobile-menu-tog" onClick={ () => setMobileNavTog(!mobileNavTog) }>
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>

                    <Link href="/" onClick={ () => setMobileNavTog(false) } className="header-mobile-logo">
                        <img src="/images/logo-exotic.png" alt="פרי וירק ארצנו - פירות אקזוטיים" />
                    </Link>

                    <button
                        type="button"
                        className="header-mobile-cart"
                        onClick={ () => setCartTog(!cartTog) }
                        aria-label="סל הקניות"
                    >
                        <AiOutlineShoppingCart />
                        <span className="number">{ cartItems.length }</span>
                    </button>
                </div>

                <div className="header-mobile-search-shell">
                    <HeaderSearch cartItems={cartItems} setCartItems={setCartItems} variant="mobile" />
                </div>

                <div className="container header-inner">
                    <div className="header-right-group">
                        <div className="header-brand-block">
                            <Link href="/">
                                <div className="header-brand">
                                    <div id="header-logo">
                                        <img src="/images/logo-exotic.png" alt="פרי וירק ארצנו - פירות אקזוטיים" />
                                    </div>
                                </div>
                            </Link>
                        </div>

                        <span className="header-nav-divider" aria-hidden="true"></span>

                        <nav id="header-links" className="header-nav-block">
                            <Link href="/" onClick={() => { setMobileNavTog(false); setCatsTog(false); }} className={`header-link ${router.pathname === '/' ? 'active' : ''}`}>דף הבית</Link>

                            <div className={`header-link dropdown-link ${router.pathname.startsWith('/category') ? 'active' : ''}`} onClick={ () => setCatsTog(!catsTog) }>
                                <span>הקולקציה <FaAngleDown className={catsTog ? 'is-open' : ''} /></span>
                                { catsTog && <div className="dropdown">
                                    <div onClick={() => goToLink("/category/25")}>המיוחדים</div>
                                    <div onClick={() => goToLink("/category/2")}>פירות אקזוטיים</div>
                                    <div onClick={() => goToLink("/category/1")}>ירקות מיוחדים</div>
                                    <div onClick={() => goToLink("/category/28")}>מארזים</div>
                                    <div onClick={() => goToLink("/category/4")}>עלים ופטריות</div>
                                    <div onClick={() => goToLink("/category/7")}>מבצעים</div>
                                </div> }
                            </div>

                            <Link href="/about" onClick={() => { setMobileNavTog(false); setCatsTog(false); }} className={`header-link ${router.pathname === '/about' ? 'active' : ''}`}>אודות</Link>
                            <Link href="/legal" onClick={() => { setMobileNavTog(false); setCatsTog(false); }} className={`header-link ${router.pathname === '/legal' ? 'active' : ''}`}>תקנון</Link>
                        </nav>
                    </div>

                    <div className="header-actions-block">
                        <div className="header-search-shell">
                            <HeaderSearch cartItems={cartItems} setCartItems={setCartItems} />
                        </div>

                        <a href="tel:0528629030" className="header-contact-chip">
                            <div className="icon"><BsFillTelephoneFill /></div>
                            <div className="copy">
                                <small>שירות לקוחות</small>
                                <strong>052-862-9030</strong>
                            </div>
                        </a>

                        <div id="header-cart-icon" onClick={ () => setCartTog(!cartTog) }>
                            <div className="icon">
                                <AiOutlineShoppingCart />
                                <div className="number">{ cartItems.length }</div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <MobileNav mobileNavTog={mobileNavTog} setMobileNavTog={setMobileNavTog} subCategories={subCategories}/>

            <MobileBottomNav
                cartItems={cartItems}
                cartTog={cartTog}
                setCartTog={setCartTog}
                mobileNavTog={mobileNavTog}
                setMobileNavTog={setMobileNavTog}
            />

            <HeaderBottom subCategories={subCategories}/>

            <div className="floating-contact-dock" aria-label="יצירת קשר מהירה">
                <a
                    href="https://api.whatsapp.com/send?phone=972528629030&amp;text=שלום פרי וירק ארצנו."
                    className="floating-contact-btn floating-contact-btn--whatsapp"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="שליחת הודעה בוואטסאפ"
                    data-label="וואטסאפ"
                >
                    <BsWhatsapp />
                </a>

                <a
                    href="tel:0528629030"
                    className="floating-contact-btn floating-contact-btn--phone"
                    aria-label="חיוג מהיר"
                    data-label="חיוג מהיר"
                >
                    <BsFillTelephoneFill />
                </a>
            </div>
        </>
    );
}
 
export default Header;