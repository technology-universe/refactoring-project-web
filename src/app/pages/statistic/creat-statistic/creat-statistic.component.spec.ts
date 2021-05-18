import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatStatisticComponent } from './creat-statistic.component';

describe('CreatStatisticComponent', () => {
  let component: CreatStatisticComponent;
  let fixture: ComponentFixture<CreatStatisticComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreatStatisticComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreatStatisticComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
