import { Alert, Platform, Share } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';

export interface QrCodeSvgRef {
  toDataURL: (cb: (data: string) => void) => void;
}

/**
 * Generates a unique QR value (e.g. SQ-M3K8P2-9A4F) and ensures it does not
 * collide with any existing product barcode/QR values in memory.
 */
export function generateUniqueQrValue(existingCodes?: Set<string>): string {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const timePart = Date.now().toString(36).toUpperCase();
    const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    const candidate = `SQ-${timePart}-${randPart}`;
    if (!existingCodes || !existingCodes.has(candidate)) {
      return candidate;
    }
  }
  return `SQ-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function renderQrBase64(qrRef: QrCodeSvgRef): Promise<string> {
  return new Promise((resolve) => {
    qrRef.toDataURL((base64Data) => resolve(base64Data));
  });
}

async function writeQrPngToCache(qrRef: QrCodeSvgRef, filePrefix: string): Promise<string> {
  const base64Data = await renderQrBase64(qrRef);
  const safePrefix = filePrefix.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileUri = `${FileSystem.cacheDirectory}${safePrefix}_${Date.now()}.png`;
  await FileSystem.writeAsStringAsync(fileUri, base64Data, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return fileUri;
}

/**
 * Exports a rendered QRCode SVG ref to a temporary PNG file and opens the native share sheet.
 */
export async function shareQrCodeRef(
  qrRef: QrCodeSvgRef | null,
  label: string,
  value: string,
  filePrefix: string
): Promise<void> {
  if (!qrRef) {
    await Share.share({ message: `${label} — Code: ${value}` });
    return;
  }

  try {
    const fileUri = await writeQrPngToCache(qrRef, filePrefix);
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'image/png',
        dialogTitle: `Share ${label} QR Code`,
      });
    } else {
      Alert.alert('Saved', `QR image saved to ${fileUri}`);
    }
  } catch (err) {
    Alert.alert('Share Error', (err as Error).message);
  }
}

/**
 * Saves a rendered QRCode SVG ref as a PNG image directly into the device photo gallery.
 */
export async function saveQrCodeToGallery(
  qrRef: QrCodeSvgRef | null,
  filePrefix: string
): Promise<boolean> {
  if (!qrRef) {
    Alert.alert('QR Not Ready', 'Please wait a moment and try again.');
    return false;
  }

  if (Platform.OS === 'web') {
    try {
      const base64Data = await renderQrBase64(qrRef);
      if (typeof document !== 'undefined') {
        const safePrefix = filePrefix.replace(/[^a-zA-Z0-9_-]/g, '_');
        const link = document.createElement('a');
        link.href = `data:image/png;base64,${base64Data}`;
        link.download = `${safePrefix}.png`;
        link.click();
        return true;
      }
    } catch (err) {
      Alert.alert('Save Error', (err as Error).message);
      return false;
    }
    Alert.alert('Unavailable on Web', 'Use download in your browser to save the QR image.');
    return false;
  }

  let fileUri: string | null = null;
  try {
    const perm = await requestPermissionsAsync(true, ['photo']);
    if (!perm.granted) {
      Alert.alert(
        'Permission Needed',
        'Please allow photo library permission so Scanqivo can save QR codes to your gallery.'
      );
      return false;
    }

    fileUri = await writeQrPngToCache(qrRef, filePrefix);
    await Asset.create(fileUri);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Saved to Gallery', 'QR code image has been saved to your device gallery.');
    return true;
  } catch (err) {
    Alert.alert('Save Failed', (err as Error).message);
    return false;
  } finally {
    if (fileUri) {
      await FileSystem.deleteAsync(fileUri, { idempotent: true }).catch(() => undefined);
    }
  }
}
