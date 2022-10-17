import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CleanerProdComponent } from './cleaner-prod.component';

describe('CleanerProdComponent', () => {
  let component: CleanerProdComponent;
  let fixture: ComponentFixture<CleanerProdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CleanerProdComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CleanerProdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
