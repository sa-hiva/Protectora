import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NuevaNewComponent } from './nueva-new.component';

describe('NuevaNewComponent', () => {
  let component: NuevaNewComponent;
  let fixture: ComponentFixture<NuevaNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NuevaNewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NuevaNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
