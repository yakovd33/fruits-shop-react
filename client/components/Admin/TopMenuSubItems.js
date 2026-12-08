import React from 'react';

const TopMenuSubItems = ({ item, categories, subCategories, loading, error, retry, disabled, onChange }) => {
    const isManual = Array.isArray(item.subItems);
    const availableSubCategories = item.type === 'category'
        ? subCategories.filter((sub) => String(sub.category) === String(item.categoryId))
        : subCategories;

    const setManual = () => {
        const names = item.type !== 'category' ? [] : availableSubCategories.length
            ? availableSubCategories.map((sub) => sub.name)
            : item.fallbackSubCategories;
        onChange({
            subItems: names.map((name) => ({
                title: name,
                href: `/category/${item.categoryId}/?subcategory=${encodeURIComponent(name)}`
            }))
        });
    };

    const updateSubItems = (subItems) => onChange({ subItems });
    const move = (index, direction) => {
        const target = index + direction;
        if (target < 0 || target >= item.subItems.length) return;
        const next = [...item.subItems];
        [next[index], next[target]] = [next[target], next[index]];
        updateSubItems(next);
    };

    return (
        <div className="top-menu-subitems">
            <h4>פריטים בתפריט הנפתח</h4>
            <label>
                אופן הצגת הפריטים
                <select
                    value={isManual ? 'manual' : 'automatic'}
                    disabled={disabled}
                    onChange={(event) => {
                        if (event.target.value === 'manual') setManual();
                        else onChange({ subItems: undefined });
                    }}
                >
                    <option value="automatic">אוטומטי לפי תת־קטגוריות</option>
                    <option value="manual" disabled={item.type === 'category' && (loading || error)}>בחירה ועריכה ידנית</option>
                </select>
            </label>
            { loading && <p>טוען תת־קטגוריות...</p> }
            { error && <p role="alert">לא ניתן לטעון תת־קטגוריות. <button type="button" onClick={retry}>נסה שוב</button></p> }
            { isManual && <>
                <p>אפשר לשנות את השם והקישור, לסדר מחדש או להסיר פריטים. רשימה ריקה מסתירה את התפריט הנפתח.</p>
                <div className="top-menu-subitem-add">
                    <label>
                        הוספת תת־קטגוריה
                        <select
                            value=""
                            disabled={disabled || loading || error}
                            onChange={(event) => {
                                const sub = subCategories.find((entry) => entry._id === event.target.value);
                                if (sub) updateSubItems([...item.subItems, {
                                    title: sub.name,
                                    href: `/category/${sub.category}/?subcategory=${encodeURIComponent(sub.name)}`
                                }]);
                            }}
                        >
                            <option value="">בחר תת־קטגוריה</option>
                            { availableSubCategories.map((sub) => (
                                <option key={sub._id} value={sub._id}>{sub.name}</option>
                            )) }
                        </select>
                    </label>
                    <label>
                        הוספת קטגוריה
                        <select
                            value=""
                            disabled={disabled}
                            onChange={(event) => {
                                const category = categories.find((entry) => String(entry.id) === event.target.value);
                                if (category) updateSubItems([...item.subItems, {
                                    title: category.name,
                                    href: `/category/${category.id}`
                                }]);
                            }}
                        >
                            <option value="">בחר קטגוריה</option>
                            { categories.map((category) => (
                                <option key={category.id} value={category.id}>{category.name}</option>
                            )) }
                        </select>
                    </label>
                    <button type="button" disabled={disabled} onClick={() => updateSubItems([...item.subItems, { title: '', href: '' }])}>
                        הוספת קישור מותאם
                    </button>
                </div>
                <div className="top-menu-subitem-list">
                    { item.subItems.map((sub, index) => (
                        <div className="top-menu-subitem" key={index}>
                            <label>
                                שם תת־פריט
                                <input
                                    value={sub.title}
                                    required
                                    maxLength={100}
                                    disabled={disabled}
                                    onChange={(event) => updateSubItems(item.subItems.map((entry, i) => i === index ? { ...entry, title: event.target.value } : entry))}
                                />
                            </label>
                            <label>
                                קישור תת־פריט
                                <input
                                    value={sub.href}
                                    required
                                    disabled={disabled}
                                    placeholder="/about או https://example.com"
                                    onChange={(event) => updateSubItems(item.subItems.map((entry, i) => i === index ? { ...entry, href: event.target.value } : entry))}
                                />
                            </label>
                            <div className="top-menu-subitem-actions">
                                <button type="button" disabled={disabled || index === 0} onClick={() => move(index, -1)} aria-label={`הזזת תת־פריט ${index + 1} למעלה`}>↑</button>
                                <button type="button" disabled={disabled || index === item.subItems.length - 1} onClick={() => move(index, 1)} aria-label={`הזזת תת־פריט ${index + 1} למטה`}>↓</button>
                                <button type="button" disabled={disabled} onClick={() => updateSubItems(item.subItems.filter((_, i) => i !== index))}>הסרה</button>
                            </div>
                        </div>
                    )) }
                </div>
            </> }
        </div>
    );
};

export default TopMenuSubItems;
