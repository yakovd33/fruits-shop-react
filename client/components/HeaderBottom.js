import React from 'react';
import HeaderBottomLink from './HeaderBottomLink';
import { EXOTIC_CATEGORIES } from '../helpers/exoticCategories';

const HeaderBottom = ({ subCategories }) => {
	return (
		<div id="header-bottom">
			<div className="container" id="header-bottom-container">
				{ EXOTIC_CATEGORIES.map((link) => (
					<HeaderBottomLink
						key={ link.id }
						href={ link.href }
						categoryId={ link.id }
						title={ link.title }
						menuImage={ link.menuImage }
						subCategories={ subCategories }
						fallbackSubCategories={ link.fallbackSubCategories }
					/>
				)) }
			</div>
		</div>
	);
};

export default HeaderBottom;
