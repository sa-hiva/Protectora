import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectorAnimalComponent } from './selector-animal.component';

describe('SelectorAnimalComponent', () => {
  let component: SelectorAnimalComponent;
  let fixture: ComponentFixture<SelectorAnimalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectorAnimalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SelectorAnimalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
