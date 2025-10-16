import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CapturaPerfilPadrinoComponent } from './captura-perfil-padrino.component';

describe('CapturaPerfilPadrinoComponent', () => {
  let component: CapturaPerfilPadrinoComponent;
  let fixture: ComponentFixture<CapturaPerfilPadrinoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CapturaPerfilPadrinoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CapturaPerfilPadrinoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
