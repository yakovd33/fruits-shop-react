import React, { useState } from 'react'
import Link from 'next/link'
import { AiOutlineArrowLeft } from 'react-icons/ai'
import { getOptimizedMenuImage } from '../helpers/exoticCategories';

const MENU_BASE_WIDTH = 560;
const MENU_WIDE_WIDTH = 740;
const MENU_MIN_WIDTH = 300;
const MENU_GUTTER = 28;

const HeaderBottomLink = ({ linkId, categoryId, href, title, menuImage, subCategories, fallbackSubCategories = [], subItems }) => {
    const [ showSubcategories, setShowSubCategories ] = useState(false);
    const [ menuPosition, setMenuPosition ] = useState({ left: 16, width: MENU_BASE_WIDTH, arrowOffset: 40 });
    const dbSubCategories = categoryId == null ? [] : (subCategories || []).filter((sub) => (sub.category == categoryId));
    const automaticSubCategories = dbSubCategories.length > 0
        ? dbSubCategories
        : categoryId == null ? [] : (fallbackSubCategories || []).map((name) => ({ name, category: categoryId }));
    const links = Array.isArray(subItems) ? subItems : automaticSubCategories.map((sub) => ({
        title: sub.name,
        href: `${href}/?subcategory=${encodeURIComponent(sub.name)}`
    }));
    const hasMany = links.length > 6;
    const resolvedMenuImage = getOptimizedMenuImage(menuImage) || (categoryId != null && categoryId < 6 ? `/images/header-categories/${ categoryId }.jpeg` : null);
    const isTransparentCutout = Boolean(menuImage);

    const handleOver = () => {
        const linkElement = document.getElementById(`category-link-${linkId}`);
        if (!linkElement || typeof window === 'undefined') {
            setShowSubCategories(true);
            return;
        }

        const rect = linkElement.getBoundingClientRect();
        const viewportWidth = document.documentElement.clientWidth || window.innerWidth || MENU_BASE_WIDTH;
        const desiredWidth = hasMany ? MENU_WIDE_WIDTH : MENU_BASE_WIDTH;
        const menuWidth = Math.max(MENU_MIN_WIDTH, Math.min(desiredWidth, viewportWidth - MENU_GUTTER * 2));
        const rawLeft = rect.left + rect.width / 2 - menuWidth / 2;
        const maxLeft = Math.max(MENU_GUTTER, viewportWidth - menuWidth - MENU_GUTTER);
        const clampedLeft = Math.min(Math.max(rawLeft, MENU_GUTTER), maxLeft);
        const linkCenterWithinMenu = rect.left + rect.width / 2 - clampedLeft;
        const arrowOffset = Math.min(Math.max(linkCenterWithinMenu - 10, 24), menuWidth - 34);

        setMenuPosition({ left: clampedLeft, width: menuWidth, arrowOffset });
        setShowSubCategories(true);
    }

    const handleLeave = (e) => {
        const nextTarget = e.relatedTarget;
        const isMenuHover = nextTarget && typeof nextTarget.closest === 'function' && nextTarget.closest('.subcategories-menu');
        const isSameLink = nextTarget && nextTarget.id === `category-link-${linkId}`;

        if (!isMenuHover && !isSameLink) {
            setShowSubCategories(false);
        }
    }
    
  return (
    <>
        <Link href={ href } className="header-bottom-link" id={`category-link-${linkId}`} onMouseOver={handleOver} onMouseLeave={(e) => handleLeave(e)}>
            { title }
        </Link>

        { links.length > 0 &&
            <div
                className={`subcategories-menu ${showSubcategories ? 'show' : ''} ${resolvedMenuImage ? 'has-image' : ''} ${isTransparentCutout ? 'has-cutout-image' : ''}`.trim()}
                style={{
                    left: menuPosition.left,
                    width: menuPosition.width,
                    '--submenu-arrow-x': `${menuPosition.arrowOffset}px`
                }}
                onMouseLeave={() => setShowSubCategories(false)}
            >
                <div className="subcategories-menu-header">
                    <div>
                        <div className="subcategories-menu-title">{ title }</div>
                        <div className="subcategories-menu-tagline">קטגוריות משנה מומלצות</div>
                    </div>
                        <Link href={ href } className="subcategories-menu-category-link">
                            {categoryId == null ? 'למעבר לקישור' : 'לכל המוצרים'}
                        </Link>
                </div>

                <div className="subcategories-menu-body">
                    <div className={`subcategories-menu-links${links.length > 6 ? ' has-many' : ''}`}>
                        { links.map((sub, index) => (
                            <Link
                                key={`${sub.href}-${index}`}
                                href={sub.href}
                                className="submenu-link-item"
                            >
                                <span className="submenu-link-label">{ sub.title }</span>
                                <span className="submenu-link-arrow" aria-hidden="true">
                                    <AiOutlineArrowLeft />
                                </span>
                            </Link>
                        )) }
                    </div>

                    { resolvedMenuImage &&
                        <div className="subcategories-menu-image">
                            <img
                                src={resolvedMenuImage}
                                alt={ title }
                                loading="lazy"
                            />
                        </div>
                    }
                </div>
            </div>
        }
    </>
  )
}

export default HeaderBottomLink