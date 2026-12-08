export interface TextRecognitionService {
  /** Runs on-device OCR over a photo and returns the recognized plain text. */
  recognizeText(imageUri: string): Promise<string>;
}
