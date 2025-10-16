import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPadrinosCardsContainerComponent } from './admin-padrinos-cards-container.component';

describe('AdminPadrinosCardsContainerComponent', () => {
  let component: AdminPadrinosCardsContainerComponent;
  let fixture: ComponentFixture<AdminPadrinosCardsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPadrinosCardsContainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminPadrinosCardsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
