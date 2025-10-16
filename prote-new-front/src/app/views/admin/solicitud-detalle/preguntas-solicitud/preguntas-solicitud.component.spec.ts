import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreguntasSolicitudComponent } from './preguntas-solicitud.component';

describe('PreguntasSolicitudComponent', () => {
  let component: PreguntasSolicitudComponent;
  let fixture: ComponentFixture<PreguntasSolicitudComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PreguntasSolicitudComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreguntasSolicitudComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
