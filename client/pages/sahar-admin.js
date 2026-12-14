import React, { useState } from 'react';
import Head from 'next/head';
import ProductsList from '../components/Admin/ProductsList';
import NewProduct from '../components/Admin/NewProduct';
import OrdersList from '../components/Admin/OrdersList';
import Discounts from '../components/Admin/Discounts';
import Gifts from '../components/Admin/Gifts';
import Cities from '../components/Admin/Cities';
import HomeSliders from '../components/Admin/HomeSliders';
import MainSlider from '../components/Admin/MainSlider';
import CategoriesList from '../components/Admin/CategoriesList';
import Coupons from '../components/Admin/Coupons';
import TopMenu from '../components/Admin/TopMenu';

const Admin = () => {
    const [ tab, setTab ] = useState('products');
    const tabs = [
        { id: 'products', label: 'מוצרים' },
        { id: 'deleted-products', label: 'מוצרים שנמחקו' },
        { id: 'categories', label: 'קטגוריות' },
        { id: 'orders', label: 'הזמנות' },
        { id: 'new-product', label: 'מוצר חדש' },
        { id: 'discounts', label: 'מבצעים' },
        { id: 'coupons', label: 'קופונים' },
        { id: 'gifts', label: 'מתנות' },
        { id: 'cities', label: 'ערים' },
        { id: 'home-sliders', label: 'סליידרי מוצרים' },
        { id: 'slider', label: 'סליידר ראשי' },
        { id: 'top-menu', label: 'תפריט עליון' }
    ];

    return ( <>
        <Head>
            <link rel="stylesheet" href="/admin/admin.css" />
        </Head>

        <div className="container admin-container">
            <section className="admin-page" dir="rtl">
                <header className="admin-header">
                    <div>
                        <span className="admin-eyebrow">ניהול החנות</span>
                        <h1>מרכז הניהול</h1>
                        <p>ניהול המוצרים, ההזמנות וההגדרות במקום אחד</p>
                    </div>
                    <span className="admin-header-mark" aria-hidden="true">ניהול</span>
                </header>

                <nav className="tab-triggers" aria-label="ניווט במרכז הניהול" role="tablist">
                    { tabs.map(({ id, label }) => (
                        <button
                            key={ id }
                            type="button"
                            id={ `admin-tab-${id}` }
                            className={ `tab-trigger ${tab === id ? 'active' : ''}` }
                            role="tab"
                            aria-selected={ tab === id }
                            aria-controls="admin-tab-panel"
                            onClick={ () => setTab(id) }
                        >
                            { label }
                        </button>
                    )) }
                </nav>

                <div id="tabs">
                    <div id="admin-tab-panel" className="tab active" role="tabpanel" aria-labelledby={ `admin-tab-${tab}` }>
                        { tab === 'products' && <ProductsList key="products" /> }
                        { tab === 'deleted-products' && <ProductsList key="deleted-products" deleted /> }
                        { tab === 'categories' && <CategoriesList tab={ tab }/> }
                        { tab === 'orders' && <OrdersList tab={ tab }/> }
                        { tab === 'new-product' && <NewProduct tab={ tab }/> }
                        { tab === 'discounts' && <Discounts tab={ tab }/> }
                        { tab === 'coupons' && <Coupons tab={ tab }/> }
                        { tab === 'gifts' && <Gifts tab={ tab }/> }
                        { tab === 'cities' && <Cities tab={ tab }/> }
                        { tab === 'home-sliders' && <HomeSliders /> }
                        { tab === 'slider' && <MainSlider tab={ tab }/> }
                        { tab === 'top-menu' && <TopMenu /> }
                    </div>
                </div>
            </section>
        </div>
    </> );
}
 
export default Admin;