/**
 * The two waits the app has, spelled out. The stages are known up front, so the loading screen
 * can say which one it is on instead of showing an unexplained spinner.
 */
export const BARCODE_STAGES = [
  'Looking up the product',
  'Reading the ingredient list',
  'Checking each ingredient',
] as const;

export const OCR_STAGES = [
  'Reading the text in your photo',
  'Picking out the ingredient list',
  'Checking each ingredient',
] as const;

/** Index of the stage that can be slow: one network call per unrecognised ingredient. */
export const CHECKING_STAGE = 2;
