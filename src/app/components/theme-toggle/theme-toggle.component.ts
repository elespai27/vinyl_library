import { Component, OnInit } from '@angular/core';
import { ThemeService } from 'src/app/services/theme.service';
import { IonToggle } from "@ionic/angular/standalone";

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  templateUrl: './theme-toggle.component.html',
  styleUrls: ['./theme-toggle.component.scss'],
  imports: [IonToggle],
})
export class ThemeToggleComponent implements OnInit {
  isDarkMode = false; // estado del toggle

  constructor(private themeService: ThemeService) {}

  async ngOnInit() {
    const currentTheme = await this.themeService.getCurrentTheme();
    this.isDarkMode = currentTheme === 'dark';
  }

  async onToggleTheme(event: any) {
    // 'event.detail.checked' devuelve true o false según el estado del switch
    const checked = event.detail.checked;

    this.isDarkMode = checked;

    // Llama al servicio para activar o desactivar el modo oscuro
    await this.themeService.setTheme(checked);
  }
}
