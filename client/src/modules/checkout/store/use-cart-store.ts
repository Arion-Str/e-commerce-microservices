import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface UserCart {
    productIds: string[];
}

interface CartState {
    userCarts: Record<string, UserCart>;
    addProduct: (user: string, productId: string) => void;
    removeProduct: (user: string, productId: string) => void;
    clearCart: (user: string) => void;
    clearAllCarts: () => void;
};

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            userCarts: {},
            addProduct: (user, productId) =>
                set((state) => ({
                    userCarts: {
                        ...state.userCarts,
                        [user]: {
                            productIds: [
                                ...(state.userCarts[user]?.productIds || []),
                                productId,
                            ]
                        }
                    }
                })),
            removeProduct: (user, productId) =>
                set((state) => ({
                    userCarts: {
                        ...state.userCarts,
                        [user]: {
                            productIds: state.userCarts[user]?.productIds.filter(
                                (id) => id !== productId
                            ) || [],
                        }
                    }
                })),
            clearCart: (user) =>
                set((state) => ({
                    userCarts: {
                        ...state.userCarts,
                        [user]: {
                            productIds: []
                        },
                    },
                })),
            clearAllCarts: () =>
                set({
                    userCarts: {},
                }),
        }),
        {
            name: "la-mia-casa-cart",
            storage:
                typeof window !== "undefined"
                    ? createJSONStorage(() => localStorage)
                    : undefined,
            skipHydration: true,
        },
    ),
);