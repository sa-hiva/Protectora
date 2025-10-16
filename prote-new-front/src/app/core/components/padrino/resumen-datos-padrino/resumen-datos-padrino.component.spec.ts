import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumenDatosPadrinoComponent } from './resumen-datos-padrino.component';

describe('ResumenDatosPadrinoComponent', () => {
  let component: ResumenDatosPadrinoComponent;
  let fixture: ComponentFixture<ResumenDatosPadrinoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumenDatosPadrinoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResumenDatosPadrinoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
