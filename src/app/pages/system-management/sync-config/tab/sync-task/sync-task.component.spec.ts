import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SyncTaskComponent } from './sync-task.component';

describe('SyncTaskComponent', () => {
  let component: SyncTaskComponent;
  let fixture: ComponentFixture<SyncTaskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SyncTaskComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SyncTaskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
