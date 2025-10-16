import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormDatosPagoComponent } from './form-datos-pago.component';

describe('FormDatosPagoComponent', () => {
  let component: FormDatosPagoComponent;
  let fixture: ComponentFixture<FormDatosPagoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormDatosPagoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormDatosPagoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
