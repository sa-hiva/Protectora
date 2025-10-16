import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RetirarAnimalComponent } from './retirar-animal.component';

describe('RetirarAnimalComponent', () => {
  let component: RetirarAnimalComponent;
  let fixture: ComponentFixture<RetirarAnimalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RetirarAnimalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RetirarAnimalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
