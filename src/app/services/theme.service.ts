import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'vinyl-library-theme';

  constructor() {
    this.initializeTheme();
  }

  /**
   * Inicializa el tema al cargar la app
   */
  async initializeTheme(): Promise<void> {
    const { value } = await Preferences.get({ key: this.THEME_KEY });

    if (value) {
      // Si hay preferencia guardada, usarla
      this.setTheme(value === 'dark');
    } else {
      // Si no, respetar la preferencia del sistema
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.setTheme(prefersDark);
    }
  }

  /**
   * Establece el tema (light o dark)
   * @param isDark - true para dark mode, false para light mode
   */
  async setTheme(isDark: boolean): Promise<void> {
    const htmlElement = document.documentElement;

    if (isDark) {
      htmlElement.classList.add('ion-palette-dark');
    } else {
      htmlElement.classList.remove('ion-palette-dark');
    }

    // Guardar preferencia de forma persistente
    await Preferences.set({
      key: this.THEME_KEY,
      value: isDark ? 'dark' : 'light'
    });
  }

  /**
   * Alterna entre light y dark mode
   */
  async toggleTheme(): Promise<void> {
    const isDark = this.isDarkMode();
    await this.setTheme(!isDark);
  }

  /**
   * Verifica si está en dark mode
   * @returns true si está en dark mode
   */
  isDarkMode(): boolean {
    return document.documentElement.classList.contains('ion-palette-dark');
  }

  /**
   * Obtiene el tema actual como string
   * @returns 'dark' o 'light'
   */
  async getCurrentTheme(): Promise<string> {
    const { value } = await Preferences.get({ key: this.THEME_KEY });
    return value || 'light';
  }

  /**
   * Limpia todas las preferencias (útil para logout)
   */
  async clearPreferences(): Promise<void> {
    await Preferences.remove({ key: this.THEME_KEY });
  }
}
