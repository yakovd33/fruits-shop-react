import React, { useState } from 'react';
import { FaPencilAlt, FaTrashAlt, FaUndo } from 'react-icons/fa';
import EditProduct from './EditProduct';

const ProductListItem = ({ id, product, deleted, selected, onSelect, onChange, busy }) => {
    const [ showEdit, setShowEdit ] = useState(false);

    return (
        <div className={ `product-list-item${deleted ? ' product-list-item--deleted' : ''}` }>
            { showEdit && <EditProduct id={ id } product={ product } setShowEdit={ setShowEdit }/> }
            { !deleted && <input type="checkbox" checked={ selected } disabled={ busy }
                onChange={ () => onSelect(id) } aria-label={ `בחירת ${product.name}` }/> }
            <div className="img">
                <img src={ `https://${process.env.NEXT_PUBLIC_PRODUCT_THUMBS_PUBLIC_BUCKET}/${id}.jpg` } alt="" />
            </div>
            <div className="name">{ product.name }</div>
            <div className="price">{ product.price }₪</div>
            <div className="actions">
                { !deleted && <button type="button" className="list-action edit" onClick={ () => setShowEdit(true) } aria-label={ `עריכת ${product.name}` }><FaPencilAlt/></button> }
                <button type="button" className={ `list-action ${deleted ? 'restore' : 'delete'}` } disabled={ busy }
                    onClick={ () => onChange(id) } aria-label={ `${deleted ? 'שחזור' : 'מחיקת'} ${product.name}` }
                    title={ deleted ? 'שחזור מוצר' : 'מחיקת מוצר' }>
                    { deleted ? <FaUndo/> : <FaTrashAlt/> }
                </button>
            </div>
        </div>
    );
}

export default ProductListItem;
