import axios from 'axios';

export const FREE_SHIPPING_MIN_TOTAL = 75;
export const FREE_SHIPPING_MIN_ITEM_QTY = 3;

export const getFreeShippingStatus = (cartItems = [], cartTotal = 0) => {
    const numericTotal = Number(cartTotal) || 0;
    const items = Array.isArray(cartItems) ? cartItems : [];
    const qualifyingItem = items.find((item) => (Number(item?.amount) || 0) >= FREE_SHIPPING_MIN_ITEM_QTY) || null;
    const qualifiedByTotal = numericTotal >= FREE_SHIPPING_MIN_TOTAL;
    const qualifiedByQuantity = Boolean(qualifyingItem);
    const isFreeShipping = qualifiedByTotal || qualifiedByQuantity;
    const remainingForFreeShipping = isFreeShipping
        ? 0
        : Math.max(Math.round((FREE_SHIPPING_MIN_TOTAL - numericTotal) * 100) / 100, 0);

    return {
        isFreeShipping,
        qualifiedByTotal,
        qualifiedByQuantity,
        qualifyingItem,
        remainingForFreeShipping,
        progressPercent: isFreeShipping
            ? 100
            : Math.min(Math.max((numericTotal / FREE_SHIPPING_MIN_TOTAL) * 100, 0), 100),
    };
};

export const formatMoney = (value) => Math.round((Number(value) || 0) * 100) / 100;

export const getCartSaleSubtotal = (cartItems = []) => {
    const items = Array.isArray(cartItems) ? cartItems : [];
    const total = items.reduce((sum, item) => {
        const price = Number(item?.price) || 0;
        const amount = Number(item?.amount) || 0;
        return sum + price * amount;
    }, 0);
    return formatMoney(total);
};

export const calculateCartSummary = async (cartItems = [], { apiUrl = process.env.NEXT_PUBLIC_API_URL, fetcher = axios.get } = {}) => {
    const items = Array.isArray(cartItems) ? cartItems : [];
    const saleSubtotal = getCartSaleSubtotal(items);

    if (!items.length) {
        return {
            saleSubtotal: 0,
            productDiscount: 0,
            appliedProductDiscount: 0,
            subtotalAfterDiscounts: 0,
        };
    }

    const discountResponses = await Promise.all(items.map(async (item) => {
        if (!item?.id) {
            return 0;
        }
        try {
            const response = await fetcher(`${apiUrl}/discounts/product_discount/${ item.id }/${ item.amount }`);
            return Number(response?.data) || 0;
        } catch (error) {
            return 0;
        }
    }));

    const productDiscount = formatMoney(
        discountResponses.reduce((acc, value) => acc + Math.max(Number(value) || 0, 0), 0)
    );
    const subtotalAfterDiscounts = formatMoney(Math.max(saleSubtotal - productDiscount, 0));
    const appliedProductDiscount = formatMoney(Math.max(saleSubtotal - subtotalAfterDiscounts, 0));

    return {
        saleSubtotal,
        productDiscount,
        appliedProductDiscount,
        subtotalAfterDiscounts,
    };
};

export const getCartDiscount = (cartItems, setDiscount) => {
    setDiscount(0);

    cartItems.map((item) => {
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/discounts/product_discount/${ item.id }/${ item.amount }`).then(discount => {
            setDiscount((prevDis) => prevDis + parseInt(discount.data))
        })
    });

    return;
}

export const getAmountFromLocalStorage = (lsCart) => {
    let amount = 0;
    let cartItems = JSON.parse(lsCart);
    
    cartItems.map((item) => {
        amount += (item.originalPrice * item.amount);
    });
    
    return amount;
}

export const addToCartAnimation = (imageTag, top, left) => {
    let id = 'add-to-cart-animation-item-' + Math.floor(Math.random() * 1000).toString();
    const element = document.createElement('div');
    element.setAttribute('id', id);
    element.setAttribute('class', 'add-to-cart-animation-item');
    element.setAttribute('style', `top: ${top}px; left: ${left}px`);
    element.innerHTML = imageTag;
    document.body.appendChild(element);

    setTimeout(() => {
        document?.getElementById(id)?.remove();
    }, 3000, id);
}

export const productHandlePlus = (id, cart, setCart, cartAmount, setCartAmount) => {
    let existsInCart = false;
    setCartAmount(cartAmount + 1)

    let newCart = cart.map((cartItem, i) => {
        if (cartItem.id == id) {
            existsInCart = true;
            return { ...cartItem, amount: cartItem.amount + 1 };
        } else return cartItem
    });

    setCart(newCart);
}

export const productHandleMinus = (id, cart, setCart, cartAmount, setCartAmount) => {
    if (cartAmount > 1) {
        setCartAmount(cartAmount - 1)

        let newCart = cart.map((cartItem, i) => {
            if (cartItem.id == id) {
                return { ...cartItem, amount: cartItem.amount - 1 };
            } else return cartItem
        });

        setCart(newCart)
    } else {
        handleRemoveFromCart(id, setCart)
    }
}

export const handleRemoveFromCart = (id, setCart) => {
    setCart((prevCart) =>
        prevCart.filter((cartItem) => cartItem.id !== id)
    );
}