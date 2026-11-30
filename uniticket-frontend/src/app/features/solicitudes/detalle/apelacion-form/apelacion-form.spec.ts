import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { ToastService } from '../../../../core/services/toast.service';
import { TicketService } from '../../data/ticket.service';
import { TICKETS, detalle } from '../../testing-data';
import { ApelacionForm } from './apelacion-form';

describe('ApelacionForm', () => {
  let tickets: jasmine.SpyObj<TicketService>;
  let fixture: ComponentFixture<ApelacionForm>;

  beforeEach(() => {
    tickets = jasmine.createSpyObj<TicketService>('TicketService', ['apelar']);
    TestBed.configureTestingModule({
      imports: [ApelacionForm],
      providers: [
        { provide: TicketService, useValue: tickets },
        { provide: ToastService, useValue: jasmine.createSpyObj<ToastService>('ToastService', ['ok']) },
      ],
    });
    fixture = TestBed.createComponent(ApelacionForm);
    fixture.componentRef.setInput('ticket', detalle(TICKETS[0]));
    fixture.detectChanges();
  });

  it('no envía la apelación sin motivo', () => {
    fixture.componentInstance['enviar']();

    expect(tickets.apelar).not.toHaveBeenCalled();
  });

  it('envía el motivo y devuelve la solicitud actualizada', () => {
    const actualizado = detalle(TICKETS[0]);
    tickets.apelar.and.returnValue(of(actualizado));
    const emitido = jasmine.createSpy('enviado');
    fixture.componentInstance.enviado.subscribe(emitido);
    fixture.componentInstance['form'].setValue({ sComentario: '  Adjunto un nuevo sustento  ' });

    fixture.componentInstance['enviar']();

    expect(tickets.apelar).toHaveBeenCalledWith(1, { sComentario: 'Adjunto un nuevo sustento' });
    expect(emitido).toHaveBeenCalledWith(actualizado);
  });
});
