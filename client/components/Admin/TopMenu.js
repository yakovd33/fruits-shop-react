import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { EXOTIC_CATEGORIES, getOptimizedMenuImage } from '../../helpers/exoticCategories';
import useAdminCategories from '../../hooks/useAdminCategories';
import TopMenuSubItems from './TopMenuSubItems';

const prepareItem = (item) => ({
    ...item,
    type: item.type || (item.href === `/category/${item.id}` ? 'category' : 'custom'),
    categoryId: item.categoryId ?? (item.href === `/category/${item.id}` ? item.id : ''),
    fallbackSubCategories: [...(item.fallbackSubCategories || [])]
});

const TopMenu = () => {
    const { categories, loading: categoriesLoading, error: categoriesError, retry: retryCategories } = useAdminCategories();
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [menuLoadError, setMenuLoadError] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [subCategories, setSubCategories] = useState([]);
    const [subCategoriesLoading, setSubCategoriesLoading] = useState(true);
    const [subCategoriesError, setSubCategoriesError] = useState(false);
    const [subCategoriesAttempt, setSubCategoriesAttempt] = useState(0);

    useEffect(() => {
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/top-menu`)
            .then(({ data }) => {
                if (data !== null && !Array.isArray(data)) throw new Error('Invalid menu response');
                setItems((data === null ? EXOTIC_CATEGORIES : data).map(prepareItem));
            })
            .catch((loadError) => {
                console.error('Failed to load top menu', loadError);
                setMenuLoadError(true);
                setError('לא ניתן לטעון את התפריט מהשרת. יש לרענן את הדף ולנסות שוב.');
            })
            .finally(() => setIsLoading(false));
    }, []);

    useEffect(() => {
        let active = true;
        setSubCategoriesLoading(true);
        setSubCategoriesError(false);
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/subcategories`)
            .then(({ data }) => {
                if (!Array.isArray(data)) throw new Error('Invalid subcategories response');
                if (active) setSubCategories(data);
            })
            .catch((loadError) => {
                console.error('Failed to load subcategories', loadError);
                if (active) setSubCategoriesError(true);
            })
            .finally(() => {
                if (active) setSubCategoriesLoading(false);
            });
        return () => { active = false; };
    }, [subCategoriesAttempt]);

    const updateItem = (index, updates) => {
        setItems((current) => current.map((item, itemIndex) => (
            itemIndex === index ? { ...item, ...updates } : item
        )));
        setError('');
        setSuccess('');
    };

    const moveItem = (index, direction) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= items.length) return;

        setItems((current) => {
            const reordered = [...current];
            [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
            return reordered;
        });
        setSuccess('');
    };

    const addItem = () => {
        const nextId = items.reduce((largestId, item) => Math.max(largestId, Number(item.id) || 0), 0) + 1;
        setItems((current) => [...current, {
            id: nextId,
            type: 'category',
            categoryId: '',
            href: '',
            title: '',
            menuImage: '',
            fallbackSubCategories: []
        }]);
        setError('');
        setSuccess('');
    };

    const removeItem = (index) => {
        if (items[index]?.pendingImagePreview) URL.revokeObjectURL(items[index].pendingImagePreview);
        setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
        setError('');
        setSuccess('');
    };

    const chooseImage = (index, file) => {
        if (!file) return;
        const preview = URL.createObjectURL(file);
        const previousPreview = items[index].pendingImagePreview;
        if (previousPreview) URL.revokeObjectURL(previousPreview);
        updateItem(index, { pendingImage: file, pendingImagePreview: preview });
    };

    const saveMenu = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setIsSaving(true);

        try {
            const itemsWithUploadedImages = await Promise.all(items.map(async (item) => {
                let menuImage = item.menuImage || '';
                if (item.pendingImage) {
                    const formData = new FormData();
                    formData.append('file', item.pendingImage);
                    const { data } = await axios.post(
                        `${process.env.NEXT_PUBLIC_API_URL}/top-menu/image`,
                        formData
                    );
                    menuImage = data.url;
                }

                return {
                    id: Number(item.id),
                    type: item.type,
                    categoryId: item.type === 'category' ? Number(item.categoryId) : null,
                    href: item.href.trim(),
                    title: item.title,
                    menuImage,
                    fallbackSubCategories: item.fallbackSubCategories || [],
                    ...(Array.isArray(item.subItems) ? {
                        subItems: item.subItems.map((sub) => ({ title: sub.title.trim(), href: sub.href.trim() }))
                    } : {})
                };
            }));

            const { data } = await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/top-menu`, {
                items: itemsWithUploadedImages
            });
            items.forEach((item) => {
                if (item.pendingImagePreview) URL.revokeObjectURL(item.pendingImagePreview);
            });
            setItems(data.map(prepareItem));
            setSuccess('התפריט נשמר בהצלחה.');
        } catch (saveError) {
            setError(saveError.response?.data?.message || 'שמירת התפריט נכשלה. נסו שוב.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="top-menu-editor" aria-label="ניהול התפריט העליון">
            <div className="top-menu-editor-heading">
                <div>
                    <h2>ניהול התפריט העליון</h2>
                    <p>עריכת הקטגוריות, הקישורים והתמונות שמופיעים בתפריט החנות.</p>
                </div>
                <button type="button" className="top-menu-add" onClick={addItem} disabled={isLoading || isSaving || menuLoadError}>
                    הוספת פריט
                </button>
            </div>

            { error && <p className="top-menu-feedback error" role="alert">{error}</p> }
            { categoriesError && <p className="top-menu-feedback error" role="alert">לא ניתן לטעון קטגוריות. <button type="button" onClick={retryCategories}>נסה שוב</button></p> }
            { success && <p className="top-menu-feedback" role="status">{success}</p> }
            { isLoading && <p>טוען את התפריט...</p> }

            { !isLoading && !menuLoadError && <form onSubmit={saveMenu}>
                <div className="top-menu-items">
                    { items.map((item, index) => (
                        <article className="top-menu-item" key={`${item.id}-${index}`}>
                            <div className="top-menu-item-toolbar">
                                <strong>פריט {index + 1}</strong>
                                <div>
                                    <button type="button" onClick={() => moveItem(index, -1)} disabled={index === 0 || isSaving} aria-label="הזזה למעלה">↑</button>
                                    <button type="button" onClick={() => moveItem(index, 1)} disabled={index === items.length - 1 || isSaving} aria-label="הזזה למטה">↓</button>
                                    <button type="button" className="remove" onClick={() => removeItem(index)} disabled={isSaving}>הסרה</button>
                                </div>
                            </div>

                            <div className="top-menu-item-content">
                                <div className="top-menu-image">
                                    { (item.pendingImagePreview || item.menuImage) &&
                                        <img src={item.pendingImagePreview || getOptimizedMenuImage(item.menuImage)} alt={`תצוגה מקדימה: ${item.title || 'פריט תפריט'}`} />
                                    }
                                    <label>
                                        בחירת תמונה
                                        <input
                                            type="file"
                                            accept="image/*"
                                            disabled={isSaving}
                                            onChange={(event) => {
                                                chooseImage(index, event.target.files[0]);
                                                event.target.value = '';
                                            }}
                                        />
                                    </label>
                                    { (item.pendingImage || item.menuImage) &&
                                        <button
                                            type="button"
                                            className="top-menu-clear-image"
                                            disabled={isSaving}
                                            onClick={() => {
                                                if (item.pendingImagePreview) URL.revokeObjectURL(item.pendingImagePreview);
                                                updateItem(index, { menuImage: '', pendingImage: null, pendingImagePreview: '' });
                                            }}
                                        >
                                            הסרת תמונה
                                        </button>
                                    }
                                </div>

                                <div className="top-menu-fields">
                                    <label>
                                        שם הפריט
                                        <input
                                            type="text"
                                            value={item.title || ''}
                                            required
                                            disabled={isSaving}
                                            onChange={(event) => updateItem(index, { title: event.target.value })}
                                        />
                                    </label>
                                    <label>
                                        סוג יעד
                                        <select
                                            value={item.type}
                                            disabled={isSaving}
                                            onChange={(event) => updateItem(index, {
                                                type: event.target.value,
                                                categoryId: '',
                                                href: '',
                                                fallbackSubCategories: []
                                            })}
                                        >
                                            <option value="category">קטגוריה</option>
                                            <option value="custom">קישור מותאם</option>
                                        </select>
                                    </label>
                                    { item.type === 'category' ? (
                                        <label>
                                            קטגוריה
                                            <select
                                                value={item.categoryId ?? ''}
                                                required
                                                disabled={isSaving || categoriesLoading || categoriesError}
                                                onChange={(event) => {
                                                    const category = categories.find((entry) => String(entry.id) === event.target.value);
                                                    if (!category) {
                                                        updateItem(index, { categoryId: '', href: '', fallbackSubCategories: [] });
                                                        return;
                                                    }
                                                    updateItem(index, {
                                                        categoryId: category.id,
                                                        href: `/category/${category.id}`,
                                                        title: category.name,
                                                        fallbackSubCategories: []
                                                    });
                                                }}
                                            >
                                                <option value="">{categoriesLoading ? 'טוען קטגוריות...' : 'בחר קטגוריה'}</option>
                                                { item.categoryId !== '' && !categoriesLoading && !categoriesError &&
                                                    !categories.some((category) => String(category.id) === String(item.categoryId)) &&
                                                    <option value={item.categoryId}>קטגוריה לא קיימת ({item.categoryId})</option>
                                                }
                                                { categories.map((category) => (
                                                    <option key={category.id} value={category.id}>{category.name}</option>
                                                )) }
                                            </select>
                                        </label>
                                    ) : (
                                        <label>
                                            קישור מותאם
                                            <input
                                                type="text"
                                                value={item.href || ''}
                                                placeholder="/about או https://example.com"
                                                required
                                                disabled={isSaving}
                                                onChange={(event) => updateItem(index, { href: event.target.value })}
                                            />
                                        </label>
                                    ) }
                                </div>
                            </div>
                            <TopMenuSubItems
                                item={item}
                                categories={categories}
                                subCategories={subCategories}
                                loading={subCategoriesLoading}
                                error={subCategoriesError}
                                retry={() => setSubCategoriesAttempt((attempt) => attempt + 1)}
                                disabled={isSaving}
                                onChange={(updates) => updateItem(index, updates)}
                            />
                        </article>
                    )) }
                </div>

                <button type="submit" className="top-menu-save" disabled={isSaving || categoriesLoading || categoriesError}>
                    { isSaving ? 'שומר...' : 'שמירת התפריט' }
                </button>
            </form> }
        </section>
    );
};

export default TopMenu;
