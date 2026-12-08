import { recognizeText } from '@infinitered/react-native-mlkit-text-recognition';
import type { TextRecognitionService } from './TextRecognitionService';

export const mlKitTextRecognitionService: TextRecognitionService = {
  async recognizeText(imageUri) {
    const result = await recognizeText(imageUri);
    return result.text;
  },
};
