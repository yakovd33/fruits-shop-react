import React, { useState, useEffect, useRef } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import ProductListItem from './ProductListItem';
import axios from 'axios';

const PAGE_SIZE = 20;

const ProductsList = ({ deleted = false }) => {
    const [ products, setProducts ] = useState([]);
    const [ keywords, setKeywords ] = useState('');
    const [ curPage, setCurPage ] = useState(1);
    const [ total, setTotal ] = useState(0);
    const [ hasMore, setHasMore ] = useState(true);
    const [ selectAll, setSelectAll ] = useState(false);
    const [ selectedIds, setSelectedIds ] = useState([]);
    const [ excludedIds, setExcludedIds ] = useState([]);
    const [ busy, setBusy ] = useState(false);
    const [ error, setError ] = useState('');
    const [ refresh, setRefresh ] = useState(0);
    const selectAllRef = useRef(null);
    const selectedCount = selectAll ? Math.max(0, total - excludedIds.length) : selectedIds.length;

    useEffect(() => {
        let active = true;
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/products`, {
            params: { page: curPage, limit: PAGE_SIZE, search: keywords, deleted }
        }).then((res) => {
            if (!active) return;
            setProducts((previous) => curPage === 1 ? res.data.products : previous.concat(res.data.products));
            setTotal(res.data.length);
            setHasMore(curPage * PAGE_SIZE < res.data.length);
            setError('');
        }).catch(() => {
            if (active) {
                setError('לא ניתן לטעון מוצרים. נסו שוב.');
                setHasMore(false);
            }
        });
        return () => { active = false; };
    }, [ keywords, curPage, deleted, refresh ]);

    useEffect(() => {
        if (selectAllRef.current) {
            selectAllRef.current.indeterminate = selectedCount > 0 && selectedCount < total;
        }
    }, [ selectedCount, total ]);

    const resetSelection = () => {
        setSelectAll(false);
        setSelectedIds([]);
        setExcludedIds([]);
    };

    const reload = () => {
        setProducts([]);
        setCurPage(1);
        setHasMore(true);
        resetSelection();
        setRefresh((value) => value + 1);
    };

    const changeSearch = (value) => {
        setKeywords(value);
        setProducts([]);
        setCurPage(1);
        setTotal(0);
        setHasMore(true);
        resetSelection();
    };

    const toggleProduct = (id) => {
        if (selectAll) {
            setExcludedIds((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : previous.concat(id));
        } else {
            setSelectedIds((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : previous.concat(id));
        }
    };

    const deleteSelected = async () => {
        if (prompt('על מנת למחוק את המוצרים שנבחרו, הזן סיסמא') !== '123123') return;
        setBusy(true);
        setError('');
        try {
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/products/bulk-delete`, {
                all: selectAll,
                ids: selectedIds,
                search: keywords,
                excludedIds
            });
            reload();
        } catch (err) {
            setError('לא ניתן למחוק את המוצרים שנבחרו. נסו שוב.');
        } finally {
            setBusy(false);
        }
    };

    const changeProduct = async (id) => {
        if (!deleted && prompt('על מנת למחוק מוצר זה, הזן סיסמא') !== '123123') return;
        setBusy(true);
        setError('');
        try {
            if (deleted) {
                await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/products/restore/${id}`);
            } else {
                await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/products/${id}`);
            }
            reload();
        } catch (err) {
            setError(deleted ? 'לא ניתן לשחזר את המוצר. נסו שוב.' : 'לא ניתן למחוק את המוצר. נסו שוב.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div id="admin-products-list">
            <input type="text" value={ keywords } onChange={(e) => changeSearch(e.target.value)} placeholder="חיפוש מוצרים" id="product-search-admin"/>
            { !deleted && <div className="product-selection-actions">
                <label>
                    <input ref={ selectAllRef } type="checkbox" checked={ total > 0 && selectedCount === total } disabled={ busy || total === 0 }
                        onChange={(e) => {
                            setSelectAll(e.target.checked);
                            setSelectedIds([]);
                            setExcludedIds([]);
                        }}/>
                    בחירת כל תוצאות החיפוש ({total})
                </label>
                <span>נבחרו {selectedCount}</span>
                <button type="button" onClick={ deleteSelected } disabled={ busy || selectedCount === 0 }>מחיקת הנבחרים</button>
            </div> }
            { error && <p className="product-list-error" role="alert">{ error }</p> }
            <InfiniteScroll
                dataLength={ products.length }
                next={ () => { if (hasMore && !busy) setCurPage((page) => page + 1); } }
                hasMore={ hasMore }
                loader={ <div className="admin-load-more-indicator">טוען מוצרים נוספים...</div> }
                endMessage={ !error && <p className="admin-load-more-indicator">הגעתם לסוף הרשימה</p> }
            >
                { products.map((product) => (
                    <ProductListItem key={ product.id } id={ product.id } product={ product } deleted={ deleted }
                        selected={ selectAll ? !excludedIds.includes(product.id) : selectedIds.includes(product.id) }
                        onSelect={ toggleProduct } onChange={ changeProduct } busy={ busy }/>
                )) }
            </InfiniteScroll>
        </div>
    );
}

export default ProductsList;
