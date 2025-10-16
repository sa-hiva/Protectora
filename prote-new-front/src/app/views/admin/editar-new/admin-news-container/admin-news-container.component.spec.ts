import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminNewsContainerComponent } from './admin-news-container.component';

describe('AdminNewsContainerComponent', () => {
  let component: AdminNewsContainerComponent;
  let fixture: ComponentFixture<AdminNewsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNewsContainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminNewsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
