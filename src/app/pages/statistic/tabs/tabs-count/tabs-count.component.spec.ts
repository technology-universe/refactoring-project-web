import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsCountComponent } from './tabs-count.component';

describe('TabsCountComponent', () => {
  let component: TabsCountComponent;
  let fixture: ComponentFixture<TabsCountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsCountComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsCountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
