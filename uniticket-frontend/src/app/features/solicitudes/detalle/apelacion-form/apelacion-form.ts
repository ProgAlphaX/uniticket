import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

import { DIAS_APELACION } from '../../../../core/config/catalogos';
import { TicketDetalle } from '../../../../core/models/ticket';
import { ToastService } from '../../../../core/services/toast.service';
import { TicketService } from '../../data/ticket.service';

@Component({
  selector: 'ut-apelacion-form',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  templateUrl: './apelacion-form.html',
  styleUrl: '../respuesta-form/respuesta-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApelacionForm {
  private fb = inject(NonNullableFormBuilder);
  private tickets = inject(TicketService);
  private toast = inject(ToastService);

  readonly ticket = input.required<TicketDetalle>();
  readonly enviado = output<TicketDetalle>();

  protected readonly DIAS = DIAS_APELACION;
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    sComentario: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
  });

  protected enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set(null);
    this.tickets
      .apelar(this.ticket().nId_Ticket, { sComentario: this.form.getRawValue().sComentario.trim() })
      .subscribe({
        next: detalle => {
          this.enviando.set(false);
          this.toast.ok('Apelación enviada. Tu solicitud volvió a En proceso.');
          this.enviado.emit(detalle);
        },
        error: (e: HttpErrorResponse) => {
          this.enviando.set(false);
          this.error.set(e.error?.message ?? 'No se pudo enviar la apelación');
        },
      });
  }
}
