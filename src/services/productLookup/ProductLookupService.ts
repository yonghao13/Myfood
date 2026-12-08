export type ProductLookupResult =
  | { found: true; productName: string | null; ingredientsText: string | null }
  | { found: false };

export interface ProductLookupService {
  fetchByBarcode(barcode: string): Promise<ProductLookupResult>;
}
