import type { ProductLookupResult, ProductLookupService } from './ProductLookupService';

const USER_AGENT = 'MyFood/1.0';

async function fetchByBarcode(barcode: string): Promise<ProductLookupResult> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${barcode}.json?fields=product_name,ingredients_text,ingredients_text_en`;

  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
  });

  if (!response.ok) {
    throw new Error(`Open Food Facts lookup failed with status ${response.status}`);
  }

  const data = await response.json();

  if (data.status !== 1) {
    return { found: false };
  }

  return {
    found: true,
    productName: data.product?.product_name ?? null,
    // Prefer the English-specific field (v1 is English-only, per the project brief) — the
    // generic `ingredients_text` can be in another language, or a mix of several.
    ingredientsText: nonEmpty(data.product?.ingredients_text_en) ?? nonEmpty(data.product?.ingredients_text),
  };
}

function nonEmpty(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

export const openFoodFactsLookupService: ProductLookupService = { fetchByBarcode };
