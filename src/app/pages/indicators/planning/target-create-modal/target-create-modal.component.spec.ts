import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetCreateModalComponent } from './target-create-modal.component';

describe('TargetCreateModalComponent', () => {
  let component: TargetCreateModalComponent;
  let fixture: ComponentFixture<TargetCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TargetCreateModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TargetCreateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
