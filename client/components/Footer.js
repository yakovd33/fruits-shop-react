import React from 'react';
import Link from 'next/link';
import { BsWhatsapp, BsFillTelephoneFill } from 'react-icons/bs';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer id="main-footer" className="boutique-footer">
            <div className="boutique-footer-inner">
                <div className="boutique-footer-brand">
                    <Link href="/" className="boutique-footer-logo">
                        <img src="/images/logo-exotic.webp" alt="פרי וירק ארצנו - פירות אקזוטיים" />
                    </Link>
                    <p>
                        מבחר בוטיק של פירות אקזוטיים וירקות מיוחדים שנבחרים ידנית מדי בוקר ומגיעים מצוננים עד הבית.
                    </p>
                </div>

                <div className="boutique-footer-col">
                    <h4>ניווט מהיר</h4>
                    <ul>
                        <li><Link href="/">דף הבית</Link></li>
                        <li><Link href="/category/2">פירות אקזוטיים</Link></li>
                        <li><Link href="/category/1">ירקות מיוחדים</Link></li>
                        <li><Link href="/category/25">המיוחדים</Link></li>
                        <li><Link href="/category/28">מארזי מתנה</Link></li>
                    </ul>
                </div>

                <div className="boutique-footer-col">
                    <h4>מידע ושירות</h4>
                    <ul>
                        <li><Link href="/about">אודותינו</Link></li>
                        <li><Link href="/legal">תקנון ותנאי שימוש</Link></li>
                        <li><Link href="/cart">סל הקניות</Link></li>
                    </ul>
                </div>

                <div className="boutique-footer-col">
                    <h4>דברו איתנו</h4>
                    <div className="boutique-footer-contacts">
                        <a href="tel:0528629030" className="boutique-footer-contact-pill">
                            <BsFillTelephoneFill />
                            <span>052-862-9030</span>
                        </a>
                        <a
                            href="https://api.whatsapp.com/send?phone=972528629030&amp;text=שלום פרי וירק ארצנו."
                            target="_blank"
                            rel="noreferrer"
                            className="boutique-footer-contact-pill is-whatsapp"
                        >
                            <BsWhatsapp />
                            <span>שלחו לנו וואטסאפ</span>
                        </a>
                    </div>
                </div>
            </div>

            <div className="boutique-footer-bottom">
                <p className="footer-copy">© { currentYear } פרי וירק ארצנו • כל הזכויות שמורות</p>
                <p className="footer-credit">
                    נבנה ב-❤️ ע"י <a href="https://eropa.co.il" target="_blank" rel="noreferrer">אירופה בניית אתרים</a>
                </p>
            </div>
        </footer>
    );
};

export default Footer;
