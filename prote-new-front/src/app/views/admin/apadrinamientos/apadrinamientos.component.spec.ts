import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApadrinamientosComponent } from './apadrinamientos.component';

describe('ApadrinamientosComponent', () => {
  let component: ApadrinamientosComponent;
  let fixture: ComponentFixture<ApadrinamientosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApadrinamientosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApadrinamientosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
