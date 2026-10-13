import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  Camera,
  CameraResultType,
  CameraSource,
  Photo,
} from '@capacitor/camera';
import { BarcodeScanner, ScanResult } from '@capacitor-mlkit/barcode-scanning';
import {
  CameraOptions,
  CameraResult,
  BarcodeResult,
} from '../interfaces/camera.interface';

@Injectable({
  providedIn: 'root',
})
export class CameraService {
  constructor() {}

  async checkAndRequestCameraPermissions(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return true;
    }

    try {
      const permissions = await Camera.checkPermissions();

      if (permissions.camera !== 'granted') {
        const permissionResult = await Camera.requestPermissions();
        return permissionResult.camera === 'granted';
      }

      return true;
    } catch (error) {
      console.error('Error checking camera permissions:', error);
      return false;
    }
  }

  async checkAndRequestBarcodePermissions(): Promise<boolean> {
    try {
      const permissions = await BarcodeScanner.checkPermissions();

      if (permissions.camera !== 'granted') {
        const permissionResult = await BarcodeScanner.requestPermissions();
        return permissionResult.camera === 'granted';
      }

      return true;
    } catch (error) {
      console.error('Error checking barcode permissions:', error);
      return false;
    }
  }

  async scanBarcode(): Promise<BarcodeResult> {
    try {
      const hasPermissions = await this.checkAndRequestBarcodePermissions();

      if (!hasPermissions) {
        return {
          success: false,
          error: 'Camera permission is required for barcode scanning',
        };
      }

      if (Capacitor.getPlatform() === 'android') {
        const moduleAvailability =
          await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();

        if (!moduleAvailability.available) {
          await BarcodeScanner.installGoogleBarcodeScannerModule();

          const recheck =
            await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();

          if (!recheck.available) {
            return {
              success: false,
              error:
                'The scanner is still being prepared on this device. Please try again in a few seconds.',
            };
          }
        }
      }

      const result: ScanResult = await BarcodeScanner.scan();

      if (result.barcodes && result.barcodes.length > 0) {
        const barcodeValue = result.barcodes[0].rawValue;

        return {
          success: true,
          value: barcodeValue,
        };
      }

      return {
        success: false,
        error: 'No barcode detected',
      };
    } catch (error: any) {
      console.error('Error scanning barcode:', error);

      if (error === 'scan_canceled' || error.message?.includes('canceled')) {
        return {
          success: false,
          cancelled: true,
        };
      }

      return {
        success: false,
        error: 'Could not scan barcode. Please try again.',
      };
    }
  }

  async captureAvatar(): Promise<CameraResult> {
    const options: CameraOptions = {
      quality: 75,
      allowEditing: true,
      source: CameraSource.Prompt,
      width: 300,
      height: 300,
      correctOrientation: true,
    };

    return this.capturePhoto(options, 'avatar');
  }

  async captureAlbumCover(): Promise<CameraResult> {
    const options: CameraOptions = {
      quality: 80,
      allowEditing: true,
      source: CameraSource.Prompt,
      width: 500,
      height: 500,
      correctOrientation: true,
    };

    return this.capturePhoto(options, 'album cover');
  }

  private async optimizeImage(
    dataUrl: string,
    maxWidth: number,
    maxHeight: number,
    quality = 0.78,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => {
        const width = img.width;
        const height = img.height;

        const scale = Math.min(maxWidth / width, maxHeight / height, 1);
        const targetWidth = Math.round(width * scale);
        const targetHeight = Math.round(height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Cannot get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const optimizedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(optimizedDataUrl);
      };

      img.onerror = () =>
        reject(new Error('Could not load image for optimization'));
      img.src = dataUrl;
    });
  }

  private async capturePhoto(
    options: CameraOptions,
    type: string,
  ): Promise<CameraResult> {
    try {
      const hasPermissions = await this.checkAndRequestCameraPermissions();

      if (!hasPermissions) {
        return {
          success: false,
          error: `Camera permission is required to capture ${type}`,
        };
      }

      const image: Photo = await Camera.getPhoto({
        quality: options.quality || 90,
        allowEditing: options.allowEditing || false,
        resultType: CameraResultType.DataUrl,
        source: options.source || CameraSource.Camera,
        width: options.width,
        height: options.height,
        correctOrientation: options.correctOrientation ?? true,
      });

      if (image.dataUrl) {
        const optimizedDataUrl = await this.optimizeImage(
          image.dataUrl,
          options.width || 1200,
          options.height || 1200,
          0.78,
        );

        return {
          success: true,
          dataUrl: optimizedDataUrl,
        };
      }

      return {
        success: false,
        error: `Failed to capture ${type}`,
      };
    } catch (error: any) {
      console.error(`Error capturing ${type}:`, error);

      if (
        error === 'User cancelled photos app' ||
        error.message?.includes('cancelled') ||
        error.message?.includes('canceled')
      ) {
        return {
          success: false,
          cancelled: true,
        };
      }

      return {
        success: false,
        error: `Could not capture ${type}. Please try again.`,
      };
    }
  }
}
