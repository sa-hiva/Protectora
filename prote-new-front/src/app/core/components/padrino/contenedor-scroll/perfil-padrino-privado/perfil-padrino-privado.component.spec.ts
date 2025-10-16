import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PerfilPadrinoPrivadoComponent } from './perfil-padrino-privado.component';

describe('PerfilPadrinoPrivadoComponent', () => {
  let component: PerfilPadrinoPrivadoComponent;
  let fixture: ComponentFixture<PerfilPadrinoPrivadoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilPadrinoPrivadoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PerfilPadrinoPrivadoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
