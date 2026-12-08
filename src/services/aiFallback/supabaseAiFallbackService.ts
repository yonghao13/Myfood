import { supabase } from '../supabaseClient';
import { getDeviceId } from '../deviceId';
import type { AiFallbackResult, AiFallbackService } from './AiFallbackService';

export const supabaseAiFallbackService: AiFallbackService = {
  async resolve({ normalizedName, eNumber }) {
    const deviceId = await getDeviceId();

    const { data, error } = await supabase.functions.invoke('ai-fallback', {
      body: { normalizedName, eNumber, deviceId },
    });

    if (error || !data) {
      return { status: 'error' };
    }

    return data as AiFallbackResult;
  },
};
