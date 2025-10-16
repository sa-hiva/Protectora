import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminModificarPerfilPadrinoComponent } from './admin-modificar-perfil-padrino.component';

describe('AdminModificarPerfilPadrinoComponent', () => {
  let component: AdminModificarPerfilPadrinoComponent;
  let fixture: ComponentFixture<AdminModificarPerfilPadrinoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminModificarPerfilPadrinoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminModificarPerfilPadrinoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
