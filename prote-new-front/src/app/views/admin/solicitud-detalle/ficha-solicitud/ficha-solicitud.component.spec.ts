import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FichaSolicitudComponent } from './ficha-solicitud.component';

describe('FichaSolicitudComponent', () => {
  let component: FichaSolicitudComponent;
  let fixture: ComponentFixture<FichaSolicitudComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FichaSolicitudComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FichaSolicitudComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
