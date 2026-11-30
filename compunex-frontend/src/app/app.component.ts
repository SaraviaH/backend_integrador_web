import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthStateService } from './core/state/auth-state.service';
import { AuthApiService } from './core/services/auth-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'compunex-frontend';

  private readonly authState = inject(AuthStateService);
  private readonly authApi = inject(AuthApiService);

  ngOnInit(): void {
    // Hidrata proveedorId en sesiones previas ya almacenadas para bloquear auto-compra al instante
    if (this.authState.isAuthenticated() && this.authState.isProveedor() && !this.authState.currentProviderId()) {
      this.authApi.getProfile().subscribe({
        next: (profile) => this.authState.updateProfile(profile),
        error: () => {
          // Si el token expiró o no hay conexión, se maneja en los interceptores
        }
      });
    }
  }
}
