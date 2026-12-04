import React, { useEffect, useRef, useState } from 'react';

const ScrollReveal = ({ children, className = '', delay = 0, id }) => {
	const ref = useRef(null);
	const [isVisible, setIsVisible] = useState(false);

	useEffect(() => {
		const node = ref.current;
		if (!node) return;

		if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
			setIsVisible(true);
			return;
		}

		const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
		if (prefersReduced) {
			setIsVisible(true);
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						setIsVisible(true);
						observer.unobserve(entry.target);
					}
				});
			},
			{ threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
		);

		observer.observe(node);

		return () => observer.disconnect();
	}, []);

	return (
		<div
			ref={ref}
			id={id}
			className={`scroll-reveal ${isVisible ? 'is-visible' : ''} ${className}`.trim()}
			style={delay ? { transitionDelay: `${delay}ms` } : undefined}
		>
			{children}
		</div>
	);
};

export default ScrollReveal;
