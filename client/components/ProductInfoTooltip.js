import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BsInfoCircleFill } from 'react-icons/bs';

const ProductInfoTooltip = ({ name, description }) => {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState(null);
    const buttonRef = useRef(null);
    const tooltipRef = useRef(null);
    const tooltipId = useId();

    useEffect(() => {
        if (!open || !buttonRef.current || !tooltipRef.current) return;

        const anchor = buttonRef.current.getBoundingClientRect();
        const tooltip = tooltipRef.current.getBoundingClientRect();
        const margin = 12;
        const gap = 10;
        const left = Math.max(margin, Math.min(
            anchor.left + anchor.width / 2 - tooltip.width / 2,
            window.innerWidth - tooltip.width - margin
        ));
        const placeBelow = anchor.top - tooltip.height - gap < margin;
        const top = placeBelow
            ? Math.min(anchor.bottom + gap, window.innerHeight - tooltip.height - margin)
            : anchor.top - tooltip.height - gap;

        setPosition({
            left,
            top: Math.max(margin, top),
            arrowX: Math.max(16, Math.min(anchor.left + anchor.width / 2 - left, tooltip.width - 16)),
            placeBelow
        });
    }, [open, description]);

    useEffect(() => {
        if (!open) return;

        const close = () => {
            setOpen(false);
            setPosition(null);
        };
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') close();
        };
        const handlePointerDown = (event) => {
            if (!buttonRef.current?.contains(event.target) && !tooltipRef.current?.contains(event.target)) close();
        };
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('pointerdown', handlePointerDown);
        return () => {
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('pointerdown', handlePointerDown);
        };
    }, [open]);

    const close = () => {
        setOpen(false);
        setPosition(null);
    };

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                className="product-description-badge"
                aria-label={`מידע על ${name}`}
                aria-describedby={open ? tooltipId : undefined}
                onMouseLeave={close}
                onFocus={() => setOpen(true)}
                onBlur={close}
                onClick={() => setOpen(true)}
            >
                <BsInfoCircleFill
                    aria-hidden="true"
                    onMouseEnter={() => setOpen(true)}
                    onMouseLeave={close}
                />
            </button>
            {open && createPortal(
                <div
                    ref={tooltipRef}
                    id={tooltipId}
                    role="tooltip"
                    className={`product-description-tooltip ${position?.placeBelow ? 'place-below' : 'place-above'}`}
                    style={{
                        left: position?.left ?? 0,
                        top: position?.top ?? 0,
                        visibility: position ? 'visible' : 'hidden',
                        '--tooltip-arrow-x': `${position?.arrowX ?? 16}px`
                    }}
                >
                    {description}
                </div>,
                document.body
            )}
        </>
    );
};

export default ProductInfoTooltip;
