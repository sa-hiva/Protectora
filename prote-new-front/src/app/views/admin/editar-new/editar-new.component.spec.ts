import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditarNewComponent } from './editar-new.component';

describe('EditarNewComponent', () => {
  let component: EditarNewComponent;
  let fixture: ComponentFixture<EditarNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditarNewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditarNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
