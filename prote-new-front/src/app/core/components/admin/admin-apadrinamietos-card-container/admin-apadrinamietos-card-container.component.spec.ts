import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminApadrinamietosCardContainerComponent } from './admin-apadrinamietos-card-container.component';

describe('AdminApadrinamietosCardContainerComponent', () => {
  let component: AdminApadrinamietosCardContainerComponent;
  let fixture: ComponentFixture<AdminApadrinamietosCardContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminApadrinamietosCardContainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminApadrinamietosCardContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
