import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormDatosPadrinoComponent } from './form-datos-padrino.component';

describe('FormDatosPadrinoComponent', () => {
  let component: FormDatosPadrinoComponent;
  let fixture: ComponentFixture<FormDatosPadrinoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormDatosPadrinoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormDatosPadrinoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
