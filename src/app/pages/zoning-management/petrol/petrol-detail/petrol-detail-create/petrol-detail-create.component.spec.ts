import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PetrolDetailCreateComponent } from './petrol-detail-create.component';

describe('PetrolDetailCreateComponent', () => {
  let component: PetrolDetailCreateComponent;
  let fixture: ComponentFixture<PetrolDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PetrolDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PetrolDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
