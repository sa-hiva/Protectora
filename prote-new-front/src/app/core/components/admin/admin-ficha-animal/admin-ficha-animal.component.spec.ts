import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFichaAnimalComponent } from './admin-ficha-animal.component';

describe('AdminFichaAnimalComponent', () => {
  let component: AdminFichaAnimalComponent;
  let fixture: ComponentFixture<AdminFichaAnimalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminFichaAnimalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminFichaAnimalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
