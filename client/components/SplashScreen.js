import React from 'react';

const SplashScreen = ({ isLeaving = false }) => {
	return (
		<div className={`splash-screen splash-modern${isLeaving ? ' is-leaving' : ''}`} aria-live="polite">
			<div className="splash-modern-inner">
				<div className="splash-modern-logo">
					<img src="/images/logo-exotic.webp" alt="פרי וירק ארצנו - פירות אקזוטיים" />
				</div>
				<div className="splash-modern-bar" aria-hidden="true">
					<span className="splash-modern-bar-fill"></span>
				</div>
				<p className="splash-modern-caption">מכינים את המבחר האקזוטי שלכם...</p>
			</div>
		</div>
	);
};

export default SplashScreen;
