import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OriginCreateModalComponent } from './origin-create-modal.component';

describe('OriginCreateModalComponent', () => {
  let component: OriginCreateModalComponent;
  let fixture: ComponentFixture<OriginCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OriginCreateModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OriginCreateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
