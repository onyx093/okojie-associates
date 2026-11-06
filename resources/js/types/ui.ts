export type FlashToast = {
    type: 'success' | 'info' | 'warning' | 'error';
    message: string;
};

export type FlashSharedProp = {
    success?: string | null;
    error?: string | null;
    status?: string | null;
    toast?: FlashToast | null;
};
