import React from 'react';
import { FRUIT_COLOR_PRESETS, getFruitTheme } from '../../helpers/fruitTheme';

const ProductColorPicker = ({ value = '', onChange, productName = '' }) => {
	const previewTheme = getFruitTheme(productName, '', value);
	const isCustomActive = Boolean(value);

	return (
		<div className="admin-color-picker">
			<div className="admin-color-picker-head">
				<label>צבע כרטיס המוצר (כפתור וכותרת)</label>
				<button
					type="button"
					className={`admin-color-auto-btn ${!isCustomActive ? 'is-active' : ''}`}
					onClick={() => onChange('')}
				>
					אוטומטי (לפי שם)
				</button>
			</div>

			<div className="admin-color-swatches">
				{ FRUIT_COLOR_PRESETS.map((preset) => {
					const isSelected = value?.toLowerCase() === preset.color.toLowerCase();
					return (
						<button
							key={preset.key}
							type="button"
							className={`admin-color-swatch ${isSelected ? 'is-selected' : ''}`}
							style={{ backgroundColor: preset.color }}
							title={preset.label}
							aria-label={preset.label}
							onClick={() => onChange(preset.color)}
						/>
					);
				}) }

				<label className="admin-color-custom-input" title="בחירת צבע מותאם אישית">
					<input
						type="color"
						value={value || previewTheme.accent}
						onChange={(e) => onChange(e.target.value)}
					/>
					<span>מותאם</span>
				</label>
			</div>

			<div className="admin-color-preview">
				<span className="admin-color-preview-title" style={{ color: previewTheme.title }}>
					{ productName || 'שם המוצר לדוגמה' }
				</span>
				<span
					className="admin-color-preview-btn"
					style={{ backgroundColor: previewTheme.accent, color: previewTheme.text }}
				>
					הוספה לעגלה
				</span>
			</div>
		</div>
	);
};

export default ProductColorPicker;
