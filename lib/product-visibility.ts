import hiddenProductIds from '@/data/hidden-products.json';

const hidden = new Set(hiddenProductIds);

// Owner-reviewed presentation exclusions; source products and saved records remain intact.
export const isProductVisible = (productId: string) => !hidden.has(productId.toLowerCase());
