import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PetrolDetailComponent } from './petrol-detail.component';

describe('PetrolDetailComponent', () => {
  let component: PetrolDetailComponent;
  let fixture: ComponentFixture<PetrolDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PetrolDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PetrolDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
