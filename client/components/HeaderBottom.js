import React from 'react';
import HeaderBottomLink from './HeaderBottomLink';
import { EXOTIC_CATEGORIES } from '../helpers/exoticCategories';

const HeaderBottom = ({ subCategories, topMenu = EXOTIC_CATEGORIES }) => {
	return (
		<div id="header-bottom">
			<div className="container" id="header-bottom-container">
				{ topMenu.map((link) => (
					<HeaderBottomLink
						key={ link.id }
						href={ link.href }
						linkId={ link.id }
						categoryId={ link.type === 'custom' ? null : (link.categoryId ?? link.id) }
						title={ link.title }
						menuImage={ link.menuImage }
						subCategories={ subCategories }
						fallbackSubCategories={ link.fallbackSubCategories }
						subItems={ link.subItems }
					/>
				)) }
			</div>
		</div>
	);
};

export default HeaderBottom;
