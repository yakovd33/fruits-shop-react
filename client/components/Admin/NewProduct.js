import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductColorPicker from './ProductColorPicker';
import useAdminCategories from '../../hooks/useAdminCategories';

const NewProduct = ({ tab }) => {
    const { categories, loading: categoriesLoading, error: categoriesError, retry: retryCategories } = useAdminCategories();

    const [ feedback, setFeedback ] = useState('');
    const [ submitting, setSubmitting ] = useState(false);
    const [ name, setName ] = useState('');
    const [ min, setMin ] = useState('');
    const [ stock, setStock ] = useState(true);
    const [ cat, setCat ] = useState('');
    const [ unit, setUnit ] = useState('ק"ג');
    const [ price, setPrice ] = useState('');
    const [priceKg, setPriceKg] = useState('');
    const [ salePrice, setSalePrice ] = useState('');
    const [salePriceKg, setSalePriceKg] = useState('');
    const [ description, setDescription ] = useState('');
    const [ image, setImage ] = useState(null);
    const [ isRecommended, setIsRecommended ] = useState(false);
    const [ isHomepage, setIsHomepage ] = useState(false);
    const [ subCategories, setSubCategories ] = useState([]);
    const [ subCategory, setSubCategory ] = useState('');
    const [ accentColor, setAccentColor ] = useState('');

    useEffect(() => {
        // Get subcategories
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/subcategories`).then((res) => {
            setSubCategories(res.data)
        }).catch((e) => {
            console.log(e);
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;
        if (categoriesLoading || categoriesError || !categories.some((category) => String(category.id) === String(cat))) {
            setFeedback('יש לבחור קטגוריה קיימת לפני הוספת המוצר.');
            return;
        }

        if (!image) {
            setFeedback('יש לבחור תמונה למוצר.');
            return;
        }
        if (image.size > 8 * 1024 * 1024) {
            setFeedback('יש לבחור תמונה בגודל של עד 8 מגה־בייט.');
            return;
        }

        const fd = new FormData();

        fd.append('name', name);
        fd.append('minAmount', min);
        fd.append('availability', stock);
        fd.append('category', cat);
        fd.append('unitType', unit);
        fd.append('price', price);
        fd.append('priceKg', priceKg);
        fd.append('salePrice', salePrice);
        fd.append('salePriceKg', salePriceKg);
        fd.append('description', description);
        fd.append('isRecommended', isRecommended);
        fd.append('isHomepage', isHomepage);
        fd.append('subCategory', subCategory);
        fd.append('accentColor', accentColor);
        fd.append('file', image);

        setSubmitting(true);
        setFeedback('');
        try {
            const { data } = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/products/`, fd);
            setFeedback(data.msg || 'לא התקבל אישור לשמירת המוצר.');
        } catch (err) {
            setFeedback(err.response?.data?.msg || 'לא התקבל אישור לשמירת המוצר. יש לבדוק את החיבור ולנסות שוב.');
        } finally {
            setSubmitting(false);
        }
    }

    const handleCuteSelect = (e) => {
        e.preventDefault();

        document.getElementById("file-select-product").click();
    }

    return ( 
        <form id="new-product-form" onSubmit={ handleSubmit }>
            <div className="input-group">
                <input type="text" placeholder="שם המוצר" value={ name } onChange={ (e) => setName(e.target.value) } className="input-box" />
            </div>
            
            <div className="input-group">
                <input type="number" step="any" placeholder="כמות מינימום" value={ min } onChange={ (e) => setMin(e.target.value) } className="input-box" />
            </div>

            <div className="input-group">
                <label htmlFor="">במלאי</label>
                <select value={ stock } onChange={ (e) => setStock(e.target.value === 'true') }>
                    <option value="true">כן</option>
                    <option value="false">לא</option>
                </select>
            </div>

            <div className="input-group">
                <label htmlFor="">קטגוריה</label>
                <select value={ cat } required disabled={ categoriesLoading || categoriesError } onChange={ (e) => {
                    setCat(e.target.value);
                    setSubCategory('');
                } }>
                    <option value="">{ categoriesLoading ? 'טוען קטגוריות...' : 'בחר קטגוריה' }</option>
                    { categories.map((category) => (
                        <option key={ category.id } value={ category.id }>{ category.name }</option>
                    )) }
                </select>
                { categoriesError && <p role="alert">לא ניתן לטעון קטגוריות. <button type="button" onClick={ retryCategories }>נסה שוב</button></p> }
                { !categoriesLoading && !categoriesError && categories.length === 0 && <p>לא קיימות קטגוריות. יש להוסיף קטגוריה בלשונית הקטגוריות.</p> }
            </div>

            <div className="input-group">
                <label htmlFor="">תת קטגוריה</label>
                <select value={ subCategory } onChange={ (e) => setSubCategory(e.target.value) }>
                    <option value="">בחר תת קטגוריה</option>
                    { subCategories.map((sub) => (
                        sub.category == cat ?
                            <option key={ sub._id || sub.name } value={ sub.name }>{ sub.name }</option>
                        : null
                    )) }
                </select>
            </div>

            <div className="input-group">
                <label htmlFor="">סוג יחידה</label>
                <select value={ unit } onChange={ (e) => setUnit(e.target.value) }>
                    <option value={`ק"ג`}>ק"ג</option>
                    <option value={`יחידה`}>יחידה</option>
                    <option value={`both`}>ק״ג ויחידה</option>
                    <option value={`חבילה`}>חבילה</option>
                </select>
            </div>

            <>
                <div className="input-group">
                    <input type="number" step="any" placeholder="מחיר ליחידה" value={ price } onChange={ (e) => setPrice(e.target.value) } className="input-box" />
                </div>

                <div className="input-group">
                    <input type="number" step="any" placeholder="מחיר מבצע" value={ salePrice } onChange={ (e) => setSalePrice(e.target.value) } className="input-box" />
                </div>
            </>

            <>
                <div className="input-group">
                    <input type="number" step="any" placeholder="מחיר לקילו" value={ priceKg } onChange={ (e) => setPriceKg(e.target.value) } className="input-box" />
                </div>

                <div className="input-group">
                    <input type="number" step="any" placeholder="מחיר מבצע לקילו" value={ salePriceKg } onChange={ (e) => setSalePriceKg(e.target.value) } className="input-box" />
                </div>
            </>

            <div className="input-group">
                <input type="text" placeholder="תיאור" value={ description } onChange={ (e) => setDescription(e.target.value) } className="input-box" />
            </div>

            <div className="input-group">
                <ProductColorPicker
                    value={ accentColor }
                    onChange={ setAccentColor }
                    productName={ name }
                />
            </div>

            <div className="input-group">
                <div className="cute-file-select">
                    <input type="file" id="file-select-product" onChange={ (e) => setImage(e.target.files[0]) }/>
                    <button className="cute-btn" onClick={ (e) => handleCuteSelect(e) }>{ image?.name || 'בחר תמונה (חובה)' }</button>
                </div>
            </div>


            <div className="input-group">
                <div className="checkbox-wrap">
                    <input type="checkbox" checked={isRecommended} onChange={(e) => setIsRecommended(e.target.checked)}/> מומלצי השבוע
                </div>
            </div>

            <div className="input-group">
                <div className="checkbox-wrap">
                    <input type="checkbox" checked={isHomepage} onChange={(e) => setIsHomepage(e.target.checked)}/> דף הבית
                </div>
            </div>

            { feedback && <p role="status" id="new-product-feedback">{ feedback }</p> }

            <input type="submit" disabled={ submitting || categoriesLoading || categoriesError || categories.length === 0 } value={ submitting ? 'שומר מוצר…' : 'הוספה' } />
        </form>
     );
}
 
export default NewProduct;