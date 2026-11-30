import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService, AdminSettings } from '../../../core/services/admin-api.service';
import { ToastStateService } from '../../../core/state/toast-state.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="space-y-6 max-w-5xl">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">Configuración Comercial</span>
      </nav>

      <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E1F2FA] dark:bg-[#0A2535] border border-[#98D5EE] dark:border-[#1D4960] text-[11px] font-bold text-[#1786B4] dark:text-[#4FB3DA]">
            Gobierno del Marketplace · P-ADM-12
          </span>
          <h1 class="text-xl sm:text-2xl font-extrabold text-[#04202E] dark:text-white tracking-tight">
            Configuración Comercial de la Plataforma
          </h1>
          <p class="text-xs sm:text-sm text-[#527588] dark:text-[#B8DFEF]">
            Parámetros tributarios, comisión marketplace, tarifas SaaS simuladas y avisos globales.
          </p>
        </div>

        @if (lastUpdated()) {
          <span class="text-[11px] font-mono text-[#527588] dark:text-[#B8DFEF] shrink-0">
            Actualizado: {{ lastUpdated() | date:'dd/MM/yyyy HH:mm' }}
          </span>
        }
      </div>

      @if (errorMessage()) {
        <div class="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-5 flex items-center justify-between gap-4">
          <p class="text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-200">{{ errorMessage() }}</p>
          <button type="button" (click)="loadSettings()" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0">
            Reintentar
          </button>
        </div>
      }

      @if (loading()) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 animate-pulse space-y-4">
          <div class="h-24 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
          <div class="h-24 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
        </div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="saveSettings()" class="space-y-5" novalidate>
          <!-- Tarjeta 1: Parámetros Fiscales y Comisión -->
          <section class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm space-y-4">
            <h2 class="text-sm font-bold uppercase tracking-wider text-[#04202E] dark:text-white pb-2.5 border-b border-[#E1F2FA] dark:border-[#1D4960]">
              1. Parámetros Fiscales y Comisión Marketplace
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="cfg-igv" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1.5">IGV (%) [0 - 30]</label>
                <input id="cfg-igv" type="number" step="0.1" formControlName="igvPorcentaje" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs font-mono text-[#04202E] dark:text-white" />
                @if (form.get('igvPorcentaje')?.invalid && form.get('igvPorcentaje')?.touched) {
                  <p class="text-[11px] text-rose-600 mt-1">Valor permitido entre 0 y 30%.</p>
                }
              </div>

              <div>
                <label for="cfg-comision" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1.5">Comisión Marketplace (%) [0 - 20]</label>
                <input id="cfg-comision" type="number" step="0.1" formControlName="comisionMarketplacePorcentaje" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs font-mono text-[#04202E] dark:text-white" />
                @if (form.get('comisionMarketplacePorcentaje')?.invalid && form.get('comisionMarketplacePorcentaje')?.touched) {
                  <p class="text-[11px] text-rose-600 mt-1">Valor permitido entre 0 y 20%.</p>
                }
              </div>

              <div>
                <label for="cfg-tc" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1.5">Tipo de Cambio USD / PEN (&gt; 0)</label>
                <input id="cfg-tc" type="number" step="0.01" formControlName="tipoCambioUsdPen" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs font-mono text-[#04202E] dark:text-white" />
                @if (form.get('tipoCambioUsdPen')?.invalid && form.get('tipoCambioUsdPen')?.touched) {
                  <p class="text-[11px] text-rose-600 mt-1">Debe ser mayor a 0.</p>
                }
              </div>
            </div>
          </section>

          <!-- Tarjeta 2: Tarifas Simuladas SaaS -->
          <section class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm space-y-4">
            <div class="flex items-center justify-between pb-2.5 border-b border-[#E1F2FA] dark:border-[#1D4960]">
              <h2 class="text-sm font-bold uppercase tracking-wider text-[#04202E] dark:text-white">
                2. Tarifas Mensuales SaaS (Simulación Comercial)
              </h2>
              <span class="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                Simulado
              </span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="cfg-basico" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1.5">Plan Básico (S/)</label>
                <input id="cfg-basico" type="number" step="1" formControlName="tarifaPlanBasico" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs font-mono text-[#04202E] dark:text-white" />
              </div>
              <div>
                <label for="cfg-pro" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1.5">Plan Pro Facturación (S/)</label>
                <input id="cfg-pro" type="number" step="1" formControlName="tarifaPlanPro" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs font-mono text-[#04202E] dark:text-white" />
              </div>
              <div>
                <label for="cfg-ent" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1.5">Plan Enterprise SUNAT (S/)</label>
                <input id="cfg-ent" type="number" step="1" formControlName="tarifaPlanEnterprise" class="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs font-mono text-[#04202E] dark:text-white" />
              </div>
            </div>
          </section>

          <!-- Tarjeta 3: Banner y Mantenimiento Informativo -->
          <section class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm space-y-4">
            <h2 class="text-sm font-bold uppercase tracking-wider text-[#04202E] dark:text-white pb-2.5 border-b border-[#E1F2FA] dark:border-[#1D4960]">
              3. Comunicados y Mantenimiento Informativo
            </h2>
            <div>
              <label for="cfg-banner" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1.5">Banner de Aviso Global</label>
              <textarea
                id="cfg-banner"
                rows="2"
                formControlName="bannerAvisoGlobal"
                placeholder="Mensaje informativo opcional visible para usuarios..."
                class="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs text-[#04202E] dark:text-white resize-none"
              ></textarea>
            </div>
            <label class="inline-flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#04202E] dark:text-white">
              <input type="checkbox" formControlName="modoMantenimientoInformativo" class="w-4 h-4 rounded text-[#1786B4] focus:ring-[#1786B4]" />
              <span>Activar aviso de modo mantenimiento informativo</span>
            </label>
          </section>

          <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm flex items-center justify-between gap-4">
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
              Los cambios se auditan automáticamente y se aplican a los cálculos del Dashboard Ejecutivo.
            </p>
            <button
              type="submit"
              [disabled]="form.invalid || saving()"
              class="px-6 py-2.5 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold transition-colors shrink-0"
            >
              {{ saving() ? 'Guardando...' : 'Guardar Cambios' }}
            </button>
          </div>
        </form>
      }
    </section>
  `
})
export class AdminSettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastStateService);

  public readonly loading = signal(true);
  public readonly saving = signal(false);
  public readonly errorMessage = signal<string | null>(null);
  public readonly lastUpdated = signal<string | null>(null);

  public form: FormGroup = this.fb.group({
    igvPorcentaje: [18.0, [Validators.required, Validators.min(0), Validators.max(30)]],
    comisionMarketplacePorcentaje: [3.5, [Validators.required, Validators.min(0), Validators.max(20)]],
    tipoCambioUsdPen: [3.75, [Validators.required, Validators.min(0.01)]],
    tarifaPlanBasico: [0.0, [Validators.required, Validators.min(0)]],
    tarifaPlanPro: [149.0, [Validators.required, Validators.min(0)]],
    tarifaPlanEnterprise: [349.0, [Validators.required, Validators.min(0)]],
    bannerAvisoGlobal: ['', [Validators.maxLength(500)]],
    modoMantenimientoInformativo: [false]
  });

  ngOnInit(): void {
    this.loadSettings();
  }

  public loadSettings(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getSettings().subscribe({
      next: (cfg) => {
        this.form.patchValue(cfg);
        this.lastUpdated.set(cfg.fechaActualizacion ?? null);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.mensaje || 'No se pudo cargar la configuración comercial.');
        this.loading.set(false);
      }
    });
  }

  public saveSettings(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const payload: AdminSettings = this.form.value;
    this.adminApi.updateSettings(payload).subscribe({
      next: (saved) => {
        this.form.patchValue(saved);
        this.lastUpdated.set(saved.fechaActualizacion ?? new Date().toISOString());
        this.saving.set(false);
        this.toast.success('Configuración guardada', 'Los parámetros comerciales fueron actualizados correctamente.');
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error('No se pudo guardar', err?.error?.mensaje || 'Verifica los rangos numéricos ingresados.');
      }
    });
  }
}
