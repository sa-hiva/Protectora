import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PerfilPadrinoPublicoComponent } from './perfil-padrino-publico.component';

describe('PerfilPadrinoPublicoComponent', () => {
  let component: PerfilPadrinoPublicoComponent;
  let fixture: ComponentFixture<PerfilPadrinoPublicoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilPadrinoPublicoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PerfilPadrinoPublicoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
