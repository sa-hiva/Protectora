import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaginaDonacionesComponent } from './pagina-donaciones.component';

describe('PaginaDonacionesComponent', () => {
  let component: PaginaDonacionesComponent;
  let fixture: ComponentFixture<PaginaDonacionesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaDonacionesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaginaDonacionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
