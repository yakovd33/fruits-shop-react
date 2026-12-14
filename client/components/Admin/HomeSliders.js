import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { defaultSliderSources, getSliderOptions } from '../../helpers/homeSliders';

const api = process.env.NEXT_PUBLIC_API_URL;

export default function HomeSliders() {
    const [sources, setSources] = useState(null);
    const [options, setOptions] = useState(new Map());
    const [attempt, setAttempt] = useState(0);
    const [message, setMessage] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let active = true;
        setMessage('');
        Promise.all([axios.get(api + '/categories'), axios.get(api + '/home-sliders')])
            .then(([categories, settings]) => {
                if (!active) return;
                const sliderOptions = getSliderOptions(categories.data);
                setOptions(sliderOptions);
                setSources(settings.data ?? defaultSliderSources.filter(source => sliderOptions.has(source)));
            })
            .catch(() => { if (active) setMessage('טעינת הסליידרים נכשלה'); });
        return () => { active = false; };
    }, [attempt]);

    function edit(next) {
        setSources(next);
        setMessage('');
    }

    async function save() {
        setSaving(true);
        setMessage('');
        try {
            await axios.put(api + '/home-sliders', { sources });
            setMessage('הסליידרים נשמרו');
        } catch (error) {
            setMessage(error.response?.data?.message || 'שמירת הסליידרים נכשלה');
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="home-sliders-editor">
            <h2>סליידרי מוצרים בעמוד הבית</h2>
            {sources === null ? (
                <div role="status">{message || 'טוען סליידרים…'} {message &&
                    <button onClick={() => setAttempt(attempt + 1)}>ניסיון נוסף</button>}</div>
            ) : (
                <fieldset disabled={saving}>
                    {sources.map((source, index) => (
                        <div key={index} className="home-slider-controls">
                            <label>סליידר {index + 1}{' '}
                                <select value={source} onChange={e => edit(sources.map((s, i) => i === index ? e.target.value : s))}>
                                    {!options.has(source) && <option value={source}>קטגוריה שנמחקה</option>}
                                    {Array.from(options, ([value, option]) => <option key={value} value={value}>{option.title}</option>)}
                                </select>
                            </label>
                            <button type="button" aria-label={`הסרת סליידר ${index + 1}`} onClick={() => edit(sources.filter((_, i) => i !== index))}>הסרה</button>
                        </div>
                    ))}
                    <div className="home-slider-controls">
                        <button type="button" onClick={() => edit([...sources, defaultSliderSources[0]])}>הוספת סליידר</button>
                        <button type="button" onClick={save}>{saving ? 'שומר…' : 'שמירת סליידרים'}</button>
                    </div>
                    <div role="status">{message}</div>
                </fieldset>
            )}
        </section>
    );
}
