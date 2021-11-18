import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IconSelectModalComponent } from './icon-select-modal.component';

describe('IconSelectModalComponent', () => {
  let component: IconSelectModalComponent;
  let fixture: ComponentFixture<IconSelectModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IconSelectModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IconSelectModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
