import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApadrinamientosDetalleComponent } from './apadrinamientos-detalle.component';

describe('ApadrinamientosDetalleComponent', () => {
  let component: ApadrinamientosDetalleComponent;
  let fixture: ComponentFixture<ApadrinamientosDetalleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApadrinamientosDetalleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApadrinamientosDetalleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
