import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SampleSaveModalComponent } from './sample-save-modal.component';

describe('SampleSaveModalComponent', () => {
  let component: SampleSaveModalComponent;
  let fixture: ComponentFixture<SampleSaveModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SampleSaveModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SampleSaveModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
