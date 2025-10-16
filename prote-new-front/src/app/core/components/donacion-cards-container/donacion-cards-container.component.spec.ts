import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DonacionCardsContainerComponent } from './donacion-cards-container.component';

describe('DonacionCardsContainerComponent', () => {
  let component: DonacionCardsContainerComponent;
  let fixture: ComponentFixture<DonacionCardsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonacionCardsContainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DonacionCardsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
