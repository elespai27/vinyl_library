import { CameraSource } from '@capacitor/camera';

export interface CameraInterface {
}

/**
 * Options for capturing a photo using the device's camera
 */
export interface CameraOptions {
  quality?: number;
  allowEditing?: boolean;
  source?: CameraSource;
  width?: number;
  height?: number;
  correctOrientation?: boolean;
}

/**
 * Result of a photo capture operation
 */
export interface CameraResult {
  success: boolean;
  dataUrl?: string;
  error?: string;
  cancelled?: boolean;
}

/**
 * Result of a barcode scanning operation
 */
export interface BarcodeResult {
  success: boolean;
  value?: string;
  error?: string;
  barcode?: string;
  cancelled?: boolean;
}
