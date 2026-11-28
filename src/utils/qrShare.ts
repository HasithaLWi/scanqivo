import { Alert, Share } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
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

  qrRef.toDataURL(async (base64Data: string) => {
    try {
      const safePrefix = filePrefix.replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileUri = `${FileSystem.cacheDirectory}${safePrefix}.png`;
      await FileSystem.writeAsStringAsync(fileUri, base64Data, {
        encoding: FileSystem.EncodingType.Base64,
      });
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
  });
}
