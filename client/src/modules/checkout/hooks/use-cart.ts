"use client";

import { useCallback } from "react";
import { useShallow } from "zustand/react/shallow"
import { useCartStore } from "../store/use-cart-store";


export const useCart = (user: string) => {
    
    const addProduct = useCartStore((state) => state.addProduct);
    const removeProduct = useCartStore((state) => state.removeProduct);
    const clearCart = useCartStore((state) => state.clearCart);
    const clearAllCarts = useCartStore((state) => state.clearAllCarts);

    const productIds = useCartStore(useShallow((state) => state.userCarts[user]?.productIds || []));

    const toggleProduct = useCallback((productId: string) => {
        if (productIds.includes(productId)) {
            removeProduct(user, productId);
        } else {
            addProduct(user, productId);
        }
    }, [addProduct, removeProduct, productIds, user]);

    const isProductInCart = useCallback((productId: string) => {
        return productIds.includes(productId);
    }, [productIds]);

    const clearUserCart = useCallback(() => {
        clearCart(user);
    }, [clearCart, user]);

    const handleAddProduct = useCallback((productId: string) => {
        addProduct(user, productId);
    }, [addProduct, user]);

    const handleRemoveProduct = useCallback((productId: string) => {
        removeProduct(user, productId);
    }, [removeProduct, user]);

    return {
        productIds,
        addProduct: handleAddProduct,
        removeProduct: handleRemoveProduct,
        clearCart: clearUserCart,
        clearAllCarts,
        toggleProduct,
        isProductInCart,
        totalItems: productIds.length,
    };
};