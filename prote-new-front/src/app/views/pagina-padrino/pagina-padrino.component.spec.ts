import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaginaPadrinoComponent } from './pagina-padrino.component';

describe('PaginaPadrinoComponent', () => {
  let component: PaginaPadrinoComponent;
  let fixture: ComponentFixture<PaginaPadrinoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginaPadrinoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaginaPadrinoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
