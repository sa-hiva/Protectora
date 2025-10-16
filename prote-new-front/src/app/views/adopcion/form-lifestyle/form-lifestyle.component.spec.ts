import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormLifestyleComponent } from './form-lifestyle.component';

describe('FormLifestyleComponent', () => {
  let component: FormLifestyleComponent;
  let fixture: ComponentFixture<FormLifestyleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormLifestyleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormLifestyleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
