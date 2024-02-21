import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigDeadlineModalComponent } from './config-deadline-modal.component';

describe('ConfigDeadlineModalComponent', () => {
  let component: ConfigDeadlineModalComponent;
  let fixture: ComponentFixture<ConfigDeadlineModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfigDeadlineModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigDeadlineModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
