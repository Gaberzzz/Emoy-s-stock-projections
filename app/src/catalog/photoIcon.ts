import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { LIMITS, type StockIcon } from '../domain/types';

export type PhotoResult =
  | { ok: true; icon: Extract<StockIcon, { kind: 'photo' }> }
  | { ok: false; reason: 'cancelled' | 'denied' | 'tooLarge' | 'failed' };

export const PHOTO_MESSAGES: Record<Exclude<PhotoResult, { ok: true }>['reason'], string> = {
  cancelled: '',
  denied: 'Allow photo access in Settings to use a photo as the icon.',
  tooLarge: 'That photo is too detailed for an icon. Try another one.',
  failed: 'Couldn’t use that photo. Try another one.',
};

const SIZE = 128;

/**
 * Lets the user pick a photo, crops it square, shrinks it to 128 px and stores it as a small
 * JPEG inside the app's data (002 research R9). Nothing is uploaded.
 */
export async function pickPhotoIcon(): Promise<PhotoResult> {
  try {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return { ok: false, reason: 'denied' };
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    const asset = picked.canceled ? undefined : picked.assets[0];
    if (!asset) return { ok: false, reason: 'cancelled' };

    const ctx = ImageManipulator.manipulate(asset.uri);
    const side = Math.min(asset.width, asset.height);
    if (side > 0 && asset.width !== asset.height) {
      ctx.crop({
        originX: Math.floor((asset.width - side) / 2),
        originY: Math.floor((asset.height - side) / 2),
        width: side,
        height: side,
      });
    }
    ctx.resize({ width: SIZE, height: SIZE });
    const image = await ctx.renderAsync();
    const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
    if (!saved.base64) return { ok: false, reason: 'failed' };
    const dataUri = `data:image/jpeg;base64,${saved.base64}`;
    if (dataUri.length * 0.75 > LIMITS.photoIconBytesMax) return { ok: false, reason: 'tooLarge' };
    return { ok: true, icon: { kind: 'photo', dataUri } };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
