import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IconCreateModalComponent } from './icon-create-modal.component';

describe('IconCreateModalComponent', () => {
  let component: IconCreateModalComponent;
  let fixture: ComponentFixture<IconCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IconCreateModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IconCreateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
