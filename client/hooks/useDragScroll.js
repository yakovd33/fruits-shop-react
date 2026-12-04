import { useRef, useCallback, useState } from 'react';

export const useDragScroll = () => {
	const trackRef = useRef(null);
	const dragState = useRef({
		isDown: false,
		startX: 0,
		startScrollLeft: 0,
		hasDragged: false,
	});
	const [ isDragging, setIsDragging ] = useState(false);

	const onMouseDown = useCallback((event) => {
		// Only left mouse button, and ignore interactive controls
		if (event.button !== 0) return;
		const interactive = event.target?.closest?.('button, a, input, textarea, select');
		if (interactive) return;

		const el = trackRef.current;
		if (!el) return;

		dragState.current = {
			isDown: true,
			startX: event.pageX,
			startScrollLeft: el.scrollLeft,
			hasDragged: false,
		};
		setIsDragging(true);

		const handleMouseMove = (moveEvent) => {
			if (!dragState.current.isDown) return;
			const deltaX = moveEvent.pageX - dragState.current.startX;
			if (Math.abs(deltaX) > 5) {
				dragState.current.hasDragged = true;
			}
			el.scrollLeft = dragState.current.startScrollLeft - deltaX;
		};

		const handleMouseUp = () => {
			dragState.current.isDown = false;
			setIsDragging(false);
			window.removeEventListener('mousemove', handleMouseMove);
			window.removeEventListener('mouseup', handleMouseUp);
		};

		window.addEventListener('mousemove', handleMouseMove);
		window.addEventListener('mouseup', handleMouseUp);
	}, []);

	const onClickCapture = useCallback((event) => {
		if (dragState.current.hasDragged) {
			event.preventDefault();
			event.stopPropagation();
			dragState.current.hasDragged = false;
		}
	}, []);

	return {
		trackRef,
		isDragging,
		dragHandlers: {
			onMouseDown,
			onClickCapture,
		},
	};
};
