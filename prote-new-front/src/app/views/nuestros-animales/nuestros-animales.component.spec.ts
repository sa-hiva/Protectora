import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NuestrosAnimalesComponent } from './nuestros-animales.component';

describe('NuestrosAnimalesComponent', () => {
  let component: NuestrosAnimalesComponent;
  let fixture: ComponentFixture<NuestrosAnimalesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NuestrosAnimalesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NuestrosAnimalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
